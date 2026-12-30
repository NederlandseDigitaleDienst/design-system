/**
 * Nederlandse Digitale Dienst Document Tab Bar Component (Lit + TypeScript)
 *
 * A horizontal tab bar for document tabs with an automatic overflow button
 * and an end slot for action buttons.
 * Exports both NLDDDocumentTabBar and NLDDDocumentTabBarItem.
 *
 * @element nldd-document-tab-bar
 * @keywords tabbladen, selected, current
 * @related nldd-tab-bar
 * @attr {boolean} navigation - Renders a nav landmark instead of tablist; use when items have hrefs
 * @attr {string} accessible-label - Accessible name for the navigation landmark
 * @attr {object} translations - Translation overrides; unset keys fall back to Dutch. Available keys: 'components.document-tab-bar.show-more-tabs-action' (default: 'Toon meer tabbladen')
 *
 * @migration The `overflow-button-label` attribute has been removed.
 *            Use `translations` property instead: `.translations=${{ 'components.document-tab-bar.show-more-tabs-action': 'Tabs' }}`
 *
 * The tabs can always be put in another order: drag one, or move the focused
 * tab with Shift+Arrow left or right. The bar moves the element itself and
 * fires `reorder` with where it came from and where it went.
 *
 * Closing a tab with the pointer leaves the other tabs at the width they had,
 * so the close button of the next one slides in under the pointer and a row
 * of tabs closes with one click after another. A tab that comes back out of
 * the overflow takes the same width, and when the overflow button goes away
 * it leaves room at the end. Once the pointer leaves the bar the tabs grow
 * into the space again, at once for anyone who asks for reduced motion.
 * Closing the last tab of the row, with none left in the overflow, lets them
 * grow into the space at once, since no next close button needs to stay in
 * place. Closing from the keyboard spreads them at once, without the motion.
 *
 * @slot - nldd-document-tab-bar-item elements
 * @slot end - Action buttons (e.g. new tab)
 *
 * @fires tab-change - Fired when a tab is selected; detail: { item }
 * @fires tab-dismiss - Fired when a tab is dismissed; detail: { item, nextItem }
 * @fires tab-empty - Fired when the last tab is dismissed
 * @fires reorder - Fired when a tab is moved, by dragging or with Shift+Arrow; detail: { fromIndex, toIndex }
 *
 * ---
 *
 * @element nldd-document-tab-bar-item
 * @attr {string} text - Primary text
 * @attr {string} short-text - Short primary text (visible below 200px width)
 * @attr {string} supporting-text - Supporting text
 * @attr {string} short-supporting-text - Short supporting text (visible below 200px width)
 * @attr {boolean} selected - Selected state (managed by nldd-document-tab-bar)
 * @attr {string} href - Optional link URL; renders an anchor instead of a div
 *
 * @fires select - Fired when the item is activated; detail: { item }
 * @fires dismiss - Fired when the dismiss button is clicked; detail: { item }
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { cssTimeToMs } from '../../../utilities/css-time.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { documentTabBarStyles, documentTabBarItemStyles } from './document-tab-bar.styles.js';
import { documentTabBarTemplate, documentTabBarItemTemplate } from './document-tab-bar.template.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { afterParse } from '../../../utilities/after-parse.js';
import { LayoutPass, sharedResizeObserver, FramePass } from '../../../utilities/layout-pass.js';
import { nlddDocumentTabBarTranslations } from './document-tab-bar.i18n.js';
import { isPointerMode } from '../../../utilities/input-modality.js';
import { OverflowMenu } from '../../../utilities/overflow-menu.js';
import '../../actions/menu/menu.js';
import { deferFocus } from '../../../utilities/focus-defer.js';

// Pointer movement threshold in px before drag mode activates.
// Distinguishes a click (select) from a drag (reorder).
const DRAG_THRESHOLD_PX = 5;

export interface NLDDReorderEventDetail {
	fromIndex: number;
	toIndex: number;
}


// # nldd-document-tab-bar-item

/**
 * One ResizeObserver for every tab, so a bar of many tabs reads all of them
 * before any of them renders. The threshold is the bar's, so it is read once
 * per bar.
 */
const itemObserver = sharedResizeObserver<NLDDDocumentTabBarItem>(items => {
	const thresholds = new Map<Element | null, number>();
	const short = items.map(item => {
		let threshold = thresholds.get(item.parentElement);
		if (threshold === undefined) {
			threshold = item._shortThreshold();
			thresholds.set(item.parentElement, threshold);
		}
		return item._readIsShort(threshold);
	});
	items.forEach((item, i) => { item._isShort = short[i]; });
});

@customElement('nldd-document-tab-bar-item')
export class NLDDDocumentTabBarItem extends LitElement {
	static override styles = documentTabBarItemStyles;

	private static _idCounter = 0;
	readonly _id = `nldd-document-tab-bar-item-${NLDDDocumentTabBarItem._idCounter++}`;

	@property({ reflect: true, attribute: 'text', converter: reflectNonDefault<string>('') })
	text = '';

