/**
 * Nederlandse Digitale Dienst Collection Component (Lit + TypeScript)
 *
 * A container for displaying collections of items.
 * Supports grid, stack, lanes and horizontal scroll layouts.
 *
 * Use it for a set of equal blocks, usually `nldd-card`s, instead of a CSS
 * grid of your own: the collection sets the columns from `item-min-width` and
 * the available width, and the gap per breakpoint.
 *
 * A grid keeps as many columns as fit, also when there are fewer items, so a
 * page of results lines up with the next. For a fixed set of a few cards
 * without paging, such as three points on a landing page, use
 * `nldd-container layout="grid"` instead: its empty columns collapse, so the
 * cards fill the row.
 *
 * With `show-load-more`, a grid, lanes or stack shows `max-items` items and a
 * button for the next ones. Without it every item shows, so an app that pages
 * itself, with its own button in the `footer` slot, needs neither. In
 * horizontal scroll, the prev/next controls and the edge fade appear only when
 * the items overflow the container. Use horizontal scroll for items that
 * together serve one purpose, such as the events of one agenda; it is not a
 * carousel for unrelated highlights, which the design guidelines advise
 * against.
 * With `lazy-load` beside `show-load-more`, the next items load as soon as
 * the load-more button comes into view.
 *
 * @element nldd-collection
 * @keywords grid, gallery, verzameling, raster
 * @related nldd-card, nldd-list, nldd-table
 *
 * @attr {'grid'|'stack'|'lanes'|'horizontal-scroll'} layout - Layout mode: 'grid' | 'stack' | 'lanes' | 'horizontal-scroll' (default: 'grid')
 * @attr {string} item-min-width - Smallest width an item takes (e.g. '280px', '20rem'). In grid and lanes the minimum column width: columns are at least this wide and grow to fill the row. In horizontal scroll the flex-basis: items never shrink below it, and grow up to `item-max-width` when they fit. No effect in stack. Never forces horizontal overflow, the value is clamped to the container width.
 * @attr {string} item-max-width - Largest width an item takes in horizontal scroll (e.g. '400px', '25rem'), so one or two items that fit do not stretch across the container. Defaults to 480px; `item-max-width="100%"` lets items fill the container, as they did before the default. Never narrower than `item-min-width`, which wins when it is wider, and never wider than the container. No effect in grid, lanes and stack: a grid leaves empty columns rather than stretching an item, and its right edge stays aligned with the content around it.
 * @attr {string} gap - Gap between items, as a step of the spacing scale ('0', '2', '4', '6', '8', '10', '12', '16', '20', '24', '28', '32', '40', '44', '48', '56', '64', '80', '96'). Overrides the responsive default at every breakpoint; unset keeps the default.
 * @attr {string} sm-gap - Gap at sm, overriding `gap` there
 * @attr {string} md-gap - Gap at md, overriding `gap` there
 * @attr {string} lg-gap - Gap at lg, overriding `gap` there
 * @attr {number} max-items - Number of items that show at first, and that the load-more button adds (default: 24). Only with `show-load-more`, and not in horizontal scroll: every item shows otherwise. 0 or less counts as the default. An item that the app hides itself counts too, so render only the items that should show
 * @attr {boolean} show-load-more - Show load-more button in grid/stack (default: false)
 * @attr {boolean} lazy-load - Load the next items as soon as the load-more button comes into view. Needs `show-load-more`
 * @attr {object} translations - Translation overrides; unset keys fall back to Dutch. Available keys: 'components.collection.previous-action', 'components.collection.next-action', 'components.collection.load-more-action'
 *
 * @migration Items in horizontal scroll stop at 480px (or at `item-min-width` when that is wider) instead of filling the container.
 *            Set `item-max-width="100%"` where one or two items should still fill the row.
 * @migration The `item-width` attribute has been renamed to `item-min-width`, because it was a minimum in every layout.
 *            Replace `item-width="320px"` with `item-min-width="320px"`.
 * @migration The `load-more-label` attribute has been removed.
 *            Use `translations` property instead: `.translations=${{ 'components.collection.load-more-action': 'Show more' }}`
 *
 * @slot - Default slot for collection items
 * @slot footer - Slot for custom footer content
 *
 * @fires load-more - When the load-more button is clicked, or `lazy-load` loads the next items
 */
