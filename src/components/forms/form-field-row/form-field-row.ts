/**
 * Nederlandse Digitale Dienst Form Field Row Component (Lit + TypeScript)
 *
 * Short fields side by side that answer one question together, such as a
 * postcode and a house number. Each field is an nldd-form-field
 * with its own label above its box. What is said about them stands under the
 * whole row, so a narrow field never has to hold a long message.
 *
 * The validation lists and the help text are children of the row, not of the
 * fields in it. One with `for` is about the control with that id: it describes
 * that control alone, and a list judges as soon as that control is `invalid`.
 * One without `for` is about the row as a whole, such as an address that does
 * not exist: a list judges as soon as any control in the row is `invalid`. A
 * message under the row names the field it is about, because its place no
 * longer says so: "Vul een huisnummer in", not "Dit is verplicht".
 *
 * The fields in a row have no validation list or help text of their own, and
 * their labels stand above their boxes, whatever `label-alignment` the form
 * has. The row is for fields that fit side by side on a phone as well; it
 * wraps them only as a last resort.
 *
 * A row needs no label. Under a heading that says what it is about, such as
 * "Je woning", the labels of its fields say enough, and the row adds no layer:
 * no role and no name. Give it a `label` when its fields say little on their
 * own, such as Dag, Maand and Jaar under "Geboortedatum". The row is then a
 * group named by that label, as a fieldset with a legend is, and what is said
 * about the row as a whole describes the group. Without a label, that goes to
 * the first field.
 *
 * @element nldd-form-field-row
 * @keywords velden naast elkaar, postcode, huisnummer, adres
 * @related nldd-form-field
 *
 * @attr {'top'|'right'|'left'} label-alignment - 'top' (default) | 'right' | 'left'. Where the label of the row stands, as on nldd-form-field: beside the fields, it is the column the labels of the form stand in. A value of its own wins over the one of a wrapping nldd-form. The fields in the row keep their labels on top.
 * @attr {string} label - Name of the row as a group, above its fields. Omit when the labels of the fields say enough, such as under a heading.
 * @attr {string} supporting-label - Short supporting text below the label of the row. Supports **bold** markdown syntax. Read as part of the accessible description of the group.
 * @attr {string} help-text - Help text below the row, about the row as a whole, as plain text. Supports **bold** markdown syntax. Help text with a link goes in the `help-text` slot, which takes its place.
 * @attr {boolean} optional - Shows an optional badge next to the label of the row, and adds it to the name of the group. Mark an optional field in the row on that field instead.
 * @attr {object} translations - Override translation keys, the ones of nldd-form-field (the text of the optional badge); unset keys fall back to Dutch
 *
 * @childattr {string} for - On help text in the row: the id of the control it is about. It describes that control alone, and stands with the validation lists.
 *
 * @slot - The nldd-form-field elements, side by side, and the nldd-validation-list elements, which stand under them.
 * @slot help-text - Help text with more than plain text in it, such as a link: an nldd-text with a `<p>` in it, under the row. Takes the place of `help-text`. With `for`, about that one control.
 *
 * @example
 * <nldd-form-field-row>
 *   <nldd-form-field label="Postcode">
 *     <nldd-text-field id="postcode" name="postcode" width="128px" autocomplete="postal-code" required></nldd-text-field>
 *   </nldd-form-field>
 *   <nldd-form-field label="Huisnummer">
 *     <nldd-text-field id="huisnummer" name="huisnummer" width="112px" required invalid></nldd-text-field>
 *   </nldd-form-field>
 *   <nldd-validation-list for="huisnummer">
 *     <nldd-validation-item id="huisnummer-required" required>Vul een huisnummer in</nldd-validation-item>
 *   </nldd-validation-list>
 * </nldd-form-field-row>
 */
import { LitElement } from 'lit';
import { customElement } from '../../../utilities/custom-element.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';
import { NLDDFormFieldBase } from '../form-field/form-field-base.js';
import { formFieldRowStyles } from './form-field-row.styles.js';
import { formFieldRowTemplate } from './form-field-row.template.js';

const isValidationList = (el: Element): boolean => el.localName === 'nldd-validation-list';
const isHelpText = (el: Element): boolean => el.getAttribute('slot') === 'help-text';
/** Help text about one control, which stands with the validation lists. */
const isHelpTextFor = (el: Element): boolean => isHelpText(el) && Boolean(el.getAttribute('for'));


/* ============================================================
   nldd-form-field-row
   ============================================================ */

@customElement('nldd-form-field-row')
export class NLDDFormFieldRow extends NLDDFormFieldBase {
	static override styles = formFieldRowStyles;

	/**
	 * The row places its children itself: the fields side by side, and the
	 * validation lists and help text about one control under them. The slot
	 * attribute cannot say that, since a list has no slot of its own to name,
	 * and writing one onto it would be writing into the app's markup.
	 */
	static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: 'manual' };

	/** The help text about one control, and the control it describes, to take that back. */
	private _describedByHelpText = new Map<Element, Element>();

	protected override get _isGroup(): boolean {
		return true;
	}

	/** Without a name the row has no role to carry a description, and its first field takes it. */
	protected override _groupTarget(): Element | null {
		return this._accessibleName() ? this : (this._inputs[0] ?? null);
	}

	override render() {
		return formFieldRowTemplate(this);
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		for (const [helpText, control] of this._describedByHelpText) withdrawInputDescribedBy(control, helpText);
		this._describedByHelpText.clear();
	}

	protected override _onSlotChange(): void {
		this._assignSlots();
		super._onSlotChange();
	}

	/** Help text about the row as a whole: the help text about one control is not. */
	protected override _helpTexts(): Element[] {
		return super._helpTexts().filter(el => !isHelpTextFor(el));
	}

	/**
	 * Says each help text with `for` to the control it names, and the rest of
	 * the description as nldd-form-field does. Each help text speaks for itself,
	 * so two about one control both reach it.
	 */
	protected override _syncDescription(): void {
		super._syncDescription();
		const root = this.getRootNode() as Document | ShadowRoot;
		const next = new Map<Element, Element>();
		for (const helpText of Array.from(this.children).filter(isHelpTextFor)) {
			const control = root.getElementById?.(helpText.getAttribute('for')!);
			if (control) next.set(helpText, control);
		}
		for (const [helpText, control] of this._describedByHelpText) {
			if (next.get(helpText) !== control) withdrawInputDescribedBy(control, helpText);
		}
		for (const [helpText, control] of next) {
			contributeInputDescribedBy(control, helpText, 'help-text', (helpText as HTMLElement).hidden ? [] : [helpText]);
		}
		this._describedByHelpText = next;
	}

	/** Puts each child in its place: a field in the row, a message under it. */
	private _assignSlots(): void {
		const slot = (name: string) => this.renderRoot.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
		const fields = slot('fields');
		const messages = slot('messages');
		const helpText = slot('help-text');
		if (!fields || !messages || !helpText) return;
		const children = Array.from(this.children);
		fields.assign(...children.filter(el => !isValidationList(el) && !isHelpText(el)));
		messages.assign(...children.filter(el => isValidationList(el) || isHelpTextFor(el)));
		helpText.assign(...children.filter(el => isHelpText(el) && !isHelpTextFor(el)));
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-form-field-row': NLDDFormFieldRow;
	}
}
