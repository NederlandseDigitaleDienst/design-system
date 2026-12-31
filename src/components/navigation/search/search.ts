/**
 * Nederlandse Digitale Dienst Search Component (Lit + TypeScript)
 *
 * Search in an overlay: a field at the top, room for filters under it, and the
 * results below. From md it is a window near the top of the screen, on sm a
 * bottom sheet that opens together with the on-screen keyboard. The overlay
 * scrolls as a whole; the field stays in place.
 *
 * Put the button or the nldd-search-field that opens it in the `trigger` slot.
 * A button opens it on a click. A field opens it on a click, on Enter and as
 * soon as someone types, and what was typed goes along; focus alone does
 * nothing, so Tab goes past it. Does the button stand somewhere else, such as an
 * nldd-menu-bar-item in the bar of a website, leave the slot empty and call show()
 * on its click.
 *
 * The app does the searching. Listen to `input` and show what matches: as
 * nldd-list-item rows (with `href` or `button`) in one or more
 * `<nldd-list type="listbox">` in the default slot. Several lists make groups;
 * the arrow keys go through all of them. Hide a row that does not match with
 * `hidden`, or render the rows anew. Set `loading` while results are fetched.
 *
 * Recent searches or pages go in the `suggestions` slot, as rows of a plain
 * nldd-list: nothing is searched yet, so Tab goes through them like any list. For
 * a recent search, set `value` and call focus(); for a page that opens without a
 * reload, call hide(). The app keeps them, so think of who else uses the device,
 * and give a way to clear them.
 *
 * Focus stays in the field. Once someone types, the first option is the active
 * one, ArrowUp and ArrowDown move it, and Enter follows it. With an empty field
 * there is no best match, so none is active until an arrow key. Escape empties
 * the field, and closes the search when it is empty. Opened with a tap, no option
 * is active until an arrow key: Enter then puts the on-screen keyboard away to
 * show the results, and a tap opens one.
 *
 * For a field that filters a list or table on the page itself, use
 * nldd-search-field.
 *
 * @element nldd-search
 * @keywords zoeken, zoekvenster, spotlight, command palette, listbox, overlay, sheet
 * @related nldd-search-field, nldd-combo-box, nldd-list, nldd-window, nldd-sheet
 *
 * @attr {string} width - CSS width from md (default: 640px). Never wider than the screen. The window grows with its results, up to 640px high.
 * @attr {'floating'|'top'} placement - Where the window stands from md: `floating` (default) a little below the top of the screen, for a search button; `top` against the top edge, over the bar, for a search field in that bar. On sm it is a bottom sheet either way.
 * @attr {string} placeholder - Placeholder of the field (default: a translated 'Zoeken')
 * @attr {string} accessible-label - Accessible name of the overlay and its field: what is searched, such as 'Zoek in de documentatie'. Without it, 'Zoeken'.
 * @attr {boolean} open - Whether the search is open. Set it to open or close the search, as an alternative to show() and hide(). The search clears it itself when it closes another way, so bind it together with the close event.
 * @attr {boolean} loading - Results are being fetched: shows an activity indicator while there are no results, instead of saying there are none.
 * @attr {string} value - The text in the field. It stays when the search closes, and is selected when it opens again.
 * @attr {object} translations - Override translation keys; unset keys fall back to the Dutch default.
 *
 * @slot trigger - The nldd-button, nldd-icon-button or nldd-search-field that opens the search. It stays in its place on the page.
 * @slot filters - Controls that narrow the results, under the field. They scroll along with the results.
 * @slot - The results: one or more `<nldd-list type="listbox">`, with an nldd-title above each when there are groups.
 * @slot suggestions - Shown while the field is empty and there are no results: what to start from, such as recent pages in an nldd-list or an nldd-link-group. Hide it with `hidden` while there is nothing in it. Without them the window is only the field, and the sheet, which has the room, asks for a search term.
 * @slot empty - Shown when there is a query and nothing matches. By default it says there are no results.
 * @slot notifications - Where the notifications area lands while this overlay is open, so a notification is not left inert behind it. Filled by the package; leave it alone.
 *
 * @fires input - When the text in the field changes (detail: { value }). Show what matches it.
 * @fires search - On Enter when no option is active (detail: { value }), such as to go to a page with all results. After opening with a tap that is every Enter, also with results on screen.
 * @fires choose - When a result is chosen, by a click or Enter (detail: { item }). The search then closes; preventDefault() keeps it open. A click that opens a link in a new tab does not count.
 * @fires open - When the search opens
 * @fires close - When the search has fully closed. Does not bubble.
 *
 * @method show() - Opens the search
 * @method hide() - Closes the search
 * @method focus() - Focuses the field while the search is open, such as after a button in the results that goes away, and else what opens it
 */