import { LitElement } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { collectionStyles } from './collection.styles.js';
import { collectionTemplate } from './collection.template.js';
import { nlddCollectionTranslations } from './collection.i18n.js';
import '../../actions/button/button.js';
import '../../actions/button-bar/button-bar.js';
import '../../actions/icon-button/icon-button.js';
import '../../content/icon/icon.js';
import { spacingToValue, type SpacingSize } from '../../../utilities/spacing-scale.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { markListItems } from '../../../utilities/list-items.js';
import { afterParse } from '../../../utilities/after-parse.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';

type Layout = 'grid' | 'stack' | 'lanes' | 'horizontal-scroll';

/* Overflow is a layout read. Measured per collection after each one wrote, a
 * page of collections lays out once per collection; in one pass, once. */
const overflowPass = new LayoutPass<NLDDCollection>((hosts) => {
	for (const host of hosts) host._measureOverflow();
});
const overflowObserver = sharedResizeObserver<NLDDCollection>((hosts) => {
	for (const host of hosts) host._measureOverflow();
});

const DEFAULT_MAX_ITEMS = 24;

/** On an item a collection hid, so it leaves an item the app hid alone. On the
 *  item, so it goes along to another collection and into a copy of the page. */
const HIDDEN_ATTRIBUTE = 'data-collection-hidden';

@customElement('nldd-collection')
export class NLDDCollection extends withTranslations(LitElement, nlddCollectionTranslations) {
	static override styles = collectionStyles;

	@property({ reflect: true, converter: reflectNonDefault<Layout>('grid') })
	layout: Layout = 'grid';

	@property({ type: String, reflect: true, attribute: 'item-min-width' })
	itemMinWidth: string | undefined;

	@property({ type: String, reflect: true, attribute: 'item-max-width' })
	itemMaxWidth: string | undefined;

	/** A step of the spacing scale, overriding the responsive default at every
	 *  breakpoint. Unset keeps the default. */
	@property({ type: String, reflect: true })
	gap: SpacingSize | undefined;

	@property({ type: String, reflect: true, attribute: 'sm-gap' })
	smGap: SpacingSize | undefined;

	@property({ type: String, reflect: true, attribute: 'md-gap' })
	mdGap: SpacingSize | undefined;

	@property({ type: String, reflect: true, attribute: 'lg-gap' })
	lgGap: SpacingSize | undefined;

	@property({ type: Number, attribute: 'max-items' })
	maxItems = DEFAULT_MAX_ITEMS;

	@property({ type: Boolean, reflect: true, attribute: 'show-load-more' })
	showLoadMore = false;

	@property({ type: Boolean, reflect: true, attribute: 'lazy-load' })
	lazyLoad = false;

	@state()
	_visibleCount = 0;

	/** How many items showed after the last load, 0 before the first. A smaller
	 *  `max-items` does not go below it, so nothing leaves the view. */
	private _loadedCount = 0;

	@state()
	_totalCount = 0;

	@state()
	_atStart = true;

	@state()
	_atEnd = false;

	@state()
	_isScrollable = false;

	@state()
	_hasFooterSlot = false;

	_onFooterSlotChange = (e: Event): void => {
		const slot = e.target as HTMLSlotElement;
		queueMicrotask(() => { this._hasFooterSlot = slot.assignedElements().length > 0; });
	};

	@query('.collection__items')
	private _itemsEl!: HTMLElement;

	private _scrollListener = (): void => this._measureOverflow();

	/** @internal Reads the scroll position and overflow of the items. */
	_measureOverflow(): void {
		const el = this._itemsEl;
		if (!el || !this._scrollListenerAttached) return;
		const wasAtStart = this._atStart;
		const wasAtEnd = this._atEnd;
		this._atStart = el.scrollLeft < 1;
		this._atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
		/* Track overflow so the template can make the scroll container
		 * keyboard-focusable. Without focus, arrow-key users can't scroll
		 * a non-focusable region (WCAG 2.1.1). */
		this._isScrollable = el.scrollWidth > el.clientWidth;

		if (!wasAtStart && this._atStart) this._handOffControlFocus('previous');
		if (!wasAtEnd && this._atEnd) this._handOffControlFocus('next');
	}

