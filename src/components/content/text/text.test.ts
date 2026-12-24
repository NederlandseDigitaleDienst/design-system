import { describe, it, expect, afterEach, beforeAll, afterAll, beforeEach } from 'vitest';
// The token the measure comes from lives there, not in the test environment.
import '../../../assets/styles/variables.css';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './text.js';
import '../title/title.js';
import '../rich-text/rich-text.js';
import richTextCss from '../rich-text/rich-text.css?raw';
import textCss from './text.css?raw';
import { wrapCodeText } from '../../../assets/styles/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../assets/styles/text-wrap.fixtures.js';

const withTextCss = (): (() => void) => {
	const style = document.createElement('style');
	style.textContent = textCss;
	document.head.append(style);
	return () => style.remove();
};

describe('nldd-text', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-text text="Tekst"></nldd-text>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	// The defaults are the ones the tokens already call default, so writing them
	// out would put attributes on every element that say nothing.
	it('reflecteert de standaardwaarden niet als attribuut', async () => {
		el = await fixture('<nldd-text text="Tekst"></nldd-text>');
		await waitForUpdate(el);
		expect(el.hasAttribute('text')).toBe(true);
		expect(el.hasAttribute('size')).toBe(false);
		expect(el.hasAttribute('weight')).toBe(false);
		expect(el.hasAttribute('line-height')).toBe(false);
		expect(el.hasAttribute('color')).toBe(false);
		expect(el.hasAttribute('horizontal-alignment')).toBe(false);
	});

	it('reflecteert wat je wel zet', async () => {
		el = await fixture(
			'<nldd-text size="lg" weight="bold" line-height="loose" color="secondary" horizontal-alignment="center" text="Tekst"></nldd-text>',
		);
		await waitForUpdate(el);
		const text = el as HTMLElement & {
			size: string;
			weight: string;
			lineHeight: string;
			color: string;
			horizontalAlignment: string;
		};
		expect(text.size).toBe('lg');
		expect(text.weight).toBe('bold');
		expect(text.lineHeight).toBe('loose');
		expect(text.color).toBe('secondary');
		expect(text.horizontalAlignment).toBe('center');
	});

	describe('alignment', () => {
		/** The sides of the block and of its words, measured in a wide box. */
		const sides = async (attributes: string, style = '', content = 'Kort') => {
			const wide = await fixture<HTMLElement>(`<div style="width: 1000px; ${style}"><nldd-text style="max-width: 400px" ${attributes}><span>${content}</span></nldd-text></div>`);
			el = wide;
			await waitForUpdate(wide.querySelector('nldd-text')!);
			const outer = wide.getBoundingClientRect();
			const range = document.createRange();
			range.selectNodeContents(wide.querySelector('span')!);
			const words = [...range.getClientRects()].at(-1)!;
			const block = wide.querySelector('nldd-text')!.getBoundingClientRect();
			const round = ({ left, right }: DOMRect) => [Math.round(left - outer.left), Math.round(outer.right - right)];
			const found = { block: round(block), words: round(words) };
			cleanup(wide);
			return found;
		};
		const long = 'Een langere tekst die over meer regels loopt. '.repeat(4);

		it('moves the block, also past its max-width and in a flex or grid box', async () => {
			for (const style of ['', 'display: flex; flex-direction: column', 'display: grid', 'display: flex']) {
				for (const content of ['Kort', long]) {
					const { block, words } = await sides('horizontal-alignment="center"', style, content);
					expect(Math.abs(block[0] - block[1]), `${style} ${content.length}`).toBeLessThanOrEqual(1);
					expect(Math.abs(words[0] - words[1]), `${style} ${content.length}`).toBeLessThanOrEqual(8);
					const right = await sides('horizontal-alignment="right"', style, content);
					expect(right.block[1]).toBe(0);
					expect((await sides('', style, content)).block[0]).toBe(0);
				}
			}
		});

		it('aligns the lines by `text-align` when it has one', async () => {
			// In the center, with every line from the left edge of the block.
			const centered = await sides('horizontal-alignment="center" text-align="left"', '', long);
			expect(Math.abs(centered.block[0] - centered.block[1])).toBeLessThanOrEqual(1);
			expect(centered.words[0]).toBe(centered.block[0]);
			// At the left, with the words in the middle of the block.
			const { block, words } = await sides('text-align="center"');
			expect(block[0]).toBe(0);
			expect(Math.abs(words[0] - (400 - (1000 - words[1])))).toBeLessThanOrEqual(2);
		});
	});

	it('draws `text` as a paragraph', async () => {
		el = await fixture('<nldd-text text="Toegewezen aan Yara"></nldd-text>');
		await waitForUpdate(el);
		const p = el.shadowRoot!.querySelector('p.text')!;
		expect(p.textContent).toBe('Toegewezen aan Yara');
		expect(getComputedStyle(p).marginBlockStart).toBe('0px');
	});

	it('lets a paragraph in the slot win over `text`', async () => {
		el = await fixture('<nldd-text text="Attribuut"><p>Toegewezen aan <strong>Yara</strong></p></nldd-text>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('p.text')).toBeNull();
		const p = el.querySelector('p')!;
		expect(getComputedStyle(p).marginBlockStart).toBe('0px');
		expect(getComputedStyle(p).fontSize).toBe(getComputedStyle(el).fontSize);
	});

	it('draws `text` again when the slot empties', async () => {
		el = await fixture('<nldd-text text="Attribuut"><span>100</span></nldd-text>');
		await waitForUpdate(el);
		el.querySelector('span')!.remove();
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('p.text')?.textContent).toBe('Attribuut');
	});

	it('a line stops at the measure, the same characters at every size', async () => {
		el = await fixture('<div style="width: 2000px"><nldd-text text="Een regel"></nldd-text><nldd-text size="sm" text="Een regel"></nldd-text></div>');
		await waitForUpdate(el);
		const [md, sm] = Array.from(el.querySelectorAll('nldd-text'));
		// 40em against the size each one sets, so the px differ and the em do not.
		expect(Math.round(md.getBoundingClientRect().width)).toBe(720);
		expect(Math.round(sm.getBoundingClientRect().width)).toBe(640);
	});


	it('styles inline elements like nldd-rich-text, with text.css', async () => {
		const remove = withTextCss();
		el = await fixture('<nldd-text><p>Zet <code>no-picker</code>, lees <a href="#x">de voorwaarden</a> en let op <mark>dit</mark> en <em>dat</em>.</p></nldd-text>');
		await waitForUpdate(el);
		const code = getComputedStyle(el.querySelector('code')!);
		expect(code.fontFamily).toMatch(/mono/i);
		expect(code.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(el.querySelector('mark')!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(getComputedStyle(el.querySelector('a')!).textDecorationLine).toBe('underline');
		expect(getComputedStyle(el.querySelector('em')!).fontStyle).toBe('italic');
		remove();
	});
});

// nldd-text promises its inline elements look as they do in nldd-rich-text.
// The two are written apart (a document stylesheet against ::slotted), so this
// renders the same line in both and compares what the browser computes.
describe('nldd-text – inline elements match nldd-rich-text', () => {
	const line = `Aanvraag <strong>A-1042</strong> is <em>in behandeling</em>. Zet <code>no-picker</code>,
		lees <a href="#">de voorwaarden</a>, let op <mark>de datum</mark>, <q>citaat</q>,
		<a href="#" data-mention>Anouk de Vries</a> en <span data-mention>Bram Jansen</span>.`;
	const elements = ['strong', 'em', 'code', 'a:not([data-mention])', 'mark', 'q', 'a[data-mention]', 'span[data-mention]'];
	const properties = [
		'color', 'font-family', 'font-size', 'font-weight', 'font-style',
		'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
		'border-top-left-radius', 'box-shadow', 'background-color',
		'text-decoration-line', 'text-underline-offset', 'white-space', 'cursor',
	];
	const pseudoProperties = ['content', 'width', 'height', 'mask-image', 'background-color'];

	let style: HTMLStyleElement;
	let removeTextCss: () => void;
	let rich: HTMLElement;
	let text: HTMLElement;

	beforeAll(async () => {
		style = document.createElement('style');
		style.textContent = richTextCss;
		document.head.append(style);
		removeTextCss = withTextCss();
		rich = await fixture(`<nldd-rich-text><p>${line}</p></nldd-rich-text>`);
		text = await fixture(`<nldd-text><p>${line}</p></nldd-text>`);
	});

	afterAll(() => {
		cleanup(rich);
		cleanup(text);
		style.remove();
		removeTextCss();
	});

	it.each(elements)('%s', (selector) => {
		const a = rich.querySelector(selector)!;
		const b = text.querySelector(selector)!;
		for (const property of properties) {
			expect([property, getComputedStyle(b).getPropertyValue(property)])
				.toEqual([property, getComputedStyle(a).getPropertyValue(property)]);
		}
		for (const pseudo of ['::before', '::after']) {
			for (const property of pseudoProperties) {
				expect([pseudo, property, getComputedStyle(b, pseudo).getPropertyValue(property)])
					.toEqual([pseudo, property, getComputedStyle(a, pseudo).getPropertyValue(property)]);
			}
		}
	});
});

describe('nldd-text – display sizes and custom size', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeEach(() => {
		removeTokens = loadTokens();
	});

	afterEach(() => {
		if (el) cleanup(el);
		removeTokens();
	});

	const text = async (attrs: string): Promise<HTMLElement> => {
		el = await fixture(`<nldd-text ${attrs} text="240"></nldd-text>`);
		await waitForUpdate(el);
		return el;
	};

	const titleStyle = async (size: number) => {
		const title = await fixture<HTMLElement>(`<nldd-title size="display-${size}" text="240" heading-level="2"></nldd-title>`);
		const style = getComputedStyle(title.shadowRoot!.querySelector('.title__text')!);
		const result = { fontSize: style.fontSize, fontWeight: style.fontWeight, fontFamily: style.fontFamily, lineHeight: style.lineHeight };
		cleanup(title);
		return result;
	};

	it.each([1, 3, 6])('takes the typography of title size %i at the same display size', async (size) => {
		const title = await titleStyle(size);
		await text(`size="display-${size}"`);
		const { fontSize, fontWeight, fontFamily, lineHeight } = getComputedStyle(el);
		expect({ fontSize, fontWeight, fontFamily, lineHeight }).toEqual(title);
	});

	it('leaves weight and line-height to the display size', async () => {
		await text('size="display-1"');
		const own = getComputedStyle(el).fontWeight;
		cleanup(el);
		await text('size="display-1" weight="regular" line-height="loose"');
		expect(getComputedStyle(el).fontWeight).toBe(own);
	});

	it('writes each breakpoint value into its own variable', async () => {
		await text('sm-custom-size="120px" md-custom-size="160px" lg-custom-size="200px"');
		expect(el.style.getPropertyValue('--_text-sm-custom-size')).toBe('120px');
		expect(el.style.getPropertyValue('--_text-md-custom-size')).toBe('160px');
		expect(el.style.getPropertyValue('--_text-lg-custom-size')).toBe('200px');
	});

	it('grows past display-1 with the typography of display-1', async () => {
		const display1 = await titleStyle(1);
		await text('sm-custom-size="200px" md-custom-size="200px" lg-custom-size="200px"');
		const style = getComputedStyle(el);
		expect(style.fontSize).toBe('200px');
		expect(style.fontWeight).toBe(display1.fontWeight);
		expect(style.fontFamily).toBe(display1.fontFamily);
	});

	it('never goes below display-1', async () => {
		const display1 = await titleStyle(1);
		await text('sm-custom-size="10px" md-custom-size="10px" lg-custom-size="10px"');
		expect(getComputedStyle(el).fontSize).toBe(display1.fontSize);
		expect(el.matches(':state(custom-size-below-floor)')).toBe(true);
	});

	it('keeps its size for a value that is not a length', async () => {
		await text('lg-custom-size="huge"');
		expect(el.hasAttribute('data-lg-custom-size')).toBe(false);
		expect(el.matches(':state(invalid-custom-size)')).toBe(true);
	});
});

