/**
 * Nederlandse Digitale Dienst Tab Bar Component (Lit + TypeScript)
 *
 * A horizontal navigation bar with mutually exclusive tabs.
 * Exports both NLDDTabBar and NLDDTabBarItem.
 *
 * When the tabs do not fit, the ones that do not fit go behind a "Meer tabs"
 * button at the end, in a menu. The current tab always stays in the bar: if it
 * would fall in the part that does not fit, another tab goes to the menu in its
 * place. While tabs are in the menu, the bar fills its container and the tabs in
 * it share the width in proportion to their own. Choosing a tab in the bar
 * changes nothing about what is shown; choosing one from the menu swaps it with
 * the last tab in the bar, so the bar does not jump. `centered` has no effect
 * then. In an nldd-toolbar the other items go to the toolbar's menu first, by
 * their priority; when it is the bar's turn, it narrows down to the current tab
 * beside its button, and only then moves into the toolbar's menu as a whole.
 * Tabs are hidden, never moved, so a framework that renders them finds
 * them where it put them. Only a tab that does not fit on its own is cut off.
 *
 * @element nldd-tab-bar
 * @keywords tabs, tabbladen, current
 * @related nldd-document-tab-bar, nldd-segmented-control, nldd-menu-bar
 * @attr {'icon-and-text'|'text'|'icon'} variant - Visual mode: 'icon-and-text' | 'text' | 'icon'. When unset, the variant is inferred from each item's content. Drives the layout at every size.
 * @attr {'md'|'lg'} size - Size: 'md' | 'lg' (default: 'md'). 'lg' enlarges the touch target; the per-variant layout is preserved (icon-and-text stacks the icon over the text, text renders large text, icon renders a larger icon-only control).
 * @attr {boolean} centered - Centers the tabs in the container (host fills the row, tabs group in the middle)
 * @attr {boolean} navigation - Renders a nav landmark instead of tablist; use for href-based items that navigate between routes
 * @attr {string} accessible-label - Accessible name for the navigation region; defaults to 'Tabs'
 * @attr {boolean} disabled - Disables the whole bar: dims it, blocks pointer interaction, and takes the tabs out of the tab order. Avoid it where you can; the design guidelines say why.
 * @attr {object} translations - Override translation keys (e.g. the overflow button label); unset keys fall back to Dutch.
 *
 * @slot - nldd-tab-bar-item elements
 *
 * @fires tab-change - When a tab is selected; detail: { item: NLDDTabBarItem }
 *
 * ---
 *
 * @element nldd-tab-bar-item
 * @attr {'icon-and-text'|'text'|'icon'} variant - Forces this presentation on this item, over the one from nldd-tab-bar
 * @attr {'md'|'lg'} size - Size: 'md' (default) | 'lg'. Set by nldd-tab-bar from its own size; 'lg' enlarges the touch target while keeping the variant layout.
 * @attr {string} text - Tab text; also the accessible name of an icon-only item
 * @attr {string} icon - Icon name for nldd-icon; an icon in the icon slot wins. The icon and icon-and-text variants fall back to a placeholder icon when neither is provided.
 * @attr {string} controls - Id of the element this tab shows, looked up in the tab's own tree. The tab announces it as the content it controls (`aria-controls`). Give that element `role="tabpanel"` and an `aria-labelledby` with the id of this item, which names it after the tab. No effect in a `navigation` bar.
 * @attr {string} accessible-label - Accessible name of the tab, instead of its `text` and its badge. Start it with the visible text, so voice control finds the tab by what is on screen. For a count, set `accessible-label` on the badge instead: the tab is then called "Start 10 taken".
 * @attr {boolean} current - The item you are on. A tab bar switching content manages it itself and renders it as `aria-selected`; a `navigation` bar leaves it to the consumer, since it follows the route, and renders it as `aria-current="page"`. Unlike a list row, which separates `current` from `selected` because it can be both at once, a tab bar has exactly one active item.
 * @attr {string} href - Optional link URL; renders an anchor instead of a button
 * @prop {Element | null} controlsElement - The element this tab shows, for where an id does not reach: content in another shadow root, or content a framework renders after the tab (`controls` is looked up when the page loads and on every update of the tab, such as when it becomes current). Wins over `controls`. Browsers without element references (`ariaControlsElements`) get no relation.
 *
 * @slot icon - Icon content, such as an `<img>`. Wins over `icon`. The overflow menu shows a copy, made again each time the menu opens, so a new `src` shows there too.
 * @slot badge - An `nldd-badge` for a count or a dot, and nothing else. The tab puts it on the corner of the icon when only the icon shows or the text is below it, and after the text otherwise. It is part of the name of the tab: with `number="10"` and `accessible-label="10 taken"` on the badge, a screen reader hears "Start 10 taken". In the overflow menu its text or number stands at the end of the item; a dot does not show there, but is still in the name. Leave the badge out when there is nothing to count, since it shows a 0.
 *
 * @fires select - When the item is activated; detail: { item: NLDDTabBarItem }
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { sharedResizeObserver, type SharedResizeObserver, FramePass } from '../../../utilities/layout-pass.js';
import { itemsThatStay, rowFits, rowWidth, shownIndexes } from '../../../utilities/overflow-fit.js';
import { setState } from '../../../utilities/element-state.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { tabBarStyles, tabBarItemStyles } from './tab-bar.styles.js';
import { tabBarTemplate, tabBarItemTemplate } from './tab-bar.template.js';
import { sanitizeUrl } from '../../../utilities/url-sanitizer.js';
import { withTranslations } from '../../../utilities/translations-mixin.js';
import { nlddTabBarTranslations } from './tab-bar.i18n.js';
import { afterParse } from '../../../utilities/after-parse.js';
import '../../actions/icon-button/icon-button.js';
import '../../actions/menu/menu.js';
import { deferFocus } from '../../../utilities/focus-defer.js';
import type { NLDDBadge } from '../../status-and-feedback/badge/badge.js';


// # nldd-tab-bar-item

@customElement('nldd-tab-bar-item')
export class NLDDTabBarItem extends LitElement {
	static override styles = tabBarItemStyles;

	/** Set by nldd-tab-bar. Sizes the variant-driven layout: 'md' (default) or 'lg' (larger touch target). */
	@property({ reflect: true, converter: reflectNonDefault<'md' | 'lg'>('md') })
	size: 'md' | 'lg' = 'md';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	/** Set by nldd-tab-bar. Not part of the public API, so no attribute. */
	@property({ attribute: false })
	_groupVariant: 'icon-and-text' | 'text' | 'icon' | '' = '';

	// Author-set variant captured once in connectedCallback.
	// Not a Lit property to avoid a feedback loop with the setAttribute
	// call in updated() which writes the resolved value to the same attribute.
	private _authorVariant: 'icon-and-text' | 'text' | 'icon' | '' = '';

	/** Icon name for nldd-icon. The icon and icon-and-text variants show a
	 *  placeholder icon when no icon (attribute or slot) is provided. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	icon = '';

	/** Id of the element this tab shows, looked up in the tab's own tree. */
	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	controls = '';

	/** Accessible name of the tab, instead of its text and its badge. */
	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** The item you are on. `aria-selected` in a tab bar that switches content,
	 *  `aria-current="page"` in a `navigation` bar. */
	@property({ type: Boolean, reflect: true })
	current = false;

	/** The element this tab shows, for where an id does not reach. Wins over `controls`. */
	@property({ attribute: false })
	controlsElement: Element | null = null;

	@property({ type: String })
	href = '';

	get _effectiveVariant(): 'icon-and-text' | 'text' | 'icon' {
		if (this._authorVariant) return this._authorVariant;
		if (this._groupVariant) return this._groupVariant;
		const hasIcon = Boolean(this.icon) || this._hasIconSlot;
		if (this.text && hasIcon) return 'icon-and-text';
		if (this.text) return 'text';
		return 'icon';
	}

	@state()
	_hasIconSlot = false;

	/** Set by nldd-tab-bar. Not part of the public API. */
	@state()
	_navigation = false;

	/** Set by nldd-tab-bar. Marks this item as the keyboard entry point when no tab is current. */
	@state()
	_isFallbackFocusable = false;

	/** Set by nldd-tab-bar. True when the whole bar is disabled; drops the tab out
	 *  of the tab order and blocks activation. */
	@state()
	_groupDisabled = false;

	override connectedCallback(): void {
		super.connectedCallback();
		this.setAttribute('role', 'none');
		// Capture author intent before updated() overwrites the attribute with the resolved value
		const attr = this.getAttribute('variant');
		if (attr === 'text' || attr === 'icon' || attr === 'icon-and-text') {
			this._authorVariant = attr;
		}
	}

	override updated(): void {
		this.setAttribute('variant', this._effectiveVariant);
		this._applyControls();
	}

	/** A lookup waits for the page to load at most once. */
	private _awaitingLoad = false;

	/** Points the tab at the element it shows. By reference, not by id: the tab
	 *  sits in this item's shadow root, where an id from the page does not
	 *  resolve. Content that follows the tab bar may not be parsed yet on the
	 *  first update, so a missing id is looked up again once the page is in. */
	private _applyControls(): void {
		const tab = this.renderRoot.querySelector('[role="tab"]') as (Element & { ariaControlsElements?: Element[] | null }) | null;
		const target = this.controlsElement ?? this._findControls();
		// Only on a change: each write updates the accessibility tree, and this
		// runs on every update of the tab, such as becoming current.
		if (tab && 'ariaControlsElements' in tab && (tab.ariaControlsElements?.[0] ?? null) !== target) {
			tab.ariaControlsElements = target ? [target] : null;
		}
		if (!target && this.controls && !this.controlsElement && document.readyState === 'loading' && !this._awaitingLoad) {
			this._awaitingLoad = true;
			document.addEventListener('DOMContentLoaded', () => {
				this._awaitingLoad = false;
				if (this.isConnected) this._applyControls();
			}, { once: true });
		}
	}

	private _findControls(): Element | null {
		if (!this.controls) return null;
		const root = this.getRootNode() as Document | ShadowRoot;
		return root.getElementById?.(this.controls) ?? null;
	}

	override focus(options?: FocusOptions): void {
		if (deferFocus(this, options)) return;
		this.shadowRoot?.querySelector<HTMLElement>('.tab-bar__item')?.focus(options);
	}

	_onIconSlotChange(e: Event): void {
		const slot = e.target as HTMLSlotElement;
		this._hasIconSlot = slot.assignedElements({ flatten: true }).length > 0;
		// The bar lists this tab in its overflow menu with a copy of the icon.
		this.closest('nldd-tab-bar')?.requestUpdate();
	}

	/** The icon in the slot, which the overflow menu copies. */
	get _slottedIcon(): Element | null {
		return this.querySelector(':scope > [slot="icon"]');
	}

	_onBadgeSlotChange(): void {
		const bar = this.closest('nldd-tab-bar');
		bar?._badgeChanged();
		// The badge may load after the tab, and has no width until then.
		if (this.querySelector(':scope > nldd-badge:not(:defined)')) {
			customElements.whenDefined('nldd-badge').then(() => bar?._badgeChanged());
		}
	}

	/** @internal The badge in the slot, which the overflow menu reads. */
	get _badge(): NLDDBadge | null {
		return this.querySelector<NLDDBadge>(':scope > nldd-badge[slot="badge"]:not([hidden]):defined');
	}

	/** @internal The name in the overflow menu, where it says more than the text. */
	get _menuLabel(): string {
		if (this.accessibleLabel) return this.accessibleLabel;
		const badge = this._badge;
		if (!badge) return '';
		return badge.decorative ? this.text : `${this.text} ${badge._ariaLabel}`.trim();
	}

	_handleClick(event: Event): void {
		// A disabled bar is inert: swallow the activation and fire no `select`, so a
		// clicked link never navigates and no tab becomes the current one.
		if (this._groupDisabled) {
			event.preventDefault();
			return;
		}
		if (!sanitizeUrl(this.href)) {
			event.preventDefault();
		}
		this.dispatchEvent(new CustomEvent('select', {
			bubbles: true,
			composed: true,
			detail: { item: this },
		}));
	}

	override render() {
		return tabBarItemTemplate(this);
	}
}