	@property({ reflect: true, attribute: 'short-text', converter: reflectNonDefault<string>('') })
	shortText = '';

	@property({ reflect: true, attribute: 'supporting-text', converter: reflectNonDefault<string>('') })
	supportingText = '';

	@property({ reflect: true, attribute: 'short-supporting-text', converter: reflectNonDefault<string>('') })
	shortSupportingText = '';

	@property({ type: Boolean, reflect: true })
	selected = false;

	@property({ type: String })
	href = '';

	/**
	 * True when the parent bar has compressed the item below the
	 * `--_document-tab-bar-short-text-threshold` (CSS), so only short-text is visible.
	 * Used to gate the title-tooltip. In normal mode the full text +
	 * supporting text is already inline so a tooltip would be redundant.
	 */
	@state()
	_isShort = false;

	override connectedCallback(): void {
		super.connectedCallback();
		this.setAttribute('role', 'none');
		itemObserver.observe(this, this);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		itemObserver.unobserveAll(this);
	}

	private _updateIsShort(): void {
		this._isShort = this._readIsShort();
	}

	/** @internal Reads only, so the observer reads every tab before any renders. */
	_readIsShort(threshold = this._shortThreshold()): boolean {
		return Number.isFinite(threshold) && this.getBoundingClientRect().width < threshold;
	}

	/** @internal */
	_shortThreshold(): number {
		// Read threshold from CSS custom property — single source of truth
		// shared with the @container query that toggles short-mode visuals.
		// `--_document-tab-bar-short-text-threshold` is declared on nldd-document-tab-bar's
		// :host and cascades to slotted items.
		// Guard against NaN: when the item is used outside a tab bar the
		// custom property is unset and `width < NaN` would silently resolve to
		// false (safe fallback, but the explicit guard makes intent clear).
		return parseFloat(getComputedStyle(this).getPropertyValue('--_document-tab-bar-short-text-threshold'));
	}

	/** Set by nldd-document-tab-bar. Not part of the public API. */
	@state()
	_dismissButtonAccessibilityLabel = 'Sluit';

	/** Set by nldd-document-tab-bar. Marks this item as the keyboard entry point when no tab is selected. */
	@state()
	_isFallbackFocusable = false;

	/** Set by nldd-document-tab-bar. Not part of the public API. */
	@state()
	_navigation = false;

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this.shadowRoot?.querySelector<HTMLElement>('.document-tab-bar__item-tab')?.focus(options);
	}



	_handleClick(): void {
		this.dispatchEvent(new CustomEvent('select', {
			bubbles: true,
			composed: true,
			detail: { item: this },
		}));
	}

	_handleDismiss(event: Event): void {
		event.stopPropagation();
		this.dispatchEvent(new CustomEvent('dismiss', {
			bubbles: true,
			composed: true,
			detail: { item: this },
		}));
	}

	override render() {
		return documentTabBarItemTemplate(this);
	}
}


// # nldd-document-tab-bar

/** Every bar works out how many tabs fit before any of them changes anything. */
function calculateOverflows(bars: NLDDDocumentTabBar[]): void {
	const live = bars.filter(bar => bar.isConnected);
	const counts = live.map(bar => bar._countOverflow());
	live.forEach((bar, i) => bar._applyOverflowCount(counts[i]));
}

const overflowPass = new LayoutPass<NLDDDocumentTabBar>(calculateOverflows);

/** One observer for the rows of every bar: one callback, one pass. */
const rowObserver = sharedResizeObserver<NLDDDocumentTabBar>(bars => {
	const widths = bars.map(bar => bar.clientWidth);
	bars.forEach((bar, i) => bar._rowResized(widths[i]));
	calculateOverflows(bars);
});

/** The bars that measure at the next frame after their first render. */
const firstFrame = new FramePass<NLDDDocumentTabBar>(calculateOverflows);

@customElement('nldd-document-tab-bar')
export class NLDDDocumentTabBar extends withTranslations(LitElement, nlddDocumentTabBarTranslations) {
	static override styles = documentTabBarStyles;

	private static _idCounter = 0;
	readonly _id = `nldd-document-tab-bar-${NLDDDocumentTabBar._idCounter++}`;

	@property({ type: Boolean, reflect: true })
	navigation = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@state()
	_overflowCount = 0;

	/** The menu with the tabs that do not fit. */
	private _overflowMenu = new OverflowMenu(this, { id: 'nldd-document-tab-bar-menu' });

	/** @internal Used by template. Drives the overflow button's expanded state. */
	get _menuOpen(): boolean {
		return this._overflowMenu.open;
	}
	private _hasCustomLabel = false;
	private _slotChangePending = false;

	/** Whether the tabs keep their width after a close, until the pointer leaves. */
	private _holding = false;
	/** The last tab of the row, closed with nothing in the overflow: once it
	 *  has left the row, the others grow into the space straight away. */
	private _releaseOnRemoval: NLDDDocumentTabBarItem | null = null;
	/** The width of the bar, to tell a resize from any other change. */
	private _rowWidth: number | null = null;
	/** Every tab there was when the hold began, overflowed ones included, so
	 *  a tab coming back out of the overflow is not taken for a new one. */
	private _itemsAtHold = new Set<NLDDDocumentTabBarItem>();

