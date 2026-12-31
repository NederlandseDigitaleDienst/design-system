import type { LitElement, ReactiveController } from 'lit';
import type { NLDDMenuItem } from '../components/actions/menu/menu.js';
import type { FieldSheetKey, NLDDFieldSheet } from '../components/inputs/field-sheet/field-sheet.js';
import type { FieldMenu } from './field-menu.js';
import { queryBreakpoints } from './breakpoints.js';
import { isTapMode } from './input-modality.js';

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
export interface FieldSheetHost extends LitElement {
	readonly: boolean;
	disabled: boolean;
	noFilter: boolean;
	_activeOption: NLDDMenuItem | null;
	/** Opened with a tap: no option is highlighted until an arrow key. */
	_byTap: boolean;
}

/** What differs from field to field. */
export interface FieldSheetParts {
	list: FieldMenu;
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
 * nldd-token-field; `renderFieldSheet` is its template.
 */
export class FieldSheetController implements ReactiveController {
	isOpen = false;
	/** What is typed in the sheet. The field on the page keeps its own text. */
	query = '';
	/** Whether an option is on screen in the sheet. */
	private _hasOptions = false;
	private _isSmallScreen = false;

	constructor(
		private readonly _host: FieldSheetHost,
		private readonly _parts: FieldSheetParts,
	) {
		_host.addController(this);
	}

	/** Without a menu there is nothing to put in it, and the field stays a field.
	 *  An open sheet stays: an app can leave the menu out while it has no options. */
	get isUsed(): boolean {
		return this._isSmallScreen && !this._host.readonly && (this.isOpen || this._parts.list.menu !== null);
	}

	get element(): NLDDFieldSheet | null {
		return this._host.shadowRoot?.querySelector('nldd-field-sheet') ?? null;
	}

	/** The typed text to offer as a value of its own. */
	get customText(): string {
		const text = this.query.trim();
		return text && this._parts.allowsCustom(text) ? text : '';
	}

	private get _customOption(): NLDDMenuItem | null {
		return this.element?.querySelector<NLDDMenuItem>('[data-custom] nldd-menu-item') ?? null;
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
		this.handleClosed();
		this.element?.drop();
	}

	hostUpdate(): void {
		const { list, multiple } = this._parts;
		// Read-only from here on: the sheet goes in this render, without a close.
		if (this.isOpen && !this.isUsed) this._leave();
		// A disabled field hears no taps, not even one on the way out.
		if (this.isOpen && this._host.disabled) this.element?.hide();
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
		const { element } = this;
		this.handleClosed();
		void this._host.updateComplete.then(() => {
			// Also when it was closing already: its end would come during the next one.
			// Only once it is off the page: a dialog that closes on it gives the focus
			// back itself, and Chromium then types nothing in the field.
			element?.drop();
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
		const { element, _host: host, _parts: parts } = this;
		if (!parts.list.menu || !element || this.isOpen || host.disabled) return;
		this.isOpen = true;
		// Before the sheet hears anything: its options have to be there to scroll to.
		host.requestUpdate();
		// A list from a server still belongs to what was typed last.
		this.query = query || (host.noFilter ? this.query : '');
		element.value = this.query;
		this.noteOpening();
		this.filter(this.query);
		parts.markChosen();
		this._sync();
		element.show();
		if (query) parts.emitInput(query);
	}

	/** The search field is there: it can say which option is active. */
	handleReady = (): void => {
		this._parts.ready?.();
		this._sync();
		this._host.requestUpdate();
	};

	handleClosed = (): void => {
		const { list, unmarkChosen } = this._parts;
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

	handleQuery = (event: CustomEvent<{ value: string }>): void => {
		const { value } = event.detail;
		const query = this._parts.readQuery?.(value) ?? value;
		this.setQuery(query);
		// An empty field shows everything again, which says nothing after a choice.
		if (query === value) this._parts.list.menu?._announceResults();
		this._parts.emitInput(query);
	};

	/** @param active - the option that stays the active one, with a keyboard */
	setQuery(query: string, active?: NLDDMenuItem): void {
		this.query = query;
		if (this.element) this.element.value = query;
		this._clear();
		this.filter(query);
		if (active && !this._host._byTap) {
			this._parts.list.clearHighlight();
			active.setAttribute('highlighted', '');
		}
		this._sync();
		this._host.requestUpdate();
	}


	// — Options ————————————————————————————————————————————————————————————————

	/** The menu in the sheet went, or another one took its place. */
	handleMenuChange(): void {
		const { menu } = this._parts.list;
		if (!this.isOpen) return;
		if (menu) menu._byTap = this._host._byTap;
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
		if (this._hasOptions !== list.hasVisibleItems) {
			this._hasOptions = !this._hasOptions;
			this._host.requestUpdate();
		}
		if (this._host._byTap) {
			this._clear();
			return;
		}
		const current = menu?.getHighlighted();
		if (menu && (!current || !menu._getVisibleItems().includes(current))) {
			list.clearHighlight();
			if (list.hasVisibleItems) menu.moveHighlight('next');
		}
		const highlighted = menu?.getHighlighted() ?? null;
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

	handleKey = (event: CustomEvent<{ key: FieldSheetKey }>): void => {
		const { key } = event.detail;
		if (key !== 'Enter') this._move(key === 'ArrowDown' ? 'next' : 'prev');
		else if (this._host._activeOption) this._host._activeOption.select();
		else if (this._host._byTap) this.element?.input?.blur();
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
			this.element?.scrollToTop();
			this._host._activeOption = custom;
			return;
		}
		custom?.removeAttribute('highlighted');
		menu.moveHighlight(direction);
		this._host._activeOption = menu.getHighlighted();
		if (this._host._activeOption === items[0]) this.element?.scrollToTop();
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
