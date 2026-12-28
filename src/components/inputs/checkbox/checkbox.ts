/**
 * Nederlandse Digitale Dienst Checkbox Component (Lit + TypeScript)
 *
 * The element itself is the checkbox. A `<label>` names it and switches it, with
 * `for` or around it, as with a native one. A checkbox with its label beside it
 * is nldd-checkbox-field.
 *
 * @example
 * <nldd-checkbox id="theme"></nldd-checkbox>
 * <label for="theme">Thema</label>
 *
 * @element nldd-checkbox
 * @keywords selectievakje, vinkje, toggle, toggles
 * @related nldd-radio-button, nldd-switch
 * @attr {'content'} color - 'content' draws the control in the color of the text around it, with the mark in the surface color (`--context-background-color`). A colored surface of your own sets that variable. For a control on a colored surface, such as the content area of nldd-hero, where the accent would not stand out. Without it the control uses the accent.
 * @attr {string} accessible-label - Accessible label, set as aria-label on this element: it is the checkbox. Not needed when a `<label>` points at it.
 * @attr {boolean} decorative - Renders the box only: no role, no focus, no
 *   name/value, nothing announced. For a control that owns the state elsewhere,
 *   such as a list row that is itself the checkbox; a second checkbox in there
 *   would nest a control inside a control.
 * @attr {boolean} no-tab - Takes the control out of the tab order (tabindex="-1"), for a control owned by a roving container (a row of an nldd-list, where the arrow keys move between rows) that manages focus itself. Still mouse- and script-focusable.
 * @attr {boolean} checked - Checked state
 * @attr {boolean} indeterminate - Indeterminate state (takes precedence over checked visually)
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Name for form submission
 * @attr {string} value - Value for form submission
 * @attr {boolean} required - Required state
 * @attr {boolean} disabled - Disabled state
 *
 * @fires change - Fired when the checkbox state changes; detail: { checked: boolean, value: string }
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { checkboxStyles } from './checkbox.styles.js';
import { checkboxTemplate } from './checkbox.template.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { CheckableHost } from '../../../utilities/checkable-host.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

@customElement('nldd-checkbox')
export class NLDDCheckbox extends DescribedBy(FormAssociated(LitElement)) {
	static override styles = checkboxStyles;

	static formProperties = ['checked'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;

	/** 'content' draws the control in the surrounding text color. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	color: '' | 'content' = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	decorative = false;

	/** Take the control out of the tab order (`tabindex="-1"`), for a control
	 *  owned by a roving container (an `nldd-list` sets it on the rows that are
	 *  not the current one) that manages focus itself. Still mouse- and
	 *  script-focusable. */
	@property({ type: Boolean, reflect: true, attribute: 'no-tab' })
	noTab = false;

	@property({ type: Boolean, reflect: true })
	checked = false;

	@property({ type: Boolean, reflect: true })
	indeterminate = false;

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

	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	@property({ type: String })
	value = 'on';

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	private _control = new CheckableHost(this, {
		role: 'checkbox',
		label: () => this.accessibleLabel,
		activate: () => this.toggle(),
		checked: () => (this.indeterminate ? 'mixed' : String(this.checked)),
	});

	override formValue(): FormValue {
		return this.checked ? this.value : null;
	}

	public toggle(): void {
		if (this.disabled) return;
		this.checked = !this.checked;
		this.indeterminate = false;
		// Both, as a native checkbox does.
		this.emitFormEvent('input');
		this.emitFormEvent('change', { checked: this.checked, value: this.value });
	}

	/** Focus before the first render waits: this is not focusable until then. */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		super.focus(options);
	}

	/** The element assistive software meets is this one, so the description and
	 *  the invalid state belong here rather than on something inside. */
	override describedTarget(): Element | null {
		return this;
	}

	override render() {
		return checkboxTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-checkbox': NLDDCheckbox;
	}
}
