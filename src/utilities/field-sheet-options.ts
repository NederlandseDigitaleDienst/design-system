import type { LitElement } from 'lit';
import type { NLDDMenuItem } from '../components/actions/menu/menu.js';
import type { FieldSheetKey, NLDDFieldSheet } from '../components/inputs/field-sheet/field-sheet.js';
import type { FieldMenu } from './field-menu.js';
import { queryBreakpoints } from './breakpoints.js';

/** On sm the options open in a sheet: under the field, the keyboard covers them. */
let smallScreen: MediaQueryList | null = null;
export const smallScreenQuery = (): MediaQueryList => smallScreen ??= matchMedia(`(max-width: ${queryBreakpoints.smMax})`);

/**
 * What someone typed in the field on the page, to go on with in the sheet:
 * '' after deleting.
 * @returns null for text that did not come from typing, such as autofill
 */
export function typedText(event: InputEvent): string | null {
	const type = event.inputType ?? '';
	if (type.startsWith('delete')) return '';
	return type.startsWith('insert') && type !== 'insertReplacementText' && event.data ? event.data : null;
}

/** The field the sheet belongs to, with what it renders of the options. */
export interface FieldSheetHost extends LitElement {
	_activeOption: NLDDMenuItem | null;
	/** Opened with a tap: no option is highlighted until an arrow key. */
	_byTap: boolean;
	_isSheetOpen: boolean;
	/** Whether an option is on screen in the sheet. */
	_hasSheetOptions: boolean;
}

export interface FieldSheetParts {
	list: FieldMenu;
	sheet: () => NLDDFieldSheet | null;
	/** The typed text as a choice of its own, which stands above the options. */
	customOption: () => NLDDMenuItem | null;
	/** An arrow key after a tap: from here on there is a highlight. */
	startHighlight: () => void;
}

/**
 * Which option in the sheet of a field is the active one, over the options and
 * the typed text above them: with the arrow keys, Enter and the pointer. For
 * nldd-combo-box and nldd-token-field.
 */
export class FieldSheetOptions {
	constructor(
		private readonly _host: FieldSheetHost,
		private readonly _parts: FieldSheetParts,
	) {}

	/** Keeps the highlight on an option on screen, so Enter picks something.
	 *  After a tap there is none, and Enter only puts the keyboard away. */
	sync(): void {
		const { list, customOption } = this._parts;
		const { menu } = list;
		if (!menu) return;
		this._host._hasSheetOptions = list.hasVisibleItems;
		if (this._host._byTap) {
			this.clear();
			return;
		}
		const items = menu._getVisibleItems();
		const current = menu.getHighlighted();
		if (!current || !items.includes(current)) {
			list.clearHighlight();
			if (items.length > 0) menu.moveHighlight('next');
		}
		const highlighted = menu.getHighlighted();
		// Let go of an option that went first: Safari 27.3 crashes on a hidden
		// active descendant while something reads its accessibility tree.
		if (!highlighted) this._host._activeOption = null;
		// The typed value renders in the same update as the options it stands above.
		void this._host.updateComplete.then(() => {
			if (!this._host._isSheetOpen) return;
			const custom = customOption();
			custom?.toggleAttribute('highlighted', !highlighted);
			this._host._activeOption = highlighted ?? custom;
		});
	}

	clear(): void {
		this._parts.list.clearHighlight();
		this._parts.customOption()?.removeAttribute('highlighted');
		this._host._activeOption = null;
	}

	handleKey = (event: CustomEvent<{ key: FieldSheetKey }>): void => {
		const { key } = event.detail;
		if (key !== 'Enter') this._move(key === 'ArrowDown' ? 'next' : 'prev');
		else if (this._host._activeOption) this._host._activeOption.select();
		else if (this._host._byTap) this._parts.sheet()?.input?.blur();
	};

	/** The typed value stands above the options, and the arrows go through both. */
	private _move(direction: 'next' | 'prev'): void {
		const { list, sheet, customOption, startHighlight } = this._parts;
		const { menu } = list;
		if (!menu) return;
		startHighlight();
		const items = menu._getVisibleItems();
		const custom = customOption();
		const current = this._host._activeOption;
		const edge = direction === 'next' ? items.at(-1) : items[0];
		if (custom && (items.length === 0 || (current === edge && current !== custom))) {
			list.clearHighlight();
			custom.setAttribute('highlighted', '');
			sheet()?.scrollToTop();
			this._host._activeOption = custom;
			return;
		}
		custom?.removeAttribute('highlighted');
		menu.moveHighlight(direction);
		this._host._activeOption = menu.getHighlighted();
		if (this._host._activeOption === items[0]) sheet()?.scrollToTop();
	}

	/** Two lists, and only one option is the active one: the one under the pointer. */
	handleHover = (event: MouseEvent): void => {
		const item = event.composedPath().find((node): node is NLDDMenuItem => (node as Element).localName === 'nldd-menu-item');
		if (!item || item === this._host._activeOption || !item.hasAttribute('highlighted')) return;
		const custom = this._parts.customOption();
		if (item === custom) this._parts.list.clearHighlight();
		else custom?.removeAttribute('highlighted');
		this._host._activeOption = item;
	};
}
