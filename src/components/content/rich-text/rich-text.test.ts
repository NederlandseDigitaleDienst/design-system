import { describe, it, expect, afterEach, beforeAll, afterAll } from 'vitest';
import { fixture, cleanup } from '../../../test-utils.js';
// Raw CSS injected for the width-zone grid-column tests below: rich-text is a
// document-level stylesheet and needs the settings tokens to resolve its grid.
import variablesCss from '../../../assets/styles/theme-base.css?raw';
import colorsCss from '../../../assets/styles/colors/accent.generated.css?raw';
import richTextCss from './rich-text.css?raw';
import { hyphenateBodyText, wrapBodyText, wrapCodeText, wrapDisplayText, wrapUiText } from '../../../utilities/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../utilities/text-wrap.fixtures.js';
import './rich-text.js';
import '../../forms/form-actions/form-actions.js';
import '../../actions/button/button.js';

describe('nldd-rich-text', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-rich-text></nldd-rich-text>');
		expect(el).toBeDefined();
		expect(el.tagName.toLowerCase()).toBe('nldd-rich-text');
	});

	it('has no shadow DOM', async () => {
		el = await fixture('<nldd-rich-text></nldd-rich-text>');
		expect(el.shadowRoot).toBeNull();
	});

	it('renders slotted content as light DOM', async () => {
		el = await fixture('<nldd-rich-text><p>Tekst</p></nldd-rich-text>');
		const p = el.querySelector('p');
		expect(p).not.toBeNull();
		expect(p?.textContent).toBe('Tekst');
	});

	it('defaults to snug spacing', async () => {
		el = await fixture('<nldd-rich-text></nldd-rich-text>');
		expect((el as unknown as { spacing: string }).spacing).toBe('snug');
		expect(el.hasAttribute('spacing')).toBe(false);
	});

	it('reflects spacing attribute', async () => {
		el = await fixture('<nldd-rich-text spacing="loose"></nldd-rich-text>');
		expect(el.getAttribute('spacing')).toBe('loose');
	});

	it('defaults to no hyphens', async () => {
		el = await fixture('<nldd-rich-text></nldd-rich-text>');
		expect((el as unknown as { hyphens: boolean }).hyphens).toBe(false);
		expect(el.hasAttribute('hyphens')).toBe(false);
	});

	it('reflects the hyphens attribute', async () => {
		el = await fixture('<nldd-rich-text hyphens></nldd-rich-text>');
		expect((el as unknown as { hyphens: boolean }).hyphens).toBe(true);
		expect(el.hasAttribute('hyphens')).toBe(true);
	});
});

