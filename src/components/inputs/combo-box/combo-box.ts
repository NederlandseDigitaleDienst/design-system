/**
 * Nederlandse Digitale Dienst Combo Box Component (Lit + TypeScript)
 *
 * A text input with autocomplete dropdown via nldd-menu.
 * Add a slotted nldd-menu with nldd-menu-item children to provide options.
 *
 * Typing searches in the text, the `value` and the `aliases` of the options,
 * whatever the case or accents: "belgie" finds "België". The best match comes
 * first: the text itself, then what starts with it, then the rest. Groups keep
 * their place, and with `no-filter` so does every option.
 *
 * With a mouse or a keyboard an option is highlighted, at first the best match,
 * and Enter picks it. Opened with a tap, nothing is highlighted until an arrow
 * key: you tap the option, and the current one has a check mark.
 *
 * After typing, a screen reader hears how many options are shown ("2 resultaten"),
 * or the empty text when none are, also for options that a server sends in
 * later. Only the number it lands on: it waits until the options settle.
 *
 * The slotted nldd-menu keeps its default focus behavior (menu container receives focus)
 * so that typing keeps focus on the input. The picker button moves focus
 * to the menu explicitly on activation.
 *
 * On sm the options open in a sheet instead of under the field, where the
 * on-screen keyboard would cover them. A tap on the field opens it, or typing;
 * focus alone does not. The sheet has the accessible name of the field as its
 * title, a search field of its own and the options with a check mark on the
 * current one, and closes on a choice. With `allow-custom` the typed text stands
 * above the options as a choice of its own. After a tap, Enter only puts the
 * on-screen keyboard away, to show the options, and chooses nothing. Closing it otherwise leaves the value
 * as it was. The markup, the value and the events are the same: `input` says what
 * is typed in the sheet, while `text` stays what the field shows.
 *
 * Note: Only nldd-menu-item type="button" is supported. Radio and checkbox
 * types are not supported in this context.
 *
 * @element nldd-combo-box
 * @keywords autocomplete, typeahead, select, keuzelijst, suggesties
 * @related nldd-dropdown, nldd-token-field, nldd-search-field
 * @attr {'sm'|'md'} size - Size: 'sm' | 'md' (default: 'md')
 * @attr {string} width - Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container.
 * @attr {string} text - The text shown in the input. May differ from `value` (e.g. value="nl" → text="Nederland"). Set this when pre-populating an existing record. If left empty and `value` matches a slotted menu item, the matching item's `text` is used automatically.
 * @attr {string} placeholder - Placeholder text for the input
 * @attr {string} accessible-label - Accessible label forwarded as aria-label to the input. Required for screen reader accessibility.
 * @attr {boolean} no-filter - Leaves the options as they are while typing, for a list your server already filtered per keystroke. Without it the field hides options that do not contain the typed text, which also hides a server match on, say, an e-mail address.
 * @attr {number} max-items - Maximum visible items before scrolling (default: 8)
 * @attr {boolean} valid - Marks the field as valid
 * @attr {boolean} invalid - Marks the field as invalid
 * @attr {string} name - Input name for form submission
 * @attr {string} value - The selected form value
 * @attr {number} minlength - Fewest characters the value may have.
 * @attr {number} maxlength - Most characters the value may have.
 * @attr {string} pattern - Regular expression the value has to match, as the native `pattern`.
 * @attr {boolean} allow-custom - Allow committing free-typed values that match no option (Enter/blur). Default false: only menu options are accepted. With or without it, typing an option's label in full picks that option on leaving the field, ignoring case, accents and the spaces around it; with two such labels, the one already chosen, or else the first one.
 * @attr {boolean} required - Required state
 * @attr {string} autocomplete - Browser autofill hint. Default 'off' to prevent the native autofill panel from competing with the menu dropdown. Set to a valid token (e.g. 'country', 'organization') when browser autofill is desired.
 * @attr {boolean} no-spellcheck - Disables browser spellchecking on the inner input
 * @attr {boolean} readonly - Read-only state: the value stays readable, selectable and in the tab order, but the menu does not open and there is nothing to clear. The input drops its combobox role and the aria that goes with it, so assistive technology is not told about a list it cannot open. Use this where the value belongs to the record rather than to the form, e.g. the product an asset is an instance of.
 * @attr {boolean} disabled - Disabled state
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @note Free-text values: only when `allow-custom` is set. Then a typed value that
 *       matches no menu option is emitted as-is via the `change` event on Enter or blur
 *       (consumers validate emitted values). Without it, such a value is discarded on blur and
 *       the input reverts to the current value. Only text the user typed is committed:
 *       the label of a chosen option stays a label, and typing an option's label in full
 *       picks that option and its value.
 *
 * Options can arrive after the keystroke, from a server you query per
 * keystroke. Slot them into the menu when they come in: if the user is still
 * in the field and the keystroke found nothing to show, the menu opens then.
 * After Escape, or once the user left the field, it stays shut.
 *
 * @slot - An nldd-menu element with nldd-menu-item and nldd-menu-divider children
 *
 * @fires input - When the input value changes; detail: { value: string }
 * @fires change - When an option is selected or a custom value is committed; detail: { value: string }
 *
 * @example
 * ```html
 * <nldd-combo-box
 * 	placeholder="Zoek een land"
 * 	name="country"
 * >
 *   <nldd-menu>
 *     <nldd-menu-item text="Nederland" value="nl"></nldd-menu-item>
 *     <nldd-menu-item text="België" value="be"></nldd-menu-item>
 *   </nldd-menu>
 * </nldd-combo-box>
 * ```
 */
