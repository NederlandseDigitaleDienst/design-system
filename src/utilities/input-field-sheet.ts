/* eslint-disable lit-a11y/click-events-have-key-events -- native dialog handles keyboard via @cancel */
import { css, html, nothing, type LitElement, type ReactiveController, type TemplateResult } from 'lit';
import type { NLDDMenuItem } from '../components/actions/menu/menu.js';
import type { NLDDSearchField } from '../components/inputs/search-field/search-field.js';
import type { InputFieldMenu } from './input-field-menu.js';
import { bottomSheet } from './bottom-sheet.js';
import { queryBreakpoints } from './breakpoints.js';
import { isTapMode } from './input-modality.js';
import { ModalOverlay } from './overlay-modal.js';
import { scrollFadeGradient } from './scroll-fade-gradient.js';
import { SearchOverlayController } from './search-overlay.js';

const OPTION_KEYS: readonly string[] = ['ArrowDown', 'ArrowUp', 'Enter'];


// — Styles ———————————————————————————————————————————————————————————————————

/** For in the styles of the field. */
export const inputFieldSheetStyles = css`
	${bottomSheet('input-field-sheet')}

	/* The dialog itself scrolls, so the scrollbar is at the edge of the sheet. */
	.input-field-sheet {
		--_input-field-sheet-background-color: var(--semantics-surfaces-base-background-color);
		--_input-field-sheet-header-height: 0px;
		--_input-field-sheet-fade-size: var(--primitives-space-24);
		--_input-field-sheet-covered-height: 0px;
		--_input-field-sheet-header-z-index: 2;
		--_input-field-sheet-padding: var(--primitives-space-16);
		--_input-field-sheet-end-fade-z-index: 1;

		height: calc(100dvh - var(--semantics-sheets-bottom-top-inset));
		max-height: none;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		scroll-padding-block: calc(var(--_input-field-sheet-header-height) + var(--_input-field-sheet-fade-size)) calc(var(--_input-field-sheet-covered-height) + var(--_input-field-sheet-fade-size));
	}

	.input-field-sheet__header {
		position: sticky;
		top: 0;
		z-index: var(--_input-field-sheet-header-z-index);
		background-color: var(--_input-field-sheet-background-color);
		flex-shrink: 0;
	}

	.input-field-sheet__search-field {
		padding-inline: var(--_input-field-sheet-padding);
	}

	${scrollFadeGradient('input-field-sheet')}

	.input-field-sheet__options {
		display: flex;
		padding: var(--_input-field-sheet-padding) var(--_input-field-sheet-padding) calc(var(--_input-field-sheet-padding) + var(--_input-field-sheet-covered-height));
		flex-grow: 1;
		flex-shrink: 0;
		flex-direction: column;
	}

	.input-field-sheet__options slot[hidden] {
		display: none;
	}

	/* In the middle of what the sheet has left above the keyboard. */
	.input-field-sheet__prompt {
		display: flex;
		flex-grow: 1;
		flex-direction: column;
		justify-content: center;
	}

	@media (forced-colors: active) {
		.input-field-sheet {
			border: 1px solid CanvasText;
		}
	}
`;


// — Template —————————————————————————————————————————————————————————————————

export interface InputFieldSheetTexts {
	/** The name of the field. */
	title: string;
	dismiss: string;
	search: string;
	prompt: string;
	/** The option that takes the typed text as a value. */
	custom: (text: string) => string;
}

export interface InputFieldSheetTemplateOptions {
	texts: InputFieldSheetTexts;
	/** Most characters the typed text may have, when it can become the value. */
	maxlength?: number;
	handleSlotChange: () => void;
	handleCustomSelect: (event: Event) => void;
}

/**
 * The options of a field: in a sheet on a small screen, with the name of the
 * field and a search field above them, and else the slot with the menu itself.
 *
 * For the shadow root of the field, which imports what is in it:
 * nldd-top-title-bar, nldd-search-field, nldd-inline-dialog and nldd-menu.
 */
