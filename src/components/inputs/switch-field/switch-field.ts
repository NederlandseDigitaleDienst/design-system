/**
 * Nederlandse Digitale Dienst Switch Field Component (Lit + TypeScript)
 *
 * A switch toggle with an inline label for use in forms.
 *
 * @element nldd-switch-field
 * @keywords toggle, toggles, schakelaar
 * @related nldd-checkbox-field, nldd-radio-button-field
 * @attr {'content'} color - 'content' draws the control and its label in the color of the text around it, for a field on a colored surface such as the content area of nldd-hero. Passed to the control inside.
 * @attr {string} label - Label text for the switch. Supports **bold** markdown syntax, for the word that tells the options apart; the accessible name takes the text without the markers. Text only: a link or an nldd-term about the choice goes in the help text of the nldd-form-field around it.
 * @attr {boolean} checked - Checked state
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Name for form submission
 * @attr {string} value - Value for form submission
 * @attr {boolean} required - Required state
 * @attr {boolean} disabled - Disabled state
 *
 * @fires change - When checked state changes; detail: { checked: boolean, value: string }
 */
import { LitElement } from 'lit';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { switchFieldStyles } from './switch-field.styles.js';
import { switchFieldTemplate } from './switch-field.template.js';
import type { NLDDSwitch } from '../switch/switch.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { FormAssociated, uncheckedValidity, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

@customElement('nldd-switch-field')
export class NLDDSwitchField extends DescribedBy(FormAssociated(LitElement)) {
	static override styles = switchFieldStyles;

	static formProperties = ['checked'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;

	/** 'content' draws the control and its label in the surrounding text color. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	color: '' | 'content' = '';

	@property({ type: String })
	label = '';

	@property({ type: Boolean, reflect: true })
	checked = false;

	/**
	 * Marks the control as invalid.
	 *
	 * Announced and not drawn. What is wrong belongs in an
	 * nldd-validation-list, in words: a red ring around a single
	 * checkbox or radio would say the option is wrong, while it is the question
	 * that is unanswered. `aria-invalid` still goes on the control, because
	 * choosing not to show something is not a reason to keep quiet about it.
	 */
	@property({ type: Boolean, reflect: true })
	invalid = false;

	/** Reflected: form association reads the host's name attribute, so setting
	 *  the property alone must still register the field with the form. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	@property({ type: String })
	value = 'on';

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	override formValue(): FormValue {
		return this.checked ? this.value : null;
	}

	/** The switch that carries `required` sits in a shadow root of its own,
	 *  where the form cannot see it. */
	override ownValidity(): OwnValidity | null {
		return uncheckedValidity(this);
	}

	/** Enter submits the form, as from a native one. The control inside is in this
	 *  shadow root, out of reach of the form. */
	public _handleKeyDown(e: KeyboardEvent): void {
		submitOnEnter(this, e);
	}

	public _handleChange(e: Event): void {
		// The switch inside fires a composed `input` and `change`; the field sends
		// its own, once it has the new state.
		e.stopPropagation();
		this.checked = (e as CustomEvent<{ checked: boolean }>).detail.checked;
		this.emitFormEvent('input');
		this.emitFormEvent('change', { checked: this.checked, value: this.value });
	}

	/**
	 * Delegates focus to the inner `<nldd-switch>`. Lets consumers call `switchFieldEl.focus()` without
	 * reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this.shadowRoot?.querySelector<NLDDSwitch>('nldd-switch')?.focus(options);
	}

	/** The switch it renders knows which element inside itself is the control. */
	override describedTarget(): Element | null {
		return this.shadowRoot?.querySelector('nldd-switch') ?? null;
	}

	override render() {
		return switchFieldTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-switch-field': NLDDSwitchField;
	}
}