import { LitElement } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { OverlayInvoker, type InvokableOverlay } from '../../../utilities/overlay-invoker.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { comboBoxStyles } from './combo-box.styles.js';
import { comboBoxTemplate } from './combo-box.template.js';
import { nlddComboBoxTranslations } from './combo-box.i18n.js';
import type { NLDDMenu, NLDDMenuItem } from '../../actions/menu/menu.js';
import '../../actions/menu/menu.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';
import { submitOnEnter } from '../../../utilities/form-implicit-submission.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { setState } from '../../../utilities/element-state.js';
import { isTapMode } from '../../../utilities/input-modality.js';
import { setActiveDescendant } from '../../../utilities/aria-active-descendant.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import { FieldMenu } from '../../../utilities/field-menu.js';
import { ignoreHeldKey } from '../../../utilities/focus-return.js';
import { queryBreakpoints } from '../../../utilities/breakpoints.js';
import type { FieldSheetKey, NLDDFieldSheet } from '../field-sheet/field-sheet.js';

export type ComboBoxSize = 'sm' | 'md';

/** On sm the options open in a sheet: under the field, the keyboard covers them. */
let smallScreen: MediaQueryList | null = null;
const smallScreenQuery = (): MediaQueryList => smallScreen ??= matchMedia(`(max-width: ${queryBreakpoints.smMax})`);

@customElement('nldd-combo-box')
export class NLDDComboBox extends DescribedBy(FormAssociated(withTranslations(LitElement, nlddComboBoxTranslations))) {

	static override styles = comboBoxStyles;

