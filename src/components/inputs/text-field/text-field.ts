/**
 * Nederlandse Digitale Dienst Text Field Component (Lit + TypeScript)
 *
 * @element nldd-text-field
 * @keywords textbox, invoerveld, tekstveld
 * @related nldd-multi-line-text-field, nldd-number-field, nldd-search-field, nldd-combo-box
 *
 * @attr {'md'|'sm'} size - 'md' (default) | 'sm'. Set automatically by nldd-form-field.
 * @attr {string} width - Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container.
 * @attr {string} placeholder - Placeholder text
 * @attr {string} accessible-label - Accessible label forwarded to the inner input. Set automatically by nldd-form-field.
 * @attr {boolean} valid - Marks the field as valid
 * @attr {boolean} invalid - Marks the field as invalid
 * @attr {string} name - Input name for form submission
 * @attr {string} input-id - Sets the id on the native input. Set automatically by nldd-form-field.
 * @attr {string} value - The input value
 * @attr {'text'|'email'|'tel'|'url'} type - Input type: 'text' | 'email' | 'tel' | 'url'
 * @attr {'none'|'text'|'decimal'|'numeric'|'tel'|'search'|'email'|'url'} keyboard - Which virtual keyboard a phone or tablet raises, forwarded as `inputmode`: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'. It changes nothing about what the field accepts, and nothing at all on a desktop. Reach for it where the value is digits but not a quantity you would step (a house number, a postcode, a rack unit): 'numeric'. The keyboard for 'tel', 'email' and 'url' already follows from `type`.
 * @attr {'enter'|'done'|'go'|'next'|'previous'|'search'|'send'} enter-key - What the Enter key of the virtual keyboard says, forwarded as `enterkeyhint`: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'. It only labels the key; what Enter does is still up to the form, and on a desktop it changes nothing.
 * @attr {number} minlength - Fewest characters the value may have.
 * @attr {number} maxlength - Most characters the value may have.
 * @attr {string} pattern - Regular expression the value has to match, as the native `pattern`.
 * @attr {boolean} required - Required state
 * @attr {string} autocomplete - Autocomplete hint
 * @attr {boolean} no-spellcheck - Disables browser spellchecking on the inner input
 * @attr {boolean} readonly - Readonly state
 * @attr {boolean} disabled - Disabled state
 *
 * @slot button - One `nldd-button`, `nldd-icon-button` or `nldd-toggle-button` at the end of the field: the one action of a form that is only this field (sign up with an email address, redeem a code), or an aid for filling in the field, such as an `nldd-toggle-button` that starts and stops dictation. The field passes on its corner, so the button's corners follow the field's. The field sets its `size`, `sm` in a field of `md` and `xs` in one of `sm`, so it sits inside the border; a `size` of your own is overwritten. A disabled field disables the button too. Give it `type="submit"` in a form, and its own `text`. A form with more fields keeps its buttons in `nldd-form-actions`.
 *
 * @fires input - When input value changes
 * @fires change - When input value is committed
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { textFieldStyles } from './text-field.styles.js';
import { textFieldTemplate } from './text-field.template.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { setState } from '../../../utilities/element-state.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { FieldButtonController } from '../../../utilities/input-field-button-controller.js';

export type InputType = 'text' | 'email' | 'tel' | 'url';

/** The tokens `inputmode` and `enterkeyhint` accept. Arrays, so one list types
 *  the property and answers at runtime: a value outside it is dropped by the
 *  browser without a word, which is a typo you only find on a phone. */
export const KEYBOARDS = ['none', 'text', 'decimal', 'numeric', 'tel', 'search', 'email', 'url'] as const;
export const ENTER_KEYS = ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'] as const;

export type Keyboard = (typeof KEYBOARDS)[number];

export type EnterKey = (typeof ENTER_KEYS)[number];

/** The keyboard each `type` already asks for. Setting `keyboard` to something
 *  else contradicts the type, which is worth saying out loud in dev. */
const KEYBOARD_IMPLIED_BY_TYPE: Partial<Record<InputType, Keyboard>> = {
	email: 'email',
	tel: 'tel',
	url: 'url',
};

@customElement('nldd-text-field')
export class NLDDTextField extends DescribedBy(FormAssociated(LitElement)) {

	static override shadowRootOptions = {
		...LitElement.shadowRootOptions,
		delegatesFocus: true,
	};

	static override styles = textFieldStyles;

	static formProperties = ['value'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;
	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;

	/** Counts for the implicit-submission rule: a single-line field where Enter
	 *  would submit the form. See utilities/form-implicit-submission.ts. */
	static blocksImplicitSubmission = true;



	@property({ reflect: true, converter: reflectNonDefault<'sm' | 'md'>('md') })
	size: 'sm' | 'md' = 'md';

	/** Optional fixed width (any CSS length). When unset, the field stretches to fill its container. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	placeholder = '';

	/** Accessible label forwarded to the inner <input>. Set automatically by nldd-form-field. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	valid = false;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	@property({ type: String, attribute: 'input-id' })
	inputId = '';

	@property({ type: String })
	value = '';

	@property({ type: String })
	type: InputType = 'text';

	/** Which on-screen keyboard to raise, forwarded as `inputmode`. */
	@property({ type: String, reflect: true })
	keyboard?: Keyboard;

	/** What the Enter key says, forwarded as `enterkeyhint`. */
	@property({ type: String, reflect: true, attribute: 'enter-key' })
	enterKey?: EnterKey;

	/** Fewest characters the value may have, as the native `minlength`. */
	@property({ type: Number, reflect: true })
	minlength?: number;

	/** Most characters the value may have, as the native `maxlength`. */
	@property({ type: Number, reflect: true })
	maxlength?: number;

	/** Regular expression the value has to match, as the native `pattern`. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	pattern = '';

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: String })
	autocomplete = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-spellcheck' })
	noSpellcheck = false;

	@property({ type: Boolean, reflect: true })
	readonly = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	@query('.text-field__input')
	private _input!: HTMLInputElement;

	/** @internal The `button` slot: its size, its disabled state, and whether it is filled. */
	_button = new FieldButtonController(this);


	override updated(changed: PropertyValues): void {
		if (changed.has('keyboard') || changed.has('type')) this._syncKeyboardConflict();
		if (changed.has('width')) {
			const w = this.width;
			if (w && w !== 'full' && CSS.supports('width', w)) {
				this.style.setProperty('--_text-field-width', w);
			} else {
				this.style.removeProperty('--_text-field-width');
			}
		}
	}

	/** A `type` other than text already asks for its own keyboard. Overriding it
	 *  with a different one gives a field that says "email" and shows digits,
	 *  which is never what was meant. */
	private _syncKeyboardConflict(): void {
		const implied = KEYBOARD_IMPLIED_BY_TYPE[this.type];
		setState(this, 'keyboard-contradicts-type', !!this.keyboard && !!implied && this.keyboard !== implied);
	}

	override formValue(): FormValue {
		return this.value;
	}

	/** Enter submits the form this field belongs to, the way the browser would
	 *  if the input were not in a shadow root. */
	public _handleKeydown(e: KeyboardEvent): void {
		submitOnEnter(this, e);
	}

	public _handleInput(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this.value = input.value;
		this.emitFormEvent('input', { value: this.value });
	}

	public _handleChange(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this.value = input.value;
		this.emitFormEvent('change', { value: this.value });
	}

	public blur(): void {
		this._input?.blur();
	}

	/**
	 * Delegates focus to the inner native `<input>`, so consumers can call
	 * `textFieldEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this._input?.focus(options);
	}

	override render() {
		return textFieldTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-text-field': NLDDTextField;
	}
}