// # nldd-tab-bar

/** What of a badge changes the width of its tab, or its entry in the menu. */
const BADGE_ATTRIBUTES = ['number', 'max', 'hidden', 'decorative', 'accessible-label'];

/** What a tab bar measures before it decides; see NLDDTabBar._measure. */
interface TabBarMeasurement {
	items: NLDDTabBarItem[];
	available: number;
	widths: number[];
	gap: number;
	budget: number;
}

/**
 * The tab bars that decide their overflow at the next frame, all in one
 * pass: every bar measured, then every bar written. A frame per bar would
 * read a layout that the bar before it has just changed, once per bar.
 */
const overflowFrame = new FramePass<NLDDTabBar>(bars => updateOverflows(bars.filter(bar => bar.isConnected)));

function updateOverflows(bars: NLDDTabBar[]): void {
	bars.forEach(bar => bar._setMeasuring(true));
	const measured = bars.map(bar => bar._readMeasurement());
	bars.forEach(bar => bar._setMeasuring(false));
	bars.forEach((bar, i) => bar._decideOverflow(measured[i]));
}

/**
 * One ResizeObserver for every tab bar and the parent it sits in; one per bar
 * calls back once per bar. A parent can hold more than one bar.
 *
 * Only a change in width counts: what fits depends on that, and on the size of
 * the text, which a hidden line of text in the bar turns into a width. A parent
 * also grows in height with everything that is added to it, and while a page
 * loads that is every frame, for every bar in it.
 */