	static formProperties = ['value', 'text'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;
	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;

	/** Counts for the implicit-submission rule: a single-line field where Enter
	 *  would submit the form. See utilities/form-implicit-submission.ts. */
	static blocksImplicitSubmission = true;



	@property({ reflect: true, converter: reflectNonDefault<ComboBoxSize>('md') })
	size: ComboBoxSize = 'md';

	/** Optional fixed width (any CSS length). When unset, the field stretches to fill its container. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	/**
	 * The text shown in the input. May differ from `value` (the form-submission value).
	 *
	 * Updated automatically on user input and menu select. When the consumer sets `value`
	 * without setting `text`, the matching slotted `nldd-menu-item`'s `text` is used as
	 * the display label. Set `text` explicitly to opt out of auto-derivation (e.g. for
	 * custom display formats like `${item.text} (${item.id})`).
	 */
	// Not reflected: `text` mirrors the live input value and changes on every
	// keystroke, so reflecting it would write an attribute per character for no
	// benefit (no styling or consumer reads the mirrored attribute).
	@property({ type: String })
	text = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	placeholder = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Leaves the options as they are while typing: the list was filtered already, by a server. */
	@property({ type: Boolean, reflect: true, attribute: 'no-filter' })
	noFilter = false;

	/** Maximum number of visible menu items before scrolling. Defaults to 8. */
	@property({ type: Number, attribute: 'max-items' })
	maxItems = 8;

	@property({ type: Boolean, reflect: true })
	valid = false;

	@property({ type: Boolean, reflect: true })
	invalid = false;

	@property({ reflect: true, converter: reflectNonDefault('') })
	name = '';

	@property({ type: String })
	value = '';

	/** Fewest characters the value may have, as the native `minlength`. */
	@property({ type: Number, reflect: true })
	minlength?: number;

	/** Most characters the value may have, as the native `maxlength`. */
	@property({ type: Number, reflect: true })
	maxlength?: number;

	/** Regular expression the value has to match, as the native `pattern`. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	pattern = '';

	/** Allow committing free-typed values that don't match any menu option (on
	 *  Enter or blur). Default false: the input only accepts menu options, and a
	 *  non-matching typed value is discarded (reverted to the current value). */
	@property({ type: Boolean, reflect: true, attribute: 'allow-custom' })
	allowCustom = false;

	@property({ type: Boolean, reflect: true })
	required = false;

	/** Browser autofill hint. Use AutoFill tokens (e.g. 'country', 'organization')
	 *  or 'off' to disable. Default 'off' to prevent the native autofill panel
	 *  from competing with the menu dropdown. */
	@property({ type: String })
	autocomplete: AutoFill | (string & {}) = 'off';

	@property({ type: Boolean, reflect: true, attribute: 'no-spellcheck' })
	noSpellcheck = false;

	@property({ type: Boolean, reflect: true })
	readonly = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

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

	/** What is typed in the sheet. The field keeps its own text meanwhile. */
	@state()
	private _sheetQuery = '';

	/** Whether an option is on screen in the sheet. */
	@state()
	private _hasSheetOptions = false;

	private static _idCounter = 0;
	readonly _menuId = `nldd-combo-box-menu-${NLDDComboBox._idCounter++}`;

	private _list = new FieldMenu(this, this._menuId, {
		toggle: (open) => this._handleMenuToggle(open),
		select: (item) => this._handleMenuSelect(item),
		// The menu's own filter() writes `hidden` on every keystroke, so this comes
		// while typing too; the handler returns early unless there is something to decide.
		itemsChange: (records) => this._handleMenuItemsChange(records),
	});
	private get _menu(): NLDDMenu | null {
		return this._list.menu;
	}
	/** A keystroke wanted the menu open but there was nothing to show yet.
	 *  Options that arrive after it, from a server answering per keystroke,
	 *  open it then. Escape, leaving the field or opening the menu clear it. */
	private _openPending = false;
	/** What the user typed since the last commit, or null when the text in the
	 *  field came from somewhere else: a choice from the menu, a value set from
	 *  outside, the label derived from it. Only typed text is a custom value. */
	private _typedText: string | null = null;

	@query('.combo-box__input')
	_input!: HTMLInputElement;

	@query('nldd-field-sheet')
	private _sheet!: NLDDFieldSheet | null;

	@query('.combo-box__custom-menu')
	private _customMenu!: NLDDMenu | null;


	// — Lifecycle ————————————————————————————————————————————————————————————

	override willUpdate(changedProperties: Map<string, unknown>): void {
		// Auto-derive text from a matching slotted menu item when value changes
		// alone. If text also changed in the same update cycle the consumer
		// was explicit — don't overwrite it.
		if (changedProperties.has('value') && !changedProperties.has('text')) {
			this._deriveTextFromMenu();
		}
		// A new value, from a choice, a commit or the consumer, settles the text:
		// whatever stands in the field now is not something left to commit.
		if (changedProperties.has('value')) this._typedText = null;
		// Before the render that moves the menu to the sheet or back.
		this._list.inline = this._usesSheet;
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('maxItems') && this._menu) {
			this._menu.maxItems = this.maxItems;
		}
		if (changedProperties.has('width')) {
			const w = this.width;
			if (w && w !== 'full' && CSS.supports('width', w)) {
				this.style.setProperty('--_combo-box-width', w);
			} else {
				this.style.removeProperty('--_combo-box-width');
			}
		}
		if (changedProperties.has('value') || changedProperties.has('text')) {
			this.commitFormValue();
		}
		if (changedProperties.has('text')) this._knownInput = this._input.value;
		setActiveDescendant(this._input, this._isSheetOpen ? null : this._activeOption);
		if (this._isSheetOpen) setActiveDescendant(this._sheet?.input, this._activeOption);
	}

	override formValue(): FormValue {
		return this.value;
	}

	/** The display label rides along in the restore state, so bfcache and state
	 *  restore can rehydrate the input text (value "nl" → display "Nederland"). */
	override formState(): FormValue {
		const state = new FormData();
		state.append('value', this.value);
		state.append('display', this.text);
		return state;
	}

	override formStateRestoreCallback(state: File | string | FormData | null): void {
		if (state instanceof FormData) {
			this.value = String(state.get('value') ?? '');
			this.text = String(state.get('display') ?? '');
		} else if (typeof state === 'string') {
			// Fallback for older session state without separate display label.
			this.value = state;
			this.text = state;
		}
	}

	override connectedCallback(): void {
		super.connectedCallback();
		smallScreenQuery().addEventListener('change', this._handleScreenChange);
		this._isSmallScreen = smallScreenQuery().matches;
		// Moved in the DOM: the slot keeps its content, so no slotchange comes.
		if (this.hasUpdated) this._onSlotChange();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		smallScreenQuery().removeEventListener('change', this._handleScreenChange);
		if (this._isSheetOpen) this._handleSheetClosed();
		this._menu?.removeEventListener('keydown', this._handleMenuKeydown);
		this._list.disconnect();
	}

	// — Slot —————————————————————————————————————————————————————————————————

