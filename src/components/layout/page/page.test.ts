import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, nextFrames } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './page.js';
import '../sheet/sheet.js';
import '../../navigation/top-title-bar/top-title-bar.js';
import '../split-views/side-by-side-split-view/side-by-side-split-view.js';
import '../split-views/bar-split-view/bar-split-view.js';

describe('nldd-page', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-page></nldd-page>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('reflects sticky-header attribute', async () => {
		el = await fixture('<nldd-page sticky-header></nldd-page>');
		await waitForUpdate(el);
		expect(el.hasAttribute('sticky-header')).toBe(true);
	});

	it('reflects sticky-footer attribute', async () => {
		el = await fixture('<nldd-page sticky-footer></nldd-page>');
		await waitForUpdate(el);
		expect(el.hasAttribute('sticky-footer')).toBe(true);
	});

	it('reflects tinted attribute', async () => {
		el = await fixture('<nldd-page background="tinted"></nldd-page>');
		await waitForUpdate(el);
		expect(el.getAttribute('background')).toBe('tinted');
	});

	it('renders a page__scroll wrapper', async () => {
		el = await fixture('<nldd-page></nldd-page>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.page__scroll')).not.toBeNull();
	});

	it('pads the scroll wrapper by the header height when sticky-header is set', async () => {
		el = await fixture('<nldd-page sticky-header><div slot="header" style="height: 48px;">Header</div></nldd-page>');
		await waitForUpdate(el);
		// ResizeObserver fires asynchronously — wait for it to settle
		await new Promise(r => setTimeout(r, 100));
		const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
		expect(getComputedStyle(scroll).paddingTop).toBe('48px');
	});

	it('holds the padding at the header height it had at scroll top, so a collapsing bar cannot drag the content up', async () => {
		el = await fixture(`
			<nldd-page sticky-header style="height: 200px;">
				<div slot="header" id="header" style="height: 60px;">Header</div>
				<div style="height: 900px;">Content</div>
			</nldd-page>
		`);
		await waitForUpdate(el);
		await new Promise(r => setTimeout(r, 100));
		const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
		expect(getComputedStyle(scroll).paddingTop).toBe('60px');

		scroll.scrollTop = 200;
		el.querySelector<HTMLElement>('#header')!.style.height = '30px';
		await nextFrames();
		await nextFrames();

		expect(getComputedStyle(scroll).paddingTop).toBe('60px');
	});

	it('holds no room for a header that is 0 high at scroll top, as a title bar that shows only once the page scrolls', async () => {
		el = await fixture(`
			<nldd-page sticky-header style="height: 200px;">
				<div slot="header" id="header" style="height: 0;"></div>
				<div style="height: 900px;">Content</div>
			</nldd-page>
		`);
		await waitForUpdate(el);
		await new Promise(r => setTimeout(r, 100));
		const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
		expect(getComputedStyle(scroll).paddingTop).toBe('0px');

		scroll.scrollTop = 200;
		el.querySelector<HTMLElement>('#header')!.style.height = '50px';
		await nextFrames();
		await nextFrames();

		expect(getComputedStyle(scroll).paddingTop).toBe('0px');
	});

	it('keeps the header space while it is hidden, so it is there when it opens scrolled, as a sheet in Safari does', async () => {
		el = await fixture(`
			<nldd-page sticky-header style="height: 200px;">
				<div slot="header" style="height: 60px;">Header</div>
				<div style="height: 900px;">Content</div>
			</nldd-page>
		`);
		await waitForUpdate(el);
		await new Promise(r => setTimeout(r, 100));
		const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
		expect(getComputedStyle(scroll).paddingTop).toBe('60px');

		el.style.display = 'none';
		await nextFrames();
		await nextFrames();
		el.style.display = '';
		scroll.scrollTop = 200;
		await nextFrames();
		await nextFrames();

		expect(getComputedStyle(scroll).paddingTop).toBe('60px');
	});

	it('lets the insets follow a collapsing header down while the reserved space stays put', async () => {
		el = await fixture(`
			<nldd-page sticky-header style="height: 200px;">
				<div slot="header" id="header" style="height: 60px;">Header</div>
				<div id="probe" style="position: sticky; top: var(--context-inset-top, 0px);">Probe</div>
				<div style="height: 900px;">Content</div>
			</nldd-page>
		`);
		await waitForUpdate(el);
		await new Promise(r => setTimeout(r, 100));
		const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
		const probeTop = () => getComputedStyle(el.querySelector('#probe')!).top;
		expect(probeTop()).toBe('60px');

		scroll.scrollTop = 200;
		el.querySelector<HTMLElement>('#header')!.style.height = '30px';
		await nextFrames();
		await nextFrames();

		// The two measurements part company here, which is the whole reason there
		// are two. The bar is 30px now, so that is what sticky content has to
		// clear, while the padding keeps the space the content started under.
		expect(probeTop()).toBe('30px');
		expect(getComputedStyle(scroll).paddingTop).toBe('60px');
	});

	it('does not run its observer into an undelivered-notification loop', async () => {
		const errors: string[] = [];
		const onError = (event: ErrorEvent) => {
			if (!event.message.includes('ResizeObserver')) return;
			errors.push(event.message);
			event.preventDefault();
		};
		window.addEventListener('error', onError);
		try {
			el = await fixture(`
				<nldd-page sticky-header sticky-footer style="height: 300px;">
					<div slot="header" style="height: 48px;">Header</div>
					<div style="height: 900px;">Content</div>
					<div slot="footer" style="height: 32px;">Footer</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			await nextFrames();
			await nextFrames();
			await nextFrames();
		} finally {
			window.removeEventListener('error', onError);
		}
		expect(errors).toEqual([]);
	});

	it('keeps a sticky footer outside what scrolls, and scrolls a header that is not sticky along', async () => {
		for (const [attributes, headerInside, footerInside] of [
			['', false, true],
			['sticky-header', false, true],
			['sticky-footer', true, false],
			['sticky-header sticky-footer', false, false],
		] as const) {
			el = await fixture(`
				<nldd-page ${attributes} style="height: 300px;">
					<div slot="header" style="height: 48px;">Header</div>
					<div style="height: 900px;">Content</div>
					<div slot="footer" style="height: 32px;">Footer</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			await nextFrames();
			const scroller = el.shadowRoot!.querySelector('.page__scroll')!;
			expect(scroller.querySelector('.page__header') !== null, `header of "${attributes}"`).toBe(headerInside);
			expect(scroller.querySelector('.page__footer') !== null, `footer of "${attributes}"`).toBe(footerInside);
			const target = (el as unknown as { scrollTarget: HTMLElement }).scrollTarget;
			expect(target).toBe(attributes ? scroller : el);
			const [header, footer] = ['header', 'footer'].map((slot) => el.querySelector(`[slot="${slot}"]`)!);
			const top = () => [header, footer].map((bar) => bar.getBoundingClientRect().top - el.getBoundingClientRect().top);
			const before = top();
			target.scrollTop = 100;
			await nextFrames();
			expect(top()[0] === before[0], `header of "${attributes}" stays`).toBe(attributes.includes('sticky-header'));
			expect(top()[1] === before[1], `footer of "${attributes}" stays`).toBe(attributes.includes('sticky-footer'));
			if (attributes.includes('sticky-footer')) expect(top()[1]).toBe(268);
			cleanup(el);
		}
	});

	describe('a sticky footer, which stands outside what scrolls', () => {
		const make = async (footer: string): Promise<HTMLElement> => {
			el = await fixture(`<nldd-page sticky-footer style="height: 300px;"><div style="height: 2000px;">Content</div><div slot="footer">${footer}</div></nldd-page>`);
			await waitForUpdate(el);
			await nextFrames();
			return (el as unknown as { scrollTarget: HTMLElement }).scrollTarget;
		};
		const wheel = (target: Element, deltaY: number, init: WheelEventInit = {}): boolean => !target.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, composed: true, cancelable: true, ...init }));

		it('scrolls the page with a wheel over it', async () => {
			const scroller = await make('<button>Bewaar</button>');
			const button = el.querySelector('button')!;
			expect(wheel(button, 120)).toBe(true);
			expect(scroller.scrollTop).toBe(120);
			// At the start there is nothing left to take, and a zoom is no scroll.
			wheel(button, -120);
			expect(wheel(button, -120)).toBe(false);
			expect(wheel(button, 120, { ctrlKey: true })).toBe(false);
			expect(scroller.scrollTop).toBe(0);
		});

		it('lets what scrolls in it go first', async () => {
			const scroller = await make('<div class="text" style="height: 40px; overflow-y: auto;"><div style="height: 400px;">Tekst</div></div>');
			const text = el.querySelector('.text')!;
			expect(wheel(text, 40)).toBe(false);
			text.scrollTop = 400;
			expect(wheel(text, 40)).toBe(true);
			expect(scroller.scrollTop).toBe(40);
		});

		it('leaves a wheel alone in an overlay opened from it, and one that goes sideways', async () => {
			const scroller = await make('<div popover>Menu</div><button>Bewaar</button>');
			const overlay = el.querySelector<HTMLElement>('[popover]')!;
			overlay.showPopover();
			expect(wheel(overlay, 120)).toBe(false);
			expect(wheel(el.querySelector('button')!, 10, { deltaX: 120 })).toBe(false);
			expect(scroller.scrollTop).toBe(0);
		});
	});

	it('moves the scroller along when a footer turns sticky', async () => {
		el = await fixture('<nldd-page style="height: 300px;"><div style="height: 900px;">Content</div><div slot="footer">Footer</div></nldd-page>');
		await waitForUpdate(el);
		el.toggleAttribute('sticky-footer', true);
		await waitForUpdate(el);
		await nextFrames();
		const footer = el.shadowRoot!.querySelector('.page__footer')!;
		expect(footer.classList.contains('is-at-end')).toBe(false);
		(el as unknown as { scrollTarget: HTMLElement }).scrollTarget.scrollTop = 900;
		await nextFrames();
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.page__footer')!.classList.contains('is-at-end')).toBe(true);
	});

	describe('layer heights for sticky content', () => {
		/* A custom property hands on its calc() untouched, so the value only
		   resolves where it lands. This probe is what a consumer writes anyway:
		   something sticky inside the page, clearing whatever is above it. */
		const stickyProbe = '<div id="probe" style="position: sticky; top: var(--context-inset-top, 0px); bottom: var(--context-inset-bottom, 0px);">Probe</div>';
		const probeTop = (el: HTMLElement) =>
			getComputedStyle(el.querySelector('#probe')!).top;
		const probeBottom = (el: HTMLElement) =>
			getComputedStyle(el.querySelector('#probe')!).bottom;

		it('adds its own sticky header to the layers above, so content inside can clear it', async () => {
			el = await fixture(`
				<nldd-page sticky-header style="--context-scroll-mode: root; --context-inset-top: 60px;">
					<div slot="header" style="height: 50px;">Header</div>
					${stickyProbe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			expect(probeTop(el)).toBe('110px');
		});

		it('counts only its own header while it owns the scroller, since the bars above sit outside it', async () => {
			el = await fixture(`
				<nldd-page sticky-header style="--context-inset-top: 60px;">
					<div slot="header" style="height: 50px;">Header</div>
					${stickyProbe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			expect(probeTop(el)).toBe('50px');
		});

		it('adds nothing for a header that is not sticky: it scrolls away and leaves no layer', async () => {
			el = await fixture(`
				<nldd-page style="--context-scroll-mode: root; --context-inset-top: 60px;">
					<div slot="header" style="height: 50px;">Header</div>
					${stickyProbe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			expect(probeTop(el)).toBe('60px');
		});

		it('publishes a sticky footer the same way', async () => {
			el = await fixture(`
				<nldd-page sticky-footer style="--context-scroll-mode: root; --context-inset-bottom: 20px;">
					<div slot="footer" style="height: 40px;">Footer</div>
					${stickyProbe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			expect(probeBottom(el)).toBe('60px');
		});

		it('sticks its own footer to the inset it came in with, not above itself', async () => {
			el = await fixture(`
				<nldd-page sticky-footer style="--context-scroll-mode: root; --context-inset-bottom: 20px;">
					<div slot="footer" style="height: 40px;">Footer</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			const footer = el.shadowRoot!.querySelector('.page__footer') as HTMLElement;
			expect(getComputedStyle(footer).bottom).toBe('20px');
		});
	});

	describe('scroll height for sticky content', () => {
		const probe = '<div id="probe" style="max-height: var(--context-scroller-height, 100dvh);">Probe</div>';

		it('publishes the scroller height while the page owns the scroller', async () => {
			el = await fixture(`
				<nldd-page sticky-header style="height: 400px;">
					<div slot="header" style="height: 50px;">Header</div>
					${probe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
			expect(getComputedStyle(el.querySelector('#probe')!).maxHeight).toBe(
				`${scroll.clientHeight}px`,
			);
		});

		it('leaves it to the viewport in root mode, where the document scrolls', async () => {
			el = await fixture(`
				<nldd-page sticky-header style="--context-scroll-mode: root;">
					<div slot="header" style="height: 50px;">Header</div>
					${probe}
				</nldd-page>
			`);
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			expect(Math.round(parseFloat(getComputedStyle(el.querySelector('#probe')!).maxHeight)))
				.toBe(window.innerHeight);
		});
	});

	describe('root scroll mode', () => {
		it('reflects --context-scroll-mode: root to [data-scroll] and targets the document scroller', async () => {
			el = await fixture('<nldd-page sticky-header style="--context-scroll-mode: root;"></nldd-page>');
			await waitForUpdate(el);
			expect(el.dataset.scroll).toBe('root');
			const page = el as unknown as { scrollTarget: HTMLElement };
			expect(page.scrollTarget).toBe(document.scrollingElement);
		});

		it('exposes window as the scrollEventTarget in root mode (viewport scroll fires there, not on document.scrollingElement)', async () => {
			el = await fixture('<nldd-page sticky-header style="--context-scroll-mode: root;"></nldd-page>');
			await waitForUpdate(el);
			const page = el as unknown as { scrollEventTarget: EventTarget };
			expect(page.scrollEventTarget).toBe(window);
		});

		it('exposes the inner scroll wrapper as the scrollEventTarget in nested mode', async () => {
			el = await fixture('<nldd-page sticky-header></nldd-page>');
			await waitForUpdate(el);
			const page = el as unknown as { scrollEventTarget: EventTarget };
			expect(page.scrollEventTarget).toBe(el.shadowRoot!.querySelector('.page__scroll'));
		});

		it('defaults to nested (no --context-scroll-mode): scrollTarget is the inner wrapper', async () => {
			el = await fixture('<nldd-page sticky-header></nldd-page>');
			await waitForUpdate(el);
			expect(el.dataset.scroll).not.toBe('root');
			const page = el as unknown as { scrollTarget: HTMLElement };
			expect(page.scrollTarget).toBe(el.shadowRoot!.querySelector('.page__scroll'));
		});

		it('does not pad the scroll wrapper in root mode (the sticky header sits in flow)', async () => {
			el = await fixture('<nldd-page sticky-header style="--context-scroll-mode: root;"><div slot="header" style="height:48px;">H</div></nldd-page>');
			await waitForUpdate(el);
			await new Promise(r => setTimeout(r, 100));
			const scroll = el.shadowRoot!.querySelector('.page__scroll') as HTMLElement;
			expect(getComputedStyle(scroll).paddingTop).toBe('0px');
		});
	});

	describe('data-growing main slot marker', () => {
		const growing = () => [...el.querySelectorAll('[data-growing]')].map((child) => child.id);

		it('marks the last visible main child when none has grow', async () => {
			el = await fixture(`
				<nldd-page>
					<div id="a">A</div>
					<div id="b">B</div>
					<div id="c">C</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			expect(growing()).toEqual(['c']);
		});

		it('skips hidden children when picking the last', async () => {
			el = await fixture(`
				<nldd-page>
					<div id="a">A</div>
					<div id="b">B</div>
					<div id="c" hidden>C</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			expect(growing()).toEqual(['b']);
		});

		it('ignores siblings in named slots', async () => {
			el = await fixture(`
				<nldd-page>
					<div id="a">A</div>
					<div id="b">B</div>
					<div id="footer" slot="footer">Footer</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			expect(growing()).toEqual(['b']);
		});

		it('marks the children with grow instead of the last, and never writes grow', async () => {
			el = await fixture(`
				<nldd-page>
					<div id="a">A</div>
					<div id="b" grow>B</div>
					<div id="c">C</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			expect(growing()).toEqual(['b']);
			expect(el.querySelector('#c')!.hasAttribute('grow')).toBe(false);
		});

		it('follows a grow or hidden that changes after slotting', async () => {
			el = await fixture(`
				<nldd-page>
					<div id="a">A</div>
					<div id="b">B</div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			el.querySelector('#a')!.setAttribute('grow', '');
			await expect.poll(growing).toEqual(['a']);
			el.querySelector('#a')!.removeAttribute('grow');
			el.querySelector('#b')!.setAttribute('hidden', '');
			await expect.poll(growing).toEqual(['a']);
		});
	});


	/* ============================================================
	   Landmarks
	   ============================================================ */

	describe('landmarks', () => {
		const tags = (page: HTMLElement) => ({
			outer: page.shadowRoot!.querySelector('.page')!.localName,
			body: page.shadowRoot!.querySelector('.page__main')!.localName,
		});

		it('is the page on its own: header, main and footer carry the document landmarks', async () => {
			el = await fixture('<nldd-page></nldd-page>');
			await waitForUpdate(el);
			expect(tags(el)).toEqual({ outer: 'div', body: 'main' });
			expect(el.shadowRoot!.querySelector('header.page__header')).not.toBeNull();
			expect(el.shadowRoot!.querySelector('footer.page__footer')).not.toBeNull();
		});

		it('keeps measuring its header after a switch to region, which renders new chrome', async () => {
			el = await fixture(`
				<nldd-page sticky-header style="height: 300px;">
					<div slot="header" style="height: 40px;">Header</div>
					<div style="height: 2000px;"></div>
				</nldd-page>
			`);
			await waitForUpdate(el);
			await nextFrames();
			el.setAttribute('landmarks', 'region');
			await waitForUpdate(el);
			expect(tags(el).outer).toBe('section');
			el.querySelector<HTMLElement>('[slot="header"]')!.style.height = '90px';
			await nextFrames();
			await nextFrames();
			expect(el.style.getPropertyValue('--_page-header-height')).toBe('90px');
		});

		it('is a region in a pane, so the second page does not claim the document', async () => {
			el = await fixture(`
				<nldd-side-by-side-split-view panes="2">
					<nldd-page slot="pane-1" id="een"></nldd-page>
					<nldd-page slot="pane-2" id="twee"></nldd-page>
				</nldd-side-by-side-split-view>
			`);
			for (const page of el.querySelectorAll('nldd-page')) await waitForUpdate(page as HTMLElement);
			for (const page of el.querySelectorAll('nldd-page')) {
				expect(tags(page as HTMLElement)).toEqual({ outer: 'section', body: 'div' });
			}
		});

		it('keeps the page in the main slot of a bar split view, which places no page beside it', async () => {
			el = await fixture(`
				<nldd-bar-split-view>
					<nldd-page slot="main"></nldd-page>
				</nldd-bar-split-view>
			`);
			const page = el.querySelector('nldd-page') as HTMLElement;
			await waitForUpdate(page);
			expect(tags(page)).toEqual({ outer: 'div', body: 'main' });
		});

		it('is a region inside an overlay, which is not the document', async () => {
			el = await fixture('<nldd-sheet><nldd-page></nldd-page></nldd-sheet>');
			const page = el.querySelector('nldd-page') as HTMLElement;
			await waitForUpdate(page);
			expect(tags(page)).toEqual({ outer: 'section', body: 'div' });
		});

		it('lets landmarks="page" promote the pane that holds the primary content', async () => {
			el = await fixture(`
				<nldd-side-by-side-split-view panes="2">
					<nldd-page slot="pane-1" landmarks="page"></nldd-page>
					<nldd-page slot="pane-2"></nldd-page>
				</nldd-side-by-side-split-view>
			`);
			const [een, twee] = [...el.querySelectorAll('nldd-page')] as HTMLElement[];
			await waitForUpdate(een);
			await waitForUpdate(twee);
			expect(tags(een)).toEqual({ outer: 'div', body: 'main' });
			expect(tags(twee)).toEqual({ outer: 'section', body: 'div' });
		});

		it('lets landmarks="region" step down outside a pane', async () => {
			el = await fixture('<nldd-page landmarks="region"></nldd-page>');
			await waitForUpdate(el);
			expect(tags(el)).toEqual({ outer: 'section', body: 'div' });
		});

		it('names the region with accessible-label, and the main when it is the page', async () => {
			el = await fixture('<nldd-page landmarks="region" accessible-label="Dossier 2024-001"></nldd-page>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.page')!.getAttribute('aria-label')).toBe('Dossier 2024-001');
			expect(el.shadowRoot!.querySelector('.page__main')!.hasAttribute('aria-label')).toBe(false);
			cleanup(el);

			el = await fixture('<nldd-page accessible-label="Dossiers"></nldd-page>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.page__main')!.getAttribute('aria-label')).toBe('Dossiers');
			expect(el.shadowRoot!.querySelector('.page')!.hasAttribute('aria-label')).toBe(false);
		});

		it('leaves an unnamed region without a landmark rather than an unnamed one', async () => {
			el = await fixture('<nldd-page landmarks="region"></nldd-page>');
			await waitForUpdate(el);
			expect(el.shadowRoot!.querySelector('.page')!.hasAttribute('aria-label')).toBe(false);
		});

		it('states a second page that renders a main, hidden or not', async () => {
			el = await fixture(`
				<div>
					<nldd-page></nldd-page>
					<nldd-page hidden></nldd-page>
				</div>
			`);
			for (const page of el.querySelectorAll('nldd-page')) await waitForUpdate(page as HTMLElement);
			expect([...el.querySelectorAll('nldd-page')].map((page) => page.matches(':state(second-main)'))).toEqual([false, true]);
		});

		it('is no second main when the other pages are regions', async () => {
			el = await fixture(`
				<nldd-side-by-side-split-view panes="2">
					<nldd-page slot="pane-1" landmarks="page"></nldd-page>
					<nldd-page slot="pane-2"></nldd-page>
				</nldd-side-by-side-split-view>
			`);
			for (const page of el.querySelectorAll('nldd-page')) await waitForUpdate(page as HTMLElement);
			expect(el.querySelector('nldd-page:state(second-main)')).toBeNull();
		});
	});

});

describe('nldd-page – sticky bars and focus', () => {
	let wrapper: HTMLElement;
	let unloadTokens: () => void;

	afterEach(() => {
		if (wrapper) cleanup(wrapper);
		unloadTokens?.();
	});

	const page = async () => {
		unloadTokens = loadTokens();
		wrapper = await fixture(`
			<div style="height: 400px; display: flex">
				<nldd-page sticky-header sticky-footer data-scroll="nested">
					<div slot="header" style="height: 56px">Kop</div>
					${Array.from({ length: 30 }, (_, i) => `<button style="display: block; height: 32px">Optie ${i}</button>`).join('')}
					<div slot="footer" style="height: 64px"><button>Toepassen</button></div>
				</nldd-page>
			</div>
		`);
		const el = wrapper.querySelector('nldd-page') as HTMLElement & { updateComplete: Promise<boolean> };
		await el.updateComplete;
		await nextFrames();
		await nextFrames();
		return el;
	};

	it('scrolls a focused element clear of the footer and of the header', async () => {
		const el = await page();
		const buttons = [...el.querySelectorAll<HTMLButtonElement>(':scope > button')];
		const footer = el.shadowRoot!.querySelector('.page__footer')!;
		const header = el.shadowRoot!.querySelector('.page__header')!;
		// The nearest scroll an arrow key or Tab does for the next row, not the
		// centering a programmatic focus() does in Chromium.
		buttons[15].scrollIntoView({ block: 'nearest' });
		await nextFrames();
		expect(buttons[15].getBoundingClientRect().bottom).toBeLessThanOrEqual(footer.getBoundingClientRect().top + 0.5);
		buttons[3].scrollIntoView({ block: 'nearest' });
		await nextFrames();
		expect(buttons[3].getBoundingClientRect().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom - 0.5);
	});

	it('drops the fade above the footer once scrolled to the end', async () => {
		const el = await page();
		const footer = el.shadowRoot!.querySelector('.page__footer')!;
		expect(footer.classList.contains('is-at-end')).toBe(false);
		el.querySelector<HTMLButtonElement>(':scope > button:last-of-type')!.focus();
		await nextFrames();
		await nextFrames();
		expect(footer.classList.contains('is-at-end')).toBe(true);
	});

	it('keeps an anchor clear of a title bar that turns compact on the way', async () => {
		unloadTokens = loadTokens();
		wrapper = await fixture(`
			<div style="height: 400px; display: flex">
				<nldd-page sticky-header data-scroll="nested">
					<nldd-top-title-bar slot="header" text="Aanvraag A-1042" collapse-anchor="titel"></nldd-top-title-bar>
					<h1 id="titel">Aanvraag A-1042</h1>
					<div style="height: 800px"></div>
					<h2 id="anker">Dakisolatie</h2>
					<div style="height: 800px"></div>
				</nldd-page>
			</div>
		`);
		const el = wrapper.querySelector('nldd-page') as HTMLElement & { updateComplete: Promise<boolean> };
		await el.updateComplete;
		await nextFrames();
		await nextFrames();
		const bar = el.querySelector('nldd-top-title-bar')!;
		expect(bar.offsetHeight).toBe(0);
		el.querySelector('#anker')!.scrollIntoView({ block: 'start' });
		await nextFrames();
		await nextFrames();
		expect(bar.classList.contains('is-compact')).toBe(true);
		const header = el.shadowRoot!.querySelector('.page__header')!;
		expect(el.querySelector('#anker')!.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom - 0.5);
	});

	// The title is level with the bar at rest, the tightest case.
	it('keeps its length when a title bar turns compact while the document scrolls (#601)', async () => {
		unloadTokens = loadTokens();
		const root = document.documentElement;
		// As in a browser without scroll anchoring, which would hide the jump.
		root.style.overflowAnchor = 'none';
		try {
			wrapper = await fixture(`
				<nldd-page sticky-header style="--context-scroll-mode: root">
					<nldd-top-title-bar slot="header" text="Aanvragen" collapse-anchor="titel"></nldd-top-title-bar>
					<h1 id="titel" style="margin: 0">Aanvragen</h1>
					<div style="height: 3000px"></div>
				</nldd-page>
			`);
			await nextFrames();
			await nextFrames();
			const bar = wrapper.querySelector('nldd-top-title-bar') as HTMLElement;
			const title = wrapper.querySelector('#titel')!;
			window.scrollTo(0, 0);
			await nextFrames();
			expect(bar.classList.contains('is-compact')).toBe(false);
			const length = root.scrollHeight;
			const top = title.getBoundingClientRect().top;

			window.scrollBy(0, 14);
			await nextFrames();
			await nextFrames();
			expect(bar.classList.contains('is-compact')).toBe(true);
			expect(bar.offsetHeight).toBeGreaterThan(0);
			expect(root.scrollHeight).toBe(length);
			expect(title.getBoundingClientRect().top).toBeCloseTo(top - 14, 0);

			window.scrollBy(0, -14);
			await nextFrames();
			await nextFrames();
			expect(bar.classList.contains('is-compact')).toBe(false);
			expect(root.scrollHeight).toBe(length);
		} finally {
			root.style.overflowAnchor = '';
			window.scrollTo(0, 0);
		}
	});

	it('lets go of the growth when a compact title bar is taken out, and takes it back with the bar', async () => {
		unloadTokens = loadTokens();
		wrapper = await fixture(`
			<nldd-page sticky-header style="--context-scroll-mode: root">
				<nldd-top-title-bar slot="header" text="Aanvragen" collapse-anchor="titel"></nldd-top-title-bar>
				<h1 id="titel" style="margin: 0">Aanvragen</h1>
				<div style="height: 3000px"></div>
			</nldd-page>
		`);
		try {
			await nextFrames();
			window.scrollTo(0, 200);
			await nextFrames();
			await nextFrames();
			const page = wrapper.querySelector<HTMLElement>('nldd-page') ?? wrapper;
			const bar = page.querySelector('nldd-top-title-bar')!;
			const growth = () => parseFloat(page.style.getPropertyValue('--_page-header-growth'));
			const before = growth();
			expect(before).toBeGreaterThan(0);
			bar.remove();
			await nextFrames();
			expect(growth()).toBe(0);
			page.prepend(bar);
			await nextFrames();
			await nextFrames();
			expect(bar.classList.contains('is-compact')).toBe(true);
			expect(growth()).toBe(before);
		} finally {
			window.scrollTo(0, 0);
		}
	});

	describe('while the document scrolls', () => {
		// It is there from the press of Tab until the focus has moved.
		const padding = () => {
			window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
			const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
			return [scrollPaddingTop, scrollPaddingBottom];
		};
		const rootPage = async (attributes = 'sticky-header sticky-footer') => {
			unloadTokens = loadTokens();
			wrapper = await fixture(`
				<div style="--context-scroll-mode: root; --context-inset-top: 60px; --context-inset-bottom: 20px">
					<nldd-page ${attributes}>
						<div slot="header" style="height: 50px">Kop</div>
						<div style="height: 1500px"></div>
						<h2 id="anker" style="margin: 0">Dakisolatie</h2>
						<div style="height: 1500px"></div>
						<div slot="footer" style="height: 40px">Voet</div>
					</nldd-page>
				</div>
			`);
			return wrapper.querySelector('nldd-page') ?? wrapper;
		};

		afterEach(() => window.scrollTo(0, 0));

		it('scrolls an anchor clear of every bar above it', async () => {
			const el = await rootPage();
			// 60 around the page, 50 of its header and 24 of the fade.
			await vi.waitFor(() => expect(padding()).toEqual(['134px', '84px']));
			const link = document.createElement('a');
			link.href = '#anker';
			// As a router does it, without changing the address of the test.
			link.addEventListener('click', (e) => {
				e.preventDefault();
				setTimeout(() => el.querySelector('#anker')!.scrollIntoView({ block: 'start' }), 20);
			});
			el.append(link);
			await nextFrames();
			link.click();
			await vi.waitFor(() => expect(el.querySelector('#anker')!.getBoundingClientRect().top).toBeCloseTo(134, 0));
		});

		it('knows the full height of the bars the first time, for a page that loads at a place', async () => {
			const read = vi.spyOn(customElements.get('nldd-page')!.prototype, '_readScrollState');
			try {
				await rootPage();
				await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
				const measured = read.mock.results.map((result) => result.value.documentPadding).filter(({ top }) => top > 0);
				expect(measured[0]).toEqual({ top: 134, bottom: 84 });
			} finally {
				read.mockRestore();
			}
		});

		it('follows a bar around the page that changes height', async () => {
			const el = await rootPage();
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			el.parentElement!.style.setProperty('--context-inset-top', '90px');
			await vi.waitFor(() => expect(padding()[0]).toBe('164px'));
		});

		it('counts only the bars around it when its own scroll away', async () => {
			await rootPage('');
			await vi.waitFor(() => expect(padding()).toEqual(['60px', '20px']));
		});

		it('gives the space back when it hides, scrolls itself or leaves the document', async () => {
			const el = await rootPage() as HTMLElement & { readScrollMode(mode: string): void };
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			el.hidden = true;
			await vi.waitFor(() => expect(padding()).toEqual(['auto', 'auto']));
			el.hidden = false;
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			el.readScrollMode('nested');
			await vi.waitFor(() => expect(padding()).toEqual(['auto', 'auto']));
			el.readScrollMode('root');
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			el.remove();
			expect(padding()).toEqual(['auto', 'auto']);
		});

		it.each(['header', 'footer'])('stays where it is when a field in the %s gets focus and text', async (slot) => {
			const el = await rootPage();
			const field = document.createElement('input');
			el.querySelector(`[slot="${slot}"]`)!.replaceChildren(field);
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			window.scrollTo(0, 1000);
			await nextFrames();
			field.focus();
			await userEvent.keyboard('dak');
			await nextFrames();
			expect(window.scrollY).toBe(1000);
		});

		it('goes where Tab leads, clear of the bars, and back to the header without a scroll', async () => {
			const el = await rootPage();
			el.querySelector('[slot="header"]')!.innerHTML = '<button id="kop">Kop</button>';
			el.querySelector('#anker')!.outerHTML = '<div style="position: sticky; top: 134px"><button id="ver">Ver</button></div>';
			await vi.waitFor(() => expect(padding()[0]).toBe('134px'));
			await nextFrames();
			const top = (id: string) => el.querySelector(id)!.getBoundingClientRect().top;
			el.querySelector<HTMLElement>('#kop')!.focus();
			await userEvent.keyboard('{Tab}');
			await nextFrames();
			// In a sticky element of its own, which was not in view yet.
			expect(document.activeElement!.id).toBe('ver');
			expect(top('#ver')).toBeGreaterThanOrEqual(133);
			expect(top('#ver')).toBeLessThan(window.innerHeight);
			const at = window.scrollY;
			await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
			await nextFrames();
			expect(document.activeElement!.id).toBe('kop');
			expect(window.scrollY).toBe(at);
		});

		it('leaves the scroll padding of an app alone', async () => {
			const style = document.createElement('style');
			style.textContent = 'html { scroll-padding-top: 7px }';
			document.head.append(style);
			try {
				await rootPage();
				await vi.waitFor(() => expect(padding()).toEqual(['7px', '84px']));
			} finally {
				style.remove();
			}
		});
	});

	describe('a scroller without anything to focus', () => {
		const scroller = (page: Element) => page.shadowRoot!.querySelector('.page__scroll')!;
		const settle = () => new Promise(r => setTimeout(r, 100));

		it('takes a tab stop when it scrolls and holds only text', async () => {
			wrapper = await fixture(`
				<nldd-page sticky-header style="display:flex;height: 200px;">
					<button slot="header">Terug</button>
					<div style="height: 900px;">Tekst</div>
				</nldd-page>`);
			await settle();
			expect(scroller(wrapper).getAttribute('tabindex')).toBe('0');
		});

		it('takes none when it holds a link', async () => {
			wrapper = await fixture(`
				<nldd-page sticky-header style="display:flex;height: 200px;">
					<div style="height: 900px;"><a href="#x">Link</a></div>
				</nldd-page>`);
			await settle();
			expect(scroller(wrapper).hasAttribute('tabindex')).toBe(false);
		});

		// An anchor without href reports a tabIndex of 0, and content that is
		// inert or not shown takes no focus either.
		it.each([
			['an anchor without href', '<a>Anker</a>'],
			['inert content', '<div inert><button>Knop</button></div>'],
			['content that is not shown', '<div style="display:none"><button>Knop</button></div>'],
		])('takes one when it holds only %s', async (_, inner) => {
			wrapper = await fixture(`
				<nldd-page sticky-header style="display:flex;height: 200px;">
					<div style="height: 900px;">${inner}</div>
				</nldd-page>`);
			await settle();
			expect(scroller(wrapper).getAttribute('tabindex')).toBe('0');
		});

		it('puts the tab stop on the host when the host scrolls, without a sticky header', async () => {
			wrapper = await fixture(`
				<nldd-page style="display:block;height: 200px;">
					<div style="height: 900px;">Tekst</div>
				</nldd-page>`);
			await settle();
			expect(wrapper.getAttribute('tabindex')).toBe('0');
			expect(scroller(wrapper).hasAttribute('tabindex')).toBe(false);
			wrapper.querySelector('div')!.style.height = '10px';
			await settle();
			expect(wrapper.hasAttribute('tabindex')).toBe(false);
		});

		// A header that is not sticky scrolls along, so what Tab lands on in it
		// already brings the keyboard to the scroller.
		it('takes none when a header that scrolls along holds a button, with a sticky footer', async () => {
			wrapper = await fixture(`
				<nldd-page sticky-footer style="display:flex;height: 200px;">
					<button slot="header">Terug</button>
					<div style="height: 900px;">Tekst</div>
					<div slot="footer">Voet</div>
				</nldd-page>`);
			await settle();
			expect(scroller(wrapper).contains(wrapper.shadowRoot!.querySelector('.page__header'))).toBe(true);
			expect(scroller(wrapper).hasAttribute('tabindex')).toBe(false);
		});

		it('takes none on the host when a header that scrolls along holds a button', async () => {
			wrapper = await fixture(`
				<nldd-page style="display:block;height: 200px;">
					<button slot="header">Terug</button>
					<div style="height: 900px;">Tekst</div>
				</nldd-page>`);
			await settle();
			expect(wrapper.hasAttribute('tabindex')).toBe(false);
		});

		it('leaves a tabindex from the markup on the host alone', async () => {
			wrapper = await fixture('<nldd-page tabindex="-1" style="display:block;height: 200px;"><div>Tekst</div></nldd-page>');
			await settle();
			expect(wrapper.getAttribute('tabindex')).toBe('-1');
		});

		it('takes none when it does not scroll', async () => {
			wrapper = await fixture('<nldd-page sticky-header style="display:flex;height: 200px;"><div>Tekst</div></nldd-page>');
			await settle();
			expect(scroller(wrapper).hasAttribute('tabindex')).toBe(false);
		});
	});
});

describe('nldd-page – stand-alone, moved in the DOM', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	it('reads the scroll mode where it lands, and again on a resize', async () => {
		el = await fixture(`<div>
			<div id="a" style="--context-scroll-mode: nested"><nldd-page><div>Inhoud</div></nldd-page></div>
			<div id="b" style="--context-scroll-mode: root"></div>
		</div>`);
		const page = el.querySelector('nldd-page') as HTMLElement;
		await waitForUpdate(page);
		await nextFrames();
		// Nested is the default, which the page does not write.
		expect(page.dataset.scroll ?? 'nested').toBe('nested');
		const b = el.querySelector('#b') as HTMLElement;
		b.appendChild(page);
		await nextFrames();
		expect(page.dataset.scroll).toBe('root');
		b.style.setProperty('--context-scroll-mode', 'nested');
		window.dispatchEvent(new Event('resize'));
		await nextFrames();
		expect(page.dataset.scroll).toBe('nested');
	});
});

describe('nldd-page – steps with parent', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const STEPS = `
		<div>
			<nldd-page id="opdracht">
				<nldd-top-title-bar slot="header" text="Opdracht" dismiss-text="Sluit"></nldd-top-title-bar>
				<nldd-button id="opener" text="Opdrachtgever toevoegen"></nldd-button>
			</nldd-page>
			<nldd-page id="kiezer" parent="opdracht" hidden>
				<nldd-top-title-bar slot="header" text="Opdrachtgever kiezen" dismiss-text="Sluit"></nldd-top-title-bar>
				<nldd-text-field id="zoek" accessible-label="Zoek"></nldd-text-field>
			</nldd-page>
			<nldd-page id="contact" parent="kiezer" hidden>
				<nldd-top-title-bar slot="header" text="Contactpersoon"></nldd-top-title-bar>
			</nldd-page>
		</div>
	`;

	type Page = HTMLElement & { hidden: boolean; parent: string };
	type Bar = HTMLElement & { _backText: string; updateComplete: Promise<boolean> };
	const page = (id: string) => el.querySelector<Page>(`#${id}`)!;
	const bar = (id: string) => page(id).querySelector<Bar>('nldd-top-title-bar')!;
	/** What an app does: show one page, hide the pages beside it. */
	const view = (id: string) => {
		for (const other of el.querySelectorAll<Page>('nldd-page')) other.hidden = other.id !== id;
	};
	const pressBack = async (id: string) => {
		await bar(id).updateComplete;
		bar(id).shadowRoot!.querySelector<HTMLElement>('.top-title-bar__text-back-button nldd-button')!.click();
		await waitForUpdate(page(id));
	};

	async function setup() {
		await import('../../navigation/top-title-bar/top-title-bar.js');
		await import('../../actions/button/button.js');
		await import('../../inputs/text-field/text-field.js');
		el = await fixture(STEPS);
		await waitForUpdate(page('kiezer'));
	}

	it('gives the title bar of a step the title of its parent as back text', async () => {
		await setup();
		expect(bar('kiezer')._backText).toBe('Opdracht');
		expect(bar('contact')._backText).toBe('Opdrachtgever kiezen');
		expect(bar('opdracht')._backText).toBe('');
	});

	it('follows the title of the parent while the step is in view', async () => {
		await setup();
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		bar('opdracht').setAttribute('text', 'Opdracht A-1042');
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht A-1042');

		(bar('opdracht') as Bar & { text: string }).text = 'Opdracht A-1043';
		await bar('opdracht').updateComplete;
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht A-1043');
	});

	it('follows a parent title bar added later, also inside a wrapper', async () => {
		await setup();
		page('opdracht').querySelector('nldd-top-title-bar')!.remove();
		page('opdracht').setAttribute('accessible-label', 'Opdracht bewerken');
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht bewerken');

		page('opdracht').insertAdjacentHTML('afterbegin', '<div slot="header"><nldd-top-title-bar text="Opdracht"></nldd-top-title-bar></div>');
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht');
	});

	it('follows an accessible-label set as a property on a parent without a title bar', async () => {
		await setup();
		page('opdracht').querySelector('nldd-top-title-bar')!.remove();
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		(page('opdracht') as Page & { accessibleLabel: string }).accessibleLabel = 'Opdracht bewerken';
		await waitForUpdate(page('opdracht'));
		expect(bar('kiezer')._backText).toBe('Opdracht bewerken');
	});

	it('lets the back of a step through to the app, which reads parent off the page', async () => {
		await setup();
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		const seen: string[] = [];
		el.addEventListener('back', (event) => seen.push((event.target as HTMLElement).closest<Page>('nldd-page')!.parent));
		await pressBack('kiezer');
		expect(seen).toEqual(['opdracht']);
		expect(page('kiezer').hidden).toBe(false);
	});

	it('drops the back text when the parent leaves', async () => {
		await setup();
		page('opdracht').remove();
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('');
	});

	it('follows a parent that changes or goes', async () => {
		await setup();
		page('contact').parent = 'opdracht';
		await waitForUpdate(page('contact'));
		expect(bar('contact')._backText).toBe('Opdracht');
		page('contact').removeAttribute('parent');
		await waitForUpdate(page('contact'));
		expect(bar('contact')._backText).toBe('');
	});

	it('keeps a back-text the consumer set', async () => {
		await setup();
		bar('kiezer').setAttribute('back-text', 'Terug');
		await bar('kiezer').updateComplete;
		expect(bar('kiezer')._backText).toBe('Terug');
	});

	it('falls back to the accessible-label of a parent without a title bar', async () => {
		await setup();
		page('opdracht').querySelector('nldd-top-title-bar')!.remove();
		page('opdracht').setAttribute('accessible-label', 'Opdracht bewerken');
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht bewerken');
	});

	it('does not sync on a text attribute in the content of a page beside it', async () => {
		await setup();
		view('kiezer');
		await waitForUpdate(page('kiezer'));
		const spy = vi.spyOn(page('kiezer') as Page & { _syncBackText(): void }, '_syncBackText');
		page('opdracht').insertAdjacentHTML('beforeend', '<span text="a"></span>');
		page('opdracht').querySelector('span')!.setAttribute('text', 'b');
		await waitForUpdate(page('kiezer'));
		const afterChild = spy.mock.calls.length;
		page('opdracht').querySelector('span')!.setAttribute('text', 'c');
		await waitForUpdate(page('kiezer'));
		expect(spy.mock.calls.length).toBe(afterChild);
	});

	it('leaves a page without parent without a parent attribute', async () => {
		await setup();
		expect(page('opdracht').hasAttribute('parent')).toBe(false);
	});

	it('follows a page a framework shows by removing hidden', async () => {
		await setup();
		page('opdracht').querySelector('nldd-top-title-bar')!.setAttribute('text', 'Opdracht bewerken');
		page('opdracht').hidden = true;
		page('kiezer').hidden = false;
		await waitForUpdate(page('kiezer'));
		expect(bar('kiezer')._backText).toBe('Opdracht bewerken');
	});

	it('names a sheet after the title bar of the step in view', async () => {
		await import('../../navigation/top-title-bar/top-title-bar.js');
		el = await fixture(`<nldd-sheet>${STEPS.replace(/<\/?div>/g, '')}</nldd-sheet>`);
		const sheet = el as HTMLElement & { _resolvedAccessibleLabel: string };
		await waitForUpdate(sheet);
		expect(sheet._resolvedAccessibleLabel).toBe('Opdracht');
		view('kiezer');
		await waitForUpdate(sheet);
		expect(sheet._resolvedAccessibleLabel).toBe('Opdrachtgever kiezen');
	});
});
