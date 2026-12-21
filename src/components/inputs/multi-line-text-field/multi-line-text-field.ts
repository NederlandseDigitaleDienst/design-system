/**
 * Nederlandse Digitale Dienst Multi-line Text Field Component (Lit + TypeScript)
 *
 * @element nldd-multi-line-text-field
 * @keywords textarea, tekstvak
 * @related nldd-text-field, nldd-rich-text-editor
 *
 * @attr {'md'|'sm'} size - 'md' (default) | 'sm'. Set automatically by nldd-form-field.
 * @attr {'none'|'vertical'|'auto'} resize - 'none' | 'vertical' | 'auto' (default). 'auto' grows with content (native field-sizing), no manual handle.
 * @attr {number} rows - Initial visible rows (minimum height). Default: 3.
 * @attr {number} max-rows - Most visible rows: past them the text scrolls inside the field, and fades at the edge where more text waits. For a field that must not grow with its text, such as a comment under a list. Below `rows` it wins: the field then also starts at `max-rows`. Default: 0, no limit (the field grows and the page scrolls).
 * @attr {string} width - Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container.
 * @attr {string} placeholder - Placeholder text
 * @attr {string} accessible-label - Accessible label forwarded to the inner textarea. Set automatically by nldd-form-field.
 * @attr {boolean} counter - Shows how many characters are left under the text, with `maxlength`. The field then lets you type past the limit: the count turns into how many are too many, and the field is invalid with `tooLong` until the text is short enough. Without `counter`, `maxlength` stops typing at the limit, as on a native textarea.
 * @attr {boolean} valid - Marks the field as valid
 * @attr {boolean} invalid - Marks the field as invalid
 * @attr {string} name - Textarea name for form submission
 * @attr {string} input-id - Sets the id on the native textarea. Set automatically by nldd-form-field.
 * @attr {string} value - The textarea value
 * @attr {'none'|'text'|'decimal'|'numeric'|'tel'|'search'|'email'|'url'} keyboard - Which virtual keyboard a phone or tablet raises, forwarded as `inputmode`: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'. It changes nothing about what the field accepts, and nothing at all on a desktop.
 * @attr {'enter'|'done'|'go'|'next'|'previous'|'search'|'send'} enter-key - What the Enter key of the virtual keyboard says, forwarded as `enterkeyhint`: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'. In a field where Enter starts a new line, leave it alone.
 * @attr {number} minlength - Fewest characters the value may have.
 * @attr {number} maxlength - Most characters the value may have. Typing stops there, unless `counter` is set.
 * @attr {boolean} required - Required state
 * @attr {string} autocomplete - Autocomplete hint
 * @attr {boolean} no-spellcheck - Disables browser spellchecking on the inner textarea
 * @attr {boolean} readonly - Readonly state
 * @attr {boolean} disabled - Disabled state
 *
 * @slot button - One `nldd-button`, `nldd-icon-button` or `nldd-toggle-button` in a row under the text, inside the border: the one action of a form that is only this field (post a reply, add a note), or an aid for filling in the field, such as an `nldd-toggle-button` that starts and stops dictation. The field passes on its corner, so the button's corners follow the field's. The field sets its `size`, `sm` in a field of `md` and `xs` in one of `sm`; a `size` of your own is overwritten. A disabled field disables the button too. Give it `type="submit"` in a form, and its own `text`. A form with more fields keeps its buttons in `nldd-form-actions`.
 *
 * @method focusAtEnd() - Focuses the field with the caret after the last character, as it is after typing the text. For a field that opens with text to change in it, such as a message being edited. Takes the options of `focus()`, such as `preventScroll`.
 *
 * @fires input - When value changes
 * @fires change - When value is committed (blur)
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { deferFocus } from '../../../utilities/defer-focus.js';
import { nlddMultiLineTextFieldTranslations } from './multi-line-text-field.i18n.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { multiLineTextFieldStyles } from './multi-line-text-field.styles.js';
import { multiLineTextFieldTemplate } from './multi-line-text-field.template.js';
import type { Keyboard, EnterKey } from '../text-field/text-field.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { FieldButtonController } from '../../../utilities/field-button-controller.js';
import { ScrollFadeController, releaseScrollFade } from '../../../assets/styles/scroll-fade.js';
import { styleState } from '../../../utilities/element-state.js';
import { CharacterCountController } from '../../../utilities/character-count.js';
import { LiveRegionController } from '../../../utilities/live-region.js';

export type ResizeMode = 'none' | 'vertical' | 'auto';

export type { Keyboard, EnterKey } from '../text-field/text-field.js';

@customElement('nldd-multi-line-text-field')
export class NLDDMultiLineTextField extends DescribedBy(FormAssociated(withTranslations(LitElement, nlddMultiLineTextFieldTranslations))) {

	static override shadowRootOptions = {
		...LitElement.shadowRootOptions,
		delegatesFocus: true,
	};

	static override styles = multiLineTextFieldStyles;

	static formProperties = ['value'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;
	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;


	/** @internal The `button` slot: its size, its disabled state, and whether it is filled. */
	_button = new FieldButtonController(this);


	@property({ reflect: true, converter: reflectNonDefault<'sm' | 'md'>('md') })
	size: 'sm' | 'md' = 'md';

	@property({ reflect: true, converter: reflectNonDefault<ResizeMode>('auto') })
	resize: ResizeMode = 'auto';

	@property({ type: Number })
	rows = 3;

	@property({ attribute: 'max-rows', reflect: true, converter: reflectNonDefault<number>(0) })
	maxRows = 0;

	/** Optional fixed width (any CSS length). When unset, the field stretches to fill its container. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	placeholder = '';

	/** Accessible label forwarded to the inner <textarea>. Set automatically by nldd-form-field. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Shows the characters left under the text, with `maxlength`, and lets the text run past the limit. */
	@property({ type: Boolean, reflect: true })
	counter = false;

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

	@query('.multi-line-text-field__input')
	private _textarea!: HTMLTextAreaElement;

	private _fade = new ScrollFadeController(this, () => (this._scrollsInside ? this._textarea : null));

	/** Whether the text can scroll inside the field, and so fade: with a limit,
	 *  at a fixed height, or where the field cannot grow with its text. */
	private get _scrollsInside(): boolean {
		return this.maxRows > 0 || this.resize !== 'auto' || !CSS.supports('field-sizing', 'content');
	}

	/** @internal The count under the text: with `counter` and a `maxlength`. */
	_count = new CharacterCountController(this, {
		max: () => (this.counter ? this.maxlength : undefined),
		value: () => this.value,
		text: (key, count) => this._t(`components.multi-line-text-field.${key}`, { count }),
		announce: (message) => this._live.say(message),
	});

	private _live = new LiveRegionController(this, () => this.shadowRoot?.querySelector<HTMLElement>('.multi-line-text-field__announcer'));

	/** Set while a value comes from typing, so updated() can tell it from one the app set. */
	private _valueFromInput = false;

	/** Past the limit with `counter`: the textarea has no `maxlength` then, so
	 *  the field says it is too long itself. */
	override ownValidity(): OwnValidity | null {
		if (!this._count.tooLong) return null;
		return {
			flags: { tooLong: true },
			message: this._t('components.multi-line-text-field.too-long-error-text', { max: this.maxlength! }),
		};
	}

	/** The limit, read with the field, so it is known before typing. */
	override ownDescriptions(): readonly Element[] {
		const maximum = this._count.counting ? this.shadowRoot?.querySelector('.multi-line-text-field__maximum') : null;
		return maximum ? [maximum] : [];
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('value')) {
			if (this._scrollsInside) this._fade.release();
			// A value the app sets is not read, so the count read last no longer holds.
			if (!this._valueFromInput) {
				this._count.cancel();
				this._live.show('');
			}
			this._valueFromInput = false;
		}
		if (changed.has('width')) {
			const w = this.width;
			if (w && w !== 'full' && CSS.supports('width', w)) {
				this.style.setProperty('--_multi-line-text-field-width', w);
			} else {
				this.style.removeProperty('--_multi-line-text-field-width');
			}
		}
		if (changed.has('rows')) {
			// Expose rows to CSS so the resize="auto" min-height can floor the field
			// at the configured number of lines (field-sizing: content otherwise
			// ignores the rows attribute and lets it shrink to one line).
			this.style.setProperty('--_multi-line-text-field-rows', String(this.rows));
		}
		if (changed.has('maxRows')) {
			this.style.setProperty('--_multi-line-text-field-max-rows', String(this.maxRows));
			// The attribute stays when it is 0 in markup, so the styles read this instead.
			styleState(this, 'max-rows', this.maxRows > 0);
		}
		// A field that no longer scrolls inside would keep the fade it had. The
		// controller no longer follows it then, so release the textarea itself.
		if ((changed.get('maxRows') !== undefined || changed.get('resize') !== undefined) && this._textarea) releaseScrollFade(this._textarea);
		if (changed.has('resize') && this.resize === 'auto' && this._textarea) {
			// Manual resize sets inline width/height on the textarea, which would
			// override field-sizing: content. Clear them when switching to auto.
			this._textarea.style.width = '';
			this._textarea.style.height = '';
		}
	}

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		super.focus(options);
	}

	/**
	 * Focuses the field with the caret after the last character, as it is after
	 * typing the text. For a field that opens with text to change in it, such as
	 * a message in nldd-message that is being edited.
	 */
	focusAtEnd(options?: FocusOptions): void {
		if (deferFocus(this, options, () => this.focusAtEnd(options))) return;
		const textarea = this._textarea;
		if (!textarea) return;
		textarea.focus(options);
		textarea.setSelectionRange(textarea.value.length, textarea.value.length);
	}

	override formValue(): FormValue {
		// Null, which React and Vue pass on, is no text, as on a native field.
		return this.value ?? '';
	}

	public _handleInput(e: Event): void {
		e.stopPropagation();
		const textarea = e.target as HTMLTextAreaElement;
		// Only a change reaches updated(), which clears the flag again.
		this._valueFromInput = textarea.value !== this.value;
		this.value = textarea.value;
		this.emitFormEvent('input', { value: this.value });
		this._count.schedule();
	}

	public _handleChange(e: Event): void {
		e.stopPropagation();
		const textarea = e.target as HTMLTextAreaElement;
		this.value = textarea.value;
		this.emitFormEvent('change', { value: this.value });
	}

	override render() {
		return multiLineTextFieldTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-multi-line-text-field': NLDDMultiLineTextField;
	}
}