	public _onSlotChange(): void {
		const before = this._menu;
		if (!this._list.connect(this.shadowRoot?.querySelector('slot'))) return;
		before?.removeEventListener('keydown', this._handleMenuKeydown);
		// Focus stays on the input — default menu behavior (no auto-focus-item).
		this._menu!.maxItems = this.maxItems;
		this._menu!.addEventListener('keydown', this._handleMenuKeydown);

		// First time the menu is wired up, derive a missing text from the
		// matching item. Covers the common case where the consumer renders
		// <nldd-combo-box value="nl"> with the menu as a child — value is set
		// before the menu exists, so the willUpdate hook's first run has no
		// menu to walk.
		if (this.value && !this.text) {
			this._deriveTextFromMenu();
		}
	}

	/**
	 * Walk slotted menu items and set `text` from the first item whose `value`
	 * (or `text`, when value is unset) matches the current `value`. No-op when
	 * the menu isn't wired yet or no item matches.
	 */
	private _deriveTextFromMenu(): void {
		if (!this._menu) return;
		// A cleared value clears the display too: leaving the old label
		// visible would show a choice the form no longer carries.
		if (!this.value) {
			this.text = '';
			return;
		}
		for (const item of this._list.items) {
			if ((item.value || item.text) === this.value) {
				this.text = item.text;
				return;
			}
		}
	}

	// — Menu management ——————————————————————————————————————————————————————

	private _handleMenuToggle(open: boolean): void {
		this._isOpen = open;
		if (!open) {
			this._activeOption = null;
			this._unmarkChosen();
		} else {
			// However it opened, there is nothing left to open later.
			this._openPending = false;
			// The menu clears its highlight on open; seat it on the chosen option, or
			// else on the first, so it's the active descendant and Enter picks it,
			// unless something is already highlighted.
			requestAnimationFrame(() => {
				if (this._byTap) {
					const chosen = this._typedText === null ? this._chosenOption : undefined;
					if (chosen) this._menu?._scrollToItem(chosen);
					return;
				}
				this._highlightChosen();
				if (this._menu && !this._menu.getHighlighted()) this._menu.moveHighlight('next');
				this._activeOption = this._menu?.getHighlighted() ?? null;
			});
		}
	}

	/** What was typed goes before the value: then the best match is next. */
	private _highlightChosen(): void {
		if (!this._menu || !this.value || this._typedText !== null || this._menu.getHighlighted()) return;
		const chosen = this._chosenOption;
		if (chosen && !chosen.hidden && !chosen.disabled) this._menu._startAt(chosen);
	}

	private get _chosenOption(): NLDDMenuItem | undefined {
		return this.value ? this._list.items.find((item) => (item.value || item.text) === this.value) : undefined;
	}

	/** The option this field marked as chosen, to take the mark off again. */
	private _markedOption: NLDDMenuItem | null = null;

	private _markChosen(): void {
		const chosen = this._chosenOption;
		if (!chosen || chosen.selected) return;
		chosen.selected = true;
		this._markedOption = chosen;
	}

	private _unmarkChosen(): void {
		if (this._markedOption) this._markedOption.selected = false;
		this._markedOption = null;
	}

	/** Notes how the options open, for as long as they are open. */
	private _noteOpening(): void {
		this._byTap = isTapMode();
		if (!this._menu) return;
		this._menu._byTap = this._byTap;
		if (this._byTap || this._usesSheet) this._markChosen();
		if (!this._byTap) return;
		this._list.clearHighlight();
		this._activeOption = null;
	}

	/** An arrow key after a tap: from here on there is a highlight, which starts
	 *  at the current choice. */
	private _startHighlight(): void {
		if (!this._byTap) return;
		this._byTap = false;
		if (!this._isSheetOpen || !this._sheetQuery) this._highlightChosen();
	}

	private _filterMenu(query: string): void {
		this._menu?.filter(query, { hide: !this.noFilter });
		// The menu highlights the best match itself.
		if (this._byTap) this._list.clearHighlight();
	}

	private _handleMenuSelect(item: NLDDMenuItem): void {
		this._typedText = null;
		this.text = item.text;
		this.value = item.value || item.text;
		if (this._usesSheet) {
			this._sheet?.hide();
			this.emitFormEvent('change', { value: this.value });
			return;
		}
		this._activeOption = null;
		this._closeMenu();
		this._menu?.filter('');
		this.emitFormEvent('change', { value: this.value });
		this._input?.focus();
	}

	/**
	 * Keeps a highlight on a visible option while the menu is open, so Enter
	 * picks something, as it does right after opening. Options that replaced
	 * others start on the first one, also when the page reused an element that
	 * was highlighted in the old list. Options that were only added keep the
	 * highlight where the arrow keys put it.
	 */
	private _seatHighlight(replaced: boolean): void {
		if (!this._menu) return;
		if (this._byTap) {
			this._list.clearHighlight();
			this._activeOption = null;
			return;
		}
		const current = this._menu.getHighlighted();
		if (replaced || !current || current.hidden) {
			this._list.clearHighlight();
			this._menu.moveHighlight('next');
		}
		this._updateActiveDescendant();
	}

