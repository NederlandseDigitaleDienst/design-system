import { describe, it, expect, afterEach, beforeAll, afterAll } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './divider.js';

describe('nldd-divider', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-divider></nldd-divider>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders an hr element in the shadow DOM', async () => {
		el = await fixture('<nldd-divider></nldd-divider>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('hr')).not.toBeNull();
	});

	it('puts the label between two lines, as text a screen reader reads', async () => {
		el = await fixture('<nldd-divider text="Nieuw"></nldd-divider>');
		await waitForUpdate(el);
		const root = el.shadowRoot!;
		expect(root.querySelector('hr, [role="separator"]')).toBeNull();
		const [before, label, after] = root.querySelector('.divider')!.children;
		expect(label.textContent!.trim()).toBe('Nieuw');
		expect(before.getBoundingClientRect().width).toBeGreaterThan(0);
		expect(Math.abs(before.getBoundingClientRect().width - after.getBoundingClientRect().width)).toBeLessThan(1);
	});

	it('keeps a line on both sides of a label that does not fit', async () => {
		el = await fixture(`<nldd-divider style="width: 160px" text="${'Een lang label '.repeat(6)}"></nldd-divider>`);
		await waitForUpdate(el);
		expect(el.getBoundingClientRect().width).toBe(160);
		for (const line of el.shadowRoot!.querySelectorAll('.divider__line')) {
			expect(line.getBoundingClientRect().width).toBeGreaterThan(0);
		}
		expect(el.scrollWidth).toBeLessThanOrEqual(160);
	});

	it('leaves the plain divider without attributes', async () => {
		el = await fixture('<nldd-divider></nldd-divider>');
		await waitForUpdate(el);
		expect(el.getAttributeNames()).toEqual([]);
	});
});