describe('nldd-text – breaking long words', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const rightOfText = (node: Node): number => {
		const range = document.createRange();
		range.selectNodeContents(node);
		return Math.max(...[...range.getClientRects()].map((r) => r.right));
	};

	// A Dutch compound wider than a narrow box used to run out of it (#473).
	it('breekt een woord dat breder is dan het vak, in elke gewone maat', async () => {
		for (const size of ['xxs', 'xs', 'sm', 'md', 'lg']) {
			el = await fixture(`<nldd-text size="${size}" style="width: 120px"><p>Arbeidsongeschiktheidsverzekering</p></nldd-text>`);
			await waitForUpdate(el);
			const p = el.querySelector('p')!;
			expect(rightOfText(p.firstChild!), size).toBeLessThanOrEqual(el.getBoundingClientRect().right + 1);
			cleanup(el);
		}
		el = undefined as unknown as HTMLElement;
	});

	// break-word, not anywhere: the minimum width stays the longest word, so a
	// box that sizes to its content does not shrink the text to one letter.
	it('houdt het langste woord als minimale breedte', async () => {
		el = await fixture('<nldd-text style="width: min-content"><p>Aanvraag indienen</p></nldd-text>');
		await waitForUpdate(el);
		const p = el.querySelector('p')!;
		expect(getComputedStyle(p).overflowWrap).toBe('break-word');
		expect(p.getClientRects().length).toBeGreaterThan(0);
		const range = document.createRange();
		range.selectNodeContents(p.firstChild!);
		const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
		expect(lines).toBe(2);
	});

	it('breekt alleen op lettergrepen met `hyphens`', async () => {
		el = await fixture('<nldd-text><p>Tekst</p></nldd-text>');
		await waitForUpdate(el);
		expect(getComputedStyle(el.querySelector('p')!).hyphens).toBe('manual');

		el.setAttribute('hyphens', '');
		await waitForUpdate(el);
		expect((el as HTMLElement & { hyphens: boolean }).hyphens).toBe(true);
		expect(getComputedStyle(el.querySelector('p')!).hyphens).toBe('auto');
	});

	it('breekt een display-maat altijd op lettergrepen, met anywhere als vangnet', async () => {
		el = await fixture('<nldd-text size="display-1"><p>Arbeidsongeschiktheid</p></nldd-text>');
		await waitForUpdate(el);
		const style = getComputedStyle(el.querySelector('p')!);
		expect(style.hyphens).toBe('auto');
		expect(style.overflowWrap).toBe('anywhere');
	});
});