	private _updateActiveDescendant(): void {
		this._activeOption = this._menu?.getHighlighted() ?? null;
	}

	/**
	 * Open the menu. Focus always stays on the input. The highlight moves via
	 * aria-activedescendant rather than by moving focus to items.
	 */
	public _openMenu(): void {
		if (!this._menu || this._isOpen) return;
		// Read-only keeps the value where it is: no list to pick a different one
		// from, however you asked for it (arrow key, typing, the picker button).
		if (this.readonly) return;
		if (this._usesSheet) {
			this._openSheet();
			return;
		}
		// With allow-custom the typed text is itself a valid value, so a menu
		// with nothing left to offer stays closed — the "nothing found" empty
		// state would wrongly suggest the input is invalid.
		if (this.allowCustom && !this._list.hasVisibleItems) return;
		if (!('showPopover' in this._menu)) {
			setState(this, 'no-popover', true);
			return;
		}
		this._noteOpening();
		this._list.open();
	}

	/**
	 * The menu decides whether to open on a keystroke. Options that arrive later
	 * get the same decision: they open a menu the keystroke could not open, and
	 * with allow-custom a menu whose options all went away closes again, as it
	 * would on typing. Only while the user is still in the field.
	 */
	private _handleMenuItemsChange(records: MutationRecord[]): void {
		if (this._isSheetOpen) {
			this._syncSheetOptions();
			this._menu?._announceResults();
			return;
		}
		if (!this._menu || this.shadowRoot?.activeElement !== this._input) return;
		if (this._menu.matches(':popover-open')) {
			if (this.allowCustom && !this._list.hasVisibleItems) {
				this._closeMenu();
				return;
			}
			// Options that came in after the keystroke, as a server sends them.
			this._seatHighlight(records.some((record) => Array.from(record.removedNodes).some((node) => node.nodeType === Node.ELEMENT_NODE)));
			this._menu._announceResults();
			return;
		}
		if (this._openPending && this._list.hasVisibleItems) {
			this._openPending = false;
			this._openMenu();
			this._menu._announceResults();
		}
	}

	public _closeMenu(): void {
		if (!this._menu || !this._isOpen) return;
		(this._menu as HTMLElement).hidePopover();
	}

	/** The picker button opens and closes the list; typing opens it too. */
	private _picker: OverlayInvoker = new OverlayInvoker(this, {
		open: (): void => {
			this._openMenu();
			this._input?.focus();
		},
		close: (): void => {
			this._closeMenu();
			this._input?.focus();
		},
	});

	/** Without an event it acts as a keyboard click. */
	public _toggleMenu(event?: MouseEvent): void {
		if (this._usesSheet) {
			this._openSheet();
			return;
		}
		this._picker.setOverlay(this._menu as InvokableOverlay | null);
		this._picker.handleClick(event ?? new MouseEvent('click'));
	}

	public _handlePickerPointerdown(event?: PointerEvent): void {
		this._picker.setOverlay(this._menu as InvokableOverlay | null);
		this._picker.handlePointerdown(event);
	}

	// — Sheet ———————————————————————————————————————————————————————————————
	// On a small screen a tap opens the options in a sheet with a search field of
	// its own. The menu then stands in that sheet, and the field on the page keeps
	// the value as it is until something is chosen.

	get _usesSheet(): boolean {
		return this._isSmallScreen && !this.readonly;
	}

	/** The typed text to offer as a value of its own: with allow-custom, and
	 *  while no option says the same. */
	get _customText(): string {
		const text = this._sheetQuery.trim();
		return this.allowCustom && text && !this._menu?._itemNamed(text) ? text : '';
	}

	/** Nothing typed and nothing to show, as before a server has answered. */
	get _sheetPrompts(): boolean {
		return !this._hasSheetOptions && !this._sheetQuery.trim();
	}

	/** "No results" under the typed value would say that value is not allowed. */
	get _hidesSheetOptions(): boolean {
		return !this._hasSheetOptions && this._customText !== '';
	}

	private _handleScreenChange = (event: MediaQueryListEvent): void => {
		const wasOpen = this._isSheetOpen;
		if (wasOpen) this._handleSheetClosed();
		this._closeMenu();
		this._isSmallScreen = event.matches;
		// The sheet goes with the small screen, and the focus was in it.
		if (wasOpen) void this.updateComplete.then(() => this._input?.focus());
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
		this._syncSheetOptions();
		this._sheet.show();
		if (query) this.emitFormEvent('input', { value: query });
	}