const lastWidth = new WeakMap<Element, number>();
let sizeObserver: SharedResizeObserver<NLDDTabBar> | null = null;

function observeSize(target: Element, bar: NLDDTabBar): void {
	sizeObserver ??= sharedResizeObserver<NLDDTabBar>((bars, entriesOf) => {
		// Which targets actually changed width, deduped once per batch: a shared
		// parent that two bars watch is weighed a single time here.
		const changed = new Set<Element>();
		// The first report of a target is no change: it closes no menu.
		const resized = new Set<Element>();
		const seen = new Set<Element>();
		for (const bar of bars) {
			for (const entry of entriesOf(bar)) {
				if (seen.has(entry.target)) continue;
				seen.add(entry.target);
				const width = entry.contentRect.width;
				if (lastWidth.get(entry.target) === width) continue;
				if (lastWidth.has(entry.target)) resized.add(entry.target);
				lastWidth.set(entry.target, width);
				changed.add(entry.target);
			}
		}
		// Every bar watching a target whose width changed reschedules.
		for (const bar of bars) {
			if (entriesOf(bar).some(entry => resized.has(entry.target))) bar._closeOverflowMenu();
			if (entriesOf(bar).some(entry => changed.has(entry.target))) bar._scheduleOverflow();
		}
	});
	sizeObserver.observe(target, bar);
}

