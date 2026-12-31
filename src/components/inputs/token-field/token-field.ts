/**
 * Nederlandse Digitale Dienst Token Field Component (Lit + TypeScript)
 *
 * A multi-select input that looks like a normal input field: chosen values show
 * as dismissible tokens in a wrapping row, followed by an inline text input that
 * stretches to fill the remaining space and wraps to a new line (growing the
 * field) when it no longer fits. Options are supplied as a slotted nldd-menu,
 * exactly like nldd-combo-box; the menu filters as you type, with a chevron picker
 * button, arrow-key roving across the tokens and ElementInternals form participation.
 *
 * Options can arrive after the keystroke, from a server you query per
 * keystroke. Slot them into the menu when they come in: if the user is still
 * in the field and the keystroke found nothing to show, the menu opens then.
 * After Escape, or once the user left the field, it stays shut.
 *
 * It searches and sorts the options as nldd-combo-box does, and highlights none
 * after opening with a tap.
 *
 * On sm the options open in a sheet instead of under the field, where the
 * on-screen keyboard would cover them. A tap on the field opens it, or typing;
 * focus alone does not. The sheet has the accessible name of the field as its
 * title, a search field of its own and all options, with a check mark on the
 * chosen ones. A tap adds an option or takes it away, at once, and the sheet
 * stays open until "Klaar". With `allow-custom` the typed text stands above the
 * options, to add with a tap, and a comma adds it as well. Text that was not
 * added goes when the sheet closes. A field without a menu has no sheet.
 *
 * After typing, a screen reader hears how many options are shown ("2 resultaten"),
 * or the empty text when none are, also for options that a server sends in
 * later. Only the number it lands on: it waits until the options settle.
 *
 * @element nldd-token-field
 * @keywords labels
 * @related nldd-combo-box, nldd-checkbox-group
 * @attr {string} placeholder - Placeholder shown in the input
 * @attr {string} accessible-label - Accessible label forwarded as aria-label to the input
 * @attr {boolean} no-filter - Leaves the options as they are while typing, for a list your server already filtered per keystroke. Without it the field hides options that do not contain the typed text, which also hides a server match on, say, an e-mail address.
 * @attr {string} token-control - Trailing control per token: 'dismiss' (default, a ✕ that removes it) or 'menu' (a ⌄ opening a per-token action menu supplied by the template prototypes)
 * @attr {boolean} valid - Marks the field valid (shows the valid icon)
 * @attr {boolean} invalid - Marks the field invalid (shows the invalid icon)
 * @attr {string} name - Name for form submission
 * @attr {string} values - Initial token values as a comma-separated string (e.g. "nl, be, de"). Not reflected; the live value is the `.values` array property. Values can't contain commas.
 * @attr {string} type - Input type forwarded to the inner input (e.g. 'email')
 * @attr {boolean} allow-custom - Allow free-typed values (not just menu options). Typing an option's label in full adds that option, with its value, ignoring case, accents and the spaces around it; with two such labels, the first one.
 * @attr {boolean} required - Marks the field required (invalid when it has no tokens)
 * @attr {string} autocomplete - Autocomplete hint forwarded to the inner input
 * @attr {boolean} no-spellcheck - Disables browser spellchecking on the inner input
 * @attr {boolean} readonly - Readonly: static tokens, no input/picker, read-only surface
 * @attr {boolean} disabled - Disabled state
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot - An nldd-menu with nldd-menu-item options; each item's `value`/`text` supplies a token's value and its display label.
 * @slot template - `nldd-token` prototypes supplying each token's action menu when token-control="menu": a keyless one is the shared default, a `data-value="X"` one overrides value X. Only the prototype's nested `nldd-menu` is used today; its other props are ignored.
 *
 * @fires change - When the selected values change; detail: { values: string[] }
 * @fires input - When the input text changes; detail: { value: string }
 * @fires token-action - When a token's menu action is chosen (token-control="menu"); detail: { value: string, action: string }
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { OverlayInvoker, type InvokableOverlay } from '../../../utilities/overlay-invoker.js';
import { FormAssociated, type FormValue, type OwnValidity } from '../../../utilities/form-associated-mixin.js';
import { tokenFieldStyles } from './token-field.styles.js';
import { tokenFieldTemplate } from './token-field.template.js';
import { nlddTokenFieldTranslations } from './token-field.i18n.js';
import type { NLDDMenu, NLDDMenuItem } from '../../actions/menu/menu.js';
import '../../actions/menu/menu.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { setActiveDescendant } from '../../../utilities/aria-active-descendant.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { FieldMenu } from '../../../utilities/field-menu.js';
import { FieldSheetOptions, smallScreenQuery, typedText } from '../../../utilities/field-sheet-options.js';
import { ignoreHeldKey } from '../../../utilities/focus-return.js';
import { isTapMode } from '../../../utilities/input-modality.js';
import type { NLDDFieldSheet } from '../field-sheet/field-sheet.js';

/** Trailing control rendered on each token. */
export type TokenFieldControl = 'dismiss' | 'menu';

@customElement('nldd-token-field')
export class NLDDTokenField extends DescribedBy(FormAssociated(withTranslations(LitElement, nlddTokenFieldTranslations))) {

	static override styles = tokenFieldStyles;

