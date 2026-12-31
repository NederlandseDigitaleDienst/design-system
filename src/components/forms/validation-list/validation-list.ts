/**
 * Nederlandse Digitale Dienst Validation List (Lit + TypeScript)
 *
 * Everything a value has to satisfy, in one list. A requirement you can state
 * up front is an item with a rule, and it checks itself while you type. One
 * only a server can decide is an item without a rule, and the app names it in
 * `unmet` on the control.
 *
 * The list has two modes and `judging` is the switch. Before a verdict it shows
 * its hints, which are the requirements of the field. After one it shows
 * everything the value does not satisfy, and the hints are gone. It throws that
 * switch itself the moment its control turns `invalid`, so when the field is
 * judged is the consumer's decision, and the right moment is on submit.
 *
 * Hints are off by default. A phone number does not need its format spelled out
 * before anyone has typed, while the rules for a password do.
 *
 * There are no checkmarks. The control already shows a validation icon of its
 * own, and repeating that per line says the same thing three times.
 *
 * A field can be `invalid` while no item fails: the browser rejects
 * `naam@` as an e-mail address, and a `match="@"` item passes it. The list
 * then says what it can itself, so a field never turns red without a reason
 * under it. It reads the control's `validity` and names what is wrong (an
 * invalid e-mail or web address, an empty required field, too short, too long,
 * too low, too high), and says "Dit klopt nog niet." when it
 * cannot tell. An item of your own that fails always wins over this line.
 * The line is an nldd-validation-item the list adds to its own children while
 * it is needed, so the control can point at it as at every other item: a line
 * in the list's shadow root would be out of its reach.
 *
 * The list describes its control itself with the items on screen, whether it
 * sits in an nldd-form-field or stands on its own with `for`. Its part comes
 * after the supporting label of a field and before its help text, the order
 * they stand in on screen.
 *
 * @element nldd-validation-list
 * @keywords error message, form validation, foutmelding, validatie
 *
 * @attr {boolean} hint - Show every item before there is a verdict, as the requirements of the field. Overridable per item.
 * @attr {boolean} judging - Drop the hints, because this field has been judged. Turned on by the list itself once its control is `invalid`, and settable by hand. What turns red follows `invalid`, not this.
 * @attr {string} for - Id of the control this list is about, which it reads and describes with its items on screen, inside an nldd-form-field or outside one. Not needed for the input of the field it sits in, which the field hands over.
 * @attr {object} translations - Override translation keys (the line the list shows when the field is invalid and no item fails); unset keys fall back to Dutch.
 *
 * @slot - nldd-validation-item elements.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * @element nldd-validation-item
 *
 * One requirement of a value, with the rule that checks it. Give every item an
 * id that names its field as well as its rule: an id has to be unique in the
 * whole document, and `length` is the first thing three fields in one form will
 * all reach for. Write the text as the requirement ("Minimaal 8 tekens"), not as
 * the command ("Gebruik minimaal 8 tekens"): before a verdict it stands there as
 * what the field wants, after one as what the value does not meet.
 *
 * @attr {boolean} hint - Show this item before there is a verdict, whatever the list says.
 * @attr {number} minlength - Fewest characters the value may have. Not held against an empty value unless the field is required.
 * @attr {number} maxlength - Most characters the value may have.
 * @attr {string} match - Regular expression the value has to contain. Not anchored, unlike the native `pattern`: `[A-Z]` means "has a capital in it". Not held against an empty value unless the field is required.
 * @attr {boolean} required - The value may not be empty. Without it, and without `required` on the control, an empty value passes every rule in the list, as it does for the native `pattern` and `minlength`. The control is read by its `required` property or attribute; one that only says `aria-required` needs this item.
 *
 * @slot - The text of the requirement.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * @example
 * <nldd-form-field label="Wachtwoord">
 *   <nldd-password-field name="password" invalid unmet="password-breach"></nldd-password-field>
 *   <nldd-validation-list hint>
 *     <nldd-validation-item id="password-length" minlength="8">Minimaal 8 tekens</nldd-validation-item>
 *     <nldd-validation-item id="password-capital" match="[A-Z]">Een hoofdletter</nldd-validation-item>
 *     <nldd-validation-item id="password-breach">Dit wachtwoord staat in een bekend datalek</nldd-validation-item>
 *   </nldd-validation-list>
 * </nldd-form-field>
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { sameItems } from '../../../utilities/same-items.js';
import { validationListStyles, validationItemStyles } from './validation-list.styles.js';
import { validationListTemplate, validationItemTemplate } from './validation-list.template.js';
import { setState, styleState } from '../../../utilities/element-state.js';
import { nlddValidationListTranslations } from './validation-list.i18n.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { contributeInputDescribedBy, withdrawInputDescribedBy } from '../../../utilities/described-by-mixin.js';

/** A control that can report its own validity to the form. */
interface ValidatableControl extends Element {
	internals?: ElementInternals;
	validity?: ValidityState;
	setCustomValidity?: (message: string) => void;
	value?: unknown;
	values?: unknown;
	files?: unknown;
	type?: string;
}


