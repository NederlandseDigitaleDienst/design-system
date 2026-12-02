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
 * nldd-text-editor, and is never the field itself. A native `for` cannot cross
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
 * a date in three fields or a radio group with an "Anders" text field, is a
 * `group`: the field is then the group, named by its label, and describes
 * itself rather than its first control. More than one question are more
 * fields.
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
 * @attr {string} help-text - Help text below the input, as plain text. Supports **bold** markdown syntax. Read as part of the accessible description of the input, after the supporting label and the validation. Help text with a link, or text that every screen reader has to read, goes in the `help-text` slot, which takes its place: on a control with a role of its own and on a `group`, `help-text` is an `aria-description`, which not every screen reader reads.
 * @attr {boolean} optional - Shows an optional badge next to the label, and adds it to the accessible name of the input. Its text is the translation key `components.form-field.optional-label` ("Optioneel"); the name is `components.form-field.optional-accessible-label` ("{label}, optioneel").
 * @attr {boolean} group - One question answered with more than one control, such as a postcode and a house number. The field is then a group named by the label, as a fieldset with a legend is, and each control names itself. Without a `label` it takes no role. A radio group or a checkbox group is a group of its own already and needs no `group`.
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
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { sameItems } from '../../../utilities/same-items.js';
import { setOwnedAttribute } from '../../../utilities/owned-attribute.js';
import { stripBold } from '../../../utilities/render-marked.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';
import { formFieldStyles } from './form-field.styles.js';
import { formFieldTemplate } from './form-field.template.js';
import { internalsOf, setState, styleValueState } from '../../../utilities/element-state.js';
import { withTranslations } from '../../../utilities/with-translations.js';
import { nlddFormFieldTranslations } from './form-field.i18n.js';

export type LabelAlignment = 'top' | 'left' | 'right';

/** Help text in the `help-text` slot, which is never the input. */
const isHelpText = (el: Element): boolean => el.getAttribute('slot') === 'help-text';

/**
 * Whether this element is the input a field is about.
 *
 * Asked, not inferred. Every input in this system carries
 * `static isFormInput = true`, and a native `<input>`, `<select>` or
 * `<textarea>` is one by the platform's own definition. Nothing else counts,
 * deliberately: half the components in the package accept `accessible-label`
 * and taking that as the signal would let a tag or a button beside your field
 * be mistaken for the field.
 *
 * A consumer with an input of their own says so the same way, or names the
 * control themselves and leaves this field out of it.
 */
function isFormInput(el: Element): boolean {
	// A hidden input has no box and no place in the accessibility tree, so a
	// label or a description on it reaches no one. Server-rendered forms put
	// them beside the control (a Django formset's counters).
	return (el instanceof HTMLInputElement && el.type !== 'hidden')
		|| el instanceof HTMLSelectElement
		|| el instanceof HTMLTextAreaElement
		|| (el.constructor as { isFormInput?: boolean }).isFormInput === true;
}

const isToolbar = (el: Element): boolean => el.tagName.toLowerCase() === 'nldd-toolbar';

/** Whether a toolbar sits between `el` and `top`, a child of the field. */
function inToolbar(el: Element, top: Element): boolean {
	for (let node = el.parentElement; node && node !== top; node = node.parentElement) {
		if (isToolbar(node)) return true;
	}
	return false;
}

// crypto.randomUUID() requires a secure context (HTTPS or localhost).
// The fallback uses Math.random() which is sufficient for non-security-sensitive DOM IDs.
function generateId(): string {
	const uuid = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
	return `nldd-field-input-${uuid}`;
}


/* ============================================================
   nldd-form-field
   ============================================================ */

/** A validation list as the field sees it: what it reads, what it describes, and in a group what it judges by. */
type FieldValidationList = HTMLElement & { control: Element | null; describes: Element | null | undefined; judgedBy: readonly Element[] };

@customElement('nldd-form-field')
export class NLDDFormField extends withTranslations(LitElement, nlddFormFieldTranslations) {
	static override styles = formFieldStyles;

