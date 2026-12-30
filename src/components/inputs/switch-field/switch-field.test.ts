import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { fixture, cleanup, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import type { NLDDSwitchField } from './switch-field.js';
import './switch-field.js';
import '../switch/switch.js';

describe('nldd-switch-field', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-switch-field></nldd-switch-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders a label span element', async () => {
		el = await fixture('<nldd-switch-field label="Optie 1"></nldd-switch-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.switch-field__label')).not.toBeNull();
	});

	it('shows **bold** in the label, and leaves the markers out of the name', async () => {
		el = await fixture('<nldd-switch-field label="In kanaal **Uitvoering**"></nldd-switch-field>');
		await waitForUpdate(el);
		const label = el.shadowRoot!.querySelector('.switch-field__label')!;
		expect(label.textContent!.trim()).toBe('In kanaal Uitvoering');
		expect(label.querySelector('b')!.textContent).toBe('Uitvoering');
		expect(el.shadowRoot!.querySelector('nldd-switch')!.getAttribute('accessible-label')).toBe('In kanaal Uitvoering');
	});

	it('takes a label that is removed', async () => {
		el = await fixture('<nldd-switch-field label="Optie 1"></nldd-switch-field>');
		await waitForUpdate(el);
		el.removeAttribute('label');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('.switch-field__label')!.textContent!.trim()).toBe('');
	});

	it('renders label text from attribute', async () => {
		el = await fixture('<nldd-switch-field label="Optie 1"></nldd-switch-field>');
		await waitForUpdate(el);
		const label = el.shadowRoot!.querySelector('.switch-field__label')!;
		expect(label.textContent).toBe('Optie 1');
	});

	it('renders nldd-switch in shadow DOM', async () => {
		el = await fixture('<nldd-switch-field></nldd-switch-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-switch')).not.toBeNull();
	});

	it('names the nldd-switch with a label around it, and on itself for axe', async () => {
		el = await fixture('<nldd-switch-field label="Meldingen"></nldd-switch-field>');
		await waitForUpdate(el);
		const switchEl = el.shadowRoot!.querySelector('nldd-switch')!;
		expect(switchEl.getAttribute('accessible-label')).toBe('Meldingen');
		expect(switchEl.labels).toHaveLength(1);
		expect(switchEl.labels[0].textContent!.trim()).toBe('Meldingen');
	});
});


/* ============================================================
   State
   ============================================================ */

describe('nldd-switch-field – state', () => {
	let el: NLDDSwitchField;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('is unchecked by default', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field></nldd-switch-field>');
		await waitForUpdate(el);
		expect(el.checked).toBe(false);
	});

	it('is checked when checked attribute is set', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field checked></nldd-switch-field>');
		await waitForUpdate(el);
		expect(el.checked).toBe(true);
	});

	it('is disabled when disabled attribute is set', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field disabled></nldd-switch-field>');
		await waitForUpdate(el);
		const switchEl = el.shadowRoot!.querySelector('nldd-switch') as any;
		await waitForUpdate(switchEl);
		expect(switchEl.disabled).toBe(true);
	});

	it('forwards value in change event detail', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field value="meldingen"></nldd-switch-field>');
		await waitForUpdate(el);
		let detail: any;
		el.addEventListener('change', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		const switchEl = el.shadowRoot!.querySelector('nldd-switch')!;
		switchEl.dispatchEvent(new CustomEvent('change', {
			detail: { checked: true },
			bubbles: true,
		}));
		expect(detail?.value).toBe('meldingen');
	});
});


/* ============================================================
   Change event
   ============================================================ */

describe('nldd-switch-field – change event', () => {
	let el: NLDDSwitchField;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('updates checked when nldd-switch fires change', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field></nldd-switch-field>');
		await waitForUpdate(el);
		const switchEl = el.shadowRoot!.querySelector('nldd-switch')!;
		switchEl.dispatchEvent(new CustomEvent('change', {
			detail: { checked: true },
			bubbles: true,
		}));
		await waitForUpdate(el);
		expect(el.checked).toBe(true);
	});

	it('dispatches a change event with checked and value detail', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field value="on"></nldd-switch-field>');
		await waitForUpdate(el);
		let detail: any;
		el.addEventListener('change', ((e: CustomEvent) => { detail = e.detail; }) as EventListener);
		const switchEl = el.shadowRoot!.querySelector('nldd-switch')!;
		switchEl.dispatchEvent(new CustomEvent('change', {
			detail: { checked: true },
			bubbles: true,
		}));
		expect(detail).toBeDefined();
		expect(detail.checked).toBe(true);
		expect(detail.value).toBe('on');
	});
});


/* ============================================================
   Label click
   ============================================================ */

describe('nldd-switch-field – label click', () => {
	let el: NLDDSwitchField;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('toggles checked when label span is clicked', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field label="Optie 1"></nldd-switch-field>');
		await waitForUpdate(el);
		const labelSpan = el.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!;
		labelSpan.click();
		await waitForUpdate(el);
		expect(el.checked).toBe(true);
	});

	it('does not toggle when disabled and label span is clicked', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field label="Optie 1" disabled></nldd-switch-field>');
		await waitForUpdate(el);
		const labelSpan = el.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!;
		labelSpan.click();
		await waitForUpdate(el);
		expect(el.checked).toBe(false);
	});

	it('focus() lands on the switch inside', async () => {
		el = await fixture<NLDDSwitchField>('<nldd-switch-field label="Optie 1"></nldd-switch-field>');
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('nldd-switch')!;
		await waitForUpdate(inner as HTMLElement);
		el.focus();
		expect(deepActiveElement()).toBe(inner);
	});
});