/* ============================================================
   nldd-validation-item
   ============================================================ */

@customElement('nldd-validation-item')
export class NLDDValidationItem extends LitElement {
	static override styles = validationItemStyles;

	@property({ type: Boolean, reflect: true })
	hint = false;

	/**
	 * @internal Whether the value fails this item. Set by the list; the styles
	 * read it as `:state(unmet)`.
	 */
	@property({ attribute: false })
	unmet = false;

	/**
	 * @internal Whether the item is on screen. Set by the list; the styles read
	 * it as `:state(visible)`.
	 */
	@property({ attribute: false })
	visible = false;

	@property({ type: Number })
	minlength?: number;

	@property({ type: Number })
	maxlength?: number;

	/** Not anchored, unlike the native `pattern`. See the note at the top. */
	@property({ type: String })
	match = '';

	/** Makes the field one that needs a value. See `_evaluate` on the list. */
	@property({ type: Boolean, reflect: true })
	required = false;

	/** Whether this item judges itself, or waits for the app to name it. */
	get hasRule(): boolean {
		return this.required
			|| Boolean(this.match)
			|| this.minlength !== undefined
			|| this.maxlength !== undefined;
	}

	/**
	 * Whether `value` satisfies this item, or null when there is nothing to
	 * satisfy because the item carries no rule.
	 *
	 * An empty value is held against the rules like any other here, so "minimaal
	 * 8 tekens" fails on it. Whether an empty value is judged at all is not this
	 * item's call but the list's, which knows if the field needs a value.
	 */
	test(value: string): boolean | null {
		if (!this.hasRule) return null;
		if (this.required && !value) return false;
		if (this.minlength !== undefined && value.length < this.minlength) return false;
		if (this.maxlength !== undefined && value.length > this.maxlength) return false;
		if (this.match && !new RegExp(this.match, 'u').test(value)) return false;
		return true;
	}

	override connectedCallback() {
		super.connectedCallback();
		this.setAttribute('role', 'listitem');
	}

	/**
	 * A rule that changes after the fact changes the verdict, and `required`
	 * changes it for every item in the list. The list only re-checks on input,
	 * on change and on its control's attributes, so the item tells it.
	 */
	override updated(changed: PropertyValues) {
		const list = this.parentElement instanceof NLDDValidationList ? this.parentElement : null;
		if (changed.has('unmet')) styleState(this, 'unmet', this.unmet);
		if (changed.has('visible')) styleState(this, 'visible', this.visible);
		if (['match', 'minlength', 'maxlength', 'required'].some((key) => changed.has(key))) list?.requestUpdate();
	}

	override render() {
		return validationItemTemplate(this);
	}
}


/* ============================================================
   nldd-validation-list
   ============================================================ */

@customElement('nldd-validation-list')
export class NLDDValidationList extends withTranslations(LitElement, nlddValidationListTranslations) {
	static override styles = validationListStyles;

	@property({ type: Boolean, reflect: true })
	hint = false;

