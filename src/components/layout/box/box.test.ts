import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './box.js';
import '../../lists-and-tables/cells/cell/cell.js';

describe('nldd-box', () => {
	let el: HTMLElement;
	afterEach(() => {
		if (el) cleanup(el);
	});
	it('renders without error', async () => {
		el = await fixture('<nldd-box></nldd-box>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});
	it('renders a div element in the shadow DOM', async () => {
		el = await fixture('<nldd-box></nldd-box>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('div')).not.toBeNull();
	});
	it('keeps the critical background on the attribute the styles select on', async () => {
		el = await fixture('<nldd-box background="critical"></nldd-box>');
		await waitForUpdate(el);
		expect(el.getAttribute('background')).toBe('critical');
	});
	it('drops the background attribute again when set back to the default', async () => {
		el = await fixture('<nldd-box background="critical"></nldd-box>');
		await waitForUpdate(el);
		(el as HTMLElement & { background: string }).background = 'tinted';
		await waitForUpdate(el);
		expect(el.hasAttribute('background')).toBe(false);
	});

	it('keeps base on the attribute, since the styles select on it', async () => {
		el = await fixture('<nldd-box background="base"></nldd-box>');
		await waitForUpdate(el);
		expect(el.getAttribute('background')).toBe('base');
	});
});

describe('nldd-box in a cell', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fills the cell instead of shrinking to its content', async () => {
		el = await fixture(`
			<nldd-cell width="full" style="width: 320px">
				<nldd-box background="base">Kort</nldd-box>
			</nldd-cell>`);
		await waitForUpdate(el);
		const box = el.querySelector('nldd-box') as HTMLElement;
		expect(box.getBoundingClientRect().width).toBe(320);
	});

	it('fills the height of its grid row, as a card does (#599)', async () => {
		el = await fixture(`
			<div style="display: grid; grid-template-columns: 1fr 1fr">
				<nldd-box>Kort</nldd-box>
				<nldd-box><div style="height: 200px"></div></nldd-box>
			</div>`);
		await waitForUpdate(el);
		const surfaces = Array.from(el.querySelectorAll('nldd-box'), (box) => box.shadowRoot!.querySelector('.box')!.getBoundingClientRect().height);
		expect(surfaces).toEqual([200, 200]);
	});
});
