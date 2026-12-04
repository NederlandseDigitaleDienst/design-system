import { describe, it, expect, afterEach, beforeAll, afterAll } from 'vitest';
import { fixture, cleanup } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDAccordion } from './accordion.js';
import type { NLDDAccordionItem } from './accordion-item.js';
import './accordion.js';
import './accordion-item.js';
import { wrapUiText } from '../../../assets/styles/text-wrap.js';
import { wrapOf, wrapOfSets } from '../../../assets/styles/text-wrap.fixtures.js';

const items = (count: number, open: number[] = []) => Array.from({ length: count }, (_, index) => `
	<nldd-accordion-item text="Vraag ${index + 1}"${open.includes(index) ? ' open' : ''}><p>Antwoord</p></nldd-accordion-item>
`).join('');

describe('nldd-accordion', () => {
	let el: NLDDAccordion;
	let removeTokens: () => void;

	beforeAll(() => {
		removeTokens = loadTokens();
	});

	afterAll(() => removeTokens());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const all = () => Array.from(el.querySelectorAll('nldd-accordion-item')) as NLDDAccordionItem[];
	const details = (item: NLDDAccordionItem) => item.shadowRoot!.querySelector('details')!;
	const summary = (item: NLDDAccordionItem) => item.shadowRoot!.querySelector('summary')!;
	const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

	it('renders without errors', async () => {
		el = await fixture(`<nldd-accordion>${items(2)}</nldd-accordion>`);
		expect(el.shadowRoot).not.toBeNull();
		expect(all()[0].shadowRoot).not.toBeNull();
	});

	it('builds each item on a native details that starts closed', async () => {
		el = await fixture(`<nldd-accordion>${items(2, [1])}</nldd-accordion>`);
		const [first, second] = all();
		expect(details(first).open).toBe(false);
		expect(details(second).open).toBe(true);
		expect(summary(first).textContent).toContain('Vraag 1');
	});

	it('keeps open in step with a click on the title and fires toggle', async () => {
		el = await fixture(`<nldd-accordion>${items(1)}</nldd-accordion>`);
		const [item] = all();
		let toggles = 0;
		item.addEventListener('toggle', () => toggles++);
		summary(item).click();
		await settle();
		await item.updateComplete;
		expect(item.open).toBe(true);
		expect(item.hasAttribute('open')).toBe(true);
		expect(toggles).toBe(1);
	});

	it('lets several items be open without exclusive', async () => {
		el = await fixture(`<nldd-accordion>${items(2)}</nldd-accordion>`);
		const [first, second] = all();
		summary(first).click();
		summary(second).click();
		await settle();
		expect(first.open).toBe(true);
		expect(second.open).toBe(true);
	});

	it('closes the other item with exclusive, also when opened from the property', async () => {
		el = await fixture(`<nldd-accordion exclusive>${items(3)}</nldd-accordion>`);
		const [first, second, third] = all();
		summary(first).click();
		await settle();
		summary(second).click();
		await settle();
		expect(first.open).toBe(false);
		expect(second.open).toBe(true);
		third.open = true;
		await third.updateComplete;
		await settle();
		expect(second.open).toBe(false);
		expect(third.open).toBe(true);
	});

	it('keeps only the first open item with exclusive, as details sharing a name do', async () => {
		el = await fixture(`<nldd-accordion exclusive>${items(3, [1, 2])}</nldd-accordion>`);
		const [, second, third] = all();
		expect(second.open).toBe(true);
		expect(third.open).toBe(false);
	});

	it('closes an open item added later with exclusive, so the one already open stays', async () => {
		el = await fixture(`<nldd-accordion exclusive>${items(2, [0])}</nldd-accordion>`);
		el.insertAdjacentHTML('beforeend', items(1, [0]));
		await new Promise((resolve) => setTimeout(resolve, 50));
		const [first, , added] = all();
		expect(first.open).toBe(true);
		expect(added.open).toBe(false);
		expect(details(added).open).toBe(false);
	});

	it('leaves the items of a nested accordion alone', async () => {
		el = await fixture(`
			<nldd-accordion exclusive>
				<nldd-accordion-item text="Buiten" open>
					<nldd-accordion exclusive>${items(1)}</nldd-accordion>
				</nldd-accordion-item>
			</nldd-accordion>
		`);
		const [outer, inner] = all();
		summary(inner).click();
		await settle();
		expect(inner.open).toBe(true);
		expect(outer.open).toBe(true);
	});

	it('joins the items into one block, with a line between them', async () => {
		// The default theme has square corners; a radius shows which corners round.
		el = await fixture(`<nldd-accordion style="--primitives-corner-radius-lg: 12px">${items(2)}</nldd-accordion>`);
		const [first, second] = all();
		expect(getComputedStyle(details(first)).borderTopStyle).toBe('none');
		expect(getComputedStyle(details(second)).borderTopStyle).toBe('solid');
		expect(getComputedStyle(summary(first)).borderTopLeftRadius).not.toBe('0px');
		expect(getComputedStyle(summary(second)).borderTopLeftRadius).toBe('0px');
		expect(getComputedStyle(summary(second)).borderBottomLeftRadius).not.toBe('0px');
	});

	it('paints nothing square over the rounded corners of the block', async () => {
		el = await fixture(`<nldd-accordion>${items(2, [1])}</nldd-accordion>`);
		for (const item of all()) {
			expect(getComputedStyle(details(item)).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		}
	});

	it('makes the title bar as high as a control', async () => {
		el = await fixture(`<nldd-accordion>${items(1)}</nldd-accordion>`);
		const bar = summary(all()[0]);
		const style = getComputedStyle(bar);
		expect(bar.getBoundingClientRect().height).toBeCloseTo(Math.max(56, parseFloat(style.lineHeight) + 2 * parseFloat(style.paddingTop)), 0);
	});

	it('centers a title of one line, grows a title that wraps by its lines only, and centers the icon beside it', async () => {
		el = await fixture(`<nldd-accordion style="width: 220px">
			<nldd-accordion-item text="Vraag"></nldd-accordion-item>
			<nldd-accordion-item text="Welke stukken horen bij de aanvraag voor dakisolatie?"></nldd-accordion-item>
		</nldd-accordion>`);
		const [short, long] = all();
		const part = (item: NLDDAccordionItem, name: string) => item.shadowRoot!.querySelector(`.accordion-item__${name}`)!.getBoundingClientRect();
		const middle = (rect: DOMRect) => (rect.top + rect.bottom) / 2;
		expect(middle(part(short, 'title'))).toBeCloseTo(middle(summary(short).getBoundingClientRect()), 0);
		const line = parseFloat(getComputedStyle(summary(long)).lineHeight);
		const padding = parseFloat(getComputedStyle(summary(long)).paddingTop);
		const height = summary(long).getBoundingClientRect().height;
		const lines = Math.round((height - 2 * padding) / line);
		expect(lines).toBeGreaterThanOrEqual(2);
		expect(height).toBeCloseTo(lines * line + 2 * padding, 0);
		expect(middle(part(long, 'disclosure-icon'))).toBeCloseTo(middle(part(long, 'title')), 0);
		expect(middle(part(short, 'disclosure-icon'))).toBeCloseTo(middle(summary(short).getBoundingClientRect()), 0);
	});
});

describe('nldd-accordion-item – breaking long words', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	it('gives the title wrapUiText', async () => {
		el = await fixture('<nldd-accordion><nldd-accordion-item text="Vraag"><p>Antwoord</p></nldd-accordion-item></nldd-accordion>');
		const item = el.querySelector('nldd-accordion-item')!;
		await item.updateComplete;
		expect(wrapOf(item.shadowRoot!.querySelector('.accordion-item__title')!)).toEqual(wrapOfSets(wrapUiText));
	});
});