describe('nldd-rich-text width zones', () => {
	let styles: HTMLStyleElement[] = [];
	let wrap: HTMLElement;

	beforeAll(() => {
		styles = [variablesCss, richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (wrap) wrap.remove();
	});

	const place = async (markup: string, id: string): Promise<string> => {
		wrap = document.createElement('div');
		wrap.style.width = '1000px';
		wrap.innerHTML = `<nldd-rich-text>${markup}</nldd-rich-text>`;
		document.body.appendChild(wrap);
		await new Promise((r) => setTimeout(r, 0));
		return getComputedStyle(wrap.querySelector(`#${id}`)!).gridColumn;
	};

	it('places text at the main measure', async () => {
		expect(await place('<p id="x">tekst</p>', 'x')).toBe('main');
	});

	it('places media and tables at the wide accent', async () => {
		expect(await place('<img id="x" src="data:," alt="">', 'x')).toBe('wide');
		wrap.remove();
		expect(await place('<video id="x"></video>', 'x')).toBe('wide');
		wrap.remove();
		expect(await place('<table id="x"><tr><td>x</td></tr></table>', 'x')).toBe('wide');
		wrap.remove();
		expect(await place('<nldd-table id="x"></nldd-table>', 'x')).toBe('wide');
		wrap.remove();
		expect(await place('<nldd-step-bar id="x"></nldd-step-bar>', 'x')).toBe('wide');
	});

	it('places code at the main measure, filling it', async () => {
		expect(await place('<p id="p">tekst</p><pre id="x">code</pre>', 'x')).toBe('main');
		const line = wrap.querySelector('#p')!.getBoundingClientRect().width;
		expect(Math.round(wrap.querySelector('#x')!.getBoundingClientRect().width)).toBe(Math.round(line));
		wrap.remove();
		expect(await place('<nldd-code-viewer id="x"></nldd-code-viewer>', 'x')).toBe('main');
	});

	it('places what needs the room at the full span', async () => {
		for (const tag of ['hr', 'nldd-collection', 'nldd-container']) {
			expect(await place(`<${tag} id="x"></${tag}>`, 'x'), tag).toBe('full');
			wrap.remove();
		}
	});

	it('places every other component at the main measure, never wider than a line', async () => {
		for (const tag of ['nldd-box', 'nldd-card', 'nldd-banner', 'nldd-list', 'nldd-button', 'nldd-some-new-component']) {
			expect(await place(`<${tag} id="x"></${tag}>`, 'x'), tag).toBe('main');
			wrap.remove();
		}
		// A block with more text than a line fits stops at the main measure.
		await place(`<p id="p">tekst</p><div id="x" style="display: block" data-rich-text-width="main">${'Een lange zin die doorloopt. '.repeat(30)}</div><nldd-box id="b">${'Een lange zin die doorloopt. '.repeat(30)}</nldd-box>`, 'x');
		const line = wrap.querySelector('#p')!.getBoundingClientRect().width;
		expect(wrap.querySelector('#b')!.getBoundingClientRect().width).toBeLessThanOrEqual(line + 1);
	});

	it('places nldd-image at the wide accent, like other media', async () => {
		expect(await place('<nldd-image id="x"></nldd-image>', 'x')).toBe('wide');
	});

	it('lets data-rich-text-width override the default per child', async () => {
		expect(await place('<p id="x" data-rich-text-width="full">tekst</p>', 'x')).toBe('full');
		expect(await place('<table id="x" data-rich-text-width="main"><tr><td>x</td></tr></table>', 'x')).toBe('main');
	});

	it('passes a sole plain wrapper div through, so its children keep zones and rhythm', async () => {
		expect(await place('<div id="w"><p id="a">een</p><p id="b">twee</p><table id="t"><tr><td>x</td></tr></table></div>', 'a')).toBe('main');
		expect(getComputedStyle(wrap.querySelector('#w')!).display).toBe('contents');
		expect(getComputedStyle(wrap.querySelector('#t')!).gridColumn).toBe('wide');
		const a = wrap.querySelector('#a')!.getBoundingClientRect();
		const b = wrap.querySelector('#b')!.getBoundingClientRect();
		expect(b.top - a.bottom).toBeGreaterThan(0);
	});

	it('keeps a wrapper that is styled, has a role or has siblings as one block', async () => {
		for (const markup of [
			'<div id="w" class="kader"><p>tekst</p></div>',
			'<div id="w" style="padding: 8px"><p>tekst</p></div>',
			'<div id="w" role="note"><p>tekst</p></div>',
			'<div id="w" data-rich-text-width="wide"><p>tekst</p></div>',
			'<div id="w"><p>tekst</p></div><p>daarna</p>',
		]) {
			await place(markup, 'w');
			expect(getComputedStyle(wrap.querySelector('#w')!).display, markup).toBe('block');
			wrap.remove();
		}
	});
});

describe('nldd-rich-text headings', () => {
	let styles: HTMLStyleElement[] = [];
	let wrap: HTMLElement;

	beforeAll(() => {
		styles = [variablesCss, richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (wrap) wrap.remove();
	});

	const sizes = (width: number) => {
		wrap = document.createElement('div');
		wrap.style.width = `${width}px`;
		wrap.innerHTML = '<nldd-rich-text><h2>Kop</h2><h3>Kop</h3><p>Tekst</p></nldd-rich-text>';
		document.body.append(wrap);
		const size = (selector: string) => getComputedStyle(wrap.querySelector(selector)!).fontSize;
		const result = { h2: size('h2'), h3: size('h3'), p: size('p') };
		wrap.remove();
		return result;
	};

	it('break a word wider than the column instead of overflowing it', () => {
		wrap = document.createElement('div');
		wrap.style.width = '240px';
		wrap.innerHTML = '<nldd-rich-text><h2>Zorgtoeslagverantwoordelijkheid</h2></nldd-rich-text>';
		document.body.append(wrap);
		const heading = wrap.querySelector('h2')!;
		expect(getComputedStyle(heading).overflowWrap).toBe('anywhere');
		expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
	});

	it('keep the size they have on a phone on every width', () => {
		const narrow = sizes(400);
		const wide = sizes(1200);
		expect(wide).toEqual(narrow);
		expect(parseFloat(wide.h2)).toBeGreaterThan(parseFloat(wide.h3));
		expect(parseFloat(wide.h3)).toBeGreaterThan(parseFloat(wide.p));
	});
});

describe('nldd-rich-text color', () => {
	let styles: HTMLStyleElement[] = [];
	let wrap: HTMLElement;

	// A hue no semantic token uses, so an exact-match assertion is meaningful:
	// if the computed color equals this, it can only have come from inheritance.
	const SURFACE_COLOR = 'rgb(255, 0, 255)';

	beforeAll(() => {
		// theme-base.css @imports the generated palette, and raw-injecting it as
		// text neither resolves that import nor applies the rest of the sheet
		// while the unresolvable @import sits at the top — so the light-dark()
		// tokens never resolve. Inject the palette explicitly and drop the
		// @import line so the semantic tokens (e.g. --semantics-content-color)
		// are available for the without-attribute assertions below.
		styles = [colorsCss, variablesCss.replace(/@import[^;]+;/g, ''), richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (wrap) wrap.remove();
	});

	const place = async (attrs: string, markup: string): Promise<HTMLElement> => {
		wrap = document.createElement('div');
		wrap.style.color = SURFACE_COLOR;
		// The bare test document sets no color-scheme, so the light-dark()
		// semantic tokens (e.g. --semantics-content-color) would not resolve and
		// color would fall back to the inherited surface color — pin it to light.
		wrap.style.colorScheme = 'light';
		wrap.innerHTML = `<nldd-rich-text ${attrs}>${markup}</nldd-rich-text>`;
		document.body.appendChild(wrap);
		await new Promise((r) => setTimeout(r, 0));
		return wrap.querySelector('nldd-rich-text')!;
	};

	it('ignores the CSS color around it', async () => {
		const rt = await place('', '<p>tekst</p>');
		expect(getComputedStyle(rt).color).not.toBe(SURFACE_COLOR);
	});

	it('takes the content color its context passes on', async () => {
		const rt = await place('', '<p>tekst</p>');
		wrap.style.setProperty('--context-content-color', SURFACE_COLOR);
		expect(getComputedStyle(rt).color).toBe(SURFACE_COLOR);
	});

	it('ignores a color attribute', async () => {
		const rt = await place('color="inherit"', '<a id="lnk" href="/x">link</a>');
		expect(getComputedStyle(rt).color).not.toBe(SURFACE_COLOR);
		expect(getComputedStyle(rt.querySelector('#lnk')!).color).not.toBe(SURFACE_COLOR);
	});
});

describe('nldd-rich-text code blocks', () => {
	let styles: HTMLStyleElement[] = [];
	let card: HTMLElement;

	beforeAll(() => {
		styles = [colorsCss, variablesCss.replace(/@import[^;]+;/g, ''), richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (card) card.remove();
	});

	// A markdown renderer emits `<pre><code>`, so these guard the pair rather
	// than a bare pre: the frame belongs to the pre, the chip to inline code.
	const render = async (markup: string): Promise<HTMLElement> => {
		card = document.createElement('div');
		card.style.width = '320px';
		card.innerHTML = `<nldd-rich-text>${markup}</nldd-rich-text>`;
		document.body.appendChild(card);
		await new Promise((r) => setTimeout(r, 0));
		return card;
	};

	it('laat het codeblok scrollen in plaats van de kaart op te rekken', async () => {
		await render('<pre><code>een_hele_lange_regel_zonder_spaties_die_ver_voorbij_de_kaartbreedte_loopt()</code></pre>');
		const pre = card.querySelector('pre')!;

		expect(getComputedStyle(pre).overflowX).toBe('auto');
		expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
		// The overflow stays inside the pre: without overflow-x it escaped and
		// stretched every ancestor, which read as a card ignoring its own width.
		expect(card.scrollWidth).toBe(card.clientWidth);
	});

	it('geeft het blok één achtergrond in plaats van een per regel', async () => {
		await render('<pre><code>const a = 1;\nconst b = 2;\nconsole.log(a + b);</code></pre>');
		const pre = card.querySelector('pre')!;
		const code = card.querySelector('pre > code')!;

		const preBackground = getComputedStyle(pre).backgroundColor;
		expect(preBackground).not.toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(code).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(code).padding).toBe('0px');
	});

	it('houdt het blok zichtbaar op een tinted oppervlak', async () => {
		await render('<pre><code>const a = 1;</code></pre>');
		const card = document.querySelector('div[style*="320px"]') as HTMLElement;
		card.style.backgroundColor = getComputedStyle(document.documentElement)
			.getPropertyValue('--semantics-surfaces-tinted-background-color');
		const pre = card.querySelector('pre')!;

		// Same background as the surface it sits on, so only the ring separates
		// the two. Drop it and the block disappears.
		expect(getComputedStyle(pre).backgroundColor).toBe(getComputedStyle(card).backgroundColor);
		expect(getComputedStyle(pre).boxShadow).not.toBe('none');
	});

});

describe('nldd-rich-text with an nldd-image', () => {
	let styles: HTMLStyleElement[] = [];
	let wrap: HTMLElement;

	beforeAll(async () => {
		await import('../image/image.js');
		styles = [variablesCss, richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (wrap) wrap.remove();
	});

	it('keeps the width of the image, and no wider than the column', async () => {
		wrap = document.createElement('div');
		wrap.style.width = '900px';
		const src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"/>')}`;
		wrap.innerHTML = `<nldd-rich-text><nldd-image src="${src}" alt="Foo" width="240" loading="eager"></nldd-image></nldd-rich-text>`;
		document.body.appendChild(wrap);
		const image = wrap.querySelector('nldd-image')! as HTMLElement & { updateComplete: Promise<boolean> };
		await image.updateComplete;
		await image.shadowRoot!.querySelector('img')!.decode();
		expect(image.getBoundingClientRect().width).toBe(240);

		wrap.style.width = '160px';
		expect(image.getBoundingClientRect().width).toBeLessThanOrEqual(160);
	});
});

describe('nldd-rich-text inline content', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const inline = (node: Element) => node.matches(':state(inline-content)');

	it('states bare text and inline elements as direct children', async () => {
		for (const markup of [
			'Een melding van de server.',
			'<strong>Let op:</strong>',
			'<div>U moet <a href="#">inloggen</a>.</div>',
			'<label>Naam</label>',
			'<nldd-icon name="info"></nldd-icon>',
		]) {
			el = await fixture(`<nldd-rich-text>${markup}</nldd-rich-text>`);
			expect(inline(el), markup).toBe(true);
			cleanup(el);
		}
	});

	it('does not state block content, whitespace or inline text inside a paragraph', async () => {
		el = await fixture('<nldd-rich-text>\n\t<p>U moet <strong>nu</strong> inloggen.</p>\n\t<ul><li>Een</li></ul>\n</nldd-rich-text>');
		expect(inline(el)).toBe(false);
	});

	it('follows text that arrives later', async () => {
		el = await fixture('<nldd-rich-text><p>Laden</p></nldd-rich-text>');
		el.replaceChildren('Een melding van de server.');
		await new Promise((r) => setTimeout(r));
		expect(inline(el)).toBe(true);

		(el.firstChild as Text).data = ' ';
		await new Promise((r) => setTimeout(r));
		expect(inline(el)).toBe(false);
	});
});

describe('nldd-rich-text links', () => {
	let styles: HTMLStyleElement[] = [];
	let el: HTMLElement;

	beforeAll(() => {
		styles = [colorsCss, variablesCss, richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => cleanup(el));

	it('takes the link color its surface passes on, and the default blue elsewhere', async () => {
		el = await fixture(
			'<div><nldd-rich-text><p><a href="#">Blauw</a></p></nldd-rich-text>' +
			'<div style="--context-link-color: rgb(255, 255, 255)"><nldd-rich-text><p><a href="#">Wit</a></p></nldd-rich-text></div></div>'
		);
		const [plain, onSurface] = el.querySelectorAll('a');
		expect(getComputedStyle(plain).color).not.toBe('rgb(255, 255, 255)');
		expect(getComputedStyle(onSurface).color).toBe('rgb(255, 255, 255)');
	});
});

describe('nldd-rich-text details', () => {
	let styles: HTMLStyleElement[] = [];
	let el: HTMLElement;

	beforeAll(() => {
		styles = [colorsCss, variablesCss.replace(/@import[^;]+;/g, ''), richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (el) cleanup(el);
	});

	// The default theme has square corners; a radius shows which corners round.
	const render = (html: string) => fixture<HTMLElement>(`<nldd-rich-text style="width: 600px; --primitives-corner-radius-lg: 12px">${html}</nldd-rich-text>`);
	const block = (body = '<p>Inhoud</p>') => `<details><summary>Vraag</summary>${body}</details>`;

	const middle = (rect: DOMRect) => (rect.top + rect.bottom) / 2;
	const metrics = (summary: HTMLElement) => ({
		line: parseFloat(getComputedStyle(summary).lineHeight),
		padding: parseFloat(getComputedStyle(summary).paddingTop),
		icon: parseFloat(getComputedStyle(summary, '::before').width),
	});

	it('draws a summary as a block with a disclosure icon, and no browser marker', async () => {
		el = await render(block());
		const details = el.querySelector('details')!;
		const summary = el.querySelector('summary')!;
		expect(getComputedStyle(details).borderTopLeftRadius).not.toBe('0px');
		expect(getComputedStyle(details).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(summary).display).toBe('block');
		expect(getComputedStyle(summary).listStyleType).toBe('none');
		expect(getComputedStyle(summary).fontWeight).toBe('475');
		expect(parseFloat(getComputedStyle(summary).minHeight)).toBeGreaterThanOrEqual(44);
		expect(getComputedStyle(summary, '::before').position).toBe('absolute');
		expect(getComputedStyle(summary, '::before').rotate).toBe('none');
	});

	it('fills the main column, as the text does', async () => {
		el = await render(`<p>Tekst</p>${block()}`);
		const p = el.querySelector('p')!.getBoundingClientRect();
		const details = el.querySelector('details')!.getBoundingClientRect();
		expect(details.width).toBeCloseTo(p.width, 0);
	});

	it('centers the disclosure icon in a square as high as the bar', async () => {
		el = await render(block());
		const summary = el.querySelector('summary')!;
		const icon = getComputedStyle(summary, '::before');
		const height = summary.getBoundingClientRect().height;
		expect(parseFloat(icon.right)).toBeCloseTo((height - parseFloat(icon.width)) / 2, 0);
		expect(parseFloat(icon.top)).toBeCloseTo((height - parseFloat(icon.height)) / 2, 0);
	});

	it('centers a title of one line in the bar', async () => {
		el = await render('<details><summary><span style="display: inline-block">Vraag</span></summary></details>');
		const summary = el.querySelector('summary')!;
		const line = summary.querySelector('span')!.getBoundingClientRect();
		expect(middle(line)).toBeCloseTo(middle(summary.getBoundingClientRect()), 0);
	});

	it('keeps inline elements in the line of the title', async () => {
		el = await render(`${block()}<details><summary>Vraag over <code>A-1042</code></summary></details>`);
		const [plain, inline] = [...el.querySelectorAll('summary')];
		expect(inline.getBoundingClientRect().height).toBeCloseTo(plain.getBoundingClientRect().height, 0);
	});

	it('grows a title that wraps by its lines only, with the disclosure icon in the middle', async () => {
		el = await render('<details><summary style="width: 200px">Welke stukken horen bij de aanvraag voor dakisolatie?</summary></details>');
		const summary = el.querySelector('summary')!;
		const { line, padding, icon } = metrics(summary);
		const height = summary.getBoundingClientRect().height;
		const lines = Math.round((height - 2 * padding) / line);
		expect(lines).toBeGreaterThanOrEqual(2);
		expect(height).toBeCloseTo(lines * line + 2 * padding, 0);
		expect(parseFloat(getComputedStyle(summary, '::before').top)).toBeCloseTo((height - icon) / 2, 0);
	});

	it('turns the disclosure icon when it opens', async () => {
		el = await render(block());
		const details = el.querySelector('details')!;
		details.open = true;
		expect(getComputedStyle(el.querySelector('summary')!, '::before').rotate).toBe('180deg');
	});

	it('fills the whole bar with the summary, as high as an lg control', async () => {
		el = await render(block());
		const details = el.querySelector('details')!.getBoundingClientRect();
		const summary = el.querySelector('summary')!.getBoundingClientRect();
		expect(summary.height).toBeCloseTo(Math.max(56, metrics(el.querySelector('summary')!).line + 2 * metrics(el.querySelector('summary')!).padding), 0);
		expect(summary.left - details.left).toBeCloseTo(1, 0);
		expect(details.right - summary.right).toBeCloseTo(1, 0);
	});

	it('puts the content of an open block on the base surface, under a line', async () => {
		el = await render('<details><summary>Vraag</summary><p>Inhoud</p></details>');
		const details = el.querySelector('details')!;
		const summary = el.querySelector('summary')!;
		expect(getComputedStyle(summary).boxShadow).not.toContain('0px -1px 0px');
		const closedRoom = summary.clientHeight;
		details.open = true;
		// Opening transitions the height and padding of the content; wait for it.
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(getComputedStyle(summary).boxShadow).toContain('0px -1px 0px');
		// The line takes no room, so the title stays where it was.
		expect(summary.clientHeight).toBe(closedRoom);
		const content = getComputedStyle(details, '::details-content').backgroundColor;
		expect(content).not.toBe(getComputedStyle(details).backgroundColor);
		// The room above the first paragraph is inside the white area, not a tinted strip above it.
		expect(parseFloat(getComputedStyle(el.querySelector('p')!).marginTop)).toBe(0);
		expect(getComputedStyle(details, '::details-content').paddingTop).toBe('12px');
	});

	it('opens and closes with a transition of the content height', async () => {
		el = await render('<details><summary>Vraag</summary><p>Inhoud</p></details>');
		const details = el.querySelector('details')!;
		expect(getComputedStyle(details).getPropertyValue('interpolate-size')).toBe('allow-keywords');
		expect(getComputedStyle(details, '::details-content').transitionProperty).toContain('block-size');
		details.open = true;
		await new Promise((resolve) => setTimeout(resolve, 60));
		const height = parseFloat(getComputedStyle(details, '::details-content').blockSize);
		await new Promise((resolve) => setTimeout(resolve, 400));
		const opened = parseFloat(getComputedStyle(details, '::details-content').blockSize);
		expect(height).toBeGreaterThan(0);
		expect(height).toBeLessThan(opened);
		// Closing keeps the content visible until the height reaches 0.
		details.open = false;
		await new Promise((resolve) => setTimeout(resolve, 60));
		const closing = parseFloat(getComputedStyle(details, '::details-content').blockSize);
		expect(closing).toBeGreaterThan(0);
		expect(closing).toBeLessThan(opened);
		// The bar stays square and keeps its line until the content is gone.
		const summary = el.querySelector('summary')!;
		expect(getComputedStyle(summary).borderBottomLeftRadius).toBe('0px');
		expect(getComputedStyle(summary).boxShadow).toContain('0px -1px 0px');
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(getComputedStyle(summary).borderBottomLeftRadius).not.toBe('0px');
		expect(getComputedStyle(summary).boxShadow).not.toContain('0px -1px 0px');
	});

	it('joins details that follow each other into one block', async () => {
		el = await render(`${block()}${block()}${block()}`);
		const [first, second, third] = Array.from(el.querySelectorAll('details'));
		expect(getComputedStyle(first).borderTopLeftRadius).not.toBe('0px');
		expect(getComputedStyle(first).borderBottomLeftRadius).toBe('0px');
		expect(getComputedStyle(second).borderTopLeftRadius).toBe('0px');
		expect(getComputedStyle(second).borderBottomLeftRadius).toBe('0px');
		expect(getComputedStyle(third).borderTopLeftRadius).toBe('0px');
		expect(getComputedStyle(third).borderBottomLeftRadius).not.toBe('0px');
		// One pixel of overlap, so the two borders draw a single line.
		expect(second.getBoundingClientRect().top).toBeCloseTo(first.getBoundingClientRect().bottom - 1, 0);
	});

	it('keeps a details on its own after a paragraph rounded and spaced', async () => {
		el = await render(`${block()}<p>Tekst</p>${block()}`);
		const [, second] = Array.from(el.querySelectorAll('details'));
		const p = el.querySelector('p')!.getBoundingClientRect();
		expect(getComputedStyle(second).borderTopLeftRadius).not.toBe('0px');
		expect(second.getBoundingClientRect().top).toBeGreaterThan(p.bottom);
	});

	it('lines the content up with the summary text', async () => {
		el = await render('<details open><summary>Vraag</summary><p>Inhoud</p></details>');
		const summary = el.querySelector('summary')!;
		const p = el.querySelector('p')!.getBoundingClientRect();
		const textStart = summary.getBoundingClientRect().left + parseFloat(getComputedStyle(summary).paddingLeft);
		expect(p.left).toBeCloseTo(textStart, 0);
	});
});

// rich-text.css is plain CSS and cannot import the sets of text-wrap.ts, so it
// writes them out. These tests keep both the same.
describe('nldd-rich-text breaking long words', () => {
	let styles: HTMLStyleElement[] = [];
	let wrap: HTMLElement;

	beforeAll(() => {
		styles = [variablesCss, richTextCss].map((css) => {
			const style = document.createElement('style');
			style.textContent = css;
			document.head.appendChild(style);
			return style;
		});
	});

	afterAll(() => {
		styles.forEach((s) => s.remove());
	});

	afterEach(() => {
		if (wrap) wrap.remove();
	});

	const render = (html: string, width = 600): HTMLElement => {
		wrap = document.createElement('div');
		wrap.style.width = `${width}px`;
		wrap.innerHTML = html;
		document.body.append(wrap);
		return wrap;
	};

	const BODY = '<p>Tekst</p><ul><li>Tekst</li></ul><dl><dt>Term</dt><dd>Tekst</dd></dl>';

	it('geeft lopende tekst wrapBodyText', () => {
		render(`<nldd-rich-text>${BODY}</nldd-rich-text>`);
		const expected = wrapOfSets(wrapBodyText);
		for (const tag of ['p', 'li', 'dt', 'dd']) {
			expect(wrapOf(wrap.querySelector(tag)!), tag).toEqual(expected);
		}
	});

	it('geeft lopende tekst met `hyphens` ook hyphenateBodyText', () => {
		render(`<nldd-rich-text hyphens>${BODY}</nldd-rich-text>`);
		const expected = wrapOfSets(wrapBodyText, hyphenateBodyText);
		for (const tag of ['p', 'li', 'dd']) {
			expect(wrapOf(wrap.querySelector(tag)!), tag).toEqual(expected);
		}
	});

	it('geeft koppen wrapDisplayText', () => {
		render('<nldd-rich-text><h1>Kop</h1><h2>Kop</h2><h3>Kop</h3><h4>Kop</h4><h5>Kop</h5><h6>Kop</h6></nldd-rich-text>');
		const expected = wrapOfSets(wrapDisplayText);
		for (const tag of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
			expect(wrapOf(wrap.querySelector(tag)!), tag).toEqual(expected);
		}
	});

	it('geeft de summary van een details wrapUiText', () => {
		render('<nldd-rich-text><details><summary>Vraag</summary><p>Antwoord</p></details></nldd-rich-text>');
		expect(wrapOf(wrap.querySelector('summary')!)).toEqual(wrapOfSets(wrapUiText));
	});

	it('houdt een citaat driekwart regel van de streep, zoals nldd-blockquote, en rechts niets', () => {
		for (const width of [400, 800]) {
			render('<nldd-rich-text><blockquote><p>Citaat</p></blockquote></nldd-rich-text>', width);
			const style = getComputedStyle(wrap.querySelector('blockquote')!);
			expect(parseFloat(style.paddingLeft)).toBeCloseTo(parseFloat(style.lineHeight) * 0.75, 1);
			expect(style.paddingRight).toBe('0px');
			wrap.remove();
		}
	});

	it('geeft een citaat wrapDisplayText, zoals nldd-blockquote', () => {
		render('<nldd-rich-text><blockquote><p>Citaat</p></blockquote></nldd-rich-text>');
		expect(wrapOf(wrap.querySelector('blockquote > p')!)).toEqual(wrapOfSets(wrapDisplayText));
	});

	it('geeft inline code wrapCodeText, ook in een kop en met hyphens', () => {
		render('<nldd-rich-text hyphens><p><code>a</code></p><dl><dt>Veld</dt><dd><code>b</code></dd></dl><h2>Zet <code>c</code></h2><table><tbody><tr><td><code>d</code></td></tr></tbody></table></nldd-rich-text>');
		const codeWrap = (w: Record<string, string>) => ({ 'overflow-wrap': w['overflow-wrap'], hyphens: w.hyphens });
		const expected = codeWrap(wrapOfSets(wrapCodeText));
		for (const code of wrap.querySelectorAll('code')) {
			expect(codeWrap(wrapOf(code)), code.textContent!).toEqual(expected);
		}
	});

	it('zet de eerste regel van elke cel in een rij op één lijn', () => {
		render('<nldd-rich-text><table><tbody><tr><td><code>backdrop-filter</code></td><td>Kort</td><td>Een lange beschrijving die over meer regels loopt in een smalle kolom, zodat de rij hoger wordt dan een regel.</td></tr></tbody></table></nldd-rich-text>', 320);
		const first = (td: Element) => {
			const range = document.createRange();
			range.selectNodeContents(td);
			return range.getClientRects()[0].bottom;
		};
		// The bottom of the first line of each cell: text and code on one line.
		const [code, short, long] = [...wrap.querySelectorAll('td')].map(first);
		expect(Math.abs(short - long)).toBeLessThan(2);
		expect(Math.abs(code - short)).toBeLessThan(4);
	});

	it('zet een kop van één regel in het midden van de rij', () => {
		render('<nldd-rich-text><table><thead><tr><th>Feature</th><th>Waar</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table></nldd-rich-text>');
		for (const cell of wrap.querySelectorAll('th, td')) {
			const range = document.createRange();
			range.selectNodeContents(cell);
			const text = range.getBoundingClientRect();
			const box = cell.getBoundingClientRect();
			const border = parseFloat(getComputedStyle(cell).borderBottomWidth);
			expect(Math.abs((text.top - box.top) - (box.bottom - border - text.bottom)), cell.textContent!).toBeLessThan(2);
		}
	});

	// Code broke between any two characters, so beside a URL that cannot break,
	// the table gave the code column a single character: a-r-i-a on 25 lines.
	it('breekt code in een tabelcel bij zijn streepjes, niet letter voor letter', () => {
		const url = 'https://design.digitaledienst.overheid.nl/handleidingen/browserondersteuning/';
		render(`<nldd-rich-text><table><tbody><tr><td><code>aria-attribute-reflection</code></td><td>${url}</td></tr></tbody></table></nldd-rich-text>`);
		// One box per line: `aria-` / `attribute-` / `reflection`.
		expect(wrap.querySelector('code')!.getClientRects().length).toBeLessThanOrEqual(3);
	});

	// #425: a hash in a dd ran out of the column; its grid column kept the
	// width of the longest word.
	it('houdt een hash in een dd binnen een smalle kolom', () => {
		render('<nldd-rich-text><dl><dt>Controlegetal</dt><dd>9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</dd></dl></nldd-rich-text>', 200);
		const dd = wrap.querySelector('dd')!;
		expect(dd.getBoundingClientRect().right).toBeLessThanOrEqual(wrap.getBoundingClientRect().right + 1);
		expect(dd.scrollWidth).toBeLessThanOrEqual(dd.clientWidth);
	});

	it('houdt code in een dd binnen een smalle kolom', () => {
		render('<nldd-rich-text><dl><dt>Veld</dt><dd><code>type_spec.precision_and_scale</code></dd></dl></nldd-rich-text>', 160);
		const dd = wrap.querySelector('dd')!;
		expect(dd.scrollWidth).toBeLessThanOrEqual(dd.clientWidth);
	});

	it('geeft tabelcellen wrapBodyText, en een td met `hyphens` ook hyphenateBodyText', () => {
		render('<nldd-rich-text hyphens><table><tr><th>Kop</th><td>Tekst</td></tr></table></nldd-rich-text>');
		expect(wrapOf(wrap.querySelector('th')!)).toEqual(wrapOfSets(wrapBodyText));
		expect(wrapOf(wrap.querySelector('td')!)).toEqual(wrapOfSets(wrapBodyText, hyphenateBodyText));
	});

	const URL_TABLE = '<nldd-rich-text><table><thead><tr><th>Dataset</th><th>Endpoint</th><th>Formaat</th><th>Licentie</th><th>Bijgewerkt</th></tr></thead><tbody><tr><td>Gemeentegrenzen</td><td>https://api.example.nl/v1/datasets/gemeentegrenzen/features</td><td>GeoJSON</td><td>CC0</td><td>2026-11-01</td></tr></tbody></table></nldd-rich-text>';

	// #433: from a container of 641px the table switched to display: table and
	// ran out of its box instead of scrolling.
	it.each([360, 720])('laat een te brede tabel op %ipx binnen zijn kader scrollen', (width) => {
		render(URL_TABLE, width);
		const table = wrap.querySelector('table')!;
		expect(table.getBoundingClientRect().right).toBeLessThanOrEqual(wrap.getBoundingClientRect().right + 1);
		expect(table.scrollWidth).toBeGreaterThan(table.clientWidth);
	});

	const LONG_CELL = '<td>Een toelichting van een paar zinnen, zodat de cel over meer regels loopt. Daarna volgt nog een zin.</td>';

	it('houdt een kolom van een tabel op minstens 120px en scrolt dan', () => {
		render(`<nldd-rich-text><table><tbody><tr>${LONG_CELL.repeat(4)}</tr></tbody></table></nldd-rich-text>`, 343);
		const table = wrap.querySelector('table')!;
		for (const cell of wrap.querySelectorAll('td')) {
			expect(cell.getBoundingClientRect().width).toBeCloseTo(120, 0);
		}
		expect(table.scrollWidth).toBeGreaterThan(table.clientWidth);
	});

	it('houdt ook een kolom met korte waarden op 120px', () => {
		render(`<nldd-rich-text><table><thead><tr><th>Nr</th><th>Wat</th></tr></thead><tbody><tr><td>1</td>${LONG_CELL}</tr></tbody></table></nldd-rich-text>`, 343);
		const table = wrap.querySelector('table')!;
		expect(wrap.querySelector('th')!.getBoundingClientRect().width).toBeCloseTo(120, 0);
		expect(table.scrollWidth).toBeLessThanOrEqual(table.clientWidth);
	});

	// #487: every cell kept 160px, so two short columns scrolled on a phone.
	it('past een tabel met twee korte kolommen op 288px', () => {
		render('<nldd-rich-text><table><thead><tr><th>Component</th><th>Doel</th></tr></thead><tbody><tr><td><code>nldd-notification</code></td><td>Meldt iets kort aan de gebruiker</td></tr><tr><td><code>nldd-banner</code></td><td>Een bericht over de hele pagina</td></tr></tbody></table></nldd-rich-text>', 288);
		const table = wrap.querySelector('table')!;
		expect(table.scrollWidth).toBeLessThanOrEqual(table.clientWidth);
	});

	it('sluit een smalle tabel om zijn inhoud', () => {
		render('<nldd-rich-text><table><tr><th>Aanvraag</th><td>A-1042</td></tr></table></nldd-rich-text>', 720);
		expect(wrap.querySelector('table')!.getBoundingClientRect().width).toBeLessThan(400);
	});

	it('laat een dd ook naast zijn dt binnen de kolom', () => {
		render('<nldd-rich-text><dl><dt>Controlegetal</dt><dd>9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</dd></dl></nldd-rich-text>', 720);
		const dd = wrap.querySelector('dd')!;
		expect(getComputedStyle(wrap.querySelector('dl')!).gridTemplateColumns.split(' ')).toHaveLength(2);
		expect(dd.getBoundingClientRect().right).toBeLessThanOrEqual(wrap.getBoundingClientRect().right + 1);
	});

	it('is met width="fit-content" zo breed als zijn tekst, en niet breder dan zijn ouder', () => {
		const width = (html: string) => {
			render(`<div style="display: flex"><div style="min-width: 0"><nldd-rich-text width="fit-content">${html}</nldd-rich-text></div></div>`, 600);
			return wrap.querySelector('nldd-rich-text')!.getBoundingClientRect().width;
		};
		expect(width('<p>Hoi!</p>')).toBeLessThan(60);
		expect(width('<div><p>Hoi!</p></div>')).toBeLessThan(60);
		expect(width('<ul><li>Offerte</li></ul>')).toBeLessThan(150);
		expect(width(`<p>${'Een zin van gewone lengte. '.repeat(8)}</p>`)).toBeCloseTo(600, 0);
		expect(width(`<pre><code>${'const naam = 1; '.repeat(12)}</code></pre>`)).toBeCloseTo(600, 0);
		expect(width('<dl><dt>Status</dt><dd>Open</dd></dl>')).toBeLessThan(120);
		expect(getComputedStyle(wrap.querySelector('dl')!).gridTemplateColumns.split(' ')).toHaveLength(1);
	});

	it('houdt met width="fit-content" de volle breedte om een component dat zichzelf meet', () => {
		render('<nldd-rich-text width="fit-content"><p>Hoi!</p><nldd-table></nldd-table></nldd-rich-text>', 600);
		expect(wrap.querySelector('nldd-rich-text')!.getBoundingClientRect().width).toBeCloseTo(600, 0);
		render('<nldd-rich-text width="fit-content"><p>Hoi!</p><nldd-form-actions><nldd-button text="Opslaan"></nldd-button></nldd-form-actions></nldd-rich-text>', 600);
		expect(wrap.querySelector('nldd-rich-text')!.getBoundingClientRect().width).toBeCloseTo(600, 0);
	});
});
