import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../../test-utils.js';
import '../../../../assets/styles/theme-base.css';
import './icon-cell.js';

describe('nldd-icon-cell', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-icon-cell></nldd-icon-cell>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('defaults to center vertical alignment', async () => {
		el = await fixture('<nldd-icon-cell></nldd-icon-cell>');
		await waitForUpdate(el);
		expect((el as unknown as { verticalAlignment: string }).verticalAlignment).toBe('center');
		expect(el.hasAttribute('vertical-alignment')).toBe(false);
	});

	it('reflects vertical-alignment attribute', async () => {
		el = await fixture('<nldd-icon-cell vertical-alignment="top"></nldd-icon-cell>');
		await waitForUpdate(el);
		expect(el.getAttribute('vertical-alignment')).toBe('top');
	});

	it('defaults to size 24, without writing the default to the DOM', async () => {
		el = await fixture('<nldd-icon-cell></nldd-icon-cell>');
		await waitForUpdate(el);
		expect((el as unknown as { size: string }).size).toBe('24');
		expect(el.hasAttribute('size')).toBe(false);
	});

	it('reflects size attribute', async () => {
		el = await fixture('<nldd-icon-cell size="32"></nldd-icon-cell>');
		await waitForUpdate(el);
		expect(el.getAttribute('size')).toBe('32');
	});

	it('renders an nldd-icon when the icon attribute is set', async () => {
		el = await fixture('<nldd-icon-cell icon="house"></nldd-icon-cell>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('nldd-icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('house');
	});

	// #518: nldd-icon reads --context-content-color, which the cell did not set.
	it.each(['secondary', 'accent', 'success', 'warning', 'critical'])('gives its icon, and one in the slot, the color %s', async (color) => {
		el = await fixture(`
			<div>
				<span style="color: var(--semantics-content-${color}-color)"></span>
				<nldd-icon-cell icon="house" color="${color}"></nldd-icon-cell>
				<nldd-icon-cell color="${color}"><nldd-icon icon="house"></nldd-icon></nldd-icon-cell>
			</div>
		`);
		const [own, slotted] = [...el.querySelectorAll('nldd-icon-cell')];
		await waitForUpdate(own as HTMLElement);
		await waitForUpdate(slotted as HTMLElement);
		const expected = getComputedStyle(el.querySelector('span')!).color;
		expect(getComputedStyle(own.shadowRoot!.querySelector('nldd-icon')!).color).toBe(expected);
		expect(getComputedStyle(slotted.querySelector('nldd-icon')!).color).toBe(expected);
	});

	it('leaves an icon in the slot its own color', async () => {
		el = await fixture('<nldd-icon-cell color="critical"><nldd-icon icon="house" color="success"></nldd-icon></nldd-icon-cell>');
		await waitForUpdate(el);
		const probe = document.createElement('span');
		probe.style.color = 'var(--semantics-content-success-color)';
		el.append(probe);
		expect(getComputedStyle(el.querySelector('nldd-icon')!).color).toBe(getComputedStyle(probe).color);
	});

	it('falls back to the default slot when icon attribute is not set', async () => {
		el = await fixture(`
			<nldd-icon-cell>
				<nldd-icon icon="custom"></nldd-icon>
			</nldd-icon-cell>
		`);
		await waitForUpdate(el);
		// No internally-rendered nldd-icon; slot forwards consumer content.
		expect(el.shadowRoot!.querySelector('nldd-icon')).toBeNull();
		expect(el.shadowRoot!.querySelector('slot')).not.toBeNull();
	});


	it('laat inhoud in het slot winnen van icon', async () => {
		el = await fixture('<nldd-icon-cell icon="star"><img alt=""></nldd-icon-cell>');
		await waitForUpdate(el);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon')).toBeNull();
	});

	it('toont icon als het slot alleen witruimte heeft', async () => {
		el = await fixture(`<nldd-icon-cell icon="star">
		</nldd-icon-cell>`);
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon')?.getAttribute('icon')).toBe('star');
	});

	it('houdt zijn breedte in een rij die te vol is (#602)', async () => {
		el = await fixture(`
			<div style="display: flex; width: 100px">
				<nldd-icon-cell icon="person" style="--_icon-cell-size: 24px"></nldd-icon-cell>
				<div style="flex: 0 0 200px"></div>
			</div>`);
		await waitForUpdate(el);
		expect(el.querySelector('nldd-icon-cell')!.getBoundingClientRect().width).toBe(24);
	});
});
