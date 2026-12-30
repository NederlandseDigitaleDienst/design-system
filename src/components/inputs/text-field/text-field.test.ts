import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate, deepActiveElement } from '../../../test-utils.js';
import './text-field.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';

describe('nldd-text-field', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	// With delegatesFocus, Safari focuses the text field on that press. The
	// tests run in Chromium, which focuses the button, so this checks the press.
	it('leaves focus where it is when its button is pressed', async () => {
		el = await fixture('<nldd-text-field accessible-label="E-mailadres"><button slot="button">Verstuur</button></nldd-text-field>');
		await waitForUpdate(el);
		const press = new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true });
		el.querySelector('button')!.dispatchEvent(press);
		expect(press.defaultPrevented).toBe(true);
	});

	it('renders without error', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.shadowRoot).not.toBeNull();
	});

	it('renders valid icon when valid attribute is set', async () => {
		el = await fixture('<nldd-text-field valid></nldd-text-field>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.text-field__validation-icon-area nldd-icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('valid');
	});

	it('renders invalid icon when invalid attribute is set', async () => {
		el = await fixture('<nldd-text-field invalid></nldd-text-field>');
		await waitForUpdate(el);
		const icon = el.shadowRoot!.querySelector('.text-field__validation-icon-area nldd-icon');
		expect(icon).not.toBeNull();
		expect(icon!.getAttribute('icon')).toBe('invalid');
	});

	it('does not render validation icon in neutral state', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const area = el.shadowRoot!.querySelector('.text-field__validation-icon-area');
		expect(area).toBeNull();
	});

	it('dispatches custom input event on input', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('input', handler);
		const input = el.shadowRoot!.querySelector('input')!;
		input.value = 'hello';
		input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
		expect(handler.mock.calls[0][0].detail.value).toBe('hello');
	});

	it('dispatches custom change event on change', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('change', handler);
		const input = el.shadowRoot!.querySelector('input')!;
		input.value = 'world';
		input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
		expect(handler.mock.calls[0][0].detail.value).toBe('world');
	});

	it('does not double-fire input event', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const handler = vi.fn();
		el.addEventListener('input', handler);
		const input = el.shadowRoot!.querySelector('input')!;
		input.value = 'test';
		input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		expect(handler).toHaveBeenCalledOnce();
	});

	it('reflects disabled attribute to host', async () => {
		el = await fixture('<nldd-text-field disabled></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.hasAttribute('disabled')).toBe(true);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.disabled).toBe(true);
	});

	it('reflects readonly attribute to host', async () => {
		el = await fixture('<nldd-text-field readonly></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.hasAttribute('readonly')).toBe(true);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.readOnly).toBe(true);
	});

	it('reflects size attribute to host', async () => {
		el = await fixture('<nldd-text-field size="sm"></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('size')).toBe('sm');
	});

	it('forwards accessible-label to the inner input', async () => {
		el = await fixture('<nldd-text-field accessible-label="Zoeken"></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('aria-label')).toBe('Zoeken');
	});

	it('accepts aria-describedby on the host element', async () => {
		el = await fixture('<nldd-text-field aria-describedby="help-1 error-1"></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('aria-describedby')).toBe('help-1 error-1');
	});

	it('points the inner input at the elements that describe it', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const hint = document.createElement('p');
		document.body.appendChild(hint);
		(el as unknown as { describedByParts: readonly Element[] }).describedByParts = [hint];
		await waitForUpdate(el);
		const inner = el.shadowRoot!.querySelector('input')! as Element & { ariaDescribedByElements?: readonly Element[] | null };
		expect(inner.ariaDescribedByElements).toEqual([hint]);
		hint.remove();
	});

	it('leaves the inner input undescribed when nothing describes it', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.hasAttribute('aria-describedby')).toBe(false);
	});

	it('past inline host width toe als width property gezet is', async () => {
		el = await fixture('<nldd-text-field width="240px"></nldd-text-field>');
		await waitForUpdate(el);
		expect(el.getAttribute('width')).toBe('240px');
		expect(el.style.getPropertyValue('--_text-field-width')).toBe('240px');
	});

	it('participates in FormData via form-associated API', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-text-field name="first" value="Hallo"></nldd-text-field></form>');
		el = form;
		const tf = form.querySelector('nldd-text-field')!;
		await waitForUpdate(tf);
		expect(new FormData(form).get('first')).toBe('Hallo');
	});

	it('resets to the HTML-declared initial value when the parent form is reset', async () => {
		const form = await fixture<HTMLFormElement>('<form><nldd-text-field name="email" value="default@example.com"></nldd-text-field></form>');
		el = form;
		const tf = form.querySelector('nldd-text-field')! as HTMLElement & { value: string };
		await waitForUpdate(tf);
		tf.value = 'changed@example.com';
		await waitForUpdate(tf);
		form.reset();
		expect(tf.value).toBe('default@example.com');
	});

	it('verwijdert inline host width als width leeg wordt gezet', async () => {
		el = await fixture('<nldd-text-field width="240px"></nldd-text-field>');
		await waitForUpdate(el);
		(el as any).width = '';
		await waitForUpdate(el);
		expect(el.style.getPropertyValue('--_text-field-width')).toBe('');
	});

	it('focus() delegates to the inner input', async () => {
		el = await fixture<HTMLElement>('<nldd-text-field accessible-label="Naam"></nldd-text-field>');
		await waitForUpdate(el);
		el.focus();
		const input = el.shadowRoot!.querySelector('input');
		expect(deepActiveElement()).toBe(input);
	});

	it('inner input keeps spellcheck=true by default', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('spellcheck')).toBe('true');
	});

	it('no-spellcheck attribute disables spellcheck on inner input', async () => {
		el = await fixture('<nldd-text-field no-spellcheck></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('spellcheck')).toBe('false');
	});

	// The keyboard is a hint to the phone, so the only thing to test is that the
	// hint arrives: the attributes are absent until asked for, and the field
	// keeps taking anything that is typed either way.
	it('sets no inputmode or enterkeyhint of its own', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.hasAttribute('inputmode')).toBe(false);
		expect(input.hasAttribute('enterkeyhint')).toBe(false);
	});

	it('forwards keyboard to inputmode and enter-key to enterkeyhint', async () => {
		el = await fixture('<nldd-text-field keyboard="numeric" enter-key="done"></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		expect(input.getAttribute('inputmode')).toBe('numeric');
		expect(input.getAttribute('enterkeyhint')).toBe('done');
	});

	it('keeps accepting text that the keyboard hint does not cover', async () => {
		el = await fixture('<nldd-text-field keyboard="numeric"></nldd-text-field>');
		await waitForUpdate(el);
		const input = el.shadowRoot!.querySelector('input')!;
		input.value = 'U42';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await waitForUpdate(el);
		expect((el as unknown as { value: string }).value).toBe('U42');
	});
});