	/** The search field is there: it can say which option is active. */
	_handleSheetReady = (): void => {
		if (!this._sheetQuery) {
			this._list.clearHighlight();
			if (!this._byTap) this._highlightChosen();
			const chosen = this._chosenOption;
			if (chosen && !chosen.hidden) this._sheet?.reveal(chosen);
		}
		this._syncSheetOptions();
		this.requestUpdate();
	};

	_handleSheetClosed = (): void => {
		this._isSheetOpen = false;
		this._unmarkChosen();
		this._activeOption = null;
		this._list.clearHighlight();
		if (this.noFilter) return;
		this._sheetQuery = '';
		this._menu?.filter('');
	};

	/** Takes over what is typed in the field on the page.
	 *  @returns false for text that did not come from typing, such as autofill */
	private _typeInSheet(event: InputEvent): boolean {
		// An accent waits for its letter: the end of the composition opens the sheet.
		if (event.isComposing) return true;
		const type = event.inputType ?? '';
		const isTyped = type.startsWith('delete') || (type.startsWith('insert') && type !== 'insertReplacementText' && Boolean(event.data));
		if (!isTyped || !this._menu) return false;
		this._writeInput(this.text);
		this._openSheet(type.startsWith('delete') ? '' : event.data!);
		return true;
	}

	_handleCompositionEnd = (event: CompositionEvent): void => {
		if (!this._usesSheet) return;
		this._writeInput(this.text);
		if (event.data) this._openSheet(event.data);
	};

	/** A tap opens the sheet; focus alone, as with Tab, does not. */
	_handleInputClick = (): void => {
		if (this._usesSheet) this._openSheet();
	};

	/** Keeps the highlight on an option on screen, so Enter picks something.
	 *  After a tap there is none, and Enter only puts the keyboard away. */
	private _syncSheetOptions(): void {
		if (!this._menu) return;
		const items = this._menu._getVisibleItems();
		this._hasSheetOptions = this._list.hasVisibleItems;
		if (this._byTap) {
			this._list.clearHighlight();
			this._activeOption = null;
			return;
		}
		const current = this._menu.getHighlighted();
		if (!current || !items.includes(current)) {
			this._list.clearHighlight();
			if (items.length > 0) this._menu.moveHighlight('next');
		}
		const highlighted = this._menu.getHighlighted();
		// Let go of an option that went first, as in nldd-token-field: Safari.
		if (!highlighted) this._activeOption = null;
		// The typed value renders in the same update as the options it stands above.
		void this.updateComplete.then(() => {
			if (!this._isSheetOpen) return;
			const custom = this._customOption;
			custom?.toggleAttribute('highlighted', !highlighted);
			this._activeOption = highlighted ?? custom;
		});
	}

	private get _customOption(): NLDDMenuItem | null {
		return this._customMenu?.querySelector('nldd-menu-item') ?? null;
	}

	_handleSheetQuery = (event: CustomEvent<{ value: string }>): void => {
		this._sheetQuery = event.detail.value;
		this._list.clearHighlight();
		this._customOption?.removeAttribute('highlighted');
		this._activeOption = null;
		this._filterMenu(this._sheetQuery);
		this._syncSheetOptions();
		this._menu?._announceResults();
		this.emitFormEvent('input', { value: this._sheetQuery });
	};

	_handleSheetKey = (event: CustomEvent<{ key: FieldSheetKey }>): void => {
		const { key } = event.detail;
		if (key !== 'Enter') this._moveInSheet(key === 'ArrowDown' ? 'next' : 'prev');
		else if (this._activeOption) this._activeOption.select();
		else if (this._byTap) this._sheet?.input?.blur();
	};

	/** The typed value stands above the options, and the arrows go through both. */
	private _moveInSheet(direction: 'next' | 'prev'): void {
		if (!this._menu) return;
		this._startHighlight();
		const items = this._menu._getVisibleItems();
		const custom = this._customOption;
		const current = this._activeOption;
		const edge = direction === 'next' ? items.at(-1) : items[0];
		if (custom && (items.length === 0 || (current === edge && current !== custom))) {
			this._list.clearHighlight();
			custom.setAttribute('highlighted', '');
			this._sheet?.scrollToTop();
			this._activeOption = custom;
			return;
		}
		custom?.removeAttribute('highlighted');
		this._menu.moveHighlight(direction);
		this._updateActiveDescendant();
		if (this._activeOption === items[0]) this._sheet?.scrollToTop();
	}

	/** Two lists, and only one option is the active one: the one under the pointer. */
	_handleSheetHover = (event: MouseEvent): void => {
		const item = event.composedPath().find((node): node is NLDDMenuItem => (node as Element).localName === 'nldd-menu-item');
		if (!item || item === this._activeOption || !item.hasAttribute('highlighted')) return;
		if (item === this._customOption) this._list.clearHighlight();
		else this._customOption?.removeAttribute('highlighted');
		this._activeOption = item;
	};

