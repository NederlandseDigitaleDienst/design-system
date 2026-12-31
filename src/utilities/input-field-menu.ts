import type { NLDDMenu, NLDDMenuItem } from '../components/actions/menu/menu.js';

/** What the field does when its menu opens, closes or has something chosen. */
export interface InputFieldMenuHandlers {
	toggle: (open: boolean) => void;
	select: (item: NLDDMenuItem) => void;
	/** Items came or went, were shown or hidden, or say something else. */
	itemsChange: (records: MutationRecord[]) => void;
	/** What the menu stands under, and is as wide as. The field itself without it. */
	anchor?: () => Element;
	/** Its width in px, where that is not the width of what it stands under. */
	width?: () => number;
}

/**
 * The menu of options under a field that keeps the focus, such as
 * nldd-combo-box: a listbox as wide as the field, in place under it while it
 * is open. What the options mean, when it opens and what Enter does stays with
 * the field.
 *
 * Call `disconnect()` when the field leaves the page and `connect()` when it
 * comes back: a slot that keeps its content fires no `slotchange`.
 */
export class InputFieldMenu {
	menu: NLDDMenu | null = null;
	private _inline = false;
	private _resizeObserver: ResizeObserver | null = null;
	private _itemsObserver: MutationObserver | null = null;

	constructor(
		private readonly _field: HTMLElement,
		private readonly _id: string,
		private readonly _on: InputFieldMenuHandlers,
	) {}

	/** Takes the menu in `slot`, if it is another one than it has. One that went
	 *  stays: an app can leave it out while it has no options.
	 *  @returns whether it did */
	connect(slot: HTMLSlotElement | null | undefined): boolean {
		const menu = slot?.assignedElements({ flatten: true })
			.find((el) => el.tagName.toLowerCase() === 'nldd-menu') as NLDDMenu | undefined;
		if (!menu || menu === this.menu) {
			// A popover that is open when it leaves the page tells nobody it closed.
			if (this._resizeObserver && !this.isOpen) {
				this._unfollow();
				this._on.toggle(false);
			}
			return false;
		}
		this.disconnect();
		this.menu = menu;
		menu.id = this._id;
		menu.anchorElement = this._field;
		menu.placement = 'bottom-start';
		menu.variant = 'listbox';
		menu._inline = this._inline;
		menu.addEventListener('toggle', this._handleToggle);
		menu.addEventListener('select', this._handleSelect);
		this._itemsObserver = new MutationObserver((records) => this._on.itemsChange(records));
		this._itemsObserver.observe(menu, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'text', 'value'] });
		return true;
	}

	disconnect(): void {
		this._unfollow();
		this._itemsObserver?.disconnect();
		this._itemsObserver = null;
		this.menu?.removeEventListener('toggle', this._handleToggle);
		this.menu?.removeEventListener('select', this._handleSelect);
		if (this.menu) {
			this.menu._inline = false;
			this.menu._byTap = false;
			this.menu._marksChoice = false;
			this.menu._multiple = false;
		}
		this.menu = null;
	}

	/** The items stand in place, in a sheet of the field, and not in a popover.
	 *  Then `open()` and `close()` are the sheet's. */
	set inline(inline: boolean) {
		this._inline = inline;
		if (!this.menu) return;
		// The width of the popover, set when it last opened.
		if (inline) this.menu.width = '';
		this.menu._inline = inline;
	}

	/** The state of the popover itself: `toggle` comes a moment later. */
	get isOpen(): boolean {
		return this.menu?.matches(':popover-open') ?? false;
	}

	/** The items of this menu, without those of a submenu: they could match
	 *  before the one that was meant. */
	get items(): NLDDMenuItem[] {
		if (!this.menu) return [];
		return Array.from(this.menu.querySelectorAll<NLDDMenuItem>('nldd-menu-item'))
			.filter((item) => item.closest('nldd-menu') === this.menu);
	}

	get hasVisibleItems(): boolean {
		return this.items.some((item) => !item.hidden);
	}

	open(): void {
		if (!this.menu || this._inline || this.isOpen) return;
		this.menu.anchorElement = this._anchor;
		this.fit();
		(this.menu as HTMLElement).showPopover();
	}

	close(): void {
		if (this.isOpen) (this.menu as HTMLElement).hidePopover();
	}

	clearHighlight(): void {
		for (const item of this.items) item.removeAttribute('highlighted');
	}

	private _handleToggle = (event: Event): void => {
		const open = (event as ToggleEvent).newState === 'open';
		if (open) this._follow();
		else this._unfollow();
		this._on.toggle(open);
	};

	private _handleSelect = (event: Event): void => this._on.select(event.target as NLDDMenuItem);

	private get _anchor(): Element {
		return this._on.anchor?.() ?? this._field;
	}

	/** Makes the menu as wide as what it stands under, or as `width` says. */
	fit = (): void => {
		if (this.menu && !this._inline) this.menu.width = `${this._on.width?.() ?? this._anchor.getBoundingClientRect().width}px`;
	};

	private _handleScrollOrResize = (): void => {
		this.fit();
		void this.menu?.reposition();
	};

	/**
	 * The menu's width and position only matter while it is open, so the field
	 * only watches its own size, the scroll and the window then. A closed field
	 * measures nothing: a page with many of them would otherwise lay out once
	 * per field on load, and get a scroll listener per field.
	 */
	private _follow(): void {
		if (this._resizeObserver) return;
		this._resizeObserver = new ResizeObserver(this.fit);
		this._resizeObserver.observe(this._field);
		window.addEventListener('scroll', this._handleScrollOrResize, true);
		window.addEventListener('resize', this._handleScrollOrResize);
	}

	private _unfollow(): void {
		if (!this._resizeObserver) return;
		this._resizeObserver.disconnect();
		this._resizeObserver = null;
		window.removeEventListener('scroll', this._handleScrollOrResize, true);
		window.removeEventListener('resize', this._handleScrollOrResize);
	}
}
