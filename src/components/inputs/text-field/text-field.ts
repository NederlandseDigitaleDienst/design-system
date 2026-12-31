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
 * @attr {string} format - Shows a long number or code in groups, such as '#### ##' for a postcode: each `#` is a character, anything else a separator. The field takes every notation, with or without the separators, and groups the text when the focus leaves it, never while someone types. The value never holds a separator or a space: 'NL91 ABNA 0417 1643 00' is submitted as 'NL91ABNA0417164300'. `pattern`, `minlength` and `maxlength` are about that value, so write them without separators; characters past `maxlength` are not cut off, but make the field invalid. A shorter value fills the first groups, and what is longer than the format follows the last group without a break. So write out the longest value the field takes: '#### #### #### #### #### #### #### #### ##' for an IBAN, which has 18 characters in the Netherlands and up to 34 elsewhere. A separator cannot be a letter or a digit. Not for an amount, which is grouped from the right: use `nldd-number-field`. Not for a code someone receives once: use `nldd-one-time-code-field`.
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
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { textFieldStyles } from './text-field.styles.js';
import { textFieldTemplate } from './text-field.template.js';
import { nlddTextFieldTranslations } from './text-field.i18n.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { setState } from '../../../utilities/element-state.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { InputFieldButtonController } from '../../../utilities/input-field-button-controller.js';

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

/** Checks a value in the browser's own words, away from the text in the field. */
let probe: HTMLInputElement | undefined;

function nativeMessage(value: string, pattern: string): string {
	probe ??= document.createElement('input');
	probe.required = true;
	probe.pattern = pattern;
	probe.value = value;
	return probe.validationMessage;
}

@customElement('nldd-text-field')
export class NLDDTextField extends DescribedBy(FormAssociated(withTranslations(LitElement, nlddTextFieldTranslations))) {

	static override shadowRootOptions: ShadowRootInit = {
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

	/** Groups the text in the field, with a `#` for each character: '#### ##'. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	format = '';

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

	/** The text in the field while there is a `format`: as typed, or grouped. */
	@state()
	private _text = '';

	@query('.text-field__input')
	private _input!: HTMLInputElement;

	/** @internal The `button` slot: its size, its disabled state, and whether it is filled. */
	_button = new InputFieldButtonController(this);


	override willUpdate(changed: PropertyValues): void {
		if (!this._hasFormat || !(changed.has('value') || changed.has('format'))) return;
		const value = this._clean(this.value ?? '');
		this.value = value;
		// The value a framework hands back while someone types is the value of the
		// text that is there already: leave that text, and the caret in it, alone.
		if (changed.has('format') || this._clean(this._text) !== value) this._text = this._group(value);
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('keyboard') || changed.has('type')) this._syncKeyboardConflict();
		if (changed.has('format')) setState(this, 'format-with-letter-or-digit', !!this.format?.includes('#') && !this._hasFormat);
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

	/** A format needs a `#`, and separators that cannot be part of the value. */
	private get _hasFormat(): boolean {
		return !!this.format && this.format.includes('#') && !/[\p{L}\p{N}]/u.test(this.format);
	}

	/** @internal The text the input shows. */
	get _shownText(): string {
		return this._hasFormat ? this._text : this.value;
	}

	/** @internal With a format the constraints are about the value, not about the text the input holds. */
	get _nativeConstraints(): boolean {
		return !this._hasFormat;
	}

	/** The value in a text: without spaces and without the separators of the format.
	 *  A typed `#` stays: in a format it stands for a character, so it is no separator. */
	private _clean(text: string): string {
		return [...text].filter((char) => !/\s/.test(char) && (char === '#' || !this.format.includes(char))).join('');
	}

	/** The value in the groups of the format. A separator only shows once a character follows it. */
	private _group(value: string): string {
		const chars = [...value];
		let text = '';
		let separator = '';
		for (const part of this.format) {
			if (!chars.length) return text;
			if (part === '#') {
				text += separator + chars.shift();
				separator = '';
			} else {
				separator += part;
			}
		}
		return text + chars.join('');
	}

	/** Takes over what is in the input. Text that arrives without focus, as autofill does, is grouped at once. */
	private _takeText(text: string): void {
		if (!this._hasFormat) {
			this.value = text;
			return;
		}
		this.value = this._clean(text);
		this._text = text;
		this._regroup();
	}

	/** Groups the text, unless someone is typing in it. */
	private _regroup(): void {
		// Also when only the window lost focus: someone who looks up the number
		// elsewhere comes back to the caret where it was.
		if (this.shadowRoot?.activeElement === this._input) return;
		this._text = this._group(this.value);
		// Lit compares with what it rendered last, not with what was typed since.
		if (this._input.value !== this._text) this._input.value = this._text;
	}

	/** @internal */
	_handleBlur(): void {
		if (this._hasFormat) this._regroup();
	}

	override formValue(): FormValue {
		return this.value;
	}

	override ownValidity(): OwnValidity | null {
		if (!this._hasFormat || this.disabled || this.readonly) return null;
		const value = this._clean(this.value ?? '');
		if (!value) {
			// Only spaces or separators: the input holds text, the field has no value.
			return this.required ? { flags: { valueMissing: true }, message: nativeMessage('', '') } : null;
		}
		const flags: ValidityStateFlags = {};
		let message = this.pattern ? nativeMessage(value, this.pattern) : '';
		if (message) flags.patternMismatch = true;
		// A length says more than the pattern it breaks, so its message wins.
		if (typeof this.minlength === 'number' && value.length < this.minlength) {
			flags.tooShort = true;
			message = this._t('components.text-field.too-short-error-text', { min: this.minlength });
		}
		if (typeof this.maxlength === 'number' && value.length > this.maxlength) {
			flags.tooLong = true;
			message = this._t('components.text-field.too-long-error-text', { max: this.maxlength });
		}
		return message ? { flags, message } : null;
	}

	/** Enter submits the form this field belongs to, the way the browser would
	 *  if the input were not in a shadow root. */
	public _handleKeydown(e: KeyboardEvent): void {
		submitOnEnter(this, e);
	}

	public _handleInput(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this._takeText(input.value);
		this.emitFormEvent('input', { value: this.value });
	}

	public _handleChange(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this._takeText(input.value);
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