	_handleCustomSelect = (event: Event): void => {
		event.stopPropagation();
		const value = this._customText;
		this._typedText = null;
		this._writeInput(value);
		this._sheet?.hide();
		if (value === this.value) return;
		this.value = value;
		this.emitFormEvent('change', { value });
	};

	// — Handlers ————————————————————————————————————————————————————————————

	/**
	 * Handles Tab in the menu. The menu is a popover on the top layer, so Tab
	 * would move focus to the next focusable element in DOM order, which may
	 * not be the next logical element. Instead, close the menu and return
	 * focus to the input so the user can Tab forward from there.
	 */
	private _handleMenuKeydown = (e: KeyboardEvent): void => {
		if (e.key !== 'Tab') return;
		e.preventDefault();
		this._closeMenu();
		this._input?.focus();
	};

	/** What stood in the input the last time the field wrote or read it. */
	private _knownInput = '';

	/**
	 * Speech input such as Dragon can write in the input without an `input`
	 * event. What stands there then counts as typed.
	 * @returns whether there was something to take over.
	 */
	private _readInput({ open }: { open: boolean }): boolean {
		if (!this._input || this._input.value === this._knownInput) return false;
		this._acceptTyped(this._input.value, { open });
		return true;
	}

	/** Puts `text` in the input now. A change that ends where the last render
	 *  was is no change to Lit, so it would leave what someone typed. */
	private _writeInput(text: string): void {
		this.text = text;
		if (!this._input) return;
		if (this._input.value !== text) this._input.value = text;
		this._knownInput = this._input.value;
	}

	public _handleInput(e: Event): void {
		// The native `input` is composed; the field sends its own, with a value.
		e.stopPropagation();
		if (this._usesSheet && this._typeInSheet(e as InputEvent)) return;
		// Without the menu: on a small screen this is autofill or dictation.
		this._acceptTyped((e.target as HTMLInputElement).value, { open: !this._usesSheet });
	}

	private _acceptTyped(text: string, { open = true }: { open?: boolean } = {}): void {
		this.text = text;
		this._typedText = text;
		this._knownInput = text;
		this._filterMenu(this.text);
		this._updateActiveDescendant();
		// The reverse of the allow-custom guard in _openMenu: typing until
		// nothing matches closes an already-open menu instead of leaving the
		// empty state hanging under a perfectly valid custom value.
		if (this.allowCustom && this._isOpen && !this._list.hasVisibleItems) {
			this._closeMenu();
		}
		if (open && !this._isOpen) this._openMenu();
		this._openPending = open && this.text !== '' && !this._menu?.matches(':popover-open');
		this._menu?._announceResults();
		this.emitFormEvent('input', { value: this.text });
	}

	public _handleClear(): void {
		this.text = '';
		this.value = '';
		this._menu?.filter('');
		this._closeMenu();
		this.emitFormEvent('input', { value: '' });
		this.emitFormEvent('change', { value: '' });
		this._input?.focus();
	}

	/** On blur: with allow-custom, accept a custom typed value; otherwise discard a
	 *  non-matching typed value by reverting the input to the current value. */
	public _handleBlur(e: FocusEvent): void {
		// Read-only text cannot have been typed, so there is nothing to revert or
		// commit. Without this, leaving a read-only field that shows a label
		// without a matching menu option wipes the label: the revert below reads
		// the text back from the value, and finds nothing.
		this._openPending = false;
		// The focus went to the sheet, which filters the options now.
		if (this.readonly || this._isSheetOpen) return;
		this._readInput({ open: false });
		const relatedTarget = e.relatedTarget as Node | null;
		const focusMovedIntoMenu = !!relatedTarget && !!this._menu?.contains(relatedTarget);
		if (!focusMovedIntoMenu) {
			this._closeMenu();
		}
		if (!this.allowCustom) {
			// Don't revert while focus is moving into the menu (a click on a filtered
			// option): that would reflow the filtered list back to full mid-click. The
			// selection completes via _handleMenuSelect, which sets text/value itself.
			if (focusMovedIntoMenu) return;
			// Leaving the field after an option in full chooses that option.
			if (this._typedOption()) {
				this._commitTypedText();
				this._menu?.filter('');
			} else {
				this._revertTextToValue();
			}
			return;
		}
		if (this._hasTypedCustomText()) this._commitTypedText();
	}

	/**
	 * With allow-custom, only text the user typed becomes the value. `text`
	 * differing from `value` is not the sign of that: it is the normal state after
	 * every choice from the menu ("Nederland" for "nl"), and committing it would
	 * send the label to the server instead of the value.
	 */
	private _hasTypedCustomText(): boolean {
		return this._typedText !== null && this.text === this._typedText && this.text !== '' && this.text !== this.value;
	}