	// — Drag state ——————————————————————————————————————————————————————————

	private _draggingEl: NLDDDocumentTabBarItem | null = null;
	private _placeholder: HTMLDivElement | null = null;
	private _currentDropIndex = -1;
	private _pointerId: number | null = null;
	private _clone: HTMLDivElement | null = null;
	private _cloneOffsetX = 0;
	private _tabBarRect: DOMRect | null = null;

	// Pending drag: set on pointerdown, committed once DRAG_THRESHOLD_PX is exceeded
	private _pendingDragItem: NLDDDocumentTabBarItem | null = null;
	private _pendingDragStartX = 0;
	private _pendingPointerId: number | null = null;

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('select', this._handleItemSelect as EventListener);
		this.addEventListener('dismiss', this._handleItemDismiss as EventListener);
		this.addEventListener('keydown', this._handleKeyDown);
		this.addEventListener('pointerdown', this._onPointerDown);
		// Moved in the DOM: `firstUpdated` does not come again. Observe the row
		// again, measure it where it is now, and anchor the menu again.
		if (this.hasUpdated) {
			this._observeRow();
			this._syncMenuAnchor();
		}
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('select', this._handleItemSelect as EventListener);
		this.removeEventListener('dismiss', this._handleItemDismiss as EventListener);
		this.removeEventListener('keydown', this._handleKeyDown);
		this.removeEventListener('pointerdown', this._onPointerDown);
		this.removeEventListener('pointerleave', this._releaseWidths);
		this._itemsAtHold.clear();
		this._releaseOnRemoval = null;
		clearTimeout(this._releasingTimer);
		this.removeAttribute('data-holding-widths');
		this.removeAttribute('data-releasing-widths');
		this.style.removeProperty('--_document-tab-bar-held-item-width');
		this._holding = false;

		rowObserver.unobserveAll(this);
		overflowPass.cancel(this);
		firstFrame.cancel(this);