	static formProperties = ['values'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;
	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;

	/** Counts for the implicit-submission rule: a single-line field where Enter
	 *  would submit the form. See utilities/form-implicit-submission.ts. */
	static blocksImplicitSubmission = true;

	// Property order matches the story controls. No `size` axis yet — the field
	// is md-only for now; a sm variant lands later.
	@property({ type: String })
	placeholder = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Leaves the options as they are while typing: the list was filtered already, by a server. */
	@property({ type: Boolean, reflect: true, attribute: 'no-filter' })
	noFilter = false;

	/** Trailing control on each token: 'dismiss' shows a ✕ that removes it; 'menu'
	 *  shows a ⌄ that opens a per-token action menu built from the `token-menu`
	 *  template. Choosing an action fires `token-action` for the app to handle. */
	@property({ attribute: 'token-control' })
	tokenControl: TokenFieldControl = 'dismiss';

	@property({ type: Boolean, reflect: true })
	valid = false;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ type: String })
	name = '';

	/** Selected token values. The attribute is a comma-separated string used to seed
	 *  the initial values (like native `<input value>`); it is not reflected, so the
	 *  live source is always the `.values` array property. Values can't contain
	 *  commas. Set those via the property. */
	@property({
		converter: {
			fromAttribute: (value: string | null): string[] =>
				value ? value.split(',').map((v) => v.trim()).filter(Boolean) : [],
			toAttribute: (): null => null,
		},
	})
	get values(): string[] {
		return this._values;
	}

	set values(next: string[]) {
		// A multi-select holds a *set* of values. Dedupe on every assignment so the
		// keyed token render can never get a duplicate key (which silently drops a
		// token) and the submitted form value stays one entry per value.
		const unique = next ? next.filter((v, i) => next.indexOf(v) === i) : [];
		const old = this._values;
		this._values = unique;
		this.requestUpdate('values', old);
	}

	private _values: string[] = [];

	/** Input type forwarded to the inner input (e.g. 'email' for the right mobile
	 *  keyboard). Values are still handled as plain strings. */
	@property({ type: String })
	type = 'text';

	/** Allow committing free-typed values (not just menu options): a typed value
	 *  becomes a token on Enter, a trailing comma, or blur. Also governs whether
	 *  the input stays visible when no options remain. */
	@property({ type: Boolean, reflect: true, attribute: 'allow-custom' })
	allowCustom = false;

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: String })
	autocomplete = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-spellcheck' })
	noSpellcheck = false;

	/** Readonly: shows the tokens as static (no dismiss control, no input, no
	 *  picker) with the read-only surface treatment. */
	@property({ type: Boolean, reflect: true })
	readonly = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** The current text in the inline input; drives the menu filter. */
	@state()
	_text = '';

	/** Whether the option menu is currently open (drives aria-expanded). */
	@state()
	_isOpen = false;

	/** The highlighted option, which the input points at as its active descendant. */
	@state()
	_activeOption: NLDDMenuItem | null = null;

	/** Opened with a tap: an option is chosen with one too, so none is
	 *  highlighted until an arrow key says someone has a keyboard. */
	@state()
	_byTap = false;

	@state()
	private _isSmallScreen = false;

	@state()
	_isSheetOpen = false;

	/** What is typed in the sheet. The field itself stays empty meanwhile. */
	@state()
	private _sheetQuery = '';

	@state()
	_hasSheetOptions = false;

	/** Which token carries the roving tabindex: the token group's single tab stop
	 *  when the input is hidden (all values in, no custom, no options left). */
	@state()
	_rovingIndex = 0;

	private static _idCounter = 0;
	readonly _menuId = `nldd-token-field-menu-${NLDDTokenField._idCounter++}`;

	private _list: FieldMenu = new FieldMenu(this, this._menuId, {
		toggle: (open) => this._handleMenuToggle(open),
		select: (item) => this._handleMenuSelect(item),
		itemsChange: (records) => this._handleMenuItemsChange(records),
		// The input + picker wrapper: the menu lines up under that row, wherever
		// it sits after the tokens.
		anchor: (): Element => this._inputArea ?? this._input ?? this,
		width: (): number => this._menuWidth,
	});
	private get _menu(): NLDDMenu | null {
		return this._list.menu;
	}
	/** A keystroke wanted the menu open but there was nothing to show yet.
	 *  Options that arrive after it, from a server answering per keystroke,
	 *  open it then. Escape, leaving the field or opening the menu clear it. */
	private _openPending = false;
	/** Watches the light-DOM `[slot="template"]` prototypes for changes (menu items,
	 *  their attributes, or an added/removed prototype) and invalidates the cloned
	 *  per-token menus so they re-clone. These components run on live sites, not just
	 *  static demos, so the prototypes can change at runtime. */
	private _templateObserver: MutationObserver | null = null;
	/** The picker button opens and closes the list; typing opens it too. */
	private _picker: OverlayInvoker = new OverlayInvoker(this, {
		// Where _openMenu anchors it: the invoker must not move it to the host.
		anchorFor: (): Element => this._inputArea ?? this._input ?? this,
		open: (): void => {
			this._syncMenuItems();
			this._openMenu();
		},
		close: (): void => this._closeMenu(),
	});


	// — Lifecycle ————————————————————————————————————————————————————————————

	override connectedCallback(): void {
		super.connectedCallback();
		smallScreenQuery().addEventListener('change', this._handleScreenChange);
		this._isSmallScreen = smallScreenQuery().matches;
		this.addEventListener('focusout', this._handleFocusOut);
		this._templateObserver = new MutationObserver((records) => this._onTemplateMutation(records));
		this._templateObserver.observe(this, {
			childList: true, subtree: true, attributes: true, characterData: true,
		});
		// Moved in the DOM: the slot keeps its content, so no slotchange comes.
		if (this.hasUpdated) this._onSlotChange();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		smallScreenQuery().removeEventListener('change', this._handleScreenChange);
		if (this._isSheetOpen) this._handleSheetClosed();
		this._templateObserver?.disconnect();
		this._templateObserver = null;
		cancelAnimationFrame(this._announceRaf);
		this.removeEventListener('focusout', this._handleFocusOut);
		this._menu?.removeEventListener('keydown', this._handleMenuKeydown);
		this._list.disconnect();
	}

	override firstUpdated(): void {
		this.commitFormValue();
		// Give the host a lasting accessible name and grouping via ElementInternals.
		// The input carries aria-label, but it is removed when every value is chosen
		// (no custom, no options left) — exactly the state roving token navigation
		// makes a first-class tab stop — so without this the field would lose its name.
		this.internals.role = 'group';
		this.internals.ariaLabel = this.accessibleLabel || null;
	}

	/** The index a token was just removed from through a field interaction (its ✕, a
	 *  menu action the app handled, or Backspace/Delete). Set at the interaction (when
	 *  focus is still reliably in the field, unlike at willUpdate time after a closing
	 *  menu has moved it) and consumed in updated() to focus the token that shifted in
	 *  (or the input). Null for background/programmatic value changes. */
	private _removalFocusIndex: number | null = null;

	override willUpdate(changed: Map<string, unknown>): void {
		// React to a values change BEFORE render, so the reactive state this
		// touches (_activeOption, via _syncMenuItems' active-descendant sync when
		// hiding a token's highlighted option moves the highlight) folds into this
		// same update. The identical work in updated() sets state after the update
		// completed, which trips Lit's change-in-update warning.
		//
		// A token added or removed changes which options are still available:
		// re-run the text filter (unhides options freed by a removed token) and
		// re-hide the ones now selected. Close the menu if nothing is left to add.
		if (changed.has('values')) {
			this._rovingIndex = Math.max(0, Math.min(this._rovingIndex, this.values.length - 1));
			for (const key of [...this._tokenMenuCache.keys()]) {
				if (!this.values.includes(key)) this._tokenMenuCache.delete(key);
			}
			this.commitFormValue();
			if (this._menu) {
				this._syncMenuItems();
				if (!this._showInput) this._closeMenu();
			}
		}
		if (changed.has('readonly') && this.readonly) this._closeMenu();
		// Before the render that moves the menu to the sheet or back.
		this._list.inline = this._usesSheet;
		if (this._menu) this._menu._multiple = this._usesSheet;
		if (changed.has('accessibleLabel')) this.internals.ariaLabel = this.accessibleLabel || null;
	}

	override updated(): void {
		setActiveDescendant(this._input, this._isSheetOpen ? null : this._activeOption);
		if (this._isSheetOpen) setActiveDescendant(this._sheet?.input, this._activeOption);
		// The input narrows/widens as tokens come and go; keep the open menu's
		// pinned width in step with it. This reads layout (getBoundingClientRect),
		// so it must run after render, not in willUpdate().
		if (this._isOpen) this._list.fit();

		// Keep focus in the field after a token was removed while it held focus.
		// Deferred past this update: _focusAfterRemoval sets _rovingIndex (to move the
		// roving tab stop), which must schedule its own update rather than mutate state
		// mid-update (Lit's change-in-update warning).
		if (this._removalFocusIndex !== null) {
			const index = this._removalFocusIndex;
			this._removalFocusIndex = null;
			void this.updateComplete.then(() => this._focusAfterRemoval(index));
		}
	}

	// — Form participation ————————————————————————————————————————————————————

	/** Submit one entry per value under `name` (like a multi-select), so a form
	 *  receives `name=value` repeated for each token. */
	override formValue(): FormValue {
		if (!this.name) return null;
		const data = new FormData();
		for (const value of this.values) data.append(this.name, value);
		return data;
	}

	/** The text input only takes the next token; the tokens are the value, so
	 *  the host answers for itself. */
	override validationTarget(): null {
		return null;
	}

	override validationAnchor(): HTMLElement | undefined {
		return this._input ?? undefined;
	}

	/** A required field with no tokens is invalid (valueMissing). */
	override ownValidity(): OwnValidity | null {
		if (!this.required || this.values.length > 0) return null;
		return {
			flags: { valueMissing: true },
			message: this._t('components.token-field.required-error-text'),
		};
	}

	get _input(): HTMLInputElement | null {
		return this.shadowRoot?.querySelector<HTMLInputElement>('.token-field__input') ?? null;
	}

	/** The input + picker wrapper. It is the menu's anchor, so the menu lines up under
	 *  the whole area (including the picker), not just the input. */
	private get _inputArea(): HTMLElement | null {
		return this.shadowRoot?.querySelector<HTMLElement>('.token-field__input-area') ?? null;
	}

	/** From the start of the input area to the end of the picker, which stands
	 *  beside that area when it is under the validation icon. */
	private get _menuWidth(): number {
		const area = (this._inputArea ?? this._input ?? this).getBoundingClientRect();
		const picker = this.shadowRoot?.querySelector('.token-field__picker-button')?.getBoundingClientRect() ?? area;
		return Math.max(area.right, picker.right) - Math.min(area.left, picker.left);
	}

	/** Programmatic focus goes to the inner input, or, when it is hidden (all values
	 *  in, no custom, no options left), to the token holding the roving tabindex. */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		if (this._input) this._input.focus(options);
		else this._focusTokenAt(this._rovingIndex);
	}

	/** When focus leaves the field entirely, reset the roving tab stop to the first
	 *  token, so tabbing back in from a preceding component always starts there.
	 *  Deferred a microtask because focusout fires before the matching focusin, so
	 *  the incoming focus target has settled by the time this runs. A focused token
	 *  (or the slotted menu) retargets document.activeElement to a node the field
	 *  contains, so moves within the field don't reset. */
	private _handleFocusOut = (): void => {
		queueMicrotask(() => {
			if (this.isConnected && !this.contains(document.activeElement)) this._rovingIndex = 0;
		});
	};

	/** Slotted menu options not yet selected: what the picker could still add.
	 *  In the sheet a chosen one counts as well: there it can be taken away. */
	private get _availableOptionCount(): number {
		let n = 0;
		// Scope to the options menu (a direct-child nldd-menu); this deliberately
		// skips nldd-menu-items inside the token-menu template prototypes.
		for (const el of this.querySelectorAll(':scope > nldd-menu nldd-menu-item')) {
			const item = el as NLDDMenuItem;
			const v = item.value || item.text; // property, not attribute: consumers (Vue) set the property
			if (v && (this._usesSheet || !this.values.includes(v))) n++;
		}
		return n;
	}

	/** Hide the input entirely when there is nothing left to do: no options remain
	 *  and free text is not allowed. Readonly fields never show the input. */
	public get _showInput(): boolean {
		return !this.readonly && (this.allowCustom || this._availableOptionCount > 0);
	}

	/** Whether an options menu is slotted. Drives the picker button. Free-text-only
	 *  fields (e.g. e-mail addresses) have no menu and get no picker. */
	public get _hasMenu(): boolean {
		return this._menu !== null;
	}

	/** Show the picker only while there are still options left to pick. Once every
	 *  menu item sits in the field there is nothing to open, so it disappears.
	 *  Readonly fields never show the picker. */
	public get _showPicker(): boolean {
		return !this.readonly && this._hasMenu && this._availableOptionCount > 0;
	}

	/** A token's display label: the matching slotted menu-item's text, else the
	 *  raw value (covers values whose option is not currently present). */
	public _labelFor(value: string): string {
		// Scope to the options menu (a direct-child nldd-menu); this deliberately
		// skips nldd-menu-items inside the token-menu template prototypes.
		for (const el of this.querySelectorAll(':scope > nldd-menu nldd-menu-item')) {
			const item = el as NLDDMenuItem;
			if ((item.value || item.text) === value) {
				return item.text || item.textContent?.trim() || value;
			}
		}
		return value;
	}

	/** Cloned action menu per value, so each token's menu stays stable across
	 *  re-renders (a fresh clone every render would drop its open/focus state). Pruned
	 *  when a value leaves; see willUpdate. */
	private _tokenMenuCache = new Map<string, HTMLElement>();

	/** The action menu for a value's token (token-control="menu"): a clone of the
	 *  matching `nldd-token[slot="template"][data-value]` prototype's `nldd-menu`, else
	 *  the shared keyless prototype's. Cloned once per value and reused. Only the
	 *  prototype's nested menu is read today; its other props are ignored. */
	public _tokenMenuFor(value: string): HTMLElement | null {
		const cached = this._tokenMenuCache.get(value);
		if (cached) return cached;
		const clone = this._cloneTokenMenu(value);
		if (clone) this._tokenMenuCache.set(value, clone);
		return clone;
	}

	private _cloneTokenMenu(value: string): HTMLElement | null {
		let shared: Element | null = null;
		let match: Element | null = null;
		for (const proto of this.querySelectorAll('nldd-token[slot="template"]')) {
			if ((proto as HTMLElement).dataset.value === value) { match = proto; break; }
			if (!proto.hasAttribute('data-value')) shared ??= proto;
		}
		const source = (match ?? shared)?.querySelector('nldd-menu[slot="menu"]');
		return source ? (source.cloneNode(true) as HTMLElement) : null;
	}

	/** A change to any `[slot="template"]` prototype (its menu items, their attributes,
	 *  or an added/removed prototype) invalidates the cloned per-token menus, so they
	 *  re-clone on the next render. The field only ever *reads* the prototypes (it
	 *  mutates the options menu and its own shadow DOM), so filtering to template-scoped
	 *  mutations keeps this from looping with the field's own option hiding. */
	private _onTemplateMutation(records: MutationRecord[]): void {
		const touchesTemplate = records.some((r) => {
			if ((r.target as Element).closest?.('[slot="template"]')) return true;
			return [...r.addedNodes, ...r.removedNodes].some(
				(n) => n.nodeType === Node.ELEMENT_NODE && (n as Element).matches?.('[slot="template"]'),
			);
		});
		if (!touchesTemplate) return;
		this._tokenMenuCache.clear();
		this.requestUpdate();
	}

	public _addValue(value: string): void {
		if (!value || this.values.includes(value)) return; // dedupe
		this.values = [...this.values, value];
		this._emitChange();
		this._announce('components.token-field.added-text', [value]);
	}

	public _removeValue(value: string): void {
		if (!this.values.includes(value)) return;
		this.values = this.values.filter((v) => v !== value);
		this._emitChange();
		this._announce('components.token-field.removed-text', [value]);
	}

	/** Pending write to the live region; a newer announcement replaces it. */
	private _announceRaf = 0;

	/**
	 * Tells a screen reader which tokens a user action added or removed: the
	 * input is empty again either way, so nothing else says what happened. Only
	 * the user's own edits come here, not a `values` set by the app. Clears the
	 * region first and writes on a double rAF, so the same text is read again.
	 */
	private _announce(key: 'components.token-field.added-text' | 'components.token-field.removed-text', values: string[]): void {
		const region = this.shadowRoot?.querySelector<HTMLElement>('.token-field__announcer');
		if (!region || !values.length) return;
		const message = values.map((value) => this._t(key, { label: this._labelFor(value) })).join(', ');
		// Outside the open sheet everything is inert, this region too.
		if (this._isSheetOpen) {
			this._menu?._announce(message);
			return;
		}
		cancelAnimationFrame(this._announceRaf);
		region.textContent = '';
		this._announceRaf = requestAnimationFrame(() => {
			this._announceRaf = requestAnimationFrame(() => {
				this._announceRaf = 0;
				region.textContent = message;
			});
		});
	}

	private _emitChange(): void {
		this.commitFormValue();
		this.dispatchEvent(
			new CustomEvent('change', {
				detail: { values: [...this.values] },
				bubbles: true,
				composed: true,
			}),
		);
	}

	// — Input handlers ———————————————————————————————————————————————————————

	public _handleInput(e: Event): void {
		// The native `input` is composed; the field sends its own, with a value.
		e.stopPropagation();
		if (this._usesSheet && this._typeInSheet(e as InputEvent)) return;
		this._text = (e.target as HTMLInputElement).value;
		// A comma commits the text before it as a token (typed or pasted) — the
		// Enter-equivalent for free text. Only meaningful with custom values.
		if (this.allowCustom && this._text.includes(',')) {
			this._setInputText(this._addCommaSeparated(this._text));
			this._syncMenuItems();
			this._emitInput(this._text);
			return;
		}
		this._syncMenuItems();
		// On a small screen this is autofill or dictation, which opens nothing.
		if (!this._isOpen && !this._usesSheet) this._openMenu();
		this._openPending = !this._usesSheet && this._text !== '' && !this._menu?.matches(':popover-open');
		this._menu?._announceResults();
		this._emitInput(this._text);
	}

	private _emitInput(value: string): void {
		this.dispatchEvent(new CustomEvent('input', { detail: { value }, bubbles: true, composed: true }));
	}

	/** Split the text on commas: every complete segment becomes a token. Emits a
	 *  single change for the batch.
	 *  @returns the trailing segment, to keep typing in */
	private _addCommaSeparated(text: string): string {
		const parts = text.split(',');
		const remainder = parts.pop() ?? '';
		const next = [...this.values];
		for (const part of parts) {
			const value = part.trim() ? this._valueForTypedText(part) : '';
			if (value && !next.includes(value)) next.push(value);
		}
		if (next.length !== this.values.length) {
			const added = next.slice(this.values.length);
			this.values = next;
			this._emitChange();
			this._announce('components.token-field.added-text', added);
		}
		return remainder;
	}

	/** Speech input such as Dragon can write in the input without an `input`
	 *  event. What stands there then counts as typed. */
	private _readInput(): void {
		if (!this._input || this._input.value === this._text) return;
		this._text = this._input.value;
		this._syncMenuItems();
	}

	/** Close the menu when focus leaves the field for anything but the menu. */
	public _handleBlur(e: FocusEvent): void {
		this._openPending = false;
		// The focus went to the sheet, which has the options now.
		if (this._isSheetOpen) return;
		const related = e.relatedTarget as Node | null;
		if (related && this._menu?.contains(related)) return;
		this._readInput();
		// Commit any free-typed text when focus leaves, so a value typed without
		// pressing Enter/comma isn't silently dropped — it becomes a visible token
		// and joins the form value. Only with custom values allowed; commit without
		// re-focusing so the focus move isn't fought. `_commitValue` closes the
		// menu, so only close it ourselves when nothing was committed.
		if (this.allowCustom && this._text.trim()) this._commitValue(this._valueForTypedText(this._text), false);
		else this._closeMenu();
	}

	public _handleKeydown(e: KeyboardEvent): void {
		switch (e.key) {
			case 'ArrowDown':
				e.preventDefault();
				if (!this._isOpen) {
					if (this._usesSheet) ignoreHeldKey();
					this._syncMenuItems();
					this._openMenu();
				} else {
					this._byTap = false;
					this._menu?.moveHighlight('next');
					this._updateActiveDescendant();
				}
				break;
			case 'ArrowUp':
				if (!this._isOpen) return;
				e.preventDefault();
				this._byTap = false;
				this._menu?.moveHighlight('prev');
				this._updateActiveDescendant();
				break;
			case 'Enter': {
				// A highlighted option wins; otherwise commit the typed text as a
				// custom token. Works whether the menu is open or not — with no
				// matching options the menu is closed, but Enter should still add
				// the free-text value. preventDefault only when we actually act, so
				// a no-op Enter can still submit an enclosing form.
				this._readInput();
				const highlighted = this._isOpen ? (this._menu?.getHighlighted() ?? null) : null;
				if (highlighted) {
					e.preventDefault();
					highlighted.select(); // routes through _handleMenuSelect
				} else if (this.allowCustom && this._text.trim()) {
					e.preventDefault();
					this._commitValue(this._valueForTypedText(this._text));
				} else if (this._isOpen) {
					// Opened with a tap, so nothing is highlighted: an option typed in
					// full is that option, and else this only closes the menu.
					e.preventDefault();
					e.stopPropagation();
					const option = this._text.trim() ? this._menu?._itemNamed(this._text) : null;
					if (option) this._commitValue(option.value || option.text);
					else this._closeMenu();
				} else {
					// Nothing here to act on, so this Enter is not ours. Hand it to the
					// form, which is what the sentence above promises and what the
					// browser would have done if the input were not in a shadow root.
					submitOnEnter(this, e);
				}
				break;
			}
			case 'Escape':
				// Whatever arrives after this does not open the menu: the user said stop.
				this._openPending = false;
				// See nldd-combo-box: the key closed this menu and goes no further,
				// so a sheet behind it does not close on the same press.
				if (!this._isOpen) return;
				e.preventDefault();
				e.stopPropagation();
				this._closeMenu();
				break;
			case 'ArrowLeft':
				// At the very start of the input, step left into the tokens.
				if (this._caretAtStart() && this._tokens.length > 0) {
					e.preventDefault();
					this._focusTokenAt(this._tokens.length - 1);
				}
				break;
			case 'Backspace':
				// Empty input: step focus onto the last token first; a second
				// Backspace (now on the focused token) deletes it.
				if (this._text === '' && this._tokens.length > 0) {
					e.preventDefault();
					this._focusTokenAt(this._tokens.length - 1);
				}
				break;
		}
	}

	private _caretAtStart(): boolean {
		const input = this._input;
		if (!input) return false;
		// type="email" / "number" etc. don't expose a caret (selectionStart is null),
		// so an empty value is the only reliable "at the start" signal for those.
		if (input.selectionStart === null) return input.value === '';
		return input.selectionStart === 0 && input.selectionEnd === 0;
	}

	// — Token roving navigation ————————————————————————————————————————————————

	private get _tokens(): HTMLElement[] {
		return Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>('nldd-token') ?? []);
	}

	/** Focus the token at `index` (clamped); focus the input when there are none. */
	private _focusTokenAt(index: number): void {
		const tokens = this._tokens;
		if (tokens.length === 0) {
			this._input?.focus();
			return;
		}
		const clamped = Math.max(0, Math.min(index, tokens.length - 1));
		this._rovingIndex = clamped;
		tokens[clamped].focus();
	}

	/** After removing the token at `index`, move focus to the token that shifted into
	 *  its slot (the one that was to its right). If the last token was removed, hand
	 *  focus to the input, or to the new last token when the input is hidden. */
	private _focusAfterRemoval(index: number): void {
		if (this._tokens.length === 0) {
			this._input?.focus();
			return;
		}
		if (index < this._tokens.length) this._focusTokenAt(index);
		else if (this._showInput) this._input?.focus();
		else this._focusTokenAt(this._tokens.length - 1);
	}

	/** Arrow keys move between tokens; ArrowRight past the last returns to the
	 *  input; Backspace/Delete removes the token and steps focus onto the next one.
	 *  A disabled field is inert: no roving, no keyboard removal. */
	public _handleTokenKeydown(e: KeyboardEvent, index: number): void {
		if (this.disabled) return;
		switch (e.key) {
			case 'ArrowLeft':
				e.preventDefault();
				this._focusTokenAt(index - 1);
				break;
			case 'ArrowRight':
				e.preventDefault();
				if (index >= this._tokens.length - 1) this._input?.focus();
				else this._focusTokenAt(index + 1);
				break;
			case 'Home':
				e.preventDefault();
				this._focusTokenAt(0);
				break;
			case 'End':
				e.preventDefault();
				this._focusTokenAt(this._tokens.length - 1);
				break;
			case 'Backspace':
			case 'Delete':
				// Remove the token and mark its slot; updated() then steps focus onto the
				// token that took this one's place (or the input), so repeated Backspace
				// walks the row and focus never drops to the body.
				e.preventDefault();
				this._removeValue(this.values[index]);
				this._removalFocusIndex = index;
				break;
		}
	}

	/** Clicking empty space in the field (not a token or the picker) focuses the
	 *  input, or, when it is hidden, the last token, so a click after the tokens
	 *  lets you rove them with the arrow keys. The menu opens deliberately via the
	 *  picker, typing, or ArrowDown, not by clicking the field; the sheet of a
	 *  small screen does open on a tap. */
	public _handleFieldClick(e: Event): void {
		const target = e.target as HTMLElement;
		if (target.closest('nldd-token') || target.closest('.token-field__picker')) return;
		if (this._usesSheet) this._openSheet();
		else if (this._showInput) this._input?.focus();
		else this._focusTokenAt(this._tokens.length - 1);
	}

	/** The ✕ dismiss control: remove the value and mark its slot so updated() steps
	 *  focus onto the token that takes its place (or the input). */
	public _handleTokenDismiss(value: string, index: number): void {
		this._removeValue(value);
		this._removalFocusIndex = index;
	}

	/** A token's menu action was chosen (token-control="menu"): report which token
	 *  and which action and let the app decide what happens (remove, edit, …). The
	 *  token owns closing the menu and returning focus to its chevron. When the app
	 *  handles the action synchronously by removing this token, mark its slot so
	 *  updated() re-homes focus (the closing menu has left focus adrift by then). */
	public _handleTokenAction(e: Event, value: string): void {
		const item = e.target as NLDDMenuItem;
		const action = item.value || item.text;
		const index = this.values.indexOf(value);
		this.dispatchEvent(new CustomEvent('token-action', {
			detail: { value, action },
			bubbles: true,
			composed: true,
		}));
		if (index !== -1 && !this.values.includes(value)) this._removalFocusIndex = index;
	}

	/**
	 * The picker (a real button) toggles the menu. Because it opens on `click`
	 * (after the gesture's pointerdown), the auto-popover isn't light-dismissed by
	 * the opening gesture. When the menu is already open, this same gesture's
	 * pointerdown light-dismisses it; the flag makes the trailing click a no-op so
	 * it doesn't flicker back open. Mirrors the combo-box picker.
	 */
	public _handlePickerPointerdown(event?: PointerEvent): void {
		this._picker.setOverlay(this._menu as InvokableOverlay | null);
		this._picker.handlePointerdown(event);
	}

	/** Without an event it acts as a keyboard click. */
	public _togglePicker(event?: MouseEvent): void {
		if (this._usesSheet) {
			this._openSheet();
			return;
		}
		this._input?.focus();
		this._picker.setOverlay(this._menu as InvokableOverlay | null);
		this._picker.handleClick(event ?? new MouseEvent('click'));
	}

	// — Menu wiring ——————————————————————————————————————————————————————————

	public _onSlotChange(): void {
		this.requestUpdate(); // re-render token labels when options change

		const before = this._menu;
		if (!this._list.connect(this.shadowRoot?.querySelector('slot'))) return;
		before?.removeEventListener('keydown', this._handleMenuKeydown);
		this._menu!.addEventListener('keydown', this._handleMenuKeydown);
		this._hideSelectedMenuItems();
	}

	private _handleMenuToggle(open: boolean): void {
		this._isOpen = open;
		if (!open) {
			this._activeOption = null;
			return;
		}
		// However it opened, there is nothing left to open later.
		this._openPending = false;
		requestAnimationFrame(() => {
			// The menu clears its highlight on open; seat it on the first option
			// by default so that option is the active descendant and Enter picks
			// it, unless something is already highlighted.
			if (!this._byTap && this._menu && !this._menu.getHighlighted()) this._menu.moveHighlight('next');
			this._updateActiveDescendant();
		});
	}

	private _handleMenuSelect(item: NLDDMenuItem): void {
		if (this._isSheetOpen) this._toggleOption(item);
		else this._commitValue(item.value || item.text);
	}

	/**
	 * Tab inside the menu (a top-layer popover) would move focus to an arbitrary
	 * next element in DOM order. Instead close the menu and return focus to the
	 * input so Tab continues from there, the same handling as the combo-box.
	 */
	private _handleMenuKeydown = (e: KeyboardEvent): void => {
		if (e.key !== 'Tab') return;
		e.preventDefault();
		this._closeMenu();
		this._input?.focus();
	};

	/**
	 * Typing an option's label in full means that option: its value becomes the
	 * token, not the label, so the form sends what a choice from the menu would.
	 * Anything else typed is a custom value as it stands.
	 */
	private _valueForTypedText(text: string): string {
		const option = this._menu?._itemNamed(text);
		return option ? option.value || option.text : text.trim();
	}

	/**
	 * Add a value, clear the input, and close the menu. Focus returns to the empty
	 * input. The menu only reopens on a deliberate action (typing, ArrowDown, or the
	 * picker), so a focused empty field behaves the same whether it was just focused
	 * or a value was just committed.
	 */
	private _commitValue(value: string, refocus = true): void {
		this._addValue(value);
		this._setInputText('');
		this._closeMenu();
		// On blur we commit but must NOT pull focus back — the user is leaving the
		// field (e.g. onto a submit button); re-focusing would fight that move.
		if (!refocus) return;
		// After the last value the input disappears (no custom, no options left); put
		// focus on the last token instead of dropping it to the body.
		void this.updateComplete.then(() => {
			if (this._showInput) this._input?.focus();
			else this._focusTokenAt(this._tokens.length - 1);
		});
	}

	public _openMenu(): void {
		if (!this._menu || this.disabled) return;
		if (this._usesSheet) {
			this._openSheet();
			return;
		}
		if (!('showPopover' in this._menu)) return;
		// Nothing to show (all options selected / filtered out) — don't open an
		// empty menu. Callers sync the items first, so the count is current.
		if (this._visibleOptionCount === 0) return;
		// Guard on the real popover state, not `_isOpen`: the popover toggle event
		// that drives `_isOpen` is async, so right after a menu-item hides the
		// popover `_isOpen` is still stale-true — guarding on it would wrongly skip
		// the reopen. It also prevents the throw on double-show.
		if (this._list.isOpen) return;
		this._noteOpening();
		this._list.open();
	}

	/** Notes how the options open, for as long as they are open. */
	private _noteOpening(): void {
		this._byTap = isTapMode();
		if (!this._menu) return;
		this._menu._byTap = this._byTap;
		if (!this._byTap) return;
		this._list.clearHighlight();
		this._activeOption = null;
	}

	/**
	 * The menu decides whether to open on a keystroke. Options that arrive later
	 * get the same decision: they open a menu the keystroke could not open, and a
	 * menu whose options all went away closes again, as it would on typing. Only
	 * while the user is still in the field.
	 */
	private _handleMenuItemsChange(records: MutationRecord[]): void {
		// Not the `hidden` this field and the menu write themselves.
		if (!records.some((record) => record.type === 'childList')) return;
		this.requestUpdate();
		if (this._isSheetOpen) {
			this._markChosen();
			this._sheetOptions.sync();
			this._menu?._announceResults();
			return;
		}
		this._hideSelectedMenuItems();
		if (!this._menu || this.shadowRoot?.activeElement !== this._input) return;
		if (this._menu.matches(':popover-open')) {
			if (this._visibleOptionCount === 0) this._closeMenu();
			// Options that came in after the keystroke, as a server sends them.
			else this._menu._announceResults();
			return;
		}
		if (this._openPending && this._visibleOptionCount > 0) {
			this._openPending = false;
			this._openMenu();
			this._menu._announceResults();
		}
	}

	public _closeMenu(): void {
		this._list.close();
	}

	private _updateActiveDescendant(): void {
		this._activeOption = this._menu?.getHighlighted() ?? null;
	}

	private _setInputText(text: string): void {
		this._text = text;
		if (this._input) this._input.value = text;
	}

	/** Options currently shown in the menu (matching the filter and not already
	 *  selected). Zero means there is nothing worth opening the menu for. */
	private get _visibleOptionCount(): number {
		if (!this._menu) return 0;
		return this._menu.querySelectorAll('nldd-menu-item:not([hidden])').length;
	}

	/** Apply the text filter, then hide options already selected. Used after
	 *  typing, selecting, and whenever `values` changes. */
	private _syncMenuItems(): void {
		if (!this._menu) return;
		if (this._usesSheet) {
			if (this._isSheetOpen) this._markChosen();
			return;
		}
		this._filterMenu(this._text);
		this._hideSelectedMenuItems();
		this._updateActiveDescendant();
		// Don't leave an empty menu open. Without options the empty-state dialog is
		// noise — especially with allow-custom, where the user just types instead.
		if (this._isOpen && this._visibleOptionCount === 0) this._closeMenu();
	}

	/** Hide every option whose value is already a token. The text filter unhides
	 *  matches, so this runs after it. Moves the highlight off an item it hides. */
	private _hideSelectedMenuItems(): void {
		if (!this._menu || this._usesSheet) return;
		const selected = new Set(this.values);
		let reseat = false;
		for (const el of this._menu.querySelectorAll('nldd-menu-item')) {
			const item = el as NLDDMenuItem;
			if (selected.has(item.value || item.text)) {
				if (item.hasAttribute('highlighted')) reseat = true;
				// Let go of the option first: Safari 27.3 crashes on a hidden active
				// descendant while something reads its accessibility tree.
				if (this._input?.ariaActiveDescendantElement === item) setActiveDescendant(this._input, null);
				item.setAttribute('hidden', '');
			}
		}
		if (reseat && !this._byTap) this._menu.moveHighlight('next');
	}

	private _filterMenu(query: string): void {
		this._menu?.filter(query, { hide: !this.noFilter });
		// The menu highlights the best match itself.
		if (this._byTap) this._list.clearHighlight();
	}

	// — Sheet ———————————————————————————————————————————————————————————————
	// On a small screen a tap opens the options in a sheet with a search field of
	// its own. The menu then stands in that sheet, with the chosen options in it,
	// and every tap changes the value at once.

	get _usesSheet(): boolean {
		return this._isSmallScreen && !this.readonly && this._hasMenu;
	}

	private get _sheet(): NLDDFieldSheet | null {
		return this.shadowRoot?.querySelector('nldd-field-sheet') ?? null;
	}

	/** The typed text to offer as a value of its own: with allow-custom, and
	 *  while no option and no token says the same. */
	get _customText(): string {
		const text = this._sheetQuery.trim();
		return this.allowCustom && text && !this.values.includes(text) && !this._menu?._itemNamed(text) ? text : '';
	}

	/** Nothing typed and nothing to show, as before a server has answered. */
	get _sheetPrompts(): boolean {
		return !this._hasSheetOptions && !this._sheetQuery.trim();
	}

	/** "No results" under the typed value would say that value is not allowed. */
	get _hidesSheetOptions(): boolean {
		return !this._hasSheetOptions && this._customText !== '';
	}

	readonly _sheetOptions: FieldSheetOptions = new FieldSheetOptions(this, {
		list: this._list,
		sheet: () => this._sheet,
		customOption: () => this.shadowRoot?.querySelector<NLDDMenuItem>('.token-field__custom-menu nldd-menu-item') ?? null,
		startHighlight: () => { this._byTap = false; },
	});

	private _handleScreenChange = (event: MediaQueryListEvent): void => {
		const wasOpen = this._isSheetOpen;
		if (wasOpen) this._handleSheetClosed();
		this._closeMenu();
		this._isSmallScreen = event.matches;
		void this.updateComplete.then(() => {
			this._syncMenuItems();
			// The sheet goes with the small screen, and the focus was in it.
			if (wasOpen) this.focus();
		});
	};

	private _openSheet(query = ''): void {
		if (!this._menu || !this._sheet || this._isSheetOpen || this.disabled) return;
		// A list from a server still belongs to what was typed last.
		const text = query || (this.noFilter ? this._sheetQuery : '');
		this._isSheetOpen = true;
		this._sheetQuery = text;
		this._sheet.value = text;
		this._noteOpening();
		this._filterMenu(text);
		this._markChosen();
		this._sheetOptions.sync();
		this._sheet.show();
		if (query) this._emitInput(query);
	}

	/** The search field is there: it can say which option is active. */
	_handleSheetReady = (): void => {
		this._sheetOptions.sync();
		this.requestUpdate();
	};

	_handleSheetClosed = (): void => {
		this._isSheetOpen = false;
		for (const item of this._markedOptions) item.selected = false;
		this._markedOptions.clear();
		this._activeOption = null;
		this._list.clearHighlight();
		if (this.noFilter) return;
		this._sheetQuery = '';
		this._menu?.filter('');
	};

	/** The options this field marked as chosen, to take the marks off again. */
	private _markedOptions = new Set<NLDDMenuItem>();

	private _markChosen(): void {
		for (const item of this._list.items) {
			const isChosen = this.values.includes(item.value || item.text);
			if (isChosen && !item.selected) this._markedOptions.add(item);
			if (!isChosen) this._markedOptions.delete(item);
			item.selected = isChosen;
		}
	}

	/** Takes over what is typed in the field on the page.
	 *  @returns false for text that did not come from typing, such as autofill */
	private _typeInSheet(event: InputEvent): boolean {
		// An accent waits for its letter: the end of the composition opens the sheet.
		if (event.isComposing) return true;
		const text = typedText(event);
		if (text === null) return false;
		this._setInputText('');
		this._openSheet(text);
		return true;
	}

	_handleCompositionEnd = (event: CompositionEvent): void => {
		if (!this._usesSheet) return;
		this._setInputText('');
		if (event.data) this._openSheet(event.data);
	};

	/** @param active - the option that stays the active one, with a keyboard */
	private _setSheetQuery(query: string, active?: NLDDMenuItem): void {
		this._sheetQuery = query;
		if (this._sheet) this._sheet.value = query;
		this._sheetOptions.clear();
		this._filterMenu(query);
		if (active && !this._byTap) {
			this._list.clearHighlight();
			active.setAttribute('highlighted', '');
		}
		this._sheetOptions.sync();
	}

	_handleSheetQuery = (event: CustomEvent<{ value: string }>): void => {
		const { value } = event.detail;
		const query = this.allowCustom && value.includes(',') ? this._addCommaSeparated(value) : value;
		this._setSheetQuery(query);
		// An empty field shows everything again, which says nothing after a choice.
		if (query === value) this._menu?._announceResults();
		this._emitInput(query);
	};

	/** Adds the option, or takes it away when it was chosen already. */
	private _toggleOption(item: NLDDMenuItem): void {
		const value = item.value || item.text;
		if (this.values.includes(value)) this._removeValue(value);
		else this._addValue(value);
		this._markChosen();
		if (!this._sheetQuery) return;
		// As in the field: after a choice there is room for the next search. The
		// option stays in view, with its check mark.
		this._setSheetQuery('', item);
		void this.updateComplete.then(() => {
			if (this._isSheetOpen && item.isConnected && !item.hidden) this._sheet?.reveal(item);
		});
		this._emitInput('');
	}

	_handleCustomSelect = (event: Event): void => {
		event.stopPropagation();
		this._addValue(this._customText);
		this._setSheetQuery('');
		this._sheet?.scrollToTop();
		this._emitInput('');
	};

	/**
	 * The input is the control while it is there. It is not always: the field
	 * rests as a list of what you picked and grows an input when you go to add
	 * something, so in that resting state the list is what you meet.
	 */
	override describedTarget(): Element | null {
		const root = this.shadowRoot;
		return root?.querySelector('input.token-field__input') ?? root?.querySelector('.token-field__list') ?? null;
	}

	override render() {
		return tokenFieldTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-token-field': NLDDTokenField;
	}
}