export function renderInputFieldSheet(sheet: InputFieldSheetController, options: InputFieldSheetTemplateOptions): TemplateResult {
	const { texts, maxlength, handleSlotChange, handleCustomSelect } = options;
	if (!sheet.isUsed) return html`<slot @slotchange=${handleSlotChange}></slot>`;
	const customLabel = sheet.customText && texts.custom(sheet.customText);
	return html`
		<dialog class="input-field-sheet"
			aria-label=${texts.title}
			aria-modal="true"
			@pointerdown=${sheet.overlay.handlePointerDown}
			@pointerup=${sheet.overlay.handlePointerUp}
			@click=${sheet.overlay.handleClick}
			@cancel=${sheet.overlay.handleCancel}
			@close=${sheet.overlay.handleClose}
			@dismiss=${sheet.overlay.handleDismiss}
			@mousemove=${sheet.handleHover}
		>
			${sheet.hasOpened ? html`
				<div class="input-field-sheet__header">
					<nldd-top-title-bar
						text=${texts.title}
						heading-level="2"
						dismiss-text=${texts.dismiss}
					></nldd-top-title-bar>
					<div class="input-field-sheet__search-field"
						@keydown=${{ handleEvent: sheet.handleKeydown, capture: true }}
					>
						<nldd-search-field
							placeholder=${texts.search}
							accessible-label=${texts.title}
							.value=${sheet.query}
							maxlength=${maxlength ?? nothing}
							no-spellcheck
							@input=${sheet.handleInput}
							@change=${stopEvent}
							@search=${stopEvent}
						></nldd-search-field>
					</div>
					<div class="input-field-sheet__start-fade"></div>
				</div>
			` : nothing}
			<div class="input-field-sheet__options"
				@mousedown=${keepFocus}
			>
				${sheet.prompts ? html`
					<div class="input-field-sheet__prompt">
						<nldd-inline-dialog text=${texts.prompt}></nldd-inline-dialog>
					</div>
				` : nothing}
				${customLabel ? html`
					<nldd-menu
						variant="listbox"
						accessible-label=${customLabel}
						data-custom
						._inline=${true}
						._byTap=${sheet.byTap}
						@select=${handleCustomSelect}
					>
						<nldd-menu-item text=${customLabel}></nldd-menu-item>
					</nldd-menu>
				` : nothing}
				<slot
					?hidden=${sheet.prompts || sheet.hidesOptions}
					@slotchange=${handleSlotChange}
				></slot>
			</div>
			<div class="input-field-sheet__end-fade"></div>
		</dialog>
	`;
}

function stopEvent(event: Event): void {
	event.stopPropagation();
}

/** A press on an option leaves the focus, and the keyboard, as they are. */
function keepFocus(event: Event): void {
	event.preventDefault();
}


// — Controller ———————————————————————————————————————————————————————————————

/** On sm the options open in a sheet: under the field, the keyboard covers them. */
let smallScreen: MediaQueryList | null = null;
const smallScreenQuery = (): MediaQueryList => smallScreen ??= matchMedia(`(max-width: ${queryBreakpoints.smMax})`);

/**
 * What someone typed in the field on the page, to go on with in the sheet:
 * '' after deleting.
 * @returns null for text that did not come from typing, such as autofill
 */
function typedText(event: InputEvent): string | null {
	const type = event.inputType ?? '';
	if (type.startsWith('delete')) return '';
	return type.startsWith('insert') && type !== 'insertReplacementText' && event.data ? event.data : null;
}

/** The field the sheet belongs to. */
export interface InputFieldSheetHost extends LitElement {
	readonly: boolean;
	disabled: boolean;
	noFilter: boolean;
	_activeOption: NLDDMenuItem | null;
	/** Opened with a tap: no option is highlighted until an arrow key. */
	_byTap: boolean;
}

/** What differs from field to field. */
export interface InputFieldSheetParts {
	list: InputFieldMenu;
	/** Whether the options can be chosen side by side. */
	multiple?: boolean;
	/** Whether `text` may be a value of its own: no option or value says the same. */
	allowsCustom: (text: string) => boolean;
	/** Shows on the options which are chosen, and takes that away again. */
	markChosen: () => void;
	unmarkChosen: () => void;
	/** An arrow key after a tap: from here on there is a highlight. */
	startHighlight: () => void;
	/** Puts back what the field on the page shows: the sheet has the typed text. */
	restoreInput: () => void;
	emitInput: (value: string) => void;
	/** Gets the focus back when nothing had it on opening. */
	returnFocusTo: () => HTMLElement | null;
	/** Renders the field now instead of in the next update. */
	renderNow: () => void;
	/** The sheet is on screen, with a search field. */
	ready?: () => void;
	/** Takes from the typed text what is a value already.
	 *  @returns what is left to search for */
	readQuery?: (value: string) => string;
	/** The options stand in the menu again, or in the sheet. */
	screenChanged?: () => void;
}

