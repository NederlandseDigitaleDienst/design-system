import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { fixture, cleanup, waitForUpdate } from '../test-utils.js';
import { FormAssociated, type FormValue } from './form-associated-mixin.js';
import '../components/inputs/text-field/text-field.js';

class TestField extends FormAssociated(LitElement) {
	@property({ type: String, reflect: true })
	name = '';

	@property({ type: String })
	value = '';

	@property({ type: Boolean, reflect: true })
	disabled = false;

	override formValue(): FormValue {
		return this.value || null;
	}

	override render() {
		return html`<slot></slot>`;
	}
}
customElements.define('test-form-field', TestField);

describe('FormAssociated', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	// Every field answers as a native input does, so its own verdict can be read
	// without a form around it.
	it('answers validity, validationMessage and checkValidity on the element', async () => {
		el = await fixture('<test-form-field name="a"></test-form-field>');
		const field = el as TestField;
		expect(field.validity.valid).toBe(true);
		expect(field.checkValidity()).toBe(true);

		let invalid = 0;
		field.addEventListener('invalid', () => invalid++);
		field.setCustomValidity('Bestaat al');
		expect(field.validity.customError).toBe(true);
		expect(field.validationMessage).toBe('Bestaat al');
		expect(field.checkValidity()).toBe(false);
		expect(invalid).toBe(1);
		expect(field.willValidate).toBe(true);
	});

	it('answers for a constraint set in the same task, before the render', async () => {
		el = await fixture<HTMLElement>('<nldd-text-field value="Dakisolatie"></nldd-text-field>');
		const field = el as unknown as { required: boolean; value: string; checkValidity(): boolean; validity: ValidityState };
		await waitForUpdate(el);
		expect(field.checkValidity()).toBe(true);

		field.required = true;
		field.value = '';
		expect(field.validity.valueMissing).toBe(true);
		expect(field.checkValidity()).toBe(false);
	});

	it('submits its value under name', async () => {
		el = await fixture<HTMLFormElement>('<form><test-form-field name="field" value="a"></test-form-field></form>');
		const field = el.querySelector('test-form-field') as TestField;
		await waitForUpdate(field);

		expect(new FormData(el as HTMLFormElement).get('field')).toBe('a');
	});

	it('commits again on demand, before the next render', async () => {
		el = await fixture<HTMLFormElement>('<form><test-form-field name="field" value="a"></test-form-field></form>');
		const field = el.querySelector('test-form-field') as TestField;
		await waitForUpdate(field);

		// Set without awaiting the render, the way an event handler does.
		field.value = 'b';
		field.commitFormValue();

		expect(new FormData(el as HTMLFormElement).get('field')).toBe('b');
	});

	it('submits nothing when formValue returns null', async () => {
		el = await fixture<HTMLFormElement>('<form><test-form-field name="field"></test-form-field></form>');
		await waitForUpdate(el.querySelector('test-form-field') as TestField);

		expect(new FormData(el as HTMLFormElement).has('field')).toBe(false);
	});

	it('follows a disabled fieldset', async () => {
		el = await fixture<HTMLFormElement>(`
			<form><fieldset><test-form-field name="field" value="a"></test-form-field></fieldset></form>
		`);
		const field = el.querySelector('test-form-field') as TestField;
		await waitForUpdate(field);

		(el.querySelector('fieldset') as HTMLFieldSetElement).disabled = true;
		await waitForUpdate(field);

		expect(field.disabled).toBe(true);
	});

	it('answers form and labels as a native input does', async () => {
		el = await fixture<HTMLFormElement>(`
			<form><label for="x">Naam</label><test-form-field id="x" name="field"></test-form-field></form>
		`);
		const field = el.querySelector('test-form-field') as TestField;
		await waitForUpdate(field);

		expect(field.form).toBe(el);
		expect([...field.labels].map((label) => label.textContent)).toEqual(['Naam']);
	});

	it('leaves updated() to the component', async () => {
		// The mixin commits through a controller, so a component that defines its
		// own updated() does not have to remember to call super.
		let ran = 0;
		class WithUpdated extends FormAssociated(LitElement) {
			disabled = false;
			value = 'x';
			override formValue(): FormValue {
				return this.value;
			}

			override updated(): void {
				ran += 1;
			}
		}
		customElements.define('test-form-field-updated', WithUpdated);

		el = await fixture<HTMLFormElement>('<form><test-form-field-updated name="field"></test-form-field-updated></form>');
		const field = el.querySelector('test-form-field-updated') as WithUpdated;
		field.setAttribute('name', 'field');
		await waitForUpdate(field);

		expect(ran).toBeGreaterThan(0);
		expect(new FormData(el as HTMLFormElement).get('field')).toBe('x');
	});
});