function unobserveSize(target: Element, bar: NLDDTabBar): void {
	// Cleared so a later observe of the same target starts fresh and reports once.
	lastWidth.delete(target);
	sizeObserver?.unobserve(target, bar);
}

@customElement('nldd-tab-bar')
export class NLDDTabBar extends withTranslations(LitElement, nlddTabBarTranslations) {
	static override styles = tabBarStyles;

	@property({ reflect: true, converter: reflectNonDefault<'icon-and-text' | 'text' | 'icon' | ''>('') })
	variant: 'icon-and-text' | 'text' | 'icon' | '' = '';

	/** Size: 'md' (default) or 'lg'. 'lg' enlarges the touch target while keeping the per-variant layout. */
	@property({ reflect: true, converter: reflectNonDefault<'md' | 'lg'>('md') })
	size: 'md' | 'lg' = 'md';

	/** Centers the tabs in the container (host fills the row, tabs group in the middle). */
	@property({ type: Boolean, reflect: true })
	centered = false;

	@property({ type: Boolean, reflect: true })
	navigation = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	/** Disables the whole bar: the CSS dims it and blocks pointer-events, and every
	 *  tab is taken out of the tab order and made inert (propagated to the items). */
	@property({ type: Boolean, reflect: true })
	disabled = false;

	// Tracks whether the author provided an explicit accessible label
	private _hasCustomLabel = false;

	/** @internal The tabs that do not fit, in order, listed in the overflow menu. */
	@state()
	_overflowItems: NLDDTabBarItem[] = [];

	/** @internal What the overflow menu lists. Held while the menu is open: a tab
	 *  chosen there moves into view, and the list would change under it while
	 *  the menu closes. */
	@state()
	_menuItems: NLDDTabBarItem[] = [];

	/** @internal Whether a tab stacks its word under its icon, so the overflow
	 *  button does too. Read from the tabs: without a `variant` on the bar each
	 *  tab derives its own from its content. */
	@state()
	_stacked = false;

	private _menuOpen = false;

	private _itemObserver: MutationObserver | null = null;
	/** The elements the shared observer watches for this bar. */
	private _sized: Element[] = [];
	private _syncPending = false;