/**
 * The options of a field in a sheet on a small screen, where a tap opens them
 * with a search field of their own: when it opens, what is typed in it, and
 * which option is the active one, with the arrow keys, Enter and the pointer.
 * What choosing an option means stays with the field. For nldd-combo-box and
 * nldd-token-field, which render it with `renderInputFieldSheet`.
 */
export class InputFieldSheetController implements ReactiveController {
	isOpen = false;
	/** What is typed in the sheet. The field on the page keeps its own text. */
	query = '';
	/** Whether an option is on screen in the sheet. */
	private _hasOptions = false;
	private _isSmallScreen = false;
	/** The header renders on the first open: a page can have many of these fields. */
	hasOpened = false;

	readonly overlay: ModalOverlay;
	private readonly _search: SearchOverlayController;

	constructor(
		private readonly _host: InputFieldSheetHost,
		private readonly _parts: InputFieldSheetParts,
	) {
		_host.addController(this);
		this.overlay = new ModalOverlay(_host, {
			animatedClose: true,
			ignoresStrayPresses: true,
			initialFocus: () => this._field,
			returnFocusTo: _parts.returnFocusTo,
			part: { onOpen: this._handleOpen, onClose: this._handleClosed },
		});
		this._search = new SearchOverlayController(_host, {
			block: 'input-field-sheet',
			field: () => this._field,
			content: () => this._find('__options'),
			options: () => this._find('__options'),
			isOpen: () => this.overlay.isOpen,
			keyboardHeightChange: (height) => this._setLocal('covered-height', height),
			clear: () => this._handleTyped(''),
			hide: () => this.hide(),
		});
	}

	/** Without a menu there is nothing to put in it, and the field stays a field. */
	get isUsed(): boolean {
		return this._isSmallScreen && !this._host.readonly && this._parts.list.menu !== null;
	}

	get byTap(): boolean {
		return this._host._byTap;
	}

	/** The search field's input, which the active option belongs to. */
	get input(): HTMLInputElement | null {
		return this._search.input;
	}

	private get _field(): NLDDSearchField | null {
		return this.overlay.dialog?.querySelector('nldd-search-field') ?? null;
	}

	private _find(element: string): HTMLElement | null {
		return this.overlay.dialog?.querySelector<HTMLElement>(`.input-field-sheet${element}`) ?? null;
	}

	private _setLocal(name: string, px: number): void {
		this.overlay.dialog?.style.setProperty(`--_input-field-sheet-${name}`, `${px}px`);
	}

	/** The typed text to offer as a value of its own. */
	get customText(): string {
		const text = this.query.trim();
		return text && this._parts.allowsCustom(text) ? text : '';
	}

	private get _customOption(): NLDDMenuItem | null {
		return this.overlay.dialog?.querySelector<NLDDMenuItem>('[data-custom] nldd-menu-item') ?? null;
	}

	/** Nothing typed and nothing to show, as before a server has answered. */
	get prompts(): boolean {
		return !this._hasOptions && !this.query.trim();
	}

	/** "No results" under the typed value would say that value is not allowed. */
	get hidesOptions(): boolean {
		return !this._hasOptions && this.customText !== '';
	}


	// — Lifecycle ————————————————————————————————————————————————————————————

	hostConnected(): void {
		smallScreenQuery().addEventListener('change', this._handleScreenChange);
		this._isSmallScreen = smallScreenQuery().matches;
	}

	hostDisconnected(): void {
		smallScreenQuery().removeEventListener('change', this._handleScreenChange);
		if (!this.isOpen) return;
		this._handleClosed();
		this.overlay.drop();
	}

	hostUpdate(): void {
		const { list, multiple } = this._parts;
		// Read-only from here on: the sheet goes in this render, without a close.
		if (this.isOpen && !this.isUsed) this._leave();
		// A disabled field hears no taps, not even one on the way out.
		if (this.isOpen && this._host.disabled) this.hide();
		if (!this.isUsed) this.hasOpened = false;
		// Before the render that moves the menu to the sheet or back.
		list.inline = this.isUsed;
		if (multiple && list.menu) list.menu._multiple = this.isUsed;
	}

	private _handleScreenChange = (event: MediaQueryListEvent): void => {
		// Read on connecting already, while the event was still on its way.
		if (event.matches === this._isSmallScreen) return;
		if (this.isOpen) this._leave();
		this._parts.list.close();
		this._isSmallScreen = event.matches;
		this._host.requestUpdate();
		void this._host.updateComplete.then(() => this._parts.screenChanged?.());
	};