	/**
	 * Whether the list is judging the value or explaining what the field wants.
	 *
	 * The switch between the two modes. Off, the hints state the requirements;
	 * on, they are gone and what is left is whatever the value fails. It goes on
	 * the moment the control is `invalid`, and then stays on. A field that has
	 * been judged does not become unjudged: repair the value and the control
	 * turns valid again, but the question the hints answered has been asked and
	 * settled, so bringing them back would undo the one thing the verdict
	 * achieved.
	 *
	 * What it does not decide is what turns red. That follows `invalid` on the
	 * control and nothing else, so a line never goes critical under a field that
	 * looks fine.
	 *
	 * So when a field starts being judged is decided by whoever writes `invalid`
	 * on the control, and the moment to do that is on submit. Writing it while
	 * someone is still typing turns a field red about a value that is not
	 * finished, which is the one thing this list is built to avoid.
	 *
	 * Set it yourself to flip the mode without a control saying anything, and
	 * clear it to put the field back the way it started, which is what a reset
	 * wants.
	 */
	@property({ type: Boolean, reflect: true })
	judging = false;

	/** Id of the control, for a list that sits outside an nldd-form-field. */
	@property({ type: String })
	for = '';

	/**
	 * The control this list is about.
	 *
	 * Set by the wrapping nldd-form-field, which already answers "which control
	 * is this field about" for the label and the description. A `for` of its own
	 * wins, and setting this property directly is what a test or a story does.
	 */
	@property({ attribute: false })
	control: Element | null = null;

	/** The value to check, when there is no control to read it from. */
	@property({ attribute: false })
	value?: string;

	/**
	 * @internal The element the items on screen describe, when that is not the
	 * control: a form field that is a `group` describes itself with the list,
	 * and one without a name, which has no role to carry it, describes nothing
	 * (null). Set by nldd-form-field; unset, the list describes its control.
	 */
	@property({ attribute: false })
	describes: Element | null | undefined = undefined;

	/**
	 * @internal In a `group`, every control of the group: the list judges and
	 * turns critical as soon as one of them is `invalid`, and reads `unmet` on
	 * each, while it reads the value of `control`. Set by nldd-form-field.
	 */
	@property({ attribute: false })
	judgedBy: readonly Element[] = [];

	/** The element this list described last, to take that back when it changes. */
	private _described: Element | null = null;

	@state()
	private _resolved: Element | null = null;

	private _observer: MutationObserver | null = null;
	private _onInput = () => this._evaluate();

	override connectedCallback() {
		super.connectedCallback();
		this._resolve();
		// Back on the page, it judges again and gives its items back to the
		// control: leaving took them away.
		if (this.hasUpdated) this.requestUpdate();
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		this._detach();
		this._describe([]);
	}

	/**
	 * Resolving and latching happen before the render, not after it.
	 *
	 * Both write a reactive property, `_resolved` and `judging`, and writing one
	 * from `updated()` asks for a second render on top of the one that just
	 * finished. That is a dev-mode warning on every field that arrives already
	 * invalid. Reading what they need does not take a render: the control is
	 * found by id or handed over as a property, and the items are light DOM.
	 */
	override willUpdate(changed: PropertyValues) {
		if (changed.has('for') || changed.has('control') || changed.has('judgedBy')) this._resolve();
		this._latchJudging();
	}

	override updated() {
		this._evaluate();
	}

	/**
	 * A field that has been judged does not become unjudged, so this only ever
	 * goes on. What turns red is `invalid` and nothing else; this decides only
	 * whether the hints are still on screen.
	 */
	private _latchJudging(): void {
		if (this._watched().some((control) => control.hasAttribute('invalid'))) this.judging = true;
	}

	/** The controls whose `invalid` and `unmet` count: its own, and in a group every control of it. */
	private _watched(): Element[] {
		const own = this._resolved ? [this._resolved] : [];
		if (this.for) return own;
		return [...own, ...this.judgedBy.filter((control) => control !== this._resolved)];
	}

	override render() {
		return validationListTemplate(this);
	}

	private get _items(): NLDDValidationItem[] {
		return Array.from(this.children)
			.filter((el): el is NLDDValidationItem => el instanceof NLDDValidationItem && el !== this._fallbackItem);
	}

	/** The item the list adds itself, see the note on the fallback line above. */
	private _fallbackItem: NLDDValidationItem | null = null;

