/**
 * Menu Bar Component (Lit + TypeScript)
 *
 * Horizontal row of nldd-menu-bar-item elements with automatic overflow
 * detection. Items that do not fit are hidden behind an overflow button with a
 * popover menu. The `current` item always stays in the bar: if it would fall
 * in the part that does not fit, the items before it go to the menu instead,
 * all of them if the current item alone is wider than the bar. When an item in
 * the menu becomes current, it swaps with the last item in the bar, as in
 * nldd-tab-bar; one that is in the bar changes nothing about what is shown.
 *
 * @element nldd-menu-bar
 * @keywords menubalk, current
 * @related nldd-tab-bar, nldd-top-navigation-bar
 * @attr {boolean} compact - Propagates the compact attribute to slotted items (activates content priority)
 * @attr {string} accessible-label - aria-label for the nav landmark
 * @attr {string} overflow-text - Text for the overflow button (default through i18n)
 *
 * @slot - nldd-menu-bar-item elements
 */

import { LitElement, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { menuBarStyles } from './menu-bar.styles.js';
import { template } from './menu-bar.template.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddMenuBarTranslations } from './menu-bar.i18n.js';
import '../menu-bar-item/menu-bar-item.js';
import { NLDDMenuBarItem } from '../menu-bar-item/menu-bar-item.js';
import { OverflowMenu } from '../../../utilities/overflow-menu.js';
import { itemsThatStay, rowFits, rowWidth, shownIndexes } from '../../../utilities/overflow-fit.js';
import '../../actions/menu/menu.js';
import { OverlayInvoker, type InvokableOverlay } from '../../../utilities/overlay-invoker.js';
import { setState } from '../../../utilities/element-state.js';
import { markListItems } from '../../../utilities/list-items.js';
import { sharedResizeObserver, FramePass } from '../../../utilities/layout-pass.js';

/** What a menu bar measures of itself, with every item shown. The width of the
 *  button is 0 as long as the bar does not show it. */
interface MenuBarMeasurement {
	items: HTMLElement[];
	containerWidth: number;
	itemWidths: number[];
	overflowButtonWidth: number;
}

/**
 * Every menu bar that lays out its overflow at the next frame, in one pass:
 * all of them shown in full, then all of them measured, then all of them cut.
 * A pass per bar reads a layout the bar before it has just changed.
 *
 * Measured without an overflow button first: two bars can share a row, as in
 * nldd-top-navigation-bar, and the button of one that needs none took room from
 * the other. A bar whose items do not fit gets its button, and then all are
 * measured again, until no bar needs one anymore. Bars in rows of their own
 * all get it in the first round.
 */
const overflowFrame = new FramePass<NLDDMenuBar>(bars => updateOverflows(bars.filter(bar => bar.isConnected)));

function updateOverflows(bars: NLDDMenuBar[]): void {
	const shown = bars.filter(bar => bar._showAllItems());
	const overflowing = new Set<NLDDMenuBar>();
	let measured: MenuBarMeasurement[];
	// Ends: every round adds a bar to `overflowing`, or stops.
	for (;;) {
		measured = shown.map(bar => bar._measureItems());
		const more = shown.filter((bar, i) => !overflowing.has(bar) && !rowFits(rowWidth(measured[i].itemWidths), measured[i].containerWidth));
		if (!more.length) break;
		more.forEach(bar => {
			overflowing.add(bar);
			bar._showOverflowButton();
		});
	}
	shown.forEach((bar, i) => {
		if (overflowing.has(bar)) bar._cutOverflow(measured[i]);
	});
}

/** One ResizeObserver for every menu bar: one callback, one frame pass. */
const sizeObserver = sharedResizeObserver<NLDDMenuBar>(bars => {
	const widths = bars.map(bar => bar.clientWidth);
	bars.forEach((bar, i) => bar._resized(widths[i]));
});

@customElement('nldd-menu-bar')
export class NLDDMenuBar extends withTranslations(LitElement, nlddMenuBarTranslations) {
	static override styles = menuBarStyles;

	@property({ type: Boolean, reflect: true })
	compact = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ reflect: true, attribute: 'overflow-text', converter: reflectNonDefault<string>('') })
	overflowText = '';

	// ## Internal references

	@query('slot:not([name])')
	private _defaultSlot!: HTMLSlotElement;

	@query('.menu-bar__overflow-button')
	private _overflowButton!: HTMLElement;

	// ## Overflow state

	/** The menu with the items that do not fit. */
	private _overflowMenu = new OverflowMenu(this, {
		id: 'nldd-menu-bar-overflow-menu',
		onToggle: (open) => {
			// Flush any overflow recalc that was deferred while open.
			if (!open && this._overflowUpdatePending) {
				this._overflowUpdatePending = false;
				overflowFrame.schedule(this);
			}
		},
	});

	/** @internal Used by template. Drives the overflow button's expanded state. */
	get _menuOpen(): boolean {
		return this._overflowMenu.open;
	}

	private _overflowUpdatePending = false;

	/** Whether the next pass may only swap the current item in, rather than
	 *  choose the whole set again. Cleared by anything that changes the room or
	 *  the content. */
	private _onlyCurrentChanged = true;

	/** The items in the bar before the pass showed all of them. */
	private _previous = new Set<number>();

	private _setupRAF: number | null = null;

	override willUpdate(changed: PropertyValues): void {
		super.willUpdate(changed);
		if (changed.has('compact')) {
			this._syncCompactAttribute();
		}
	}

	// ## Computed properties

	/** @internal Used by template */
	get _overflowText(): string {
		return this.overflowText || this._t('components.menu-bar.overflow-action');
	}

	// ## Lifecycle

	override connectedCallback(): void {
		super.connectedCallback();
		// Moved in the DOM: `firstUpdated` does not come again, and
		// `disconnectedCallback` took the overflow detection down.
		if (this.hasUpdated) this._setupOverflowDetection();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._cleanupOverflowDetection();
		this._overflowInvoker.setOverlay(null);
	}

	override firstUpdated(): void {
		this._setupOverflowDetection();
		this._syncCompactAttribute();
		this._syncEmpty();
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('accessibleLabel')) this._syncName();
	}

	/** Request a recalculation of overflow state. Call from parent when layout changes. */
	requestOverflowUpdate(): void {
		this._scheduleOverflowUpdate();
	}

	/** @internal Another item became current: it stays in the bar, and what was
	 *  there stays as far as it can. */
	_currentChanged(): void {
		overflowFrame.schedule(this);
	}

	private _onSlotChange = (): void => {
		markListItems(this._defaultSlot?.assignedElements({ flatten: true }) ?? []);
		this._syncCompactAttribute();
		this._scheduleOverflowUpdate();
		this._syncEmpty();
	};

	/** Hide the component when no items are slotted to avoid empty nav landmarks. */
	private _syncEmpty(): void {
		const items = this._defaultSlot?.assignedElements({ flatten: true }) ?? [];
		const hasItems = items.some(el => el.tagName === 'NLDD-MENU-BAR-ITEM');
		this.toggleAttribute('empty', !hasItems);
		this._syncName();
	}

	/** Also on a late label: a wrapper (top-navigation-bar) sets a default one
	 *  from slotchange. */
	private _syncName(): void {
		setState(this, 'unnamed', !this.accessibleLabel && !this.hasAttribute('empty'));
	}

	/** Hands compact on to the slotted items, as a property: it is no attribute of theirs. */
	private _syncCompactAttribute(): void {
		const items = this._defaultSlot?.assignedElements({ flatten: true }) ?? [];
		for (const item of items) {
			if (item instanceof NLDDMenuBarItem) item.compact = this.compact;
		}
	}

	// ## Overflow detection

	private _setupOverflowDetection(): void {
		this._cleanupOverflowDetection();
		this._setupRAF = requestAnimationFrame(() => {
			this._setupRAF = null;
			if (!this.isConnected) return;
			sizeObserver.observe(this, this);
			if (this._defaultSlot) {
				this._defaultSlot.addEventListener('slotchange', this._onSlotChange);
				// The first slotchange came before this listener did.
				markListItems(this._defaultSlot.assignedElements({ flatten: true }));
			}
			this._scheduleOverflowUpdate();
		});
	}

	private _cleanupOverflowDetection(): void {
		if (this._setupRAF) {
			cancelAnimationFrame(this._setupRAF);
			this._setupRAF = null;
		}
		overflowFrame.cancel(this);
		sizeObserver.unobserveAll(this);
		if (this._defaultSlot) {
			this._defaultSlot.removeEventListener('slotchange', this._onSlotChange);
		}
	}

	/** @internal */
	_resized(width: number): void {
		this._overflowMenu.closeOnResize(width);
		this._scheduleOverflowUpdate();
	}

	/** @internal At the next frame, with the other menu bars. */
	_scheduleOverflowUpdate = (): void => {
		this._onlyCurrentChanged = false;
		overflowFrame.schedule(this);
	};

	/**
	 * Calculate which slotted items overflow and hide them behind an overflow button.
	 * Tested both ways in menu-bar.test.ts: with real layout for the whole path, and
	 * with mocked widths for the arithmetic. The space reserved for the button needs
	 * the mocks: the button is a shrinkable flex item, so the rendered layout
	 * absorbs whatever the arithmetic leaves over and always looks right.
	 */
	private _updateOverflow(): void {
		updateOverflows([this]);
	}

	/**
	 * @internal The first step of the overflow pass, which writes only: every
	 * item shown, without the overflow button. False when there is nothing to
	 * measure.
	 */
	_showAllItems(): boolean {
		const overflowButton = this._overflowButton;
		if (!overflowButton) return false;

		// While the overflow popover is open, do NOT relayout. Selecting an
		// item re-renders the slotted items, which fires our ResizeObserver
		// and would run this reflow (reset all items visible → measure →
		// re-hide). nldd-menu's floating-ui autoUpdate is anchored to the
		// overflow trigger inside .menu-bar__overflow-button and would
		// reposition the open menu against that mid-reflow / 0-rect anchor
		// → the menu jumps off-screen. Defer the recalc until the popover
		// closes (a bar that gets another width closes it first, see _resized).
		if (this._menuOpen) {
			this._overflowUpdatePending = true;
			return false;
		}

		const items = this._overflowCandidates();

		if (items.length === 0) {
			overflowButton.style.display = 'none';
			return false;
		}

		this._previous = shownIndexes(items);

		// Reset all items to visible
		items.forEach(item => {
			item.style.display = '';
			item.removeAttribute('data-overflow');
		});

		overflowButton.style.display = 'none';
		return true;
	}

	/** @internal For a bar whose items do not fit. */
	_showOverflowButton(): void {
		this._overflowButton.style.display = 'inline-block';
	}

	private _overflowCandidates(): HTMLElement[] {
		const slottedElements = this._defaultSlot?.assignedElements({ flatten: true }) ?? [];
		return slottedElements.filter(el => el.tagName === 'NLDD-MENU-BAR-ITEM') as HTMLElement[];
	}

	/** @internal The second step, which reads only. In fractions of a pixel: the
	 *  rounding of `offsetWidth` adds up over the items. */
	_measureItems(): MenuBarMeasurement {
		const items = this._overflowCandidates();
		return {
			items,
			containerWidth: this.getBoundingClientRect().width,
			itemWidths: items.map(item => item.getBoundingClientRect().width),
			overflowButtonWidth: this._overflowButton.getBoundingClientRect().width,
		};
	}

	/** @internal The last step, which writes only: what does not fit beside the
	 *  button is hidden. Only for a bar that shows its button. */
	_cutOverflow({ items, containerWidth, itemWidths, overflowButtonWidth }: MenuBarMeasurement): void {
		const stay = itemsThatStay({
			widths: itemWidths,
			budget: containerWidth - overflowButtonWidth,
			current: items.findIndex(item => (item as NLDDMenuBarItem).current),
			previous: this._onlyCurrentChanged ? this._previous : undefined,
		});
		this._onlyCurrentChanged = true;
		items.forEach((item, i) => {
			if (stay.has(i)) return;
			item.style.display = 'none';
			item.setAttribute('data-overflow', 'true');
		});
	}

	// ## Overflow popover menu

	/** Opens and closes the overflow menu against the always-visible trigger,
	 *  so floating-ui never collapses to 0,0. The native popover-invoker path
	 *  was unusable here (the anchor sits inside a display-toggled wrapper). */
	private _overflowInvoker: OverlayInvoker = new OverlayInvoker(this, {
		anchorFor: (): Element | null => this._overflowButton?.querySelector('nldd-menu-bar-item') ?? this._overflowButton ?? null,
		open: (menu): void => {
			this._populateOverflowMenu();
			menu.showPopover();
		},
	});

	/** @internal Used by template. Without an event it acts as a keyboard click. */
	_toggleOverflowMenu = (event?: MouseEvent): void => {
		const menu = this._overflowMenu.menu;
		if (!menu) return;
		this._overflowInvoker.setOverlay(menu as unknown as InvokableOverlay);
		this._overflowInvoker.handleClick(event ?? new MouseEvent('click'));
	};

	/** @internal Used by template. */
	_handleOverflowButtonPointerdown = (event: PointerEvent): void => {
		this._overflowInvoker.handlePointerdown(event);
	};

	private _populateOverflowMenu(): void {
		const entries: HTMLElement[] = [];

		const slottedElements = this._defaultSlot?.assignedElements({ flatten: true }) ?? [];
		const overflowItems = slottedElements.filter(
			el => el.tagName === 'NLDD-MENU-BAR-ITEM' && el.hasAttribute('data-overflow')
		) as NLDDMenuBarItem[];

		for (const item of overflowItems) {
			const menuItem = document.createElement('nldd-menu-item');
			menuItem.setAttribute('text', item.text);
			if (item.icon) menuItem.setAttribute('icon', item.icon);
			// A link stays a link in the menu: nldd-menu-item renders an <a> for
			// an href, and only that <a> carries aria-current for `selected`.
			if (item.href) menuItem.setAttribute('href', item.href);
			if (item.current) menuItem.setAttribute('selected', '');
			if (item.disabled) menuItem.setAttribute('disabled', '');

			if (item.expandable) {
				// Expandable items become a real nested submenu: the parent
				// menuItem gets a child nldd-menu, so nldd-menu's own
				// submenu/drill-in machinery renders it (no dead flat label).
				const children = item.querySelectorAll('nldd-menu-item, nldd-menu-divider');
				if (children.length > 0) {
					const submenu = document.createElement('nldd-menu');
					children.forEach(child => {
						const clone = child.cloneNode(true) as HTMLElement;
						// Delegate via the original's select(), NOT click(): a
						// real DOM click bubbles to the original — overflowed,
						// display:none — expandable nldd-menu-bar-item and its
						// _handleClick reopens that item's own submenu anchored
						// to a zero-rect element, throwing it off-screen.
						// select() fires the `select` event from the original
						// (so it still bubbles to the consumer) without any
						// bubbling DOM click. Dividers aren't interactive.
						const original = child as HTMLElement & { select?: () => void };
						if (typeof original.select === 'function') {
							clone.addEventListener('click', () => original.select!());
						}
						submenu.appendChild(clone);
					});
					// Assemble fully BEFORE attaching: nldd-menu-item resolves
					// its submenu once at firstUpdated (`:scope > nldd-menu`);
					// a nldd-menu added after it connects is ignored.
					menuItem.appendChild(submenu);
					entries.push(menuItem);
					continue;
				}
			}

			menuItem.addEventListener('click', (event) => {
				this._overflowMenu.handOff();
				if (!item.href) {
					item.click();
					return;
				}
				// The link in the menu navigates by itself. The original still
				// hears the click, so a router listening there can take over and
				// cancel the navigation, as it does in the bar. With the button and
				// the modifier keys of the real click, so a router that leaves a
				// Cmd-click alone still does and the link opens in a new tab.
				const { button, ctrlKey, metaKey, shiftKey, altKey } = event as MouseEvent;
				const forwarded = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, button, ctrlKey, metaKey, shiftKey, altKey });
				item.dispatchEvent(forwarded);
				if (forwarded.defaultPrevented) event.preventDefault();
			});
			entries.push(menuItem);
		}
		this._overflowMenu.replace(entries);
	}

	// ## Render

	override render() {
		return template(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-menu-bar': NLDDMenuBar;
	}
}