	/** The sheet goes while it is open, and the focus was in it. */
	private _leave(): void {
		const { dialog } = this.overlay;
		this._handleClosed();
		void this._host.updateComplete.then(() => {
			// Also when it was closing already: its end would come during the next one.
			// Only once it is off the page: a dialog that closes on it gives the focus
			// back itself, and Chromium then types nothing in the field.
			this.overlay.drop(dialog);
			this._host.focus();
		});
	}


	// — Open and close ————————————————————————————————————————————————————————

	/** Notes how the options open, for as long as they are open. */
	noteOpening(): void {
		const { menu } = this._parts.list;
		this._host._byTap = isTapMode();
		if (menu) menu._byTap = this._host._byTap;
		if (!this._host._byTap) return;
		this._parts.list.clearHighlight();
		this._host._activeOption = null;
	}

	open(query = ''): void {
		const { overlay, _host: host, _parts: parts } = this;
		if (!parts.list.menu || !overlay.dialog || this.isOpen || host.disabled) return;
		this.isOpen = true;
		this.hasOpened = true;
		// A list from a server still belongs to what was typed last.
		this.query = query || (host.noFilter ? this.query : '');
		this.noteOpening();
		this.filter(this.query);
		parts.markChosen();
		this._sync();
		// Now, and not in the next update: iOS only opens its keyboard for a focus
		// during the tap, and there has to be a field to focus. The options have to
		// be there too, to scroll to.
		host.requestUpdate();
		parts.renderNow();
		this._writeField();
		overlay.show();
		if (query) parts.emitInput(query);
	}

	hide(): void {
		this.overlay.hide();
	}

	private _handleOpen = (): void => {
		this._search.start();
		this._setLocal('header-height', this._find('__header')?.offsetHeight ?? 0);
		void this._field?.updateComplete.then(() => {
			const { input } = this;
			if (!input || !this.overlay.isOpen) return;
			this._search.linkOptions(true);
			input.setSelectionRange(input.value.length, input.value.length);
			this._parts.ready?.();
			this._sync();
			this._host.requestUpdate();
		});
	};

	private _handleClosed = (): void => {
		const { list, unmarkChosen } = this._parts;
		this._search.stop();
		this.isOpen = false;
		unmarkChosen();
		this._host._activeOption = null;
		list.clearHighlight();
		this._host.requestUpdate();
		if (this._host.noFilter) return;
		this.query = '';
		list.menu?.filter('');
	};


	// — Typing ————————————————————————————————————————————————————————————————

	filter(query: string): void {
		const { list } = this._parts;
		list.menu?.filter(query, { hide: !this._host.noFilter });
		// The menu highlights the best match itself.
		if (this._host._byTap) list.clearHighlight();
	}

	/** Takes over what is typed in the field on the page.
	 *  @returns false for text that did not come from typing, such as autofill */
	typeIn(event: InputEvent): boolean {
		// An accent waits for its letter: the end of the composition opens the sheet.
		if (event.isComposing) return true;
		const text = typedText(event);
		if (text === null) return false;
		this._parts.restoreInput();
		this.open(text);
		return true;
	}

	handleCompositionEnd = (event: CompositionEvent): void => {
		if (!this.isUsed) return;
		this._parts.restoreInput();
		if (event.data) this.open(event.data);
	};

	handleInput = (event: CustomEvent<{ value: string }>): void => {
		event.stopPropagation();
		this._handleTyped(event.detail.value);
	};

	private _handleTyped(value: string): void {
		this.scrollToTop();
		const query = this._parts.readQuery?.(value) ?? value;
		this.setQuery(query);
		// An empty field shows everything again, which says nothing after a choice.
		if (query === value) this._parts.list.menu?._announceResults();
		this._parts.emitInput(query);
	}

	/** @param active - the option that stays the active one, with a keyboard */
	setQuery(query: string, active?: NLDDMenuItem): void {
		this.query = query;
		this._writeField();
		this._clear();
		this.filter(query);
		if (active && !this._host._byTap) {
			this._parts.list.clearHighlight();
			active.setAttribute('highlighted', '');
		}
		this._sync();
		this._host.requestUpdate();
	}