	/**
	 * Finds the control and starts listening to it.
	 *
	 * `getRootNode()` and not `document`: an IDREF only resolves inside its own
	 * tree, and a consumer who puts this form inside a component of their own
	 * would otherwise find nothing.
	 */
	private _resolve(): void {
		const root = this.getRootNode() as Document | ShadowRoot;
		const next = this.for ? root.getElementById?.(this.for) ?? null : this.control;
		// `_observer` and not just the control: taking this element out of the DOM
		// and putting it back, which is what a consumer portalling a sheet to the
		// body does, runs disconnectedCallback and takes the listener with it. The
		// control never changed, so comparing only that would find no work to do
		// and the list would sit there reacting to nothing.
		const watched = [...new Set([next, ...(this.for ? [] : this.judgedBy)].filter((el): el is Element => Boolean(el)))];
		if (next === this._resolved && this._observer && sameItems(watched, this._observing)) return;

		this._detach();
		this._resolved = next;
		if (!next) return;

		// A choice in an nldd-combo-box is a `change` without an `input`.
		next.addEventListener('input', this._onInput);
		next.addEventListener('change', this._onInput);
		this._observer = new MutationObserver(() => {
			this._latchJudging();
			this._evaluate();
		});
		this._observing = watched;
		for (const control of this._observing) {
			this._observer.observe(control, { attributes: true, attributeFilter: ['invalid', 'unmet', 'required'] });
		}
	}

	/** The controls the observer watches now. */
	private _observing: Element[] = [];

	private _detach(): void {
		this._resolved?.removeEventListener('input', this._onInput);
		this._resolved?.removeEventListener('change', this._onInput);
		this._observer?.disconnect();
		this._observer = null;
		this._observing = [];
	}

	/**
	 * Describes its control, or what `describes` names, with the items on
	 * screen, and takes that back from what it described before.
	 *
	 * The items and not the list. Safari passes nothing on to VoiceOver for an
	 * element whose text sits in a `role="list"`, which the list renders, so a
	 * reference to the list was an empty description there. Only the visible
	 * items, because an element referenced directly is read even while it is
	 * hidden: a met requirement would still be read out.
	 */
	private _describe(items: readonly Element[]): void {
		const target = this.isConnected ? (this.describes === undefined ? this._resolved : this.describes) : null;
		if (this._described && this._described !== target) withdrawInputDescribedBy(this._described, this);
		this._described = target;
		if (target) contributeInputDescribedBy(target, this, 'validation', items);
	}

	private _currentValue(): string {
		if (this.value !== undefined) return this.value;
		const control = this._resolved as ValidatableControl | null;
		// A control with more than one value, or with files, has those instead.
		const many = control?.values ?? control?.files;
		if (!control?.value && many) return Array.from(many as ArrayLike<unknown>, (one) => one instanceof File ? one.name : String(one)).join(',');
		return control?.value === undefined || control.value === null ? '' : String(control.value);
	}

	/**
	 * Decides per item whether it is met, and what that makes visible.
	 *
	 * An item with a rule judges itself; one without waits to be named in
	 * `unmet` on the control. Never both: a rule is held against the value as it
	 * is now, while `unmet` is a snapshot of the last check and therefore older,
	 * so letting the snapshot win would show a mistake that has been fixed.
	 *
	 * An empty value in a field that does not need one passes every rule, the
	 * way the native `pattern` and `minlength` leave an empty input alone. A
	 * field needs a value when an item says `required` or the control does.
	 * Without this a `match` under an optional field blocked every submit that
	 * left it empty, and nothing on screen said why.
	 */
	private _evaluate(): void {
		const control = this._resolved;
		// The two attributes answer two questions and are kept apart on purpose.
		// `invalid` decides what turns critical, so a line never goes red under a
		// field that looks fine; `judging` only decides whether the hints are
		// still on screen, and unlike `invalid` it does not come back off.
		const watched = this._watched();
		const invalid = watched.some((el) => el.hasAttribute('invalid'));
		const named = watched.flatMap((el) => (el.getAttribute('unmet') ?? '').split(' ').filter(Boolean));
		const value = this._currentValue();
		const items = this._items;
		// Read as a property and as an attribute, which covers the nldd controls
		// and a native input. A control that says "required" some other way is
		// not seen here, and its empty value passes: give it an item with
		// `required` instead.
		const needsValue = items.some((item) => item.required)
			|| Boolean((control as { required?: boolean } | null)?.required)
			|| (control?.hasAttribute('required') ?? false);
		const skipRules = value === '' && !needsValue;

		let anyVisible = false;
		let anyRuleFails = false;
		let ruleAndUnmet = false;
		const messages: string[] = [];

		for (const item of items) {
			const tested = item.test(value);
			const rule = tested !== null && skipRules ? true : tested;
			const failing = rule === null ? named.includes(item.id) : !rule;

			if (rule !== null && named.includes(item.id)) ruleAndUnmet = true;

			item.unmet = invalid && failing;
			item.visible = item.unmet || (!this.judging && (item.hint || this.hint));
			if (item.visible) anyVisible = true;
			if (rule === false) {
				anyRuleFails = true;
				messages.push(item.textContent?.trim() ?? '');
			}
		}

		const fallback = invalid && !items.some((item) => item.unmet) ? this._fallbackText() : '';
		this._syncFallbackItem(fallback);
		this._describe([...items, ...(this._fallbackItem ? [this._fallbackItem] : [])].filter((item) => item.visible));
		this.classList.toggle('has-items', anyVisible || Boolean(fallback));
		setState(this, 'rule-and-unmet', ruleAndUnmet);
		this._reportValidity(anyRuleFails, messages);
	}

