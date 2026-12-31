/**
 * Nederlandse Digitale Dienst Search Field Component (Lit + TypeScript)
 *
 * A search input with a leading search icon, an optional dismiss button,
 * and an optional search button.
 *
 * For suggestions while someone types, put an nldd-menu in the `suggestions`
 * slot with only the items that fit; the field does not filter. It opens once
 * someone typed and there are items, also when they come in later from a
 * server. No suggestion is active at first, so Enter searches for the typed
 * text; after an arrow key it chooses the active one. A choice fires `select`
 * on the menu item and leaves the value alone: the app says what it means, such
 * as adding a filter and clearing the field. Where the choice is the value, use
 * nldd-combo-box. For results in an overlay of their own, use nldd-search.
 *
 * @element nldd-search-field
 * @keywords zoeken, zoekveld, suggesties, typeahead
 * @related nldd-combo-box, nldd-text-field, nldd-search
 * @attr {'sm'|'md'} size - Field size: 'sm' | 'md' (default: 'md')
 * @attr {string} width - Optional fixed width (any CSS length, e.g. "240px"). Default: stretches to fill container.
 * @attr {string} placeholder - Placeholder text for the input
 * @attr {string} accessible-label - Accessible name (aria-label) of the native input. Falls back to `placeholder`, and keeps it when a value is typed. That works while the placeholder names the field ('Zoek een gebruiker'); set this when the placeholder is an example instead ('bijv. Jansen'). Without a visible label the placeholder is the only text on screen, so a name of your own starts with it: someone who works the computer by voice says what they see, and a name that leaves it out does not answer (WCAG 2.5.3).
 * @attr {'secondary'|'primary'} search-button - Shows a search button on the right, in the appearance you name: 'secondary' (also with no value) | 'primary'. Leave it out for no button: Enter searches as well. 'primary' is for a page where searching is the main task, such as a search page; in a header or above a list the quiet one fits.
 * @attr {string} shortcut - Keyboard shortcut hint shown at the right end of the empty field, e.g. 'Cmd+K' or '/'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key, wire up focusing the field in your app. Hidden while the field has focus or a value, and on touch-only devices. Joins the field's description for screen readers.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {boolean} invalid - Marks the control as invalid. Announced with aria-invalid; nothing is drawn for it.
 * @attr {string} name - Input name for form submission
 * @attr {string} value - The search value
 * @attr {number} minlength - Fewest characters the value may have.
 * @attr {number} maxlength - Most characters the value may have.
 * @attr {string} pattern - Regular expression the value has to match, as the native `pattern`.
 * @attr {boolean} required - Required state
 * @attr {boolean} no-spellcheck - Disables browser spellchecking on the inner input
 * @attr {boolean} disabled - Disabled state
 * @attr {object} translations - Override translation keys; unset keys fall back to Dutch
 *
 * @slot suggestions - An nldd-menu with an nldd-menu-item per suggestion. Listen to `select` on the items for the choice.
 *
 * @fires input - When the input value changes; detail: { value: string }
 * @fires change - When the input value is committed; detail: { value: string }
 * @fires search - When search is submitted via Enter or the search button; detail: { value: string }
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { FormAssociated, type FormValue } from '../../../utilities/form-associated-mixin.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { searchFieldStyles } from './search-field.styles.js';
import { searchFieldTemplate } from './search-field.template.js';
import { nlddSearchFieldTranslations } from './search-field.i18n.js';
import './../../actions/icon-button/icon-button.js';
import './../../actions/button/button.js';
import './../../content/icon/icon.js';
import '../../actions/menu/menu.js';
import type { NLDDMenuItem } from '../../actions/menu/menu.js';
import { InputFieldMenu } from '../../../utilities/input-field-menu.js';
import { setActiveDescendant } from '../../../utilities/aria-active-descendant.js';
import { DescribedBy } from '../../../utilities/described-by-mixin.js';
import { ShortcutAvailabilityController, shortcutsAvailable } from '../../../utilities/shortcut.js';
import '../../content/keyboard-shortcut/keyboard-shortcut.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

export type SearchFieldSize = 'sm' | 'md';


export type SearchButtonAppearance = '' | 'secondary' | 'primary';

@customElement('nldd-search-field')
export class NLDDSearchField extends DescribedBy(FormAssociated(withTranslations(LitElement, nlddSearchFieldTranslations))) {

	static override styles = searchFieldStyles;

	static formProperties = ['value'];

	/** Says this is the control an nldd-form-field is about, so the field can
	 *  find it, name it and move focus into it. See nldd-form-field. */
	static isFormInput = true;
	/** Says you type in this control, so focus moved into it by script keeps
	 *  its ring after a click too, as a text field does. See focusAsLastInput. */
	static isTextEntry = true;

	/** Counts for the implicit-submission rule: a single-line field where Enter
	 *  would submit the form. See utilities/form-implicit-submission.ts. */
	static blocksImplicitSubmission = true;



	/** Renders again when shortcuts become available or unavailable, for the shortcut in the accessible name. */
	private _shortcutAvailability = new ShortcutAvailabilityController(this);

	@query('.search-field__input')
	_input!: HTMLInputElement;

	@property({ reflect: true, converter: reflectNonDefault<SearchFieldSize>('md') })
	size: SearchFieldSize = 'md';

	/** Optional fixed width (any CSS length). When unset, the field stretches to fill its container. */
	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	@property({ type: String })
	placeholder = 'Zoeken';

	/** Accessible label forwarded as aria-label to the native input.
	 *  Use to describe what is being searched, e.g. "Zoek een document".
	 *  When not set, the placeholder value is used as aria-label automatically.
	 *  Set an explicit accessible-label when a value is already present and the
	 *  placeholder is no longer visible, to ensure screen readers still have context. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Shows a search button in this appearance; null for none, an empty string for the default. */
	@property({ type: String, reflect: true, attribute: 'search-button' })
	searchButton: SearchButtonAppearance | null = null;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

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

	@property({ type: Boolean, reflect: true })
	required = false;

	@property({ type: Boolean, reflect: true, attribute: 'no-spellcheck' })
	noSpellcheck = false;

	@property({ type: Boolean, reflect: true })
	disabled = false;

	/** Set by an nldd-search this field opens: it says so, and keeps the
	 *  on-screen keyboard for the field in the overlay. */
	@state()
	_opensDialog = false;

	private static _idCounter = 0;
	readonly _menuId = `nldd-search-field-menu-${NLDDSearchField._idCounter++}`;

	/** There is a menu in the slot, so the input is a combobox. */
	@state()
	_hasSuggestions = false;

	@state()
	_suggestionsOpen = false;

	/** The suggestion the arrow keys are on, which the input points at. */
	@state()
	private _activeSuggestion: NLDDMenuItem | null = null;

	/** Someone typed and did not close the menu since, so suggestions may show,
	 *  also those that a server sends in later. */
	private _wantsSuggestions = false;

	private _suggestions = new InputFieldMenu(this, this._menuId, {
		toggle: (open) => {
			this._suggestionsOpen = open;
			// Closed with suggestions left: someone clicked beside it.
			if (!open && this._suggestions.hasVisibleItems) this._wantsSuggestions = false;
			this._syncActiveSuggestion();
		},
		select: () => this._handleSuggestionSelect(),
		itemsChange: () => this._syncSuggestions(),
	});

	/** The shortcut hint, read after the help and error texts of an
	 *  nldd-form-field and after the description the app gives. */
	override ownDescriptions(): readonly Element[] {
		const hint = shortcutsAvailable() ? this.shadowRoot?.querySelector('.search-field__shortcut') : null;
		return hint ? [hint] : [];
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('width')) {
			const w = this.width;
			if (w && w !== 'full' && CSS.supports('width', w)) {
				this.style.setProperty('--_search-field-width', w);
			} else {
				this.style.removeProperty('--_search-field-width');
			}
		}
		// Only its own: in an nldd-search the overlay sets it on this input.
		if (this._hasSuggestions || changed.has('_hasSuggestions')) setActiveDescendant(this._input, this._activeSuggestion);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: the slot keeps its content, so no slotchange comes.
		if (this.hasUpdated) this._onSuggestionsSlotChange();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._suggestions.disconnect();
		this._suggestionsOpen = false;
		this._activeSuggestion = null;
		this._wantsSuggestions = false;
	}


	// — Suggestions ——————————————————————————————————————————————————————————

	public _onSuggestionsSlotChange(): void {
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="suggestions"]');
		if (!slot?.assignedElements({ flatten: true }).length) this._suggestions.disconnect();
		else this._suggestions.connect(slot);
		this._hasSuggestions = this._suggestions.menu !== null;
	}

	/** Shows the suggestions while there are any and someone is typing. */
	private _syncSuggestions(): void {
		const { menu, items } = this._suggestions;
		if (!menu) return;
		for (const item of items) item.query = this.value.trim();
		const shows = this._wantsSuggestions && this._suggestions.hasVisibleItems && this.shadowRoot?.activeElement === this._input;
		if (shows) {
			this._suggestions.open();
			menu._announceResults();
		} else {
			this._suggestions.close();
		}
		this._syncActiveSuggestion();
	}

	private _syncActiveSuggestion(): void {
		const active = this._suggestions.isOpen ? this._suggestions.menu?.getHighlighted() : null;
		this._activeSuggestion = active && !active.hidden ? active : null;
	}

	private _closeSuggestions(): void {
		this._wantsSuggestions = false;
		this._suggestions.close();
		this._suggestions.clearHighlight();
		this._syncActiveSuggestion();
	}

	/** The value stays as it is: the app says what a choice means. */
	private _handleSuggestionSelect(): void {
		// Not when the app already moved the focus on.
		const focused = document.activeElement;
		const returnsFocus = !focused || focused === document.body || this._suggestions.menu!.contains(focused);
		this._closeSuggestions();
		if (returnsFocus) this._input?.focus();
	}

	/** @returns whether the key was for the suggestions */
	private _handleSuggestionKey(key: string): boolean {
		const { menu, isOpen } = this._suggestions;
		if (!menu) return false;
		if (key === 'ArrowDown' || key === 'ArrowUp') {
			if (!this._suggestions.hasVisibleItems) return false;
			if (isOpen) {
				menu.moveHighlight(key === 'ArrowDown' ? 'next' : 'prev');
				this._syncActiveSuggestion();
			} else {
				this._wantsSuggestions = true;
				this._syncSuggestions();
			}
			return true;
		}
		if (key === 'Enter' && isOpen && this._activeSuggestion) {
			this._activeSuggestion.select();
			return true;
		}
		if (key === 'Escape' && isOpen) {
			this._closeSuggestions();
			return true;
		}
		// The input is no longer of type search, which clears on Escape itself.
		if (key === 'Escape' && this.value) {
			this._handleClear();
			return true;
		}
		return false;
	}

	public _handleBlur(event: FocusEvent): void {
		// A press on a suggestion moves the focus into the menu before it chooses.
		if (this._suggestions.menu?.contains(event.relatedTarget as Node | null)) return;
		this._closeSuggestions();
	}

	override formValue(): FormValue {
		return this.value;
	}


	// — Handlers ————————————————————————————————————————————————————————————

	// The native input/change events are composed, so without stopPropagation
	// they escape the shadow root and a consumer listening for `input` on the
	// host gets two events per keystroke: ours, carrying detail.value, and the
	// native one right behind it, where `detail` is the UIEvent number 0. A
	// handler that reads `e.detail?.value` then ends on undefined and, if it
	// writes that back to `value`, wipes the field as you type. Same guard as
	// text-field and password-field.
	public _handleInput(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this.value = input.value;
		// Another text, other suggestions: Enter searches again until an arrow key.
		this._wantsSuggestions = this.value !== '';
		this._suggestions.clearHighlight();
		this.emitFormEvent('input', { value: this.value });
		this._syncSuggestions();
	}

	public _handleChange(e: Event): void {
		e.stopPropagation();
		const input = e.target as HTMLInputElement;
		this.value = input.value;
		this.emitFormEvent('change', { value: this.value });
	}

	public _handleKeydown(e: KeyboardEvent): void {
		// Safari ends a composition with an Enter that only says 229.
		if (e.isComposing || e.keyCode === 229) return;
		if (this._handleSuggestionKey(e.key)) {
			// Meant for the menu: not a submit, nor a cue for the sheet around it.
			e.preventDefault();
			e.stopPropagation();
			return;
		}
		if (e.key === 'Enter') {
			this._closeSuggestions();
			this._dispatchSearch();
		}
	}

	public _handleClear(): void {
		this.value = '';
		this._closeSuggestions();
		this.emitFormEvent('input', { value: '' });
		this.dispatchEvent(new CustomEvent('change', {
			detail: { value: '' },
			bubbles: true,
			composed: true,
		}));
		this._input?.focus();
	}

	public _handleSearch(): void {
		this._closeSuggestions();
		this._dispatchSearch();
	}

	private _dispatchSearch(): void {
		this.emitFormEvent('search', { value: this.value });
	}

	/**
	 * Delegates focus to the inner native `<input>`, so consumers can call
	 * `searchFieldEl.focus()` without reaching into shadow DOM.
	 */
	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this._input?.focus(options);
	}

	override render() {
		return searchFieldTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-search-field': NLDDSearchField;
	}
}