describe('nldd-switch-field – color="content"', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('passes the color to its switch and draws its label in the surrounding text color', async () => {
		el = await fixture(`<div style="--context-content-color: rgb(255, 255, 255);"><nldd-switch-field color="content" label="Meldingen"></nldd-switch-field></div>`);
		const field = el.querySelector('nldd-switch-field') as HTMLElement;
		await waitForUpdate(field);
		expect(field.shadowRoot!.querySelector('nldd-switch')!.getAttribute('color')).toBe('content');
		expect(getComputedStyle(field.shadowRoot!.querySelector('.switch-field__label')!).color).toBe('rgb(255, 255, 255)');
	});
	it('submits its value to the surrounding form when checked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch-field name="meldingen" value="aan" label="Meldingen" checked></nldd-switch-field></form>');
		el = form;
		const field = form.querySelector('nldd-switch-field')!;
		await waitForUpdate(field);
		expect(new FormData(form).get('meldingen')).toBe('aan');
	});

	it('submits nothing when unchecked', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch-field name="meldingen" value="aan" label="Meldingen"></nldd-switch-field></form>');
		el = form;
		const field = form.querySelector('nldd-switch-field')!;
		await waitForUpdate(field);
		expect(new FormData(form).has('meldingen')).toBe(false);
	});

	it('commits the form value synchronously on label toggle', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch-field name="meldingen" value="aan" label="Meldingen"></nldd-switch-field></form>');
		el = form;
		const field = form.querySelector<NLDDSwitchField>('nldd-switch-field')!;
		await waitForUpdate(field);
		let valueAtChange: FormDataEntryValue | null = null;
		field.addEventListener('change', () => { valueAtChange = new FormData(form).get('meldingen'); });
		field.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!.click();
		await waitForUpdate(field);
		expect(valueAtChange).toBe('aan');
	});

	it('restores its initial state on form reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch-field name="meldingen" value="aan" label="Meldingen" checked></nldd-switch-field></form>');
		el = form;
		const field = form.querySelector<NLDDSwitchField>('nldd-switch-field')!;
		await waitForUpdate(field);
		field.checked = false;
		await waitForUpdate(field);
		form.reset();
		await waitForUpdate(field);
		expect(field.checked).toBe(true);
		expect(new FormData(form).get('meldingen')).toBe('aan');
	});

	it('keeps a required form from submitting until it is on', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-switch-field name="akkoord" label="Akkoord" required></nldd-switch-field></form>');
		el = form;
		const field = form.querySelector<NLDDSwitchField>('nldd-switch-field')!;
		await waitForUpdate(field);
		expect(form.checkValidity()).toBe(false);
		field.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!.click();
		await waitForUpdate(field);
		expect(form.checkValidity()).toBe(true);
	});
});

// The switch inside fires a composed `change` of its own, which would reach
// a listener on the field as a second one.
describe('nldd-switch-field: one change per click', () => {
	let el: HTMLElement;
	afterEach(() => cleanup(el));

	it('sends one change, from the field itself', async () => {
		el = await fixture('<nldd-switch-field label="Meldingen" value="aan"></nldd-switch-field>');
		await waitForUpdate(el);
		const sources: EventTarget[] = [];
		el.addEventListener('change', (e) => sources.push(e.composedPath()[0]));
		const inner = el.shadowRoot!.querySelector('nldd-switch')!;
		inner.click();
		await waitForUpdate(el);
		expect(sources).toEqual([el]);
		el.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!.click();
		await waitForUpdate(el);
		expect(sources).toEqual([el, el]);
	});

	it('sends input before change, both with the new state', async () => {
		el = await fixture('<nldd-switch-field label="Meldingen" name="m" value="aan"></nldd-switch-field>');
		await waitForUpdate(el);
		const form = document.createElement('form');
		el.replaceWith(form);
		form.append(el);
		const seen: unknown[] = [];
		const log = (e: Event) => seen.push([e.type, (e.target as HTMLInputElement).checked, new FormData(form).get('m')]);
		form.addEventListener('input', log);
		form.addEventListener('change', log);
		el.shadowRoot!.querySelector<HTMLElement>('nldd-switch')!.click();
		expect(seen).toEqual([['input', true, 'aan'], ['change', true, 'aan']]);
	});
});

describe('nldd-switch-field with a pointer that moves', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	it('still toggles when the pointer moves over the text between press and release', async () => {
		el = await fixture('<nldd-switch-field label="Stuur mij een bericht over deze aanvraag"></nldd-switch-field>');
		await waitForUpdate(el);
		const text = el.shadowRoot!.querySelector<HTMLElement>('.switch-field__label')!;
		const y = text.getBoundingClientRect().height / 2;
		await userEvent.dragAndDrop(text, text, { sourcePosition: { x: 20, y }, targetPosition: { x: 60, y } });
		await waitForUpdate(el);
		expect((el as HTMLElement & { checked: boolean }).checked).toBe(true);
	});
});