	/**
	 * Controls how the label is positioned relative to the input.
	 *  - 'top'   : label above the input (default)
	 *  - 'right' : 240 px column, right-aligned text
	 *  - 'left'  : 240 px column, left-aligned text
	 *
	 * Collapses to 'top' automatically when the container is < 640 px wide.
	 *
	 * Default is `undefined` (and not `'top'`) so Lit doesn't reflect the
	 * default value to the attribute on first update. That keeps the
	 * "no own value set" state visible to CSS as `:not([label-alignment])`,
	 * which the alignment inherited from nldd-form relies on. Visually
	 * `undefined` and `'top'` render identically (no `[label-alignment]`
	 * rules apply for either).
	 */
	@property({ type: String, attribute: 'label-alignment', reflect: true })
	labelAlignment: LabelAlignment | undefined = undefined;

	/** @internal Set by a wrapping nldd-form: its `label-alignment`. No attribute:
	 *  the styles read it as `:state(form-label-left)` or `:state(form-label-right)`,
	 *  and a `label-alignment` of its own wins. */
	@property({ attribute: false })
	formLabelAlignment: LabelAlignment | undefined = undefined;

	/** Label text. When empty no label is rendered but side-alignment indent is preserved. */
	@property({ type: String })
	label = '';

	/**
	 * Short supporting text shown below the label. Same typography as the
	 * optional badge. Use `help-text` for longer descriptive text.
	 */
	@property({ type: String, attribute: 'supporting-label' })
	supportingLabel = '';

	/** Plain help text below the input. Help text with a link goes in the `help-text` slot. */
	@property({ type: String, attribute: 'help-text' })
	helpText = '';

	/**
	 * When true an "Optional" badge is shown next to the label.
	 * Required fields are intentionally left unmarked per design spec.
	 *
	 * Note: nldd-form-field does not auto-propagate `required` or `aria-required`
	 * to the slotted input. If the field is required, set `required` directly
	 * on the slotted input element so screen readers announce it correctly.
	 */
	@property({ type: Boolean })
	optional = false;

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

	private _childObserver: MutationObserver | null = null;
	/** The validation lists this field told what to read and describe, to take that back from one that leaves. */
	private _lists: FieldValidationList[] = [];

	/** The last label this field wrote onto the control, so it only takes back its own. */
	private _appliedLabel: string | null = null;
	/** The control this field is about now, to hand back what it wrote when that changes. */
	private _input: Element | null = null;
	/** The element this field contributes its supporting label and help text to: its input, or itself as a group. */
	private _describing: Element | null = null;
	/** Tags of children that are not defined yet, waited for once each. */
	private _pendingTags = new Set<string>();
	/** The inputs found last time, whose own content the observer leaves alone. */
	private _inputs: readonly Element[] = [];
	/** Whether this field gave itself the role of a group, to take it back. */
	private _grouped = false;
	/** Whether the first update is behind us: Lit reports every property as changed on that one. */
	private _settled = false;

	override render() {
		return formFieldTemplate(this);
	}

	override updated(changed: Map<PropertyKey, unknown>) {
		// `firstUpdated` has looked already, with every property as it is now:
		// Lit calls it in the same update, just before this.
		if (!this._settled) {
			this._settled = true;
			return;
		}
		if (changed.has('label') || changed.has('optional') || changed.has('translations') || changed.has('group')) {
			this._onSlotChange();
		} else if (changed.has('supportingLabel') || changed.has('helpText')) {
			this._syncDescription();
		}
	}

	override willUpdate(changed: Map<string, unknown>) {
		super.willUpdate(changed);
		if (changed.has('formLabelAlignment')) styleValueState(this, 'form-label', this.formLabelAlignment, ['left', 'right']);
	}