	override connectedCallback(): void {
		super.connectedCallback();
		this.addEventListener('select', this._handleItemSelect as EventListener);
		this.addEventListener('keydown', this._handleKeyDown);
		// The bar shrink-wraps its tabs, so it does not grow when its container
		// does; the parent is watched too, or tabs in the menu never come back.
		this._sized = this.parentElement ? [this, this.parentElement] : [this];
		if (this.hasUpdated) this._sized.push(this._textMeasure);
		this._sized.forEach(target => observeSize(target, this));
		this._itemObserver = new MutationObserver(this._onItemsMutated);
		this._itemObserver.observe(this, { subtree: true, attributes: true, attributeFilter: ['text', 'icon', 'current', 'variant', 'size', ...BADGE_ATTRIBUTES] });
		document.fonts?.ready.then(() => this._scheduleOverflow());
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this.removeEventListener('select', this._handleItemSelect as EventListener);
		this.removeEventListener('keydown', this._handleKeyDown);
		this._sized.forEach(target => unobserveSize(target, this));
		this._sized = [];
		this._itemObserver?.disconnect();
		this._itemObserver = null;
		overflowFrame.cancel(this);
	}

	/** Whether the next pass may only swap the current tab in, rather than
	 *  choose the whole set again. Cleared by anything that changes the room or
	 *  the content. */
	private _onlyCurrentChanged = true;

	/** Whether a tab changed since the last pass, so the bar may want another
	 *  width. Told to a toolbar after the pass, see `_decideOverflow`. */
	private _contentChanged = false;

	/** @internal At the next frame, with the other tab bars. */
	_scheduleOverflow = (full = true): void => {
		if (full) this._onlyCurrentChanged = false;
		overflowFrame.schedule(this);
	};

	/** @internal The bar or its parent has another width. What fits changes, so
	 *  an open menu would list tabs that are back in the bar. */
	_closeOverflowMenu(): void {
		// Asked of the menu itself: `toggle`, which sets `_menuOpen`, comes later.
		const menu = this.shadowRoot?.querySelector('nldd-menu');
		if (menu?.matches(':popover-open')) menu.hidePopover();
	}

	/** @internal A badge came, went or loaded: the tab has another width, and
	 *  the overflow menu lists it differently. */
	_badgeChanged(): void {
		this.requestUpdate();
		this._contentChanged = true;
		this._scheduleOverflow();
	}

	private _onItemsMutated = (records: MutationRecord[]): void => {
		// A current set after the first render moves the keyboard entry point.
		if (records.some(record => record.attributeName === 'current')) this._syncItems();
		if (records.some(record => record.attributeName === 'variant')) this._syncStacked();
		if (records.some(record => (record.target as Element).localName === 'nldd-badge')) this.requestUpdate();
		const contentChanged = records.some(record => record.attributeName !== 'current');
		this._contentChanged ||= contentChanged;
		this._scheduleOverflow(contentChanged);
	};

	/** Widths as the content wants them, and the room there is for them. */
	private _measure(): TabBarMeasurement | null {
		const own = !this.hasAttribute('data-measuring');
		if (own) this._setMeasuring(true);
		const measured = this._readMeasurement();
		if (own) this._setMeasuring(false);
		return measured;
	}

	/**
	 * @internal Lays the bar out the way it is measured: every tab at the width
	 * its content wants. For a caller that measures many bars, so it writes
	 * once for all of them before it reads (nldd-toolbar, updateOverflows).
	 */
	_setMeasuring(on: boolean): void {
		this.toggleAttribute('data-measuring', on);
	}

	/** @internal Reads only; the bar is measuring (see _setMeasuring). */
	_readMeasurement(): TabBarMeasurement | null {
		const items = this._getItems();
		const row = this.shadowRoot?.querySelector<HTMLElement>('.tab-bar');
		const list = this.shadowRoot?.querySelector<HTMLElement>('.tab-bar__items');
		const button = this.shadowRoot?.querySelector<HTMLElement>('.tab-bar__overflow-button');
		if (!row || !list || !button || items.length === 0) return null;

		// Measured as the tabs are: a dialog that scales in shrinks both, and
		// `clientWidth` would not see it.
		const available = row.getBoundingClientRect().width;
		const widths = items.map(item => item.getBoundingClientRect().width);
		const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
		const buttonWidth = button.getBoundingClientRect().width;
		return { items, available, widths, gap, budget: available - buttonWidth - gap };
	}