		this._cancelDrag();
	}

	override firstUpdated(): void {
		this._hasCustomLabel = Boolean(this.accessibleLabel);
		this._syncMenuAnchor();
		// Capture: beforetoggle does not bubble. On the render root, which
		// outlives the menu: a bar that connects again gets a new one.
		this.renderRoot.addEventListener('beforetoggle', this._onMenuBeforeToggle, true);
		this._observeRow();
	}

	private _observeRow(): void {
		const container = this.shadowRoot?.querySelector('.document-tab-bar__items');
		if (container) rowObserver.observe(container, this);
		firstFrame.schedule(this);
	}

	/**
	 * @internal The row changed size; the shared observer measures the
	 * overflow right after.
	 *
	 * A held width is only right for the row it was measured in. A window that
	 * changes size lets go, rather than leaving the tabs pinned wider than the
	 * row or short of it. The bar's own width and not the row's: the row grows
	 * when the overflow button goes away, and that is no reason to let go.
	 */
	_rowResized(width: number): void {
		if (this._holding && width !== this._rowWidth) this._releaseWidths();
		this._rowWidth = width;
		this._overflowMenu.closeOnResize(width);
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('_overflowCount')) {
			this._applyItemVisibility();
			this._updateMenu();
		}
		if (changedProperties.has('translations')) {
			this._propagateDismissLabel();
		}
		if (changedProperties.has('navigation')) {
			this._propagateNavigation();
		}
	}

	// — Items ——————————————————————————————————————————————————————————————————

	private _getItems(): NLDDDocumentTabBarItem[] {
		const slot = this.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement;
		if (!slot) return [];
		return slot.assignedElements()
			.filter((el): el is NLDDDocumentTabBarItem =>
				el.tagName.toLowerCase() === 'nldd-document-tab-bar-item' &&
				!el.hasAttribute('data-nldd-placeholder')
			);
	}

	private _getVisibleItems(): NLDDDocumentTabBarItem[] {
		return this._getItems().filter(item => !item.hidden);
	}

	private _propagateNavigation(): void {
		this._getItems().forEach(item => { item._navigation = this.navigation; });
	}

	private _propagateDismissLabel(): void {
		const label = this._t('components.document-tab-bar.dismiss-action');
		this._getItems().forEach(item => { item._dismissButtonAccessibilityLabel = label; });
	}

	private _syncFallbackFocusable(): void {
		const items = this._getVisibleItems();
		const hasSelected = items.some(item => item.selected);
		const firstEnabled = items.find(item => !item.hidden) ?? null;
		items.forEach(item => {
			item._isFallbackFocusable = !hasSelected && item === firstEnabled;
		});
	}

	_onEndSlotChange(e: Event): void {
		const slot = e.target as HTMLSlotElement;
		const wrapper = slot.parentElement as HTMLElement;
		wrapper.hidden = slot.assignedElements().length === 0;
	}

	_onSlotChange(): void {
		// While the parser adds tabs, a slotchange comes per tab, and each would
		// measure the bar and fill its menu again. One pass after the parse does.
		if (this._slotChangePending) return;
		this._slotChangePending = afterParse(() => {
			this._slotChangePending = false;
			if (this.isConnected) this._slotChanged();
		}, this.ownerDocument);
		if (!this._slotChangePending) this._slotChanged();
	}

	private _slotChanged(): void {
		if (this._releaseOnRemoval && !this._getItems().includes(this._releaseOnRemoval)) {
			this._releaseOnRemoval = null;
			this._releaseWidths();
		}
		// A tab that arrives while the widths are held needs room of its own.
		if (this._holding && this._getItems().some(item => !this._itemsAtHold.has(item))) {
			this._releaseWidths();
		}
		overflowPass.schedule(this, this.ownerDocument);
		this._propagateDismissLabel();
		this._syncFallbackFocusable();
		this._propagateNavigation();
	}

	private _applyItemVisibility(): void {
		const items = this._getItems();
		const visibleCount = items.length - this._overflowCount;
		items.forEach((item, index) => {
			item.hidden = index >= visibleCount;
		});
	}

	// — Drag: pointer ————————————————————————————————————————————————————————

	private _onPointerDown = (event: PointerEvent): void => {
		const path = event.composedPath() as Element[];

		// Do not start drag when clicking the dismiss button
		const onDismiss = path.some(el =>
			el instanceof Element && el.classList?.contains('document-tab-bar__item-dismiss-button')
		);
		if (onDismiss) return;

		const item = path.find(
			el => el instanceof Element && el.tagName.toLowerCase() === 'nldd-document-tab-bar-item'
		) as NLDDDocumentTabBarItem | undefined;
		if (!item || item.hidden) return;

		// Record pending drag — only commit once pointer moves beyond threshold
		this._pendingDragItem = item;
		this._pendingDragStartX = event.clientX;
		this._pendingPointerId = event.pointerId;

		this.addEventListener('pointermove', this._onPointerMovePending);
		this.addEventListener('pointerup', this._onPointerUpPending);
		this.addEventListener('pointercancel', this._onPointerCancelPending);
	};

	private _onPointerMovePending = (event: PointerEvent): void => {
		if (event.pointerId !== this._pendingPointerId) return;
		if (!this._pendingDragItem) return;
		// Prevent text selection during potential drag
		event.preventDefault();
		if (Math.abs(event.clientX - this._pendingDragStartX) < DRAG_THRESHOLD_PX) return;

		// Threshold exceeded — commit to drag
		const item = this._pendingDragItem;
		this._clearPendingDrag();

		event.preventDefault();
		this._startDrag(item, event.clientX);
		this._pointerId = event.pointerId;
		this.setPointerCapture(event.pointerId);
		this.addEventListener('pointermove', this._onPointerMove);
		this.addEventListener('pointerup', this._onPointerUp);
		this.addEventListener('pointercancel', this._onPointerCancel);
	};

	private _onPointerUpPending = (): void => {
		this._clearPendingDrag();
	};

	private _onPointerCancelPending = (): void => {
		this._clearPendingDrag();
	};

	private _clearPendingDrag(): void {
		this._pendingDragItem = null;
		this._pendingDragStartX = 0;
		this._pendingPointerId = null;
		this.removeEventListener('pointermove', this._onPointerMovePending);
		this.removeEventListener('pointerup', this._onPointerUpPending);
		this.removeEventListener('pointercancel', this._onPointerCancelPending);
	}

	private _lastPointerX = 0;

	private _onPointerMove = (event: PointerEvent): void => {
		if (!this._draggingEl || !this._placeholder) return;

		// Move floating clone horizontally
		if (this._clone) {
			this._tabBarRect = this.getBoundingClientRect();
			this._clone.style.setProperty(
				'--_document-tab-bar-drag-clone-left',
				`${event.clientX - this._tabBarRect.left - this._cloneOffsetX}px`
			);
		}

		const draggingRight = event.clientX >= this._lastPointerX;
		this._lastPointerX = event.clientX;

		const visibleItems = this._getVisibleItems().filter(i => i !== this._draggingEl);
		const pointerX = event.clientX;
		let toIndex = visibleItems.length; // default: end

		for (let i = 0; i < visibleItems.length; i++) {
			const inner = visibleItems[i].shadowRoot?.querySelector('.document-tab-bar__item') ?? visibleItems[i];
			const rect = inner.getBoundingClientRect();
			const threshold = draggingRight ? rect.left : rect.right;
			if (pointerX < threshold) {
				toIndex = i;
				break;
			}
		}

		this._setDropIndex(toIndex);
	};

	private _onPointerUp = (): void => {
		try {
			this._endDrag();
		} finally {
			document.documentElement.style.cursor = '';
		}
	};

	private _onPointerCancel = (): void => {
		try {
			this._cancelDrag();
		} finally {
			document.documentElement.style.cursor = '';
		}
	};

	// — Drag: keyboard ————————————————————————————————————————————————————————

	// — Drag: core ————————————————————————————————————————————————————————————

	private _startDrag(item: NLDDDocumentTabBarItem, clientX = 0): void {
		const visibleItems = this._getVisibleItems();
		const visibleIndex = visibleItems.indexOf(item);
		if (visibleIndex === -1) return;

		this._draggingEl = item;
		this._currentDropIndex = visibleIndex;
		this._lastPointerX = clientX;

		const inner = item.shadowRoot?.querySelector<HTMLElement>('.document-tab-bar__item-tab') ?? item;
		const rect = inner.getBoundingClientRect();

		// Insert placeholder at item's current position
		this._placeholder = document.createElement('div');
		this._placeholder.className = 'nldd-document-tab-bar-drag-placeholder';
		this._placeholder.setAttribute('aria-hidden', 'true');
		this._placeholder.setAttribute('data-nldd-placeholder', '');
		item.after(this._placeholder);

		item.classList.add('is-dragging');
		this._tabBarRect = this.getBoundingClientRect();
		this._cloneOffsetX = clientX - rect.left;

		document.documentElement.style.cursor = 'grabbing';

		// Read threshold from CSS so there is one place to update it
		const threshold = parseFloat(getComputedStyle(item).getPropertyValue('--_document-tab-bar-short-text-threshold'));
		const useShort = rect.width < threshold;
		const displayTitle = useShort ? (item.shortText || item.text) : item.text;
		const displaySupportingText = useShort ? (item.shortSupportingText || item.supportingText) : item.supportingText;

		const cloneInner = document.createElement('div');
		cloneInner.className = 'document-tab-bar__item';

		const cloneTab = document.createElement('div');
		cloneTab.className = 'document-tab-bar__item-tab';

		const titleEl = document.createElement('span');
		titleEl.className = 'document-tab-bar__item-text';
		titleEl.textContent = displayTitle;
		cloneTab.appendChild(titleEl);

		if (displaySupportingText) {
			const supportingTextEl = document.createElement('span');
			supportingTextEl.className = 'document-tab-bar__item-supporting-text';
			supportingTextEl.textContent = displaySupportingText;
			cloneTab.appendChild(supportingTextEl);
		}

		cloneInner.appendChild(cloneTab);

		this._clone = document.createElement('div');
		this._clone.className = `document-tab-bar__drag-clone${item.selected ? ' is-selected' : ''}`;
		this._clone.style.setProperty('--_document-tab-bar-drag-clone-left', `${clientX - this._tabBarRect.left - this._cloneOffsetX}px`);
		this._clone.style.setProperty('--_document-tab-bar-drag-clone-top', `${rect.top - this._tabBarRect.top}px`);
		this._clone.style.setProperty('--_document-tab-bar-drag-clone-width', `${rect.width}px`);
		this._clone.style.setProperty('--_document-tab-bar-drag-clone-height', `${rect.height}px`);
		this._clone.appendChild(cloneInner);
		this.renderRoot.appendChild(this._clone);
	}

	private _setDropIndex(toIndex: number): void {
		if (!this._placeholder || !this._draggingEl) return;

		const nonDragging = this._getVisibleItems().filter(i => i !== this._draggingEl);
		const clamped = Math.max(0, Math.min(nonDragging.length, toIndex));
		this._currentDropIndex = clamped;
		this._placeholder.remove();

		if (nonDragging.length === 0) {
			this._draggingEl.after(this._placeholder);
			return;
		}

		if (clamped === 0) {
			nonDragging[0].before(this._placeholder);
		} else {
			nonDragging[clamped - 1].after(this._placeholder);
		}
	}

	private _getDropIndex(): number {
		return this._currentDropIndex;
	}

	private _endDrag(): void {
		if (!this._draggingEl || !this._placeholder) return;

		const allItems = this._getItems();
		const movedItem = this._draggingEl;
		const fromIndex = allItems.indexOf(movedItem);

		// Move item to where the placeholder is before cleanup removes it
		this._placeholder.replaceWith(movedItem);

		// toIndex is now movedItem's new position in DOM
		const newAllItems = this._getItems();
		const toIndex = newAllItems.indexOf(movedItem);

		this._cleanupDrag();

		if (fromIndex !== toIndex) {
			this.dispatchEvent(new CustomEvent<NLDDReorderEventDetail>('reorder', { detail: { fromIndex, toIndex }, bubbles: true, composed: true }));
			this._announce(this._t('components.document-tab-bar.reorder-dropped-text', { position: toIndex + 1 }));

			requestAnimationFrame(() => {
				const inner = movedItem.shadowRoot?.querySelector<HTMLElement>('.document-tab-bar__item-tab');
				inner?.focus();
			});
		} else {
			this._announce(this._t('components.document-tab-bar.reorder-no-change-text'));
		}
	}

	private _cancelDrag(): void {
		if (!this._draggingEl) return;
		this._cleanupDrag();
		this._announce(this._t('components.document-tab-bar.reorder-canceled-text'));
	}

	private _cleanupDrag(): void {
		this._clearPendingDrag();

		this._draggingEl?.classList.remove('is-dragging');
		this._placeholder?.remove();
		this._clone?.remove();
		document.documentElement.style.cursor = '';

		if (this._pointerId !== null) {
			try { this.releasePointerCapture(this._pointerId); } catch (e) { if (!(e instanceof DOMException)) throw e; }
			this._pointerId = null;
		}

		this.removeEventListener('pointermove', this._onPointerMove);
		this.removeEventListener('pointerup', this._onPointerUp);
		this.removeEventListener('pointercancel', this._onPointerCancel);

		this._draggingEl = null;
		this._placeholder = null;
		this._clone = null;
		this._cloneOffsetX = 0;
		this._tabBarRect = null;
		this._lastPointerX = 0;
		this._currentDropIndex = -1;
	}


	// — Accessibility ——————————————————————————————————————————————————————————

	private _announce(message: string, assertive = false): void {
		const selector = assertive
			? '.document-tab-bar__assertive-announcer'
			: '.document-tab-bar__polite-announcer';
		const region = this.shadowRoot?.querySelector<HTMLElement>(selector);
		if (!region) return;
		region.textContent = '';
		requestAnimationFrame(() => requestAnimationFrame(() => {
			region.textContent = message;
		}));
	}

	private _calculateOverflow(): void {
		overflowPass.cancel(this);
		calculateOverflows([this]);
	}

	/**
	 * @internal How many tabs go into the menu, or null to leave it as it is.
	 * Reads only, so many bars measure before any of them writes.
	 */
	_countOverflow(): number | null {
		const items = this._getItems();
		const totalItems = items.length;

		if (totalItems === 0) return 0;

		const container = this.shadowRoot?.querySelector('.document-tab-bar__items') as HTMLElement;
		if (!container) return null;

		const containerWidth = container.offsetWidth;
		if (containerWidth === 0) return null;

		const gap = parseFloat(getComputedStyle(container).gap) || 8;
		const firstItem = this._getItems()[0];
		const minItemWidth = firstItem
			? parseFloat(getComputedStyle(firstItem).minWidth) || parseFloat(getComputedStyle(this).getPropertyValue('--_document-tab-bar-item-min-width'))
			: parseFloat(getComputedStyle(this).getPropertyValue('--_document-tab-bar-item-min-width'));

		const overflowButtonReserve = parseFloat(getComputedStyle(this).getPropertyValue('--_document-tab-bar-overflow-button-reserve'));
		// (containerWidth - overflowButtonWidth + gap) / (minItemWidth + gap)
		const visible = Math.floor((containerWidth - overflowButtonReserve + gap) / (minItemWidth + gap));
		return Math.max(0, totalItems - Math.max(1, visible));
	}

	/** @internal */
	_applyOverflowCount(newOverflowCount: number | null): void {
		if (newOverflowCount === null) return;
		if (newOverflowCount !== this._overflowCount) {
			this._overflowCount = newOverflowCount;
			this._ensureSelectedVisible();
		}
	}

	private _ensureSelectedVisible(): void {
		// Deliberately performs a silent light DOM reorder without firing reorder.
		// This is triggered by the ResizeObserver when overflow recalculates, not by
		// user action. Firing reorder here would cause consumers tracking tab order
		// (e.g. persisting to a server) to receive spurious events on window resize.
		// Consumers should treat DOM order as the source of truth for tab order and
		// not rely on reorder being exhaustive.
		const items = this._getItems();
		const visibleCount = items.length - this._overflowCount;
		const selectedIndex = items.findIndex(i => i.selected);

		if (selectedIndex >= visibleCount && visibleCount > 0) {
			// Move selected item to last visible position via DOM reorder
			const lastVisible = items[visibleCount - 1];
			const selected = items[selectedIndex];
			// Insert selected before lastVisible, then append lastVisible after selected
			this.insertBefore(selected, lastVisible);
		}
	}

	// — Overflow menu ——————————————————————————————————————————————————————————

	/** Whether the menu lists other tabs than the ones in the overflow now. */
	private _menuStale = false;

	/**
	 * The menu is filled when it opens, not on every change in what fits: a
	 * window that narrows changes that for every bar on the page, and each
	 * would build a menu nobody opens.
	 */
	private _updateMenu(): void {
		this._menuStale = true;
		if (this._overflowMenu.open) this._fillMenu();
	}

	private _onMenuBeforeToggle = (event: Event): void => {
		if (event.target !== this._overflowMenu.menu || (event as ToggleEvent).newState !== 'open') return;
		if (this._menuStale) this._fillMenu();
	};

	private _fillMenu(): void {
		this._menuStale = false;
		// Rebuilds menu DOM from scratch on every overflow recalculation.
		// Any event listeners added directly to nldd-menu-item elements by consumers
		// will be lost. Consumers should listen on the nldd-document-tab-bar itself
		// using event delegation rather than on individual menu items.
		const items = this._getItems();
		const visibleCount = items.length - this._overflowCount;

		this._overflowMenu.replace(items.slice(visibleCount).map(item => {
			const menuItemText = item.supportingText
				? `${item.text || '–'} · ${item.supportingText}`
				: item.text || '–';
			const menuItem = document.createElement('nldd-menu-item');
			menuItem.setAttribute('text', menuItemText);
			menuItem.addEventListener('click', () => {
				this._selectAndPromote(item);
				this._overflowMenu.hide();
			});
			return menuItem;
		}));
	}

	private _selectAndPromote(targetItem: NLDDDocumentTabBarItem): void {
		const items = this._getItems();
		const visibleCount = items.length - this._overflowCount;

		// Update selection
		items.forEach(item => { item.selected = item === targetItem; });

		// Promote: swap target with last visible item in DOM order
		if (visibleCount > 0 && visibleCount < items.length) {
			const lastVisible = items[visibleCount - 1];
			// insertBefore moves targetItem just before lastVisible,
			// making it the new (visibleCount-1)th item
			this.insertBefore(targetItem, lastVisible);
		}

		// Re-apply visibility since DOM order changed
		this._applyItemVisibility();
		this._updateMenu();

		this.dispatchEvent(new CustomEvent('tab-change', {
			bubbles: true,
			composed: true,
			detail: { item: targetItem },
		}));
	}

	private _syncMenuAnchor(): void {
		this._overflowMenu.anchorTo(this.shadowRoot?.querySelector('.document-tab-bar__overflow-button nldd-icon-button') ?? null);
	}


	// — Event handlers —————————————————————————————————————————————————————————

	private _handleItemSelect = (event: CustomEvent): void => {
		event.stopPropagation();
		const selectedItem = event.detail.item as NLDDDocumentTabBarItem;
		this._getItems().forEach(item => { item.selected = item === selectedItem; });
		this._syncFallbackFocusable();
		this.dispatchEvent(new CustomEvent('tab-change', {
			bubbles: true,
			composed: true,
			detail: event.detail,
		}));
	};

	private _handleItemDismiss = (event: CustomEvent): void => {
		event.stopPropagation();
		const dismissedItem = event.detail.item as NLDDDocumentTabBarItem;
		const items = this._getItems();
		let nextItem: NLDDDocumentTabBarItem | null = null;

		if (dismissedItem.selected) {
			const index = items.indexOf(dismissedItem);
			// Try right first, then left
			for (let i = index + 1; i < items.length; i++) {
				if (!items[i].hidden) { nextItem = items[i]; break; }
			}
			if (!nextItem) {
				for (let i = index - 1; i >= 0; i--) {
					if (!items[i].hidden) { nextItem = items[i]; break; }
				}
			}
			if (nextItem) {
				nextItem.selected = true;
				nextItem.focus();
			}
			dismissedItem.selected = false;
		}

		const isLastItem = items.length === 1;
		// The last tab of the row, with none waiting in the overflow: no next
		// close button would slide in under the pointer, so the others grow into
		// the space at once. Held first, so they grow rather than jump, and let
		// go as soon as the closed tab has left the row.
		const visible = items.filter(item => !item.hidden);
		const closesTheRow = visible[visible.length - 1] === dismissedItem && visible.length === items.length;
		if (!isLastItem && isPointerMode()) {
			this._holdWidths(items.filter(item => item !== dismissedItem));
			if (closesTheRow) this._releaseOnRemoval = dismissedItem;
		}

		this.dispatchEvent(new CustomEvent('tab-dismiss', {
			bubbles: true,
			composed: true,
			detail: { item: dismissedItem, nextItem },
		}));
		// Removed in the handler, as most apps do: grow now. Removed later, by a
		// framework's next render: the slotchange that follows does it.
		if (this._releaseOnRemoval && !this._getItems().includes(this._releaseOnRemoval)) {
			this._releaseOnRemoval = null;
			this._releaseWidths();
		}

		if (isLastItem) {
			this.dispatchEvent(new CustomEvent('tab-empty', { bubbles: true, composed: true }));
		}

		this._syncFallbackFocusable();
	};

	/**
	 * Pins the tabs at the width they have now, so removing one moves the rest
	 * along instead of growing them. One width for the whole bar and not one
	 * per tab: a tab that comes back out of the overflow takes it too, and the
	 * overflow button that disappears leaves room at the end instead of
	 * spreading the tabs. Measured before the consumer removes the closed tab,
	 * which it does in its `tab-dismiss` handler.
	 */
	private _holdWidths(items: NLDDDocumentTabBarItem[]): void {
		// A second close keeps the width of the first.
		if (this._holding) return;
		const sample = items.find(item => !item.hidden);
		if (!sample) return;
		// The row the width is right for. Read here and not when the bar first
		// renders, which would lay out the page once for every bar on it.
		this._rowWidth = this.clientWidth;
		this.style.setProperty('--_document-tab-bar-held-item-width', `${sample.getBoundingClientRect().width}px`);
		this.toggleAttribute('data-holding-widths', true);
		this._holding = true;
		this._itemsAtHold = new Set(this._getItems());
		this.addEventListener('pointerleave', this._releaseWidths);
	}

	/**
	 * Lets the tabs spread over the space again, growing into it rather than
	 * jumping. The held width runs to the width the tabs will have, and only
	 * then is the hold dropped. Animating the flex values themselves would be
	 * done halfway: once every tab grows, the free space is already shared out.
	 * The transition is only on for this, so dragging, a new tab or a narrower
	 * window do not animate.
	 */
	private _releaseWidths = (): void => {
		this.removeEventListener('pointerleave', this._releaseWidths);
		this._holding = false;
		this._itemsAtHold.clear();
		this._releaseOnRemoval = null;
		clearTimeout(this._releasingTimer);

		const from = this.style.getPropertyValue('--_document-tab-bar-held-item-width');
		const finish = () => {
			this.removeAttribute('data-holding-widths');
			this.removeAttribute('data-releasing-widths');
			this.style.removeProperty('--_document-tab-bar-held-item-width');
			this._calculateOverflow();
		};

		// Where the tabs end up: an equal share of the row. Worked out rather
		// than measured, since measuring with the hold off would hand the
		// transition a starting point of zero.
		const row = this.shadowRoot?.querySelector<HTMLElement>('.document-tab-bar__items');
		const count = this._getVisibleItems().length;
		const gap = row ? parseFloat(getComputedStyle(row).columnGap) || 0 : 0;
		const to = row && count ? (row.clientWidth - gap * (count - 1)) / count : 0;
		const duration = cssTimeToMs(getComputedStyle(this).getPropertyValue('--_document-tab-bar-release-duration'));
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!from || !to || !duration || reduced) {
			finish();
			return;
		}

		this.toggleAttribute('data-releasing-widths', true);
		this.style.setProperty('--_document-tab-bar-held-item-width', `${to}px`);
		this._releasingTimer = setTimeout(finish, duration + 50);
	};

	private _releasingTimer?: ReturnType<typeof setTimeout>;

	private _handleKeyDown = (event: KeyboardEvent): void => {
		const path = event.composedPath() as Element[];

		const item = path.find(
			el => el instanceof Element && el.tagName.toLowerCase() === 'nldd-document-tab-bar-item'
		) as NLDDDocumentTabBarItem | undefined;
		if (!item || item.hidden) return;

		const onDismiss = path.some(el =>
			el instanceof Element && el.classList?.contains('document-tab-bar__item-dismiss-button')
		);
		if (onDismiss) return;

		// — Shift+Arrow: reorder —
		if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
			event.preventDefault();
			const visibleItems = this._getVisibleItems();
			const allItems = this._getItems();
			const currentIndex = visibleItems.indexOf(item);
			if (currentIndex === -1) return;

			const targetIndex = event.key === 'ArrowLeft' ? currentIndex - 1 : currentIndex + 1;
			if (targetIndex < 0 || targetIndex >= visibleItems.length) return;

			const sibling = visibleItems[targetIndex];
			if (event.key === 'ArrowLeft') {
				sibling.before(item);
			} else {
				sibling.after(item);
			}

			const fromIndex = allItems.indexOf(item);
			const newAllItems = this._getItems();
			const toIndex = newAllItems.indexOf(item);

			this.dispatchEvent(new CustomEvent<NLDDReorderEventDetail>('reorder', { detail: { fromIndex, toIndex }, bubbles: true, composed: true }));

			this._announce(this._t('components.document-tab-bar.reorder-dropped-text', { position: toIndex + 1 }));

			// Restore focus after DOM move
			requestAnimationFrame(() => {
				item.shadowRoot?.querySelector<HTMLElement>('.document-tab-bar__item-tab')?.focus();
			});
			return;
		}

		// — Arrow keys: move focus —
		const items = this._getVisibleItems();
		if (items.length === 0) return;

		const currentIndex = items.findIndex(
			i => i === event.target || i.contains(event.target as Node)
		);
		let newIndex = -1;

		switch (event.key) {
			case 'ArrowLeft':
				event.preventDefault();
				newIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
				break;
			case 'ArrowRight':
				event.preventDefault();
				newIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
				break;
			case 'Home':
				event.preventDefault();
				newIndex = 0;
				break;
			case 'End':
				event.preventDefault();
				newIndex = items.length - 1;
				break;
			default:
				return;
		}

		if (newIndex >= 0) {
			items[newIndex].focus();
			// Auto-activate only for content-switching tabs, not navigation tabs
			if (!this.navigation) {
				this._getItems().forEach(item => { item.selected = item === items[newIndex]; });
				this.dispatchEvent(new CustomEvent('tab-change', {
					bubbles: true,
					composed: true,
					detail: { item: items[newIndex] },
				}));
			}
		}
	};

	override render() {
		return documentTabBarTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-document-tab-bar': NLDDDocumentTabBar;
		'nldd-document-tab-bar-item': NLDDDocumentTabBarItem;
	}
}