import { LitElement, PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { ModalOverlay } from '../../../utilities/overlay-modal.js';
import { KeyboardHeightController } from '../../../utilities/keyboard-height.js';
import { LiveRegionController } from '../../../utilities/live-region.js';
import { ScrollFadeController } from '../../../utilities/scroll-fade.js';
import { ActiveOption } from '../../../utilities/active-option.js';
import { ignoreHeldKey } from '../../../utilities/focus-return.js';
import { isKeyboardMode, isTapMode } from '../../../utilities/input-modality.js';
import { searchStyles } from './search.styles.js';
import { searchTemplate } from './search.template.js';
import { nlddSearchTranslations } from './search.i18n.js';
import { NLDDSearchField } from '../../inputs/search-field/search-field.js';
import type { NLDDListItem } from '../../lists-and-tables/list-item/list-item.js';
import '../../actions/button/button.js';
import '../../actions/icon-button/icon-button.js';
import '../../status-and-feedback/inline-dialog/inline-dialog.js';

export type SearchPlacement = 'floating' | 'top';

const OPTION_SELECTOR = 'nldd-list[type="listbox"] > nldd-list-item:defined';

/** How far past the filters you scroll before the way back up shows. */
const SCROLLED_PAST_PX = 160;

/** Waits for a pause in the typing before it says how many results there are. */
const ANNOUNCE_AFTER_MS = 600;

type PopupTrigger = HTMLElement & { popupType?: string; expanded?: boolean };

@customElement('nldd-search')
export class NLDDSearch extends withTranslations(LitElement, nlddSearchTranslations) {
	static override styles = searchStyles;

	@property({ reflect: true, converter: reflectNonDefault('') })
	width = '';

	@property({ reflect: true, converter: reflectNonDefault<SearchPlacement>('floating') })
	placement: SearchPlacement = 'floating';

	@property({ type: String })
	placeholder = '';

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ type: Boolean, reflect: true })
	open = false;

	@property({ type: Boolean, reflect: true })
	loading = false;

	@property({ type: String })
	value = '';

	@state()
	_hasFilters = false;

	@state()
	_hasSuggestions = false;

	@state()
	_hasOptions = false;

	@state()
	_isScrolled = false;

	@query('nldd-search-field')
	private _field!: NLDDSearchField | null;

	@query('.search__results')
	private _results!: HTMLElement | null;

	@query('.search__filters')
	private _filters!: HTMLElement | null;

	private _trigger: HTMLElement | null = null;
	private _optionsObserver: MutationObserver | null = null;
	private _refreshScheduled = false;
	private _announceTimer = 0;

	/** Whether the arrow keys moved the active option since the last query.
	 *  Until then it starts over, also when results come in later. */
	private _hasMoved = false;

	/** Opened with a tap: a result is chosen with one too, so none is active until
	 *  an arrow key says someone has a keyboard. */
	private _byTap = false;

	/** Whether what is in the field was just typed, so it is not selected. */
	private _openedByTyping = false;

	private _isTriggerComposing = false;

	private _active = new ActiveOption(
		() => this._options,
		() => this._field?._input,
		() => this._field?.matches(':focus-within') ?? false,
		() => !this._byTap && this.value.trim() !== '',
	);

	private _liveRegion = new LiveRegionController(
		this,
		() => this.shadowRoot?.querySelector<HTMLElement>('.search__announcer'),
		{ transient: true },
	);

	private _keyboardHeight = new KeyboardHeightController(this, (height) => {
		this.style.setProperty('--_search-keyboard-height', `${height}px`);
	});

	/** Both follow the content, which can come to fit while the overlay keeps its size. */
	private _fades = ['.search__start-fade', '.search__end-fade'].map(
		(selector) => new ScrollFadeController(this, () => this.shadowRoot!.querySelector<HTMLElement>(selector)),
	);

	/** In a bar that gives way at another width, the search goes with it, and an
	 *  open dialog nobody sees would keep the page inert. */
	private _shownObserver = new ResizeObserver(() => {
		const dialog = this._modalOverlay.dialog;
		if (this.open && dialog?.open && !dialog.checkVisibility()) this.hide();
	});

	_modalOverlay: ModalOverlay = new ModalOverlay(this, {
		animatedClose: true,
		ignoresStrayPresses: true,
		initialFocus: () => this._field,
		returnFocusTo: () => this._trigger,
	});

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('open', this._handleOpen);
		this.addEventListener('close', this._handleClose);
		this._watchOptions();
		// Moved in the DOM while open: no `open` event comes.
		if (this.open) this._watchShown();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('open', this._handleOpen);
		this.removeEventListener('close', this._handleClose);
		this._optionsObserver?.disconnect();
		this._optionsObserver = null;
		this._shownObserver.disconnect();
		window.clearTimeout(this._announceTimer);
	}

	override firstUpdated(): void {
		// The results are in the page, where no id reaches the field's shadow root:
		// the field names the element around them by reference.
		void this._field?.updateComplete.then(() => {
			const input = this._field?._input;
			if (!input) return;
			input.setAttribute('role', 'combobox');
			input.setAttribute('aria-expanded', String(this._hasOptions));
			input.setAttribute('aria-autocomplete', 'list');
			input.setAttribute('autocomplete', 'off');
			if (this._results) input.ariaControlsElements = [this._results];
		});
	}

	override willUpdate(): void {
		if (this.hasUpdated) return;
		this._hasFilters = this.querySelector(':scope > [slot="filters"]') !== null;
		this._syncSuggestions();
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('width')) {
			if (this.width && CSS.supports('width', this.width)) this.style.setProperty('--_search-width', this.width);
			else this.style.removeProperty('--_search-width');
		}
		// Set by the app, such as for a recent search.
		if (changed.has('value') && !this._hasMoved) this._active.reset();
		if (changed.has('_hasOptions')) this._field?._input?.setAttribute('aria-expanded', String(this._hasOptions));
		if (changed.has('loading') || changed.has('_hasOptions')) this._announceResults();
	}

	get _resolvedAccessibleLabel(): string {
		return this.accessibleLabel || this._t('components.search.accessible-label');
	}

	show(): void {
		this._modalOverlay.show();
	}

	hide(): void {
		this._modalOverlay.hide();
	}

	override focus(options?: FocusOptions): void {
		(this.open ? this._field : this._trigger)?.focus(options);
	}


	// — Options —————————————————————————————————————————————————————————————

	/** The options on screen, over all lists, in the order they appear. */
	private get _options(): NLDDListItem[] {
		return [...this.querySelectorAll<NLDDListItem>(OPTION_SELECTOR)].filter((item) => {
			const hidden = item.closest('[hidden]');
			return !item.disabled && (!hidden || !this.contains(hidden) || hidden === this);
		});
	}

	/** Rows that come, go or hide: the app shows what matches. */
	private _watchOptions(): void {
		this._optionsObserver?.disconnect();
		this._optionsObserver = new MutationObserver(() => this._refreshOptions());
		this._optionsObserver.observe(this, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['hidden', 'disabled', 'type'],
		});
		this._refreshOptions();
	}

	private _refreshOptions(): void {
		if (this._refreshScheduled) return;
		this._refreshScheduled = true;
		queueMicrotask(() => {
			this._refreshScheduled = false;
			this._hasOptions = this._options.length > 0;
			this._syncSuggestions();
			if (this._hasMoved) this._active.sync();
			else this._active.reset();
			this._announceResults();
		});
	}

	private _announceResults(): void {
		window.clearTimeout(this._announceTimer);
		if (!this.open || !this.value.trim()) return;
		this._announceTimer = window.setTimeout(() => {
			if (!this.open || this.loading) return;
			const count = this._options.length;
			if (count === 0) this._liveRegion.say(this._emptyText || this._t('components.search.empty-text'));
			else this._liveRegion.say(this._t(`components.search.${count === 1 ? 'one-result-text' : 'results-text'}`, { count }));
		}, ANNOUNCE_AFTER_MS);
	}

	/** What the app says itself when nothing matches. */
	private get _emptyText(): string {
		const empty = this.querySelector<HTMLElement & { text?: string; supportingText?: string }>(':scope > [slot="empty"]:not([hidden])');
		if (!empty) return '';
		return [empty.text, empty.supportingText].filter(Boolean).join('. ') || (empty.textContent ?? '').trim();
	}


	// — Trigger —————————————————————————————————————————————————————————————

	_handleTriggerSlotChange = (event: Event): void => {
		const [trigger] = (event.target as HTMLSlotElement).assignedElements({ flatten: true });
		this._trigger = (trigger as HTMLElement | undefined) ?? null;
		this._syncTrigger();
	};

	/** Says on the trigger that it opens a dialog, and whether that is open. */
	private _syncTrigger(): void {
		const trigger = this._trigger;
		if (!trigger) return;
		if (trigger instanceof NLDDSearchField) {
			trigger._opensDialog = true;
		} else if (trigger.localName === 'nldd-button' || trigger.localName === 'nldd-icon-button') {
			(trigger as PopupTrigger).popupType = 'dialog';
			(trigger as PopupTrigger).expanded = this.open;
		}
	}

	_handleTriggerClick = (): void => {
		this.show();
	};

	_handleTriggerKeydown = (event: KeyboardEvent): void => {
		if (!(this._trigger instanceof NLDDSearchField)) return;
		if (event.key !== 'Enter' && event.key !== 'ArrowDown') return;
		event.preventDefault();
		ignoreHeldKey();
		this.show();
	};

	/** Typing in the field on the page goes on in the one in the overlay. */
	_handleTriggerInput = (event: Event): void => {
		// The app hears one `input`, of the search and not of its trigger.
		event.stopPropagation();
		// Text on the move would end the composition: an accent before its letter.
		if (!this._isTriggerComposing) this._takeOverTrigger();
	};

	_handleTriggerCompositionStart = (): void => {
		this._isTriggerComposing = true;
	};

	_handleTriggerCompositionEnd = (): void => {
		this._isTriggerComposing = false;
		// Firefox sends the last `input` after this.
		if (this._trigger instanceof NLDDSearchField) this._trigger.value = this._trigger._input.value;
		this._takeOverTrigger();
	};

	private _takeOverTrigger(): void {
		const field = this._trigger;
		if (!(field instanceof NLDDSearchField) || !field.value) return;
		const typed = field.value;
		this._empty(field);
		if (typed.trim()) this.value = typed;
		this._openedByTyping = Boolean(typed.trim());
		this.show();
		if (typed.trim()) this._emitInput();
	}

	_stopEvent = (event: Event): void => {
		event.stopPropagation();
	};


	// — Overlay —————————————————————————————————————————————————————————————

	private _watchShown(): void {
		if (this._modalOverlay.dialog) this._shownObserver.observe(this._modalOverlay.dialog);
	}

	private _handleOpen = (event: Event): void => {
		if (event.target !== this) return;
		this._hasMoved = false;
		this._byTap = isTapMode();
		this._keyboardHeight.start();
		const body = this.shadowRoot!.querySelector('.search__body');
		if (body) for (const fade of this._fades) fade.observeContent([body]);
		this._watchShown();
		this._syncTrigger();
		this._active.reset();
		void this.updateComplete.then(() => this._field?.updateComplete).then(() => {
			const input = this._field?._input;
			if (!input || !this.open) return;
			if (this._openedByTyping) input.setSelectionRange(input.value.length, input.value.length);
			// Not select(): it takes the focus too, before the sheet is in place.
			else input.setSelectionRange(0, input.value.length);
			this._openedByTyping = false;
			this._announceResults();
		});
	};

	private _handleClose = (event: Event): void => {
		if (event.target !== this) return;
		this._keyboardHeight.stop();
		for (const fade of this._fades) fade.observeContent([]);
		this._shownObserver.disconnect();
		this._syncTrigger();
		this._isScrolled = false;
		window.clearTimeout(this._announceTimer);
	};

	_handleFiltersSlotChange = (event: Event): void => {
		const slot = event.target as HTMLSlotElement;
		queueMicrotask(() => { this._hasFilters = slot.assignedElements().length > 0; });
	};

	/** The app hides them while there are none, such as before the first search. */
	private _syncSuggestions(): void {
		this._hasSuggestions = this.querySelector(':scope > [slot="suggestions"]:not([hidden])') !== null;
	}

	_handleScroll = (event: Event): void => {
		const dialog = this._modalOverlay.dialog;
		if (event.target !== dialog || !dialog) return;
		this._isScrolled = dialog.scrollTop > (this._filters?.offsetHeight ?? 0) + SCROLLED_PAST_PX;
	};

	/** A press on the way up leaves the focus, and the keyboard, as they are. */
	_keepFocus = (event: Event): void => {
		event.preventDefault();
	};

	_handleScrollToTop = (): void => {
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		this._modalOverlay.dialog?.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
		// The button goes once the top is there, and would take the focus along.
		if (isKeyboardMode()) this._field?.focus({ preventScroll: true });
	};


	// — Field ———————————————————————————————————————————————————————————————

	private _emitInput(): void {
		this.dispatchEvent(new CustomEvent('input', { detail: { value: this.value }, bubbles: true, composed: true }));
	}

	/** At once, also what is on screen: `value` went from '' to '' for Lit, which
	 *  leaves the typed text, and a type="search" with text keeps the next Escape
	 *  for itself. */
	private _empty(field: NLDDSearchField): void {
		field.value = '';
		field._input.value = '';
	}

	private _newQuery(value: string): void {
		this.value = value;
		this._hasMoved = false;
		this._active.reset();
		if (this._modalOverlay.dialog) this._modalOverlay.dialog.scrollTop = 0;
		this._announceResults();
	}

	/** The field's own `input` goes on to the app, with this search as target. */
	_handleInput = (event: CustomEvent<{ value: string }>): void => {
		this._newQuery(event.detail.value);
	};

	_handleFieldFocus = (): void => {
		// On focusout the field still matches :focus-within.
		queueMicrotask(() => this._active.sync());
	};

	_handleKeydown = (event: KeyboardEvent): void => {
		const input = this._field?._input;
		if (!input || event.composedPath()[0] !== input || event.isComposing || event.keyCode === 229) return;
		if (!this.open) {
			// On its way out: a second Enter would choose again.
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		if (event.key === 'Escape') {
			// Not left to the dialog: a browser can keep the key for its own field.
			event.preventDefault();
			event.stopPropagation();
			if (!this.value) {
				this.hide();
				return;
			}
			this._empty(this._field!);
			this._newQuery('');
			this._emitInput();
			return;
		}
		if (event.key === 'Enter') {
			const option = this._active.option;
			if (!option || !this._options.includes(option)) {
				// The field sends `search`, and the on-screen keyboard makes way.
				if (this._byTap) input.blur();
				return;
			}
			// Not the field's `search` as well: Enter follows the option.
			event.preventDefault();
			event.stopPropagation();
			// Held a moment longer it would press the trigger, which gets the focus.
			ignoreHeldKey();
			option.shadowRoot?.querySelector<HTMLElement>('.list-item__action')?.click();
			return;
		}
		if (this._active.handleKey(event.key)) {
			this._hasMoved = true;
			this._byTap = false;
			event.preventDefault();
			// The first option brings what stands above it along.
			if (this._active.option === this._options[0]) this._modalOverlay.dialog?.scrollTo({ top: 0 });
		}
	};


	// — Choosing ————————————————————————————————————————————————————————————

	_handleResultsClick = (event: MouseEvent): void => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const path = event.composedPath();
		const item = this._options.find((option) => path.includes(option));
		const action = item?.shadowRoot?.querySelector('.list-item__action');
		if (!item || !action || !path.includes(action)) return;
		if (!isTapMode()) {
			this._active.set(item);
			this._hasMoved = true;
		}
		const goesOn = this.dispatchEvent(new CustomEvent('choose', {
			detail: { item },
			bubbles: true,
			composed: true,
			cancelable: true,
		}));
		if (goesOn) this.hide();
		else if (isKeyboardMode()) this._field?.focus({ preventScroll: true });
	};

	override render() {
		return searchTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-search': NLDDSearch;
	}
}
