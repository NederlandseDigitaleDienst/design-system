import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../../test-utils.js';
import './file-field/file-field.js';
import './segmented-control/segmented-control.js';
import './stepper/stepper.js';
import './swatch-picker/swatch-picker.js';

/** A native control fires `input` and then `change`; these do too, once each. */
describe('input before change', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	const pressItem = (tag: string) => (field: HTMLElement): void => {
		const item = field.querySelector<HTMLElement>(tag)!;
		(item.shadowRoot!.querySelector<HTMLElement>('input') ?? item).click();
	};

	it.each<[string, string, (field: HTMLElement) => void]>([
		['nldd-segmented-control', '<nldd-segmented-control><nldd-segmented-control-item value="a" text="A"></nldd-segmented-control-item></nldd-segmented-control>', pressItem('nldd-segmented-control-item')],
		['nldd-segmented-control type="checkbox"', '<nldd-segmented-control type="checkbox"><nldd-segmented-control-item value="a" text="A"></nldd-segmented-control-item></nldd-segmented-control>', pressItem('nldd-segmented-control-item')],
		['nldd-swatch-picker', '<nldd-swatch-picker><nldd-swatch-picker-item value="a" text="A" color="red"></nldd-swatch-picker-item></nldd-swatch-picker>', pressItem('nldd-swatch-picker-item')],
		['nldd-stepper', '<nldd-stepper value="1"></nldd-stepper>', (field) => {
			field.shadowRoot!.querySelector('[role="spinbutton"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
		}],
		['nldd-file-field', '<nldd-file-field></nldd-file-field>', (field) => {
			const input = field.shadowRoot!.querySelector<HTMLInputElement>('.file-field__input')!;
			const transfer = new DataTransfer();
			transfer.items.add(new File(['x'], 'brief.pdf'));
			input.files = transfer.files;
			// As the browser does: `input` crosses the shadow root, `change` does not.
			input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}],
	])('%s', async (_name, markup, change) => {
		el = await fixture(markup);
		await waitForUpdate(el);
		const heard: CustomEvent[] = [];
		for (const type of ['input', 'change']) el.addEventListener(type, (event) => heard.push(event as CustomEvent));
		change(el);
		await waitForUpdate(el);
		expect(heard.map((event) => event.type)).toEqual(['input', 'change']);
		expect(heard[0].detail).toEqual(heard[1].detail);
		expect(heard[0].detail).toBeTruthy();
	});
});