describe('nldd-text-field – button slot', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	const end = () => el.shadowRoot!.querySelector<HTMLElement>('.text-field__end')!;

	it('reserves no space while the slot is empty', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		expect(end().hidden).toBe(true);
	});

	it('sizes a slotted button one step below the field, over a size of its own', async () => {
		el = await fixture('<nldd-text-field><nldd-icon-button slot="button" size="lg" icon="arrow-right" text="Schrijf in"></nldd-icon-button></nldd-text-field>');
		await waitForUpdate(el);
		const button = el.querySelector('nldd-icon-button')!;
		expect(end().hidden).toBe(false);
		expect(button.getAttribute('size')).toBe('sm');
		el.setAttribute('size', 'sm');
		await waitForUpdate(el);
		expect(button.getAttribute('size')).toBe('xs');
	});

	it.each(['md', 'sm'])('puts the button in the middle of a field of %s', async (size) => {
		el = await fixture(`<nldd-text-field size="${size}"><nldd-button slot="button" text="Verzilver"></nldd-button></nldd-text-field>`);
		await waitForUpdate(el);
		const field = el.getBoundingClientRect();
		const button = el.querySelector('nldd-button')!.getBoundingClientRect();
		expect(button.top - field.top).toBeCloseTo(field.bottom - button.bottom, 1);
	});

	it('sizes a button added later', async () => {
		el = await fixture('<nldd-text-field></nldd-text-field>');
		const button = document.createElement('nldd-button');
		button.slot = 'button';
		button.setAttribute('text', 'Verzilver');
		el.append(button);
		await waitForUpdate(el);
		expect(button.getAttribute('size')).toBe('sm');
		expect(end().hidden).toBe(false);
	});

	it('disables the button with the field, and enables only what it disabled', async () => {
		el = await fixture('<nldd-text-field><nldd-button slot="button" text="Verzilver"></nldd-button></nldd-text-field>');
		await waitForUpdate(el);
		const button = el.querySelector('nldd-button')!;
		el.setAttribute('disabled', '');
		await waitForUpdate(el);
		expect(button.hasAttribute('disabled')).toBe(true);
		el.removeAttribute('disabled');
		await waitForUpdate(el);
		expect(button.hasAttribute('disabled')).toBe(false);
	});

	it('leaves a button that was disabled of its own alone', async () => {
		el = await fixture('<nldd-text-field disabled><nldd-button slot="button" disabled text="Verzilver"></nldd-button></nldd-text-field>');
		await waitForUpdate(el);
		el.removeAttribute('disabled');
		await waitForUpdate(el);
		expect(el.querySelector('nldd-button')!.hasAttribute('disabled')).toBe(true);
	});
});