	/** Adds, updates or removes the item that carries the fallback line. */
	private _syncFallbackItem(text: string): void {
		if (!text) {
			this._fallbackItem?.remove();
			this._fallbackItem = null;
			return;
		}
		if (!this._fallbackItem) {
			this._fallbackItem = document.createElement('nldd-validation-item');
			this._fallbackItem.toggleAttribute('data-fallback', true);
		}
		if (this._fallbackItem.textContent !== text) this._fallbackItem.textContent = text;
		this._fallbackItem.unmet = true;
		this._fallbackItem.visible = true;
		if (this._fallbackItem.parentElement !== this) this.append(this._fallbackItem);
	}

	/**
	 * What the list can say about an invalid field when none of its items does.
	 *
	 * The platform's own verdict, read from `validity`. Its rule of its own, a
	 * failing `match` and the like, never reaches here: that item would be unmet.
	 */
	private _fallbackText(): string {
		const control = this._resolved as ValidatableControl | null;
		const validity = control?.internals?.validity ?? control?.validity;
		const attr = (name: string) => control?.getAttribute(name) ?? '';
		if (validity?.typeMismatch) {
			const type = control?.type ?? attr('type');
			if (type === 'email') return this._t('components.validation-list.email-text');
			if (type === 'url') return this._t('components.validation-list.url-text');
		}
		if (validity?.valueMissing) return this._t('components.validation-list.value-missing-text');
		if (validity?.tooShort) return this._t('components.validation-list.too-short-text', { minlength: attr('minlength') });
		if (validity?.tooLong) return this._t('components.validation-list.too-long-text', { maxlength: attr('maxlength') });
		if (validity?.rangeUnderflow) return this._t('components.validation-list.range-underflow-text', { min: attr('min') });
		if (validity?.rangeOverflow) return this._t('components.validation-list.range-overflow-text', { max: attr('max') });
		return this._t('components.validation-list.invalid-text');
	}

	/**
	 * Hands the verdict to the control, so a form with a failing rule does not
	 * submit.
	 *
	 * Only the rules. What the app named in `unmet` it already knows, and
	 * reporting that back would be this list telling the app what the app told
	 * it.
	 *
	 * Through `setCustomValidity` and not into `internals` directly. A control
	 * reports its own `required` and `pattern` through the same channel, and
	 * `setValidity` writes the whole set of flags at once: writing here would
	 * erase those on the way in, and they would erase this on the next render.
	 * The platform's own name for a reason of your own is the one both sides
	 * understand, and a plain native input answers to it too.
	 */
	private _reportValidity(fails: boolean, messages: string[]): void {
		const control = this._resolved as ValidatableControl | null;
		if (!control?.setCustomValidity) return;
		control.setCustomValidity(fails ? messages.filter(Boolean).join('. ') : '');
	}
}


declare global {
	interface HTMLElementTagNameMap {
		'nldd-validation-list': NLDDValidationList;
		'nldd-validation-item': NLDDValidationItem;
	}
}