	/**
	 * @internal Read by nldd-toolbar, which gives an item holding this bar the
	 * room to show every tab, and lets it narrow down to the current tab beside
	 * the overflow button before the whole bar goes into the toolbar's menu.
	 */
	_toolbarWidths(): { preferred: number; minimum: number } | null {
		const measured = this._measure();
		if (!measured) return null;
		const { items, available, widths, gap, budget } = measured;
		const preferred = rowWidth(widths, gap);
		if (items.length < 2) return { preferred, minimum: preferred };
		const current = Math.max(items.findIndex(item => item.current), 0);
		const buttonWidth = available - budget - gap;
		return { preferred, minimum: Math.min(preferred, widths[current] + gap + buttonWidth) };
	}

	/**
	 * Decides which tabs stay in the bar and which go to the menu.
	 *
	 * Measured with the bar at the full width of its container and every tab at
	 * the width its content wants, all before the next paint.
	 *
	 * The set only changes when it has to. A different current tab that is
	 * already in the bar changes nothing; one picked from the menu swaps places
	 * with the last tab in the bar, so a single slot changes. Only a change in
	 * the room or the content chooses the whole set again: the current tab
	 * first, then the others in order, for as long as they fit next to the
	 * overflow button. Tabs stay where they are in the DOM and are only hidden.
	 */
	_updateOverflow(swapOnly = false): void {
		this._applyMeasurement(this._measure(), swapOnly);
	}

	/** @internal What the frame pass runs, with what it measured for this bar. */
	_decideOverflow(measured: TabBarMeasurement | null): void {
		const swapOnly = this._onlyCurrentChanged;
		this._onlyCurrentChanged = true;
		this._applyMeasurement(measured, swapOnly);
		if (!this._contentChanged) return;
		this._contentChanged = false;
		// The bar narrows along with its toolbar, so its own size does not tell the
		// toolbar that it wants another one. The other half of `_toolbarWidths`.
		this.dispatchEvent(new Event('toolbar-widths-change', { bubbles: true }));
	}

	private _applyMeasurement(measured: TabBarMeasurement | null, swapOnly: boolean): void {
		if (!measured) {
			this._applyOverflow(this._getItems(), new Set(), []);
			return;
		}
		const { items, available, widths, gap, budget } = measured;
		if (rowFits(rowWidth(widths, gap), available)) {
			this._applyOverflow(items, new Set(), widths);
			return;
		}

		const shown = itemsThatStay({
			widths,
			budget,
			gap,
			current: items.findIndex(item => item.current),
			previous: swapOnly ? shownIndexes(items) : undefined,
		});
		// Not even one tab fits beside the button: keep the first one, cut off,
		// rather than an empty bar.
		if (shown.size === 0) shown.add(0);
		this._applyOverflow(items, new Set(items.map((_, i) => i).filter(i => !shown.has(i))), widths);
	}

	/**
	 * Hides the tabs that go to the menu. With an overflow the bar fills its
	 * container and the tabs left in it share the room in proportion to the
	 * width they want, so the bar's edge and the overflow button stay put.
	 */
	private _applyOverflow(items: NLDDTabBarItem[], overflowed: Set<number>, widths: number[]): void {
		const overflowing = overflowed.size > 0;
		this.toggleAttribute('data-overflowing', overflowing);
		items.forEach((item, i) => {
			item.toggleAttribute('data-overflow', overflowed.has(i));
			if (overflowing && widths[i]) item.style.setProperty('--_tab-bar-item-natural-width', String(widths[i]));
			else item.style.removeProperty('--_tab-bar-item-natural-width');
		});
		const next = items.filter((_, i) => overflowed.has(i));
		const changed = next.length !== this._overflowItems.length || next.some((item, i) => item !== this._overflowItems[i]);
		if (changed) {
			this._overflowItems = next;
			if (!this._menuOpen) this._menuItems = next;
			this._syncItems();
		}
	}

	/** @internal A tab picked from the overflow menu. */
	_selectFromOverflow(item: NLDDTabBarItem): void {
		this._activate(item);
	}

	/** @internal The overflow menu opened or closed. */
	_overflowMenuToggled(open: boolean): void {
		this._menuOpen = open;
		if (!open) this._menuItems = this._overflowItems;
	}