	override connectedCallback() {
		super.connectedCallback();
		// The whole subtree: an input that appears later inside a wrapper (a `v-if`
		// in a `div`) is as much the field's input as a direct child. Then a list
		// that names another control with `for`, and help text that is hidden or
		// shown, since a hidden element that is referenced is still read out.
		// Only the attributes of its own children count: a slot or a `for` deeper
		// down, such as in a toolbar of a text editor, is about something else.
		// What changes inside an input it found is the input's own business, such
		// as the options an app slots into a combo box on every keystroke, and a
		// validation list describes its control with its items itself.
		this._childObserver = new MutationObserver((mutations) => {
			const ownChild = (m: MutationRecord) => (m.target as Element).parentElement === this;
			const inInput = (m: MutationRecord) => this._inputs.some(input => input.contains(m.target));
			const inList = (m: MutationRecord) => Boolean((m.target as Element).closest?.('nldd-validation-list'));
			const elementsMoved = (m: MutationRecord) => [...m.addedNodes, ...m.removedNodes].some(n => n.nodeType === Node.ELEMENT_NODE);
			const moved = mutations.some(m => (ownChild(m) && (m.attributeName === 'slot' || m.attributeName === 'for'))
				|| (elementsMoved(m) && !inInput(m) && !inList(m)));
			if (moved) this._onSlotChange();
			else if (mutations.some(m => ownChild(m) && m.attributeName === 'hidden' && isHelpText(m.target as Element))) this._syncDescription();
		});
		this._childObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['slot', 'hidden', 'for'] });
		// Moved in the DOM: `firstUpdated` does not come again.
		if (this.hasUpdated) this._onSlotChange();
	}

	override firstUpdated() {
		this._onSlotChange();
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		this._childObserver?.disconnect();
		// Its input may stay on the page, moved elsewhere: take back what this
		// field said about it, its name and its description. Connecting again
		// says it again.
		if (this._input) this._release(this._input);
		this._input = null;
		for (const list of this._lists) this._letGo(list);
		this._lists = [];
		// The role and name of a group stay: they are this element's own, and
		// say nothing while it is off the page.
		if (this._describing) withdrawInputDescribedBy(this._describing, this);
		this._describing = null;
	}

	/**
	 * Waits for each child that is not defined yet, and looks again once it is.
	 *
	 * Whether an element is an input is asked of its class, and an element whose
	 * class is not registered yet has none to ask. The autoloader defines tags in
	 * the order it meets them, so the field is often defined before its input.
	 * Upgrading an element fires no mutation and no `slotchange`, so without this
	 * the field never looks again (#512).
	 */
	private _awaitUndefined(): void {
		for (const el of Array.from(this.querySelectorAll(':not(:defined)'))) {
			const tag = el.localName;
			if (this._pendingTags.has(tag)) continue;
			// One wait per tag while it is undefined: a field that leaves and comes
			// back before the tag arrives keeps the first wait, which still looks
			// when it does. Once defined, the tag no longer matches :not(:defined).
			this._pendingTags.add(tag);
			// A tag that is never defined, such as one of a framework, leaves the
			// promise waiting for good: it holds on to nothing more than a weak
			// reference, so a field that leaves the page can go.
			const field = new WeakRef(this);
			customElements.whenDefined(tag).then(() => {
				const self = field.deref();
				if (!self) return;
				self._pendingTags.delete(tag);
				if (self.isConnected) self._onSlotChange();
			});
		}
	}

	/** Hands back what this field wrote on a control it is no longer about. */
	private _release(control: Element): void {
		const attribute = this._labelAttribute(control);
		if (attribute) setOwnedAttribute(control, attribute, '', this._appliedLabel);
		this._appliedLabel = null;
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

	private _onSlotChange() {
		this._awaitUndefined();
		const inputs = this._findInputs();
		this._inputs = inputs;
		const input = inputs[0];
		// A consumer's own element can be an input too, which no selector can know.
		setState(this, 'has-input', Boolean(input));
		if (import.meta.env?.DEV) setState(this, 'multiple-inputs', inputs.length > 1);
		this._applyGroup();
		// A group names and describes itself, and none of its controls.
		const named = this.group ? undefined : input;
		if (this._input && this._input !== named) this._release(this._input);
		this._input = named ?? null;
		if (!input) {
			if (import.meta.env?.DEV) setState(this, 'list-reads-first-control', false);
			this._adoptValidationLists(null, inputs);
			this._syncDescription();
			return;
		}

		// An id on the control, for the app to point at, such as a `for` on a
		// validation list outside the field or a link to the field from an error
		// summary. `inputId` is a component that hands out the id of the control it
		// renders, which is a different question from how it wants to be named, so
		// it is asked separately (see _applyAccessibleLabel). A plain <input> gets
		// the id directly. The host never gets one, to avoid duplicate ids.
		if ('inputId' in input) {
			const existingId = (input as HTMLElement & { inputId: string }).inputId;
			const generatedId = existingId || generateId();
			(input as HTMLElement & { inputId: string }).inputId = generatedId;
		} else {
			if (!input.id) input.id = generateId();
		}

		if (named) this._applyAccessibleLabel(named);
		this._adoptValidationLists(input, inputs);
		this._syncDescription();
	}

	/**
	 * Gives this field the role and the name of a group, or takes them back.
	 *
	 * No role without a label: a group without a name is announced as just
	 * "group", which tells a screen reader user less than no group at all.
	 */
	private _applyGroup(): void {
		if (!this.group && !this._grouped) return;
		const internals = internalsOf(this);
		const name = this.group ? this._accessibleName() : '';
		internals.role = name ? 'group' : null;
		internals.ariaLabel = name || null;
		this._grouped = this.group;
	}

	/**
	 * Hands the label to the control as its accessible name, through whichever
	 * channel the control offers.
	 *
	 * It has to be handed over rather than referenced. `for` and
	 * `aria-labelledby` are IDREFs and an IDREF only resolves inside its own
	 * tree, so a label in this shadow root cannot point at a control in the
	 * consumer's light DOM.
	 *
	 * Which channel is a question about the control, not about its element
	 * kind, and those two came apart. `accessible-label` is the naming channel
	 * of this system: a component that has it forwards the name to whatever it
	 * renders inside. A native `<input>` takes `aria-label`. A component with
	 * neither carries a visible label of its own (`nldd-checkbox-field` and its
	 * siblings), and that label already names the control. Overwriting it would
	 * replace "Nieuwsbrief" with the caption above it, so those are left alone.
	 *
	 * The caption fills a gap, it does not overrule. A name set on the control
	 * itself is the more specific one, so this field leaves it alone and never
	 * takes back what it did not write.
	 */
	private _applyAccessibleLabel(input: Element): void {
		const attribute = this._labelAttribute(input);
		if (!attribute) return;

		this._appliedLabel = setOwnedAttribute(input, attribute, this._accessibleName(), this._appliedLabel);
	}

	/** The attribute through which this control takes a name, or null for one that names itself. */
	private _labelAttribute(input: Element): string | null {
		return 'accessibleLabel' in input
			? 'accessible-label'
			: input instanceof HTMLInputElement
				|| input instanceof HTMLSelectElement
				|| input instanceof HTMLTextAreaElement
				? 'aria-label'
				: null;
	}

	/**
	 * The label as a name: without its markers, and with "optioneel" after it
	 * when the field is optional.
	 *
	 * The badge is on screen beside the label, and a screen reader user needs it
	 * as much. In the name and not the description: a description is read later
	 * or not at all, depending on the reader's settings, while the name is read
	 * every time the field is reached. This field composes the name as a string
	 * anyway, so where the badge sits in the layout makes no difference.
	 */
	private _accessibleName(): string {
		const label = stripBold(this.label);
		if (!label || !this.optional) return label;
		return this._t('components.form-field.optional-accessible-label', { label });
	}

	/**
	 * Tells every validation list in this field what it is about, so it does
	 * not have to go looking. The list describes that control with its items
	 * itself.
	 *
	 * A list with a `for` of its own is left alone: that is how you say it is
	 * about a different control than the first, and it describes that one.
	 *
	 * In a `group` a list without `for` reads the value of the first control,
	 * judges as soon as any control of the group is `invalid`, and describes
	 * the group: what it says is about the question as a whole. A list that
	 * reads a value then quietly reads the first one, and nothing on screen
	 * would show it: the rules simply never match. Such a list needs a `for`.
	 */
	private _adoptValidationLists(input: Element | null, inputs: readonly Element[]): void {
		const lists = Array.from(this.children)
			.filter((el): el is FieldValidationList => el.tagName.toLowerCase() === 'nldd-validation-list');
		const group = this.group ? (this._accessibleName() ? this : null) : undefined;
		for (const list of lists) {
			const own = !list.getAttribute('for');
			if (own) list.control = input;
			list.describes = own ? group : undefined;
			// Only a new array when the controls changed: a new one each time
			// would render every list again on each look.
			const judgedBy = own && this.group ? inputs : [];
			// A list that is not defined yet, as with the autoloader, has none: sameItems takes that as empty.
			if (!sameItems(list.judgedBy, judgedBy)) list.judgedBy = [...judgedBy];
		}
		for (const list of this._lists) {
			if (!lists.includes(list)) this._letGo(list);
		}
		this._lists = lists;
		if (!import.meta.env?.DEV) return;

		const readsValue = lists.some(list => !list.getAttribute('for') && Array.from(list.children)
			.some(item => item.hasAttribute('match') || item.hasAttribute('minlength') || item.hasAttribute('maxlength')));
		setState(this, 'list-reads-first-control', readsValue && inputs.length > 1);
	}

	/**
	 * Takes back what this field told a validation list that is no longer its
	 * own: a list without `for` is about no control of it any more, one with a
	 * `for` describes that control. One that is in another field now is that
	 * field's to set.
	 */
	private _letGo(list: FieldValidationList): void {
		if (list.parentElement?.localName === 'nldd-form-field' && list.parentElement !== this) return;
		if (!list.getAttribute('for')) list.control = null;
		list.describes = undefined;
		if (list.judgedBy?.length) list.judgedBy = [];
	}

	/**
	 * The inputs in this field, in document order, wrapped or not. An input in
	 * another one, such as a checkbox field in a checkbox group, is part of that
	 * one and not counted.
	 *
	 * The first is the one the field is about. A field with more than one is a
	 * `group`, and then names none of them.
	 *
	 * Looking inside matters because a `div` or an `nldd-container` around your
	 * input is a normal thing to write. Stopping at that wrapper sent the id,
	 * the name and the error wiring to the wrapper and left the field unnamed,
	 * with nothing about it visible on screen.
	 *
	 * Finding nothing is a real answer: the field then wires up nothing at all
	 * and says so in DEV, rather than picking whatever came first and quietly
	 * treating a tag or a button as your input.
	 */
	private _findInputs(): Element[] {
		const found: Element[] = [];
		const children = Array.from(this.children)
			.filter(el => !isHelpText(el) && !isToolbar(el));
		for (const child of children) {
			if (isFormInput(child)) {
				found.push(child);
				continue;
			}
			for (const el of Array.from(child.querySelectorAll('*'))) {
				if (isFormInput(el) && !inToolbar(el, child) && !found.some(outer => outer.contains(el))) found.push(el);
			}
		}
		return found;
	}

	/**
	 * Says the supporting label and the help text of this field to what it is
	 * about: its input, or itself as a group. A group without a name has no role
	 * to carry a description, so nothing. The validation lists say their own
	 * part, and the input puts the parts in their order: the supporting label,
	 * what is wrong, the help text (see `contributeInputDescribedBy`).
	 *
	 * The supporting label and `help-text` sit in this shadow root, where no
	 * reference from the control can reach them, so they go over as text. Help
	 * text in the slot is in the light DOM and goes over as an element, which
	 * every control can point at: a host that carries its own role, such as a
	 * radio group, says text only as `aria-description`, and a browser drops
	 * that as soon as there is an `aria-describedby`.
	 */
	private _syncDescription() {
		const target = this.group ? (this._accessibleName() ? this : null) : this._input;
		if (this._describing && this._describing !== target) withdrawInputDescribedBy(this._describing, this);
		this._describing = target;
		if (!target) return;
		// Help text in the slot takes the place of `help-text`, also while it is hidden.
		const slotted = this._helpTexts();
		const supporting = stripBold(this.supportingLabel).trim();
		const helpText = stripBold(this.helpText).trim();
		contributeInputDescribedBy(target, this, 'supporting-label', supporting ? [supporting] : []);
		contributeInputDescribedBy(target, this, 'help-text', slotted.length
			? slotted.filter(el => !(el as HTMLElement).hidden)
			: helpText ? [helpText] : []);
	}

	/** The elements in the `help-text` slot. */
	private _helpTexts(): Element[] {
		return Array.from(this.children).filter(isHelpText);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-form-field': NLDDFormField;
	}
}
