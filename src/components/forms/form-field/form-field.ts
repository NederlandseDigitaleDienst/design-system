/**
 * Nederlandse Digitale Dienst Form Field Component (Lit + TypeScript)
 *
 * A field around one input: its label, supporting label, optional badge,
 * validation and help text. It finds the input among its children, hands it
 * the label as its accessible name and gives it an id, so you write no `for`
 * or `id` yourself. An input that is defined later, as the autoloader does,
 * or that appears later inside a wrapper, is found when it arrives. The input
 * is the first one it finds, leaving out what sits in an nldd-toolbar inside
 * the field: a toolbar works on the field, such as the formatting bar above an
 * nldd-rich-text-editor, and is never the field itself. A native `for` cannot cross
 * a shadow boundary, so a click on the label focuses the input from script.
 *
 * Mark the optional fields with `optional`, not the required ones; the design
 * guidelines say why. Put the requirements on a value in an
 * nldd-validation-list inside the same field. What only your server knows,
 * such as a password found in a breach, the app names in `unmet` on the input
 * itself: see nldd-validation-list. The field hands the list its input, and
 * the list adds its items on screen to the accessible description of that
 * input itself. A list with a `for` of its own describes the control it names
 * instead. The list is a direct child of the field, also when the input sits in
 * a wrapper: a list deeper down is not the field's, and the field does not
 * touch it.
 *
 * Plain help text goes in `help-text`. Help text with more in it, such as a
 * link, goes in an nldd-text in the `help-text` slot. That nldd-text takes the
 * look of help text, as the attribute does, so every help text looks the same:
 * a size, color or weight of its own does nothing there.
 *
 * A field is about one control. A question that takes more than one, such as
 * a radio group with an "Anders" text field, is a `group`: the field is then
 * the group, named by its label, and describes itself rather than its first
 * control. Short fields side by side, such as a postcode and a house number,
 * each with a label of their own, are fields in an nldd-form-field-row. More
 * than one question are more fields.
 *
 * An answer that is already known and cannot change is text in a field without a
 * `label`, with what to say about it in `help-text`.
 *
 * The accessible name is the label, followed by "optioneel" when the field is
 * `optional`. The accessible description follows the order on screen: the
 * supporting label, then what is wrong, then the help text, from the slot or
 * `help-text`. The supporting label and `help-text` are text in the field
 * itself. A control that carries its own role, such as a radio group or a
 * native input, and a field that is a `group`, can only take text as
 * `aria-description`, which a browser reads only while no element describes
 * it: not while an error shows, and not beside help text in the slot. Put the
 * supporting label in that help text then.
 *
 * @element nldd-form-field
 * @keywords veld, label
 *
 * @attr {'top'|'right'|'left'} label-alignment - 'top' (default) | 'right' | 'left'. A value of its own wins over the one of a wrapping nldd-form.
 * @attr {string} label - Field label text. Omit for no-label layout. Supports **bold** markdown syntax, for the word to type in a confirmation; the accessible name of the control takes the text without the markers.
 * @attr {string} supporting-label - Short supporting text below the label. Same typography as optional badge. Supports **bold** markdown syntax. Read as part of the accessible description of the input, first, before the validation and the help text.
 * @attr {boolean} optional - Shows an optional badge next to the label, and adds it to the accessible name of the input. Its text is the translation key `components.form-field.optional-label` ("Optioneel"); the name is `components.form-field.optional-accessible-label` ("{label}, optioneel").
 * @attr {string} help-text - Help text below the input, as plain text. Supports **bold** markdown syntax. Read as part of the accessible description of the input, after the supporting label and the validation. Help text with a link, or text that every screen reader has to read, goes in the `help-text` slot, which takes its place: on a control with a role of its own and on a `group`, `help-text` is an `aria-description`, which not every screen reader reads.
 * @attr {boolean} group - One question answered with more than one control, such as a radio group with an "Anders" text field. The field is then a group named by the label, as a fieldset with a legend is, and each control names itself. Without a `label` it takes no role. A radio group or a checkbox group is a group of its own already and needs no `group`. Fields side by side that each need a visible label go in an nldd-form-field-row.
 * @attr {object} translations - Override translation keys, such as the text of the optional badge; unset keys fall back to Dutch
 *
 * @slot - The slotted input (e.g. nldd-text-field) and its nldd-validation-list.
 * @slot help-text - Help text with more than plain text in it, such as a link: an nldd-text with a `<p>` in it. It takes the look of help text, whatever `size`, `color` or `weight` it has. Takes the place of `help-text`.
 *
 * @example
 * <nldd-form-field label="Password">
 *   <nldd-password-field invalid></nldd-password-field>
 *   <nldd-validation-list>
 *     <nldd-validation-item id="password-required" required>This field is required.</nldd-validation-item>
 *     <nldd-validation-item id="password-length" minlength="8">Must be at least 8 characters.</nldd-validation-item>
 *   </nldd-validation-list>
 *   <nldd-text slot="help-text">
 *     <p>We only use this to sign you in. <a href="/help">Learn more</a>.</p>
 *   </nldd-text>
 * </nldd-form-field>
 */

import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { formFieldStyles } from './form-field.styles.js';
import { formFieldTemplate } from './form-field.template.js';
import { NLDDFormFieldBase } from './form-field-base.js';

export type { LabelAlignment } from './form-field-base.js';


/* ============================================================
   nldd-form-field
   ============================================================ */

@customElement('nldd-form-field')
export class NLDDFormField extends NLDDFormFieldBase {
	static override styles = formFieldStyles;

	/**
	 * Makes the field a group around more than one control, named by the label.
	 *
	 * Through its own role and not a `<fieldset>`: a legend in a shadow root
	 * does not name the controls in its slot for NVDA in Firefox, which is why
	 * nldd-form-section rendered its fieldset in the light DOM. A role and a
	 * name on the host are the same thing to assistive software, and reach.
	 */
	@property({ type: Boolean, reflect: true })
	group = false;

	protected override get _isGroup(): boolean {
		return this.group;
	}

	protected override _needsLook(changed: Map<PropertyKey, unknown>): boolean {
		return super._needsLook(changed) || changed.has('group');
	}

	override render() {
		return formFieldTemplate(this);
	}

	/**
	 * Called when the label is clicked. Focuses the slotted input.
	 *
	 * The label carries no `for` and does not wrap the control, which sits in
	 * the slot beside it, so it labels nothing as far as the platform is
	 * concerned and has no activation behavior to suppress. Focus is moved by
	 * hand instead. This is a field caption, not a control label: it never
	 * toggles a checkbox or picks a radio, because every one of those carries
	 * its own label, and a caption over a group could not say which one it
	 * meant anyway.
	 *
	 * Reaching the control relies on it being focusable: a native input, or a
	 * component with its own `focus()` or `delegatesFocus`. Components that
	 * wrap a control owe consumers that `focus()`.
	 */
	public _focusInput(e: Event) {
		const input = this._findInputs()[0];
		if (!input) return;

		e.preventDefault();
		(input as HTMLElement).focus();
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-form-field': NLDDFormField;
	}
}