describe('nldd-text-field – format', () => {
	const IBAN = '#### #### #### #### #### #### #### #### ##';
	let root: HTMLElement;

	afterEach(() => {
		if (root) cleanup(root);
	});

	type Field = HTMLElement & { value: string; format: string; validity: ValidityState; validationMessage: string; checkValidity(): boolean };

	async function field(attributes: string): Promise<{ el: Field; input: HTMLInputElement }> {
		root = await fixture(`<form><nldd-text-field name="code" ${attributes}></nldd-text-field><button type="button">Elders</button></form>`);
		const el = root.querySelector<Field>('nldd-text-field')!;
		await waitForUpdate(el);
		return { el, input: el.shadowRoot!.querySelector('input')! };
	}

	function type(input: HTMLInputElement, text: string): void {
		input.value = text;
		input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
	}

	const submitted = () => new FormData(root as HTMLFormElement).get('code');

	it('groups a value that is set, and submits it without separators', async () => {
		const { el, input } = await field(`format="${IBAN}" value="NL91ABNA0417164300"`);
		expect(input.value).toBe('NL91 ABNA 0417 1643 00');
		expect(el.value).toBe('NL91ABNA0417164300');
		expect(submitted()).toBe('NL91ABNA0417164300');
	});

	it('groups an IBAN of any country with the one format', async () => {
		const { el, input } = await field(`format="${IBAN}"`);
		for (const text of ['DE89 3704 0044 0532 0130 00', 'NO93 8601 1117 947', 'MT84 MALT 0110 0001 2345 MTLC AST0 01S']) {
			el.value = text.replaceAll(' ', '');
			await waitForUpdate(el);
			expect(input.value).toBe(text);
		}
	});

	it('leaves the text alone while someone types, and groups it when the focus leaves', async () => {
		const { el, input } = await field(`format="${IBAN}"`);
		el.focus();
		type(input, 'NL91ABNA04');
		await waitForUpdate(el);
		expect(input.value).toBe('NL91ABNA04');
		root.querySelector('button')!.focus();
		expect(input.value).toBe('NL91 ABNA 04');
		await waitForUpdate(el);
		expect(input.value).toBe('NL91 ABNA 04');
	});

	it('keeps the text and the caret when a framework hands the value back', async () => {
		const { el, input } = await field(`format="${IBAN}"`);
		el.addEventListener('input', (e: Event) => { el.value = (e as CustomEvent).detail.value; });
		el.focus();
		type(input, 'NL 91A');
		input.setSelectionRange(3, 3);
		await waitForUpdate(el);
		expect(input.value).toBe('NL 91A');
		expect(input.selectionStart).toBe(3);
	});

	it.each(['1234AB', '1234 AB', ' 12 34 AB '])('takes "%s" as the same value, in the events too', async (text) => {
		const { el, input } = await field('format="#### ##"');
		const values: string[] = [];
		for (const name of ['input', 'change']) el.addEventListener(name, (e) => values.push((e as CustomEvent).detail.value));
		el.focus();
		type(input, text);
		input.dispatchEvent(new Event('change', { bubbles: true }));
		expect(values).toEqual(['1234AB', '1234AB']);
		expect(submitted()).toBe('1234AB');
	});

	it('groups text that arrives without focus, as autofill does', async () => {
		const { el, input } = await field('format="#### ##"');
		type(input, '1234AB');
		await waitForUpdate(el);
		expect(input.value).toBe('1234 AB');
	});

	it('shows no separator without a character after it, and keeps what is longer', async () => {
		const { el, input } = await field('format="##-##"');
		for (const [value, text] of [['12', '12'], ['123', '12-3'], ['123456', '12-3456']]) {
			el.value = value;
			await waitForUpdate(el);
			expect(input.value).toBe(text);
			expect(el.value).toBe(value);
		}
	});

	it('checks pattern against the value, not against the text', async () => {
		const { el, input } = await field('format="#### ##" pattern="[0-9]{4}[A-Za-z]{2}" value="1234AB"');
		expect(input.value).toBe('1234 AB');
		expect(el.checkValidity()).toBe(true);
		el.value = '12AB';
		expect(el.checkValidity()).toBe(false);
		expect(el.validity.patternMismatch).toBe(true);
		expect(el.validationMessage).not.toBe('');
	});

	it('counts minlength and maxlength without separators, and cuts nothing off', async () => {
		const { el, input } = await field('format="#### ##" minlength="6" maxlength="6" value="1234AB"');
		expect(input.hasAttribute('maxlength')).toBe(false);
		expect(el.checkValidity()).toBe(true);
		el.value = '1234';
		expect(el.validity.tooShort).toBe(true);
		el.value = '1234ABC';
		expect(el.validity.tooLong).toBe(true);
		expect(el.value).toBe('1234ABC');
		expect(el.validationMessage).not.toBe('');
	});

	it('counts only spaces as empty for required', async () => {
		const { el, input } = await field('format="#### ##" required');
		el.focus();
		type(input, '   ');
		expect(el.validity.valueMissing).toBe(true);
	});

	it('goes back to the grouped default on a reset', async () => {
		const { el, input } = await field('format="#### ##" value="1234 AB"');
		el.value = '9999ZZ';
		await waitForUpdate(el);
		(root as HTMLFormElement).reset();
		await waitForUpdate(el);
		expect(input.value).toBe('1234 AB');
		expect(submitted()).toBe('1234AB');
	});

	it.each(['0000', 'NL## ####'])('ignores a format it cannot use: %s', async (format) => {
		const { el, input } = await field(`format="${format}" value="NL 91"`);
		expect(input.value).toBe('NL 91');
		expect(el.value).toBe('NL 91');
	});

	it('says that a format has a letter or a digit, and nothing about one it can use', async () => {
		const { el } = await field('format="NL## ####"');
		expect(el.matches(':state(format-with-letter-or-digit)')).toBe(true);
		el.format = '#### ####';
		await waitForUpdate(el);
		expect(el.matches(':state(format-with-letter-or-digit)')).toBe(false);
	});

	it('keeps a # that someone types', async () => {
		const { el, input } = await field('format="##-##"');
		type(input, '1#-23');
		expect(el.value).toBe('1#23');
	});

	it('names the length that is wrong, over the pattern', async () => {
		const { el } = await field('format="#### ##" minlength="6" maxlength="6" pattern="[0-9]{4}[A-Z]{2}" value="1234"');
		expect(el.validationMessage).toBe('Gebruik minimaal 6 tekens');
		el.value = '1234ABC';
		expect(el.validationMessage).toBe('Gebruik maximaal 6 tekens');
	});

	it('changes nothing without a format', async () => {
		const { el, input } = await field('pattern="[a-z ]+" maxlength="8"');
		expect(input.getAttribute('maxlength')).toBe('8');
		type(input, 'een twee');
		root.querySelector('button')!.focus();
		await waitForUpdate(el);
		expect(el.value).toBe('een twee');
	});
});