	/** The option whose label was typed in full. With more than one, the one
	 *  already chosen goes first. */
	private _typedOption(): NLDDMenuItem | null {
		if (this._typedText === null || this.text !== this._typedText) return null;
		return this._menu?._itemNamed(this.text, this.value) ?? null;
	}

	private _commitTypedText(): void {
		// Typing an option's label in full means that option: its value goes to
		// the form, not the label.
		const option = this._typedOption();
		if (option) this._writeInput(option.text);
		const value = option ? option.value || option.text : this.text;
		this._typedText = null;
		// The label of the option that was already chosen: nothing changed.
		if (value === this.value) return;
		this.value = value;
		this.emitFormEvent('change', { value: this.value });
	}

	/** Restore the input text to the current value's display label, discarding any
	 *  free text the user typed (used when allow-custom is off). */
	private _revertTextToValue(): void {
		// Discard the just-typed text up front, then let _deriveTextFromMenu fill in
		// the matching option's label. When the value matches no option (removed, or
		// not in the menu), the text stays empty rather than lingering as the
		// discarded non-matching entry — matching how value-set derivation behaves.
		this._typedText = null;
		this.text = '';
		this._deriveTextFromMenu();
		this._writeInput(this.text);
		this._menu?.filter('');
	}

	public _handleKeydown(e: KeyboardEvent): void {
		// Whatever arrives after Escape does not open the menu: the user said stop.
		if (e.key === 'Escape') this._openPending = false;
		// Read-only takes no keys of its own: no menu to open, nothing to commit.
		// Enter still belongs to the form, the way it would from a read-only input.
		if (this.readonly) {
			if (e.key === 'Enter') submitOnEnter(this, e);
			return;
		}
		if (e.key === 'Enter' && this._readInput({ open: true })) {
			// The text only came in now, so the list was never filtered on it: choose
			// what it says in full, and otherwise show what it matches.
			e.preventDefault();
			e.stopPropagation();
			if (this._typedOption() || (this.allowCustom && this._hasTypedCustomText())) {
				this._commitTypedText();
				if (this._menu?.matches(':popover-open')) (this._menu as HTMLElement).hidePopover();
			}
			return;
		}
		if (!this._isOpen) {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				if (this._usesSheet) ignoreHeldKey();
				this._openMenu();
			} else if (e.key === 'Enter' && this.allowCustom && this._hasTypedCustomText()) {
				// With allow-custom the menu closes as soon as nothing matches
				// (see _handleInput), so the Enter-commit must also work while
				// the menu is closed.
				e.preventDefault();
				// The Enter committed a value; it is not also a submit. Without
				// this a combo box in a form submits the form on the same press
				// that picks the option.
				e.stopPropagation();
				this._commitTypedText();
			} else if (e.key === 'Enter') {
				// Nothing to commit: no menu open, and either free text is not allowed
				// or there is none that differs from the value. This Enter is not ours,
				// so it goes to the form the way the browser would have sent it if the
				// input were not in a shadow root.
				submitOnEnter(this, e);
			}
			return;
		}

		switch (e.key) {
			case 'ArrowDown':
				e.preventDefault();
				this._startHighlight();
				this._menu?.moveHighlight('next');
				this._updateActiveDescendant();
				break;
			case 'ArrowUp':
				e.preventDefault();
				this._startHighlight();
				this._menu?.moveHighlight('prev');
				this._updateActiveDescendant();
				break;
			case 'Enter': {
				e.preventDefault();
				// Consumed by the open menu, so it must not travel on to a
				// surrounding form as a submit.
				e.stopPropagation();
				const highlighted = this._menu?.getHighlighted();
				if (highlighted) {
					highlighted.select();
				} else if (this.allowCustom) {
					this._closeMenu();
					if (this._hasTypedCustomText()) this._commitTypedText();
				} else if (this._typedOption()) {
					// As on leaving the field: an option in full is that option.
					this._closeMenu();
					this._commitTypedText();
					this._menu?.filter('');
				} else {
					// No option highlighted and free text not allowed: discard it.
					this._closeMenu();
					this._revertTextToValue();
				}
				break;
			}
			case 'Escape':
				// Only while the menu is open, and then it goes no further: the key
				// closed this menu, and a sheet or window behind it must not read
				// the same press as its own cue to close. With the menu shut,
				// Escape is not ours and travels on. Enter above says the same.
				if (!this._isOpen) return;
				e.preventDefault();
				e.stopPropagation();
				this._closeMenu();
				break;
		}
	}

	/**
	 * Delegates focus to the inner native `<input>`, so consumers can call
	 * `comboBoxEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this._input?.focus(options);
	}

	override render() {
		return comboBoxTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-combo-box': NLDDComboBox;
	}
}