	/** What was typed can differ from the query that is left of it, which is no
	 *  change to Lit. */
	private _writeField(): void {
		const { _field: field } = this;
		if (field && field.value !== this.query) field.value = this.query;
	}


	// — Options ————————————————————————————————————————————————————————————————

	/** Another menu took the place of the one in the sheet. */
	handleMenuChange(): void {
		const { menu } = this._parts.list;
		if (!this.isOpen || !menu) return;
		menu._byTap = this._host._byTap;
		this.filter(this.query);
		this.handleItemsChange();
	}

	/** Options came, went or changed, as a server sends them. */
	handleItemsChange(): void {
		this._parts.markChosen();
		this._sync();
		this._parts.list.menu?._announceResults();
	}

	/** Keeps the highlight on an option on screen, so Enter picks something.
	 *  After a tap there is none, and Enter only puts the keyboard away. */
	private _sync(): void {
		const { list } = this._parts;
		const { menu } = list;
		if (!menu) return;
		if (this._hasOptions !== list.hasVisibleItems) {
			this._hasOptions = !this._hasOptions;
			this._host.requestUpdate();
		}
		if (this._host._byTap) {
			this._clear();
			return;
		}
		const current = menu.getHighlighted();
		if (!current || !menu._getVisibleItems().includes(current)) {
			list.clearHighlight();
			if (list.hasVisibleItems) menu.moveHighlight('next');
		}
		const highlighted = menu.getHighlighted();
		// Let go of an option that went first: Safari 27.3 crashes on a hidden
		// active descendant while something reads its accessibility tree.
		if (!highlighted) this._host._activeOption = null;
		// The typed value renders in the same update as the options it stands above.
		void this._host.updateComplete.then(() => {
			if (!this.isOpen) return;
			const custom = this._customOption;
			custom?.toggleAttribute('highlighted', !highlighted);
			this._host._activeOption = highlighted ?? custom;
		});
	}

	private _clear(): void {
		this._parts.list.clearHighlight();
		this._customOption?.removeAttribute('highlighted');
		this._host._activeOption = null;
	}

	handleKeydown = (event: KeyboardEvent): void => {
		if (!this._search.handleKeydown(event) || !OPTION_KEYS.includes(event.key)) return;
		// Also an Enter that finds nothing: it never submits the form behind the sheet.
		event.preventDefault();
		event.stopPropagation();
		if (event.key !== 'Enter') this._move(event.key === 'ArrowDown' ? 'next' : 'prev');
		else if (this._host._activeOption) this._host._activeOption.select();
		else if (this._host._byTap) this.input?.blur();
	};

	/** The typed value stands above the options, and the arrows go through both. */
	private _move(direction: 'next' | 'prev'): void {
		const { list, startHighlight } = this._parts;
		const { menu } = list;
		if (!menu) return;
		startHighlight();
		const items = menu._getVisibleItems();
		const custom = this._customOption;
		const current = this._host._activeOption;
		const edge = direction === 'next' ? items.at(-1) : items[0];
		if (custom && (items.length === 0 || (current === edge && current !== custom))) {
			list.clearHighlight();
			custom.setAttribute('highlighted', '');
			this.scrollToTop();
			this._host._activeOption = custom;
			return;
		}
		custom?.removeAttribute('highlighted');
		menu.moveHighlight(direction);
		this._host._activeOption = menu.getHighlighted();
		if (this._host._activeOption === items[0]) this.scrollToTop();
	}

	/** Puts `option` in the middle of what is in view, for the current choice. */
	reveal(option: Element): void {
		const { dialog } = this.overlay;
		if (!dialog) return;
		const { top, height } = option.getBoundingClientRect();
		const start = this._find('__header')?.offsetHeight ?? 0;
		dialog.scrollTop += top + height / 2 - dialog.getBoundingClientRect().top - (start + dialog.clientHeight) / 2;
	}

	scrollToTop(): void {
		const { dialog } = this.overlay;
		if (dialog) dialog.scrollTop = 0;
	}

	/** Two lists, and only one option is the active one: the one under the pointer. */
	handleHover = (event: MouseEvent): void => {
		const item = event.composedPath().find((node): node is NLDDMenuItem => (node as Element).localName === 'nldd-menu-item');
		if (!item || item === this._host._activeOption || !item.hasAttribute('highlighted')) return;
		const custom = this._customOption;
		if (item === custom) this._parts.list.clearHighlight();
		else custom?.removeAttribute('highlighted');
		this._host._activeOption = item;
	};
}
