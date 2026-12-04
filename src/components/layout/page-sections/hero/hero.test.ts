import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, waitForUpdate, sectionFixture } from '../../../../test-utils.js';
import './hero.js';
import { loadTokens } from '../../../../test-tokens.js';
import '../../../content/image/image.js';

const MEDIA = '<img slot="media" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 3\'%3E%3Crect width=\'4\' height=\'3\'/%3E%3C/svg%3E" alt="">';

describe('nldd-hero', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await sectionFixture('<nldd-hero></nldd-hero>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('defaults to main-position="overlap-left" and main-width="auto"', async () => {
		el = await sectionFixture('<nldd-hero></nldd-hero>');
		await waitForUpdate(el);
		const h = el as unknown as { mainPosition: string; mainWidth: string; mainBackground: string };
		expect(h.mainPosition).toBe('overlap-left');
		expect(el.hasAttribute('data-overlap')).toBe(true);
		expect(h.mainWidth).toBe('auto');
		expect(h.mainBackground).toBe('accent');
		expect(el.hasAttribute('main-position')).toBe(false);
		expect(el.hasAttribute('main-width')).toBe(false);
		expect(el.hasAttribute('main-background')).toBe(false);
	});

	it('gives a base content area the highlight border of a card, with or without media', async () => {
		const unload = loadTokens();
		const outline = (part: string) => getComputedStyle(el.shadowRoot!.querySelector(part)!).outlineStyle;
		el = await sectionFixture(`<nldd-hero main-background="base">${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(outline('.hero__main')).toBe('solid');
		cleanup(el);
		el = await sectionFixture('<nldd-hero main-background="base"></nldd-hero>');
		await waitForUpdate(el);
		expect(outline('.hero__main')).toBe('solid');
		cleanup(el);
		el = await sectionFixture(`<nldd-hero>${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(outline('.hero__main')).toBe('none');
		unload();
	});

	it('is rectangular — sets no corner data attributes', async () => {
		el = await sectionFixture(`<nldd-hero main-position="top-left">${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-media-corner')).toBe(false);
		expect(el.hasAttribute('data-main-corner')).toBe(false);
	});


	/* ============================================================
	   Media slot
	   ============================================================ */

	it('hides the media area and marks the host without media', async () => {
		el = await sectionFixture('<nldd-hero></nldd-hero>');
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(false);
		expect(el.shadowRoot!.querySelector('.hero__media')!.hasAttribute('hidden')).toBe(true);
	});

	it('shows the media area with slotted media', async () => {
		el = await sectionFixture(`<nldd-hero>${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(true);
		expect(el.shadowRoot!.querySelector('.hero__media')!.hasAttribute('hidden')).toBe(false);
	});

	it('updates when media is added at runtime', async () => {
		el = await sectionFixture('<nldd-hero></nldd-hero>');
		await waitForUpdate(el);
		const img = document.createElement('img');
		img.setAttribute('slot', 'media');
		img.setAttribute('src', 'data:,');
		img.setAttribute('alt', '');
		el.appendChild(img);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(true);
	});

	it('removes data-has-media when the slotted media is removed', async () => {
		el = await sectionFixture(`<nldd-hero>${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(true);
		el.querySelector('img[slot="media"]')!.remove();
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(false);
	});


	/* ============================================================
	   Width (max-width) inline style
	   ============================================================ */

	const IMG = '<img slot="media" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="">';

	const geometry = async (attrs: string, width: number) => {
		// The geometry of a content area on the image; the overlap has its own tests
		// below and names its position.
		const position = attrs.includes('main-position=') ? '' : 'main-position="bottom-left"';
		el = await sectionFixture(`<nldd-hero ${position} ${attrs}>${IMG}<p>Tekst</p></nldd-hero>`, width);
		await waitForUpdate(el);
		await expect.poll(() => el.hasAttribute('data-has-media')).toBe(true);
		const media = el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect();
		const main = el.shadowRoot!.querySelector('.hero__main')!.getBoundingClientRect();
		return { media, main };
	};

	it('keeps the content area a section gap from the edges of the image on wide screens', async () => {
		const unloadTokens = loadTokens();
		try {
			const { media, main } = await geometry('', 1200);
			expect(Math.round(main.left - media.left)).toBe(32);
			expect(Math.round(media.bottom - main.bottom)).toBe(32);
		} finally {
			unloadTokens();
		}
	});

	it('sizes the content area to its content, between 480px and 640px', async () => {
		const unloadTokens = loadTokens();
		try {
			let { main } = await geometry('', 1200);
			expect(Math.round(main.width)).toBe(480);
			el = await sectionFixture(`<nldd-hero>${IMG}<p>${'Een lange zin die doorloopt. '.repeat(20)}</p></nldd-hero>`, 1200);
			await waitForUpdate(el);
			await expect.poll(() => el.hasAttribute('data-has-media')).toBe(true);
			main = el.shadowRoot!.querySelector('.hero__main')!.getBoundingClientRect();
			expect(Math.round(main.width)).toBe(640);
		} finally {
			unloadTokens();
		}
	});

	it('never makes the content area wider than the image allows', async () => {
		const unloadTokens = loadTokens();
		try {
			el = await sectionFixture(`<nldd-hero>${IMG}<p>${'Een lange zin die doorloopt. '.repeat(20)}</p></nldd-hero>`, 700);
			await waitForUpdate(el);
			await expect.poll(() => el.hasAttribute('data-has-media')).toBe(true);
			const media = el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect();
			const main = el.shadowRoot!.querySelector('.hero__main')!.getBoundingClientRect();
			expect(Math.round(media.right - main.right)).toBeGreaterThanOrEqual(24);
		} finally {
			unloadTokens();
		}
	});

	it('takes a CSS width for main-width, still never wider than the image allows', async () => {
		const unloadTokens = loadTokens();
		try {
			let { main } = await geometry('main-width="560px"', 1200);
			expect(Math.round(main.width)).toBe(560);
			const { media, main: wide } = await geometry('main-width="2000px"', 1200);
			expect(Math.round(media.right - wide.right)).toBe(32);
			({ main } = await geometry('main-width="560px"', 400));
			expect(Math.round(main.width)).toBe(Math.round(el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect().width) - 32);
		} finally {
			unloadTokens();
		}
	});

	it('falls back to auto for a fraction', async () => {
		el = await sectionFixture('<nldd-hero main-width="1/2"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.matches(':state(invalid-main-width)')).toBe(true);
	});

	it('lays a full-width content area across the image, a gap from its sides', async () => {
		const unloadTokens = loadTokens();
		try {
			const { media, main } = await geometry('main-width="full"', 1200);
			expect(Math.round(main.left - media.left)).toBe(32);
			expect(Math.round(media.right - main.right)).toBe(32);
			expect(main.bottom).toBeLessThan(media.bottom);
		} finally {
			unloadTokens();
		}
	});

	it('puts a content area on the image in its corner on md, with the page margin as padding on the side of the edge', async () => {
		const unloadTokens = loadTokens();
		try {
			const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--semantics-page-sections-md-margin-inline'));
			const padding = (side: 'Left' | 'Right') => parseFloat(getComputedStyle(el.shadowRoot!.querySelector('.hero__main')!)[`padding${side}`]);
			let { media, main } = await geometry('main-position="top-left"', 900);
			expect(Math.round(main.left - media.left)).toBe(0);
			expect(Math.round(main.top - media.top)).toBe(0);
			expect(padding('Left')).toBe(margin);
			({ media, main } = await geometry('main-position="bottom-right"', 900));
			expect(Math.round(media.right - main.right)).toBe(0);
			expect(Math.round(media.bottom - main.bottom)).toBe(0);
			expect(padding('Right')).toBe(margin);
			await geometry('main-position="bottom-center" main-width="full"', 900);
			expect([padding('Left'), padding('Right')]).toEqual([margin, margin]);
		} finally {
			unloadTokens();
		}
	});

	it('centers the content area with bottom-center', async () => {
		const unloadTokens = loadTokens();
		try {
			const { media, main } = await geometry('main-position="bottom-center"', 1200);
			expect(Math.round(main.left - media.left)).toBe(Math.round(media.right - main.right));
		} finally {
			unloadTokens();
		}
	});

	it('puts the image first on sm, with the content area indented and overlapping it, also for a top position', async () => {
		const unloadTokens = loadTokens();
		try {
			const { media, main } = await geometry('main-position="top-left"', 400);
			expect(main.top).toBeGreaterThan(media.top);
			expect(Math.round(media.bottom - main.top)).toBe(48);
			expect(Math.round(main.left - media.left)).toBe(16);
			expect(Math.round(media.right - main.right)).toBe(16);
		} finally {
			unloadTokens();
		}
	});

	it('gives the image a fixed height with media-height, on wide screens and on sm', async () => {
		const unloadTokens = loadTokens();
		try {
			let { media } = await geometry('media-height="320px"', 1200);
			expect(Math.round(media.height)).toBe(320);
			({ media } = await geometry('media-height="200px"', 400));
			expect(Math.round(media.height)).toBe(200);
			expect(Math.round(media.width)).toBe(Math.round(el.shadowRoot!.querySelector('.hero__body')!.getBoundingClientRect().width));
		} finally {
			unloadTokens();
		}
	});

	it('does not take a CSS-wide keyword for a length, which CSS.supports would let through', async () => {
		for (const keyword of ['inherit', 'initial', 'unset', 'revert']) {
			el = await sectionFixture(`<nldd-hero main-width="${keyword}" overlap-size="${keyword}" media-height="${keyword}" media-aspect-ratio="${keyword}" width="${keyword}"></nldd-hero>`);
			await waitForUpdate(el);
			for (const name of ['--_hero-main-width', '--_hero-overlap-size', '--_hero-media-height', '--_hero-media-aspect-ratio', '--_hero-max-width']) {
				expect(el.style.getPropertyValue(name), `${name} for ${keyword}`).toBe('');
			}
			expect(el.hasAttribute('data-main-width-length')).toBe(false);
			expect(el.matches(':state(invalid-main-width)')).toBe(true);
			cleanup(el);
		}
	});

	it('falls back to the aspect ratio for an invalid media-height', async () => {
		el = await sectionFixture('<nldd-hero media-height="nogal hoog"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-height')).toBe('');
	});

	it('ignores height, which would stretch the hero', async () => {
		el = await sectionFixture('<nldd-hero height="900px"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.minHeight).toBe('');
	});

	it('gives a Rijkshuisstijl color for the content area the accent instead', async () => {
		const unloadTokens = loadTokens();
		try {
			const panelColor = async (attributes: string) => {
				el = await sectionFixture(`<nldd-hero ${attributes}></nldd-hero>`);
				await waitForUpdate(el);
				const color = getComputedStyle(el).getPropertyValue('--_hero-main-background-color');
				cleanup(el);
				return color;
			};
			const accent = await panelColor('');
			expect(accent).not.toBe('');
			expect(await panelColor('main-background="donkerblauw"')).toBe(accent);
		} finally {
			unloadTokens();
		}
	});

	it('marks a content area on the image as not overlapping, and an unknown position as the default', async () => {
		el = await sectionFixture('<nldd-hero main-position="top-left"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.hasAttribute('data-overlap')).toBe(false);
		el.setAttribute('main-position', 'middle');
		await waitForUpdate(el);
		expect(el.hasAttribute('data-overlap')).toBe(true);
	});

	describe('main-position="overlap-left"', () => {
		it('is the position of a hero that names none', async () => {
			const unloadTokens = loadTokens();
			try {
				el = await sectionFixture(`<nldd-hero>${IMG}<p style="height: 300px">Tekst</p></nldd-hero>`, 1200);
				await waitForUpdate(el);
				await expect.poll(() => el.hasAttribute('data-has-media')).toBe(true);
				const media = el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect();
				const main = el.shadowRoot!.querySelector('.hero__main')!.getBoundingClientRect();
				expect(Math.round(media.bottom - main.top)).toBe(160);
				expect(main.bottom).toBeGreaterThan(media.bottom);
			} finally {
				unloadTokens();
			}
		});

		it('gives the image a fixed height and lets the content area fall overlap-size over it, running on below', async () => {
			const unloadTokens = loadTokens();
			try {
				const tall = '<p style="height: 300px">Tekst</p>';
				el = await sectionFixture(`<nldd-hero main-position="overlap-left">${IMG}${tall}</nldd-hero>`, 1200);
				await waitForUpdate(el);
				await expect.poll(() => el.hasAttribute('data-has-media')).toBe(true);
				const media = el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect();
				const main = el.shadowRoot!.querySelector('.hero__main')!.getBoundingClientRect();
				expect(Math.round(media.height)).toBe(400);
				expect(Math.round(media.width)).toBe(Math.round(el.shadowRoot!.querySelector('.hero__body')!.getBoundingClientRect().width));
				expect(Math.round(media.bottom - main.top)).toBe(160);
				expect(main.bottom).toBeGreaterThan(media.bottom);
				expect(el.matches(':state(short-overlap-panel)')).toBe(false);
			} finally {
				unloadTokens();
			}
		});

		it('takes overlap-size as any CSS length, and keeps it whatever the height of the image', async () => {
			const unloadTokens = loadTokens();
			try {
				let { media, main } = await geometry('main-position="overlap-left" overlap-size="100px"', 1200);
				expect(Math.round(media.bottom - main.top)).toBe(100);
				({ media, main } = await geometry('main-position="overlap-left" media-height="240px"', 1200));
				expect(Math.round(media.height)).toBe(240);
				expect(Math.round(media.bottom - main.top)).toBe(160);
			} finally {
				unloadTokens();
			}
		});

		it('keeps the aspect ratio when media-aspect-ratio is set', async () => {
			const unloadTokens = loadTokens();
			try {
				const { media } = await geometry('main-position="overlap-left" media-aspect-ratio="4/1"', 1200);
				expect(Math.round(media.width / media.height)).toBe(4);
			} finally {
				unloadTokens();
			}
		});

		it('puts the content area on the side overlap-right and overlap-center name', async () => {
			const unloadTokens = loadTokens();
			try {
				let { media, main } = await geometry('main-position="overlap-right"', 1200);
				expect(Math.round(media.right - main.right)).toBe(32);
				expect(Math.round(media.bottom - main.top)).toBe(160);
				({ media, main } = await geometry('main-position="overlap-center"', 1200));
				expect(Math.round(main.left - media.left)).toBe(Math.round(media.right - main.right));
			} finally {
				unloadTokens();
			}
		});

		it('keeps the content area at the page margin on md', async () => {
			const unloadTokens = loadTokens();
			try {
				const { media, main } = await geometry('main-position="overlap-left"', 900);
				const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--semantics-page-sections-md-margin-inline'));
				expect(Math.round(main.left - media.left)).toBe(margin);
			} finally {
				unloadTokens();
			}
		});

		it('states in development that the content area ends inside the image', async () => {
			const unloadTokens = loadTokens();
			try {
				await geometry('main-position="overlap-left"', 1200);
				await expect.poll(() => el.matches(':state(short-overlap-panel)')).toBe(true);
			} finally {
				unloadTokens();
			}
		});

	});

	it('makes an nldd-image in the media slot fill the media area, before the photo has loaded', async () => {
		el = await sectionFixture('<nldd-hero><nldd-image slot="media" src="/never.jpg" alt="Foto"></nldd-image><p>Tekst</p></nldd-hero>', 1200);
		await waitForUpdate(el);
		const image = el.querySelector('nldd-image')!;
		await waitForUpdate(image as HTMLElement);
		const area = el.shadowRoot!.querySelector('.hero__media')!.getBoundingClientRect();
		const media = image.shadowRoot!.querySelector('.image__media')!.getBoundingClientRect();
		expect(area.height).toBeGreaterThan(0);
		expect(Math.round(media.height)).toBe(Math.round(area.height));
	});

	it('has half the section padding on top and the full padding below, unless padding-top is set', async () => {
		const unloadTokens = loadTokens();
		try {
			el = await sectionFixture('<nldd-hero></nldd-hero>', 1200);
			await waitForUpdate(el);
			const hero = el.shadowRoot!.querySelector('.hero')!;
			const top = parseFloat(getComputedStyle(hero).paddingTop);
			const bottom = parseFloat(getComputedStyle(hero).paddingBottom);
			expect(top * 2).toBeCloseTo(bottom);
			el.setAttribute('padding-top', '48');
			await waitForUpdate(el);
			expect(parseFloat(getComputedStyle(hero).paddingTop)).not.toBe(top);
		} finally {
			unloadTokens();
		}
	});

	it('width="full" sets no --_hero-max-width inline style', async () => {
		el = await sectionFixture('<nldd-hero width="full"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-max-width')).toBe('');
	});

	it('a CSS-length width feeds --_hero-max-width inline', async () => {
		el = await sectionFixture('<nldd-hero width="600px"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-max-width')).toBe('600px');
	});

	it('an invalid width sets no --_hero-max-width', async () => {
		el = await sectionFixture('<nldd-hero width="not-a-length"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-max-width')).toBe('');
	});

	it.each(['clamp(300px, 50%, 600px)', 'min(600px, 100%)', 'max(320px, 40vw)'])(
		'accepts the CSS math function width "%s"', async (value) => {
			el = await sectionFixture(`<nldd-hero width="${value}"></nldd-hero>`);
			await waitForUpdate(el);
			expect(el.style.getPropertyValue('--_hero-max-width')).not.toBe('');
		});


	/* ============================================================
	   Media via attributes (media-src / media-aspect-ratio)
	   ============================================================ */

	it('media-src renders an internal img and marks the host with media', async () => {
		el = await sectionFixture('<nldd-hero media-src="data:," media-alt=""></nldd-hero>');
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(true);
		const img = el.shadowRoot!.querySelector('.hero__media img');
		expect(img).not.toBeNull();
		expect(img!.getAttribute('src')).toBe('data:,');
	});

	it('slotted media wins over media-src (no internal img)', async () => {
		el = await sectionFixture(`<nldd-hero media-src="data:,">${MEDIA}</nldd-hero>`);
		await waitForUpdate(el);
		expect(el.hasAttribute('data-has-media')).toBe(true);
		expect(el.shadowRoot!.querySelector('.hero__media img')).toBeNull();
	});

	it('media-aspect-ratio feeds --_hero-media-aspect-ratio inline', async () => {
		el = await sectionFixture('<nldd-hero media-aspect-ratio="16/9"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-aspect-ratio')).toBe('16/9');
	});

	it('media-aspect-ratio accepts colon notation', async () => {
		el = await sectionFixture('<nldd-hero media-aspect-ratio="16:9"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-aspect-ratio')).toBe('16/9');
	});

	it('an invalid media-aspect-ratio sets no inline var', async () => {
		el = await sectionFixture('<nldd-hero media-aspect-ratio="not-a-ratio"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-aspect-ratio')).toBe('');
	});

	it('clearing media-aspect-ratio reverts to the default ratio', async () => {
		el = await sectionFixture('<nldd-hero media-aspect-ratio="16/9"></nldd-hero>');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-aspect-ratio')).toBe('16/9');
		el.removeAttribute('media-aspect-ratio');
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_hero-media-aspect-ratio')).toBe('');
	});
});
