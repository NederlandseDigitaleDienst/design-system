/**
 * What nldd-form-field and nldd-form-field-row share: the label as a name, the
 * controls found among the children, the validation lists told what they are
 * about, and the supporting label and help text said to what they describe.
 * Each element brings its own layout.
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { sameItems } from '../../../utilities/same-items.js';
import { setOwnedAttribute } from '../../../utilities/attribute-owned.js';
import { stripBold } from '../../../utilities/markdown-bold.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';
import { internalsOf, setState, styleValueState } from '../../../utilities/element-state.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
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
export function isFormInput(el: Element): boolean {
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
   Form field base
   ============================================================ */

/** A validation list as the field sees it: what it reads, what it describes, and in a group what it judges by. */
type FieldValidationList = HTMLElement & { control: Element | null; describes: Element | null | undefined; judgedBy: readonly Element[] };

export abstract class NLDDFormFieldBase extends withTranslations(LitElement, nlddFormFieldTranslations) {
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

	/** Whether this is a group around its controls: named and described itself, and none of them. */
	protected abstract get _isGroup(): boolean;

	/**
	 * What a group describes with its supporting label, its help text and a
	 * validation list without `for`: itself, once it has a name and with it
	 * the role of a group. A group without a name has no role to carry a
	 * description, so nothing.
	 */
	protected _groupTarget(): Element | null {
		return this._accessibleName() ? this : null;
	}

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
	protected _inputs: readonly Element[] = [];
	/** Whether this field gave itself the role of a group, to take it back. */
	private _grouped = false;
	/** Whether the first update is behind us: Lit reports every property as changed on that one. */
	protected _settled = false;

	override updated(changed: Map<PropertyKey, unknown>) {
		// `firstUpdated` has looked already, with every property as it is now:
		// Lit calls it in the same update, just before this.
		if (!this._settled) {
			this._settled = true;
			return;
		}
		if (this._needsLook(changed)) {
			this._onSlotChange();
		} else if (changed.has('supportingLabel') || changed.has('helpText')) {
			this._syncDescription();
		}
	}

	/** Whether a change asks for a new look at the controls, their names and descriptions. */
	protected _needsLook(changed: Map<PropertyKey, unknown>): boolean {
		return changed.has('label') || changed.has('optional') || changed.has('translations');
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
				// The tag can be defined and a child still wait for its class: Safari
				// runs this between the two when the markup did not come from a
				// script. One that never gets it stays pending, or the field would go
				// on looking forever.
				customElements.upgrade(self);
				if (![...self.querySelectorAll(':not(:defined)')].some((el) => el.localName === tag)) self._pendingTags.delete(tag);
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

	protected _onSlotChange() {
		this._awaitUndefined();
		const inputs = this._findInputs();
		this._inputs = inputs;
		const input = inputs[0];
		// A consumer's own element can be an input too, which no selector can know.
		setState(this, 'has-input', Boolean(input));
		if (import.meta.env?.DEV) setState(this, 'multiple-inputs', inputs.length > 1);
		this._applyGroup();
		// A group names and describes itself, and none of its controls.
		const named = this._isGroup ? undefined : input;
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
		if (!this._isGroup && !this._grouped) return;
		const internals = internalsOf(this);
		const name = this._isGroup ? this._accessibleName() : '';
		internals.role = name ? 'group' : null;
		internals.ariaLabel = name || null;
		this._grouped = this._isGroup;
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
	protected _accessibleName(): string {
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
		const group = this._isGroup ? this._groupTarget() : undefined;
		for (const list of lists) {
			const own = !list.getAttribute('for');
			if (own) list.control = input;
			list.describes = own ? group : undefined;
			// Only a new array when the controls changed: a new one each time
			// would render every list again on each look.
			const judgedBy = own && this._isGroup ? inputs : [];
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
	protected _findInputs(): Element[] {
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
	protected _syncDescription() {
		const target = this._isGroup ? this._groupTarget() : this._input;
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
	protected _helpTexts(): Element[] {
		return Array.from(this.children).filter(isHelpText);
	}
}