	/* A keyboard user who scrolls to an end disables the control they are
	 * standing on, and a disabled control cannot hold focus: the browser drops
	 * focus to the body and the next Tab restarts at the top of the page. Hand
	 * focus to the sibling control instead — it sits right next to the one
	 * being disabled and is by definition usable at that end. */
	private _handOffControlFocus(disabling: 'previous' | 'next'): void {
		const controls = this.shadowRoot?.querySelectorAll<HTMLElement>('nldd-icon-button');
		if (!controls || controls.length < 2) return;
		const [previous, next] = controls;
		const losing = disabling === 'previous' ? previous : next;
		if (this.shadowRoot?.activeElement !== losing) return;

		const target = disabling === 'previous' ? next : previous;
		// Focus only lands once the disabled attribute has been rendered, and
		// only if the sibling did not become disabled in the same update.
		void this.updateComplete.then(() => {
			if (!(target as HTMLElement & { disabled?: boolean }).disabled) target.focus();
		});
	}

	@query('.collection__footer nldd-button')
	private _loadMoreBtn!: HTMLElement | null;

	private _intersectionObserver: IntersectionObserver | undefined;
	private _scrollListenerAttached = false;

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('focusin', this._onFocusIn);
		// Moved in the DOM: what was loaded stays, and nothing renders again.
		if (this.hasUpdated) {
			this._watchLoadMore();
			this._setupScrollListeners();
		} else {
			this._visibleCount = this._pageSize;
		}
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('focusin', this._onFocusIn);
		this._stopWatchingLoadMore();
		this._teardownScrollListeners();
	}

	override willUpdate(changedProperties: Map<string, unknown>): void {
		super.willUpdate(changedProperties);
		if (!changedProperties.has('maxItems')) return;
		this._visibleCount = Math.max(this._pageSize, this._loadedCount);
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (changedProperties.has('maxItems') || changedProperties.has('showLoadMore') || changedProperties.has('layout')) {
			this._applyVisibility();
		}

		if (changedProperties.has('layout')) {
			this._setupScrollListeners();
		}

		if (changedProperties.has('itemMinWidth')) {
			if (this.itemMinWidth) {
				this.style.setProperty('--_collection-item-min-width', this.itemMinWidth);
			} else {
				this.style.removeProperty('--_collection-item-min-width');
			}
		}

		if (changedProperties.has('itemMaxWidth')) {
			if (this.itemMaxWidth) {
				this.style.setProperty('--_collection-item-max-width', this.itemMaxWidth);
			} else {
				this.style.removeProperty('--_collection-item-max-width');
			}
		}

		// The three breakpoint vars are what the styles read, so a plain gap is
		// written into each one the consumer left open. Writing --_collection-gap itself
		// would beat the breakpoint blocks, being inline, and a gap set beside a
		// sm/md/lg one would swallow it.
		if (
			changedProperties.has('gap') ||
			changedProperties.has('smGap') ||
			changedProperties.has('mdGap') ||
			changedProperties.has('lgGap')
		) {
			const plain = spacingToValue(this.gap);
			const write = (name: string, size: SpacingSize | undefined) => {
				const value = size === undefined ? plain : spacingToValue(size) ?? plain;
				if (value === null) this.style.removeProperty(name);
				else this.style.setProperty(name, value);
			};
			write('--_collection-sm-gap', this.smGap);
			write('--_collection-md-gap', this.mdGap);
			write('--_collection-lg-gap', this.lgGap);
		}

		this._watchLoadMore();

		// Reflect overflow state so the styles show the fade + peek space only
		// when the items actually scroll (see :host([scrollable]) in the styles).
		this.toggleAttribute('scrollable', this.layout === 'horizontal-scroll' && this._isScrollable);
	}

	private _watchLoadMore(): void {
		const button = this._loadMoreBtn;
		if (!this.lazyLoad || !this.showLoadMore || !button) {
			this._stopWatchingLoadMore();
			return;
		}
		if (this._intersectionObserver) return;
		this._intersectionObserver = new IntersectionObserver((entries) => {
			if (!entries.at(-1)!.isIntersecting) return;
			// It only reports a change, and the button can still be in view after
			// this: watching it anew reports where it is then.
			this._stopWatchingLoadMore();
			this._loadMore();
			void this.updateComplete.then(() => { if (this.isConnected) this._watchLoadMore(); });
		}, { threshold: 0.1 });
		this._intersectionObserver.observe(button);
	}

	private _stopWatchingLoadMore(): void {
		this._intersectionObserver?.disconnect();
		this._intersectionObserver = undefined;
	}

	private _setupScrollListeners(): void {
		this._teardownScrollListeners();

		if (this.layout === 'horizontal-scroll' && this._itemsEl) {
			this._itemsEl.addEventListener('scroll', this._scrollListener, { passive: true });
			overflowObserver.observe(this._itemsEl, this);
			this._scrollListenerAttached = true;
			// Measure before the next frame, where the ResizeObserver first
			// reports: without this the first render shows tabindex/aria-label
			// missing until the observer catches up.
			overflowPass.schedule(this, this.ownerDocument);
		}
	}

	private _teardownScrollListeners(): void {
		this._itemsEl?.removeEventListener('scroll', this._scrollListener);
		overflowObserver.unobserveAll(this);
		overflowPass.cancel(this);
		this._scrollListenerAttached = false;
		this._isScrollable = false;
	}

	// The first slotchange arrives the moment the first render commits, so the
	// count is set in a microtask: state written there would otherwise schedule a
	// second update on top of the one that just finished, which Lit reports on
	// every page that holds a collection.
	//
	// Each pass walks every item, so while the parser is still adding items it
	// waits for the parse (see afterParse): once per item it is quadratic.
	_onSlotChange(e: Event): void {
		this._itemsSlot = e.target as HTMLSlotElement;
		if (this._itemsPending) {
			this._hideParsedItems();
			return;
		}
		this._itemsPending = true;
		if (afterParse(this._refreshItems, this.ownerDocument)) this._hideParsedItems();
		else this._refreshItems();
	}

	private _itemsSlot: HTMLSlotElement | null = null;
	private _itemsPending = false;
	/** While the page is parsed: the children seen so far, and how many of them are items. */
	private _parsedChildren: WeakSet<Element> | null = null;
	private _parsedItems = 0;

	/* Items past the page stay hidden while the parser adds them, or the page
	 * lays out every one of them until the parse is done. The parser only
	 * appends, so the children not seen yet are the last ones. */
	private _hideParsedItems(): void {
		if (!this._pages) return;
		const seen = this._parsedChildren ??= new WeakSet();
		const added: Element[] = [];
		for (let el = this.lastElementChild; el && !seen.has(el); el = el.previousElementSibling) added.push(el);
		for (let i = added.length - 1; i >= 0; i--) {
			const el = added[i];
			seen.add(el);
			if (el.slot) continue;
			if (this._parsedItems++ >= this._visibleCount && !(el as HTMLElement).hidden) this._hideItem(el as HTMLElement);
		}
	}

	private _refreshItems = (): void => {
		this._itemsPending = false;
		const items = (this._itemsSlot?.assignedElements() ?? []) as HTMLElement[];
		if (this.ownerDocument.readyState === 'loading') {
			this._parsedChildren = new WeakSet(this.children);
			this._parsedItems = items.length;
		} else {
			this._parsedChildren = null;
		}
		markListItems(items);
		queueMicrotask(() => { this._totalCount = items.length; });
		if (this.layout === 'horizontal-scroll') {
			// Adding/removing items changes the content width (scrollWidth) but not
			// the scroll container's own box, so the ResizeObserver never fires.
			// Recompute overflow here so the fade + controls react to a content
			// change right away, not only on the next resize.
			overflowPass.schedule(this, this.ownerDocument);
		}
		this._applyVisibility(items);
	};

	/** Whether the items come in pages: only with a button to reach the rest. */
	private get _pages(): boolean {
		return this.showLoadMore && this.layout !== 'horizontal-scroll';
	}

	/** A framework that clears `max-items` sets it to null. A page of 0 would
	 *  never reach the rest, and `lazy-load` would go on asking for it. */
	private get _pageSize(): number {
		return this.maxItems > 0 ? this.maxItems : DEFAULT_MAX_ITEMS;
	}

	private _hideItem(item: HTMLElement): void {
		item.hidden = true;
		item.setAttribute(HIDDEN_ATTRIBUTE, '');
	}

	private _applyVisibility(items?: HTMLElement[]): void {
		const slot = this._itemsEl?.querySelector('slot') as HTMLSlotElement | null;
		const elements = items ?? (slot?.assignedElements() as HTMLElement[] ?? []);
		elements.forEach((el, i) => {
			if (this._pages && i >= this._visibleCount) {
				if (!el.hidden) this._hideItem(el);
			} else if (el.hasAttribute(HIDDEN_ATTRIBUTE)) {
				el.removeAttribute(HIDDEN_ATTRIBUTE);
				el.hidden = false;
			}
		});
	}

	_loadMore(): void {
		this._visibleCount = Math.min(this._visibleCount + this._pageSize, this._totalCount);
		this._loadedCount = this._visibleCount;
		this._applyVisibility();
		this.dispatchEvent(new CustomEvent('load-more', { bubbles: true, composed: true }));
	}

	get _hasMore(): boolean {
		return this._visibleCount < this._totalCount;
	}

	/* Scroll to an item edge, not by a fixed distance. The last scroll position
	 * is wherever the content ends, which is rarely a whole number of items, so
	 * stepping by item + gap from there keeps that remainder forever and every
	 * item lands clipped. Snapping to the next edge in the given direction puts
	 * an item flush against the padded start again. */
	_scrollBy(direction: 1 | -1): void {
		const el = this._itemsEl;
		if (!el) return;
		const starts = this._itemStarts().map(({ start }) => start);
		if (starts.length === 0) return;

		// Sub-pixel layout means the current position is never exactly an item
		// start, so ignore edges within a pixel of where we already are.
		const epsilon = 2;
		const current = el.scrollLeft;
		const target = direction === 1
			? starts.find(start => start > current + epsilon)
			: starts.filter(start => start < current - epsilon).pop();
		if (target === undefined) return;

		el.scrollTo({ left: target, behavior: 'smooth' });
	}

	/** Each item with the scroll position that parks it at the padded start,
	 *  where scroll-snap parks it, and its end in scroll coordinates. */
	private _itemStarts(): { item: HTMLElement; start: number; end: number }[] {
		const el = this._itemsEl;
		const slot = el?.querySelector('slot') as HTMLSlotElement | null;
		const items = (slot?.assignedElements() ?? []) as HTMLElement[];
		if (!el || items.length === 0) return [];
		const scrollerLeft = el.getBoundingClientRect().left;
		const inset = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
		return items.map((item) => {
			const rect = item.getBoundingClientRect();
			return {
				item,
				start: Math.round(rect.left - scrollerLeft + el.scrollLeft - inset),
				end: Math.round(rect.right - scrollerLeft + el.scrollLeft),
			};
		});
	}

	/* The browser scrolls the focused element into view, not the item around
	 * it. A link at the start of an item that hangs off the end of the row is
	 * itself in view, so the row stays put and the rest of the item, its focus
	 * ring included, stays cut off. This scrolls the whole item in, to a snap
	 * position, so the mandatory snap has nothing to correct. */
	private _onFocusIn = (event: FocusEvent): void => {
		const el = this._itemsEl;
		if (this.layout !== 'horizontal-scroll' || !el) return;
		const target = event.target as Node;
		const items = this._itemStarts();
		const focused = items.find(({ item }) => item === target || item.contains(target));
		if (!focused) return;
		const inset = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
		const width = el.clientWidth - inset * 2;
		const current = el.scrollLeft;
		let left: number | undefined;
		if (focused.start < current - 1) {
			left = focused.start;
		} else if (focused.end > current + inset + width + 1) {
			// The nearest snap position that shows the whole item, or its own
			// start when it is wider than the row.
			left = items.map(({ start }) => start)
				.find((start) => start > current && focused.end <= start + inset + width + 1)
				?? focused.start;
		}
		if (left !== undefined) el.scrollTo({ left, behavior: 'smooth' });
	};

	override render() {
		return collectionTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-collection': NLDDCollection;
	}
}