describe('nldd-text – horizontal-alignment in a narrow parent', () => {
	it.each(['block', 'flex'])('stays within its parent with a word that is longer: %s', async (display) => {
		for (const alignment of ['center', 'right']) {
			const parent = await fixture<HTMLElement>(`<div style="display: ${display}; flex-direction: column; width: 200px;"><nldd-text horizontal-alignment="${alignment}" text="Mail naar vergunningverleningenhandhaving@voorbeeldorganisatie.nl"></nldd-text></div>`);
			await waitForUpdate(parent.firstElementChild as HTMLElement);
			expect(parent.scrollWidth, alignment).toBe(200);
			cleanup(parent);
		}
	});
});

// text.css is plain CSS and cannot import the sets of text-wrap.ts.
describe('nldd-text – inline code follows wrapCodeText', () => {
	let el: HTMLElement;
	let removeCss: () => void;

	beforeAll(() => {
		removeCss = withTextCss();
	});

	afterAll(() => {
		removeCss();
	});

	afterEach(() => {
		if (el) cleanup(el);
	});

	/** What wrapCodeText decides; the rest inherits from the text around the code. */
	const codeWrap = (wrap: Record<string, string>) => ({ 'overflow-wrap': wrap['overflow-wrap'], hyphens: wrap.hyphens });

	it('geeft een code in het slot wrapCodeText', async () => {
		el = await fixture('<nldd-text><p>Zet <code>type_spec.precision</code> op de kolom.</p></nldd-text>');
		await waitForUpdate(el);
		expect(codeWrap(wrapOf(el.querySelector('code')!))).toEqual(codeWrap(wrapOfSets(wrapCodeText)));
	});

	it('breekt code niet op lettergrepen, ook met hyphens', async () => {
		el = await fixture('<nldd-text hyphens><p>Zet <code>aria-attribute-reflection</code> aan.</p></nldd-text>');
		await waitForUpdate(el);
		expect(getComputedStyle(el.querySelector('p')!).hyphens).toBe('auto');
		expect(getComputedStyle(el.querySelector('code')!).hyphens).toBe('manual');
	});
});