	/** Changes width with the text, also when the bar and its parent do not. */
	private get _textMeasure(): Element {
		return this.shadowRoot!.querySelector('.tab-bar__text-measure')!;
	}

	override firstUpdated(): void {
		this._sized.push(this._textMeasure);
		observeSize(this._textMeasure, this);
		this._hasCustomLabel = Boolean(this.accessibleLabel);
		this._syncItems();
	}

	override updated(changedProperties: Map<string, unknown>): void {
		if (
			changedProperties.has('variant') ||
			changedProperties.has('size') ||
			changedProperties.has('navigation') ||
			changedProperties.has('disabled')
		) {
			this._syncItems();
			this._scheduleOverflow();
		}
	}

	private _getItems(): NLDDTabBarItem[] {
		const slot = this.shadowRoot?.querySelector('slot');
		if (!slot) return [];
		return slot
			.assignedElements()
			.filter((el): el is NLDDTabBarItem =>
				el.tagName.toLowerCase() === 'nldd-tab-bar-item'
			);
	}

	private _syncItems(): void {
		const items = this._getItems();
		setState(this, 'link-tabs', items.some((item) => item.href));

		items.forEach(item => {
			item._groupVariant = this.variant;
			item.size = this.size;
			item._navigation = this.navigation;
			item._groupDisabled = this.disabled;
		});

		// Ensure keyboard entry point, among the tabs that are in the bar
		const hasCurrent = items.some(item => item.current);
		const firstItem = items.find(item => !item.hasAttribute('data-overflow')) ?? null;
		items.forEach(item => {
			item._isFallbackFocusable = !hasCurrent && item === firstItem;
		});
	}

	/** Never in updated(): a tab writes its resolved `variant` after its own
	 *  update, and the observer brings that here. */
	private _syncStacked(): void {
		this._stacked = this._getItems().some(item => item._effectiveVariant === 'icon-and-text');
	}

	_onSlotChange(): void {
		// While the parser adds tabs, a slotchange comes per tab; one sync after
		// the parse does for all of them. The overflow is measured after the
		// sync, on tabs that have their size and state.
		if (this._syncPending) return;
		this._syncPending = afterParse(() => {
			this._syncPending = false;
			this._syncItems();
			this._syncStacked();
			this._scheduleOverflow();
		}, this.ownerDocument);
		if (this._syncPending) return;
		this._syncItems();
		this._syncStacked();
		this._scheduleOverflow();
	}

	private _handleItemSelect = (event: CustomEvent): void => {
		event.stopPropagation();
		this._activate(event.detail.item);
	};

	/** Makes a tab current (unless the bar navigates) and fires `tab-change`. */
	private _activate(item: NLDDTabBarItem): void {
		if (this.disabled) return;
		// Navigation tabs are controlled by the consumer (the current tab follows
		// the route), so don't mark one on click — matching the keyboard path, which
		// already skips auto-activation for navigation tabs. A click that doesn't
		// actually navigate (e.g. blocked by a guard) must not leave the tab looking
		// current. Content-switching tabs still self-manage.
		if (!this.navigation) {
			this._getItems().forEach(other => {
				other.current = other === item;
			});
		}
		this.dispatchEvent(new CustomEvent('tab-change', {
			bubbles: true,
			composed: true,
			detail: { item },
		}));
	}

	private _handleKeyDown = (event: KeyboardEvent): void => {
		if (this.disabled) return;
		// The arrows walk the tabs in the bar; the ones in the menu are reached there.
		const items = this._getItems().filter(item => !item.hasAttribute('data-overflow'));
		if (items.length === 0) return;

		const currentIndex = items.findIndex(
			item => item === event.target || item.contains(event.target as Node)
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

		if (newIndex >= 0 && newIndex < items.length) {
			items[newIndex].focus();
			// Auto-activate only for content-switching tabs, not navigation tabs
			if (!this.navigation) {
				items.forEach(item => { item.current = item === items[newIndex]; });
				this.dispatchEvent(new CustomEvent('tab-change', {
					bubbles: true,
					composed: true,
					detail: { item: items[newIndex] },
				}));
			}
		}
	};

	override render() {
		return tabBarTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-tab-bar': NLDDTabBar;
		'nldd-tab-bar-item': NLDDTabBarItem;
	}
}
