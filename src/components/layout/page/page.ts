/**
 * Nederlandse Digitale Dienst Page Component (Lit + TypeScript)
 *
 * A page layout with optional sticky header and footer. Without either, the
 * host is the scroll container and both are in normal flow. A sticky bar stands
 * outside what scrolls, so it stays still when Safari lets the content bounce
 * past its end: .page__scroll takes over scrolling, with the sticky footer
 * below it. A sticky header is absolute over it, padded by the measured header
 * height. That padding freezes once you scroll, so a collapsing bar cannot drag
 * the content up under the cursor.
 *
 * In root-scroll mode (--context-scroll-mode: root, derived upstream by
 * nldd-shell) the page stops owning a scroller: the document scrolls and the
 * sticky header/footer stick against the document, offset by
 * --context-inset-top/bottom. The mode is read on connect/resize and reflected
 * to [data-scroll] so the CSS can branch. The sticky bars bounce with the
 * document there; see nldd-shell to let the page scroll instead.
 *
 * The page passes those insets on to its own content, with its sticky header
 * and footer added: anything sticky inside (an nldd-sidebar-section, a sticky
 * table head) reads --context-inset-top / --context-inset-bottom and clears
 * every bar above and below it without being told a number. The heights are
 * measured, because a top title bar shrinks as you scroll past its anchor. While
 * the page owns the scroller, only its own sticky header counts: the chrome
 * around the page and its sticky footer sit outside that scroller and cover
 * none of its content.
 *
 * ## Landmarks
 * A page carries the landmarks of a document: its header is the banner, its
 * content the main landmark, its footer the contentinfo. A document has one of
 * each, so a page that sits beside another one cannot have them. Such a page
 * renders a section and a plain div instead, which drops all three at once: a
 * header inside sectioning content is no longer a banner. With
 * `accessible-label` that section is a named region, so there is still one
 * landmark to jump to; without a name it is no landmark at all, which beats an
 * unnamed one.
 *
 * `landmarks` says which of the two a page is, and `auto` (the default) reads
 * it off where the page sits:
 * - in an overlay (nldd-sheet, nldd-modal-dialog, nldd-window, nldd-popover) a
 *   region, because the overlay is not the document;
 * - in a pane of nldd-navigation-split-view, nldd-side-by-side-split-view or
 *   nldd-stacked-split-view a region, because those place pages beside each
 *   other;
 * - anywhere else the page, including the `main` slot of an
 *   nldd-bar-split-view, which stacks bars around a single content area.
 *
 * So an app shell has no main until you say which pane holds the primary
 * content, with `landmarks="page"` on that one page. Only the application
 * knows which pane that is. Two pages that both render a main is invalid HTML,
 * and the page says so in development.
 *
 * ## Steps
 * A step deeper in the same surface is a page beside the one it starts from,
 * in the same parent and slot, not a second sheet on top of the first. Give
 * each page an `id` and the deeper one a `parent`, and hide all but one with
 * `hidden`:
 *
 *     <nldd-sheet>
 *         <nldd-page id="opdracht">…</nldd-page>
 *         <nldd-page id="kiezer" parent="opdracht" hidden>…</nldd-page>
 *     </nldd-sheet>
 *
 * A page with `parent` gives the nldd-top-title-bar in its header a back
 * button, also in a split view's pane that hides it otherwise, with the title
 * of that parent page (its title bar's `text`, or else its `accessible-label`),
 * unless the bar has a `back-text` of its own. Which page is in view stays
 * yours: on `back`, read `parent` of the page it comes from, hide that page,
 * show the parent and put focus back on the control that opened the step. Keep
 * the pages in the DOM with `hidden` rather than rendering one at a time, or
 * the step finds no parent to take the title from.
 *
 * @element nldd-page
 * @keywords pagina
 * @related nldd-shell, nldd-window, nldd-sheet
 *
 * @attr {'inherit'|'base'|'tinted'} background - Use a gray background instead of white
 * @attr {boolean} sticky-header - Sticky header
 * @attr {boolean} sticky-footer - Sticky footer
 * @attr {string} accessible-label - Name of the landmark this page is: the region it becomes beside another page, or its main landmark
 * @attr {'auto'|'page'|'region'} landmarks - Whether this page carries the document's landmarks: 'auto' (default) derives it from where the page sits, 'page' keeps banner, main and contentinfo, 'region' drops all three
 * @attr {string} parent - Id of the page beside this one that this page is a step of. The back button of its title bar shows that page
 *
 * @slot header - Header content. Put a `nldd-top-title-bar` straight in this slot, not in a container: the page measures the bar there, so an anchor scrolled to stays clear of it
 * @slot - Main content (scrollable)
 * @slot footer - Footer content
 *
 * @cssprop --context-inset-top - Height of every bar above the content, sticky header included. Read it as `top` of anything sticky inside the page
 * @cssprop --context-inset-bottom - Height of every bar that covers the end of the content: those below the page and its sticky footer while the document scrolls, and none while the page scrolls in its pane. Read it as `bottom` of anything sticky inside the page
 * @cssprop --context-scroller-height - Height of the area the content scrolls in, for sticky content that caps its own height. The height of the page's own scroller while it scrolls in its pane, and `100dvh` while the document scrolls
 */
import { LitElement, PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { SCROLLER_CHANGE_EVENT, addStandaloneScrollLayer, findScrollModeProvider, inOverlay, removeStandaloneScrollLayer, whenScrollModeProviderDefined } from '../../../utilities/scroll-mode-controller.js';
import type { ScrollMode, ScrollModeProvider, StandaloneScrollLayer } from '../../../utilities/scroll-mode-controller.js';
import { pageStyles } from './page.styles.js';
import { pageTemplate } from './page.template.js';
import { setState } from '../../../utilities/element-state.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import type { CompactingBar, NLDDTopTitleBar } from '../../navigation/top-title-bar/top-title-bar.js';

/** What a page measures of its bars and its scroller, before it writes any of it. */
interface PageInsets {
	header: number;
	headerScrolled: number;
	footer: number;
	headerFull: number;
	scroll: number | null;
}

/**
 * Every page in one pass: all of them read, then all of them write. A page per
 * pass reads a layout that the previous page has just made dirty.
 */
function measurePages(pages: NLDDPage[]): void {
	const live = pages.filter((page) => page.isConnected);
	const measured = live.filter((page) => page._insetsReady);
	const insets = measured.map((page) => page._measureInsets());
	measured.forEach((page, i) => page._applyInsets(insets[i]));
	const scroll = live.map((page) => page._readScrollState());
	live.forEach((page, i) => page._applyScrollState(scroll[i]));
}

const insetObserver = sharedResizeObserver<NLDDPage>(measurePages);

/** The first measurement, before the observer's own first report: written
 *  then, the values would resize what it watches inside its own callback. */
const firstMeasurement = new LayoutPass<NLDDPage>(measurePages);

/** Whether an element Tab could land on is one it lands on: an `<a>` without `href` reports a tabIndex of 0. */
function takesTab(element: HTMLElement): boolean {
	if (element.tabIndex < 0 || element.matches(':disabled')) return false;
	if (element.localName === 'a' && !element.hasAttribute('href') && !element.hasAttribute('tabindex')) return false;
	return element.checkVisibility({ visibilityProperty: true });
}

/** Whether what scrolls in a page (all but a sticky header and a sticky footer) holds anything Tab lands on, in light or shadow DOM. */
function holdsFocusable(page: NLDDPage): boolean {
	const walk = (parent: Element | ShadowRoot): boolean => {
		for (const child of parent.children) {
			if (!(child instanceof HTMLElement) || child.hidden || child.inert) continue;
			if (parent === page && ((page.stickyHeader && child.slot === 'header') || (page.stickyFooter && child.slot === 'footer'))) continue;
			if (takesTab(child)) return true;
			if (child.shadowRoot && walk(child.shadowRoot)) return true;
			if (walk(child)) return true;
		}
		return false;
	};
	return walk(page);
}

/** How far one line of a wheel that counts lines goes, one arrow key, and
 *  what part of the view a page key goes: about as browsers do it. */
const WHEEL_LINE = 16;
const KEY_LINE = 40;
const KEY_PAGE = 0.875;

/** Whether `element` scrolls and has room left in the direction of `delta`. */
function canScroll(element: Element, delta: number): boolean {
	const room = element.scrollHeight - element.clientHeight;
	if (room < 1 || !/auto|scroll/.test(getComputedStyle(element).overflowY)) return false;
	return delta < 0 ? element.scrollTop > 0 : element.scrollTop < room - 1;
}

type Landmarks = 'auto' | 'page' | 'region';

/** An overlay is a document of its own, so the page inside it is not the page. */
const OVERLAYS = ['nldd-sheet', 'nldd-modal-dialog', 'nldd-window', 'nldd-popover'];

/** Split views that place pages beside each other; a bar split view does not. */
const PANED_SPLIT_VIEWS = [
	'nldd-navigation-split-view',
	'nldd-side-by-side-split-view',
	'nldd-stacked-split-view',
];

/** Every connected page, so one can see whether another already holds the main. */
const _connectedPages = new Set<NLDDPage>();

@customElement('nldd-page')
export class NLDDPage extends LitElement implements StandaloneScrollLayer {
	static override styles = pageStyles;

	@property({ reflect: true, converter: reflectNonDefault<'inherit' | 'base' | 'tinted'>('inherit') })
	background: 'inherit' | 'base' | 'tinted' = 'inherit';

	@property({ type: Boolean, reflect: true, attribute: 'sticky-header' })
	stickyHeader = false;

	@property({ type: Boolean, reflect: true, attribute: 'sticky-footer' })
	stickyFooter = false;

	@property({ type: String, attribute: 'accessible-label' })
	accessibleLabel = '';

	@property({ reflect: true, converter: reflectNonDefault<Landmarks>('auto') })
	landmarks: Landmarks = 'auto';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	parent = '';

	@state()
	_scrolled = false;

	/** Scrolled to the end, so nothing runs on under the sticky footer and its
	 *  fade has nothing to fade. @internal */
	@state()
	_atEnd = true;

	/** What `landmarks="auto"` reads off the page's surroundings. */
	@state()
	private _derived: 'page' | 'region' = 'page';
	private _renderedRegion: boolean | null = null;

	/** True when this page renders a section instead of the document landmarks. @internal */
	get _isRegion(): boolean {
		return this.landmarks === 'auto' ? this._derived === 'region' : this.landmarks === 'region';
	}

	/**
	 * Reads whether this page sits somewhere that already has a page: inside an
	 * overlay, or in a pane beside other panes. The first of those an ancestor
	 * matches decides, so a page in a sheet inside a pane is a region for the
	 * sheet's sake.
	 */
	private _deriveLandmarks(): void {
		for (let el = this.parentElement; el; el = el.parentElement) {
			const tag = el.localName;
			if (OVERLAYS.includes(tag) || PANED_SPLIT_VIEWS.includes(tag)) {
				this._derived = 'region';
				return;
			}
		}
		this._derived = 'page';
	}

	/**
	 * A document has one main, and two pages claiming it is invalid HTML that
	 * nothing on screen gives away. Hidden pages count: a pane that is collapsed
	 * at this window width is the same markup at another. Only the page that
	 * arrived later is the second, so one mistake is one fact.
	 */
	private _syncSecondMain(): void {
		if (!import.meta.env?.DEV) return;
		const [, ...rest] = [..._connectedPages].filter((page) => !page._isRegion);
		setState(this, 'second-main', rest.includes(this));
	}

	private _scrollMode: 'nested' | 'root' = 'nested';
	private _scrollTarget: EventTarget | null = null;
	private _scrollProvider: ScrollModeProvider | null = null;
	private _inOverlay = false;
	/** @internal Whether the bars are observed, and so can be measured. */
	_insetsReady = false;
	private _headerFullHeight = 0;
	/** Whether that height is of a header scrolled past, which can be compact. */
	private _headerMeasuredScrolled = false;
	private _mainSlot: HTMLSlotElement | null = null;
	/** Watches the main children for a `grow` or `hidden` set after they were
	 *  slotted, since that changes which section grows. */
	private _mainAttrObserver: MutationObserver | null = null;
	/** Whether the scroll listener and observer are wired, for the first read. */
	private _scrollConfigured = false;

	private get _isRoot(): boolean {
		return this._scrollMode === 'root';
	}

	/** @internal Whether .page__scroll is the scroller in nested mode, rather
	 *  than the host. It follows a sticky bar only with the update, so until
	 *  then `scrollTarget` is what still scrolls. */
	_scrollsInside = false;

	get scrollTarget(): HTMLElement {
		if (this._isRoot) return (document.scrollingElement ?? document.documentElement) as HTMLElement;
		return this._scrollsInside ? (this._scrollEl ?? this) : this;
	}

	/**
	 * The target to attach scroll LISTENERS to for this page's scrolling. In root
	 * mode the document is the scroller and its scroll event fires on `window`
	 * (a listener on `document.scrollingElement` would never fire), so this differs
	 * from `scrollTarget` (which is for reading scrollTop). In nested mode the two
	 * are the same. Components that react to this page's scroll (e.g.
	 * nldd-top-title-bar's collapse-anchor) must listen here and measure position
	 * against the viewport.
	 * @internal
	 */
	get scrollEventTarget(): EventTarget {
		if (this._isRoot) return window;
		return this._scrollsInside ? (this._scrollEl ?? this) : this;
	}

	private get _headerEl(): HTMLElement | null {
		return this.shadowRoot?.querySelector('.page__header') ?? null;
	}

	private get _scrollEl(): HTMLElement | null {
		return this.shadowRoot?.querySelector('.page__scroll') ?? null;
	}

	private get _footerEl(): HTMLElement | null {
		return this.shadowRoot?.querySelector('.page__footer') ?? null;
	}

	override connectedCallback() {
		super.connectedCallback();
		this._deriveLandmarks();
		_connectedPages.add(this);
		// Inline on the light-DOM host: a container name belongs to the tree it
		// is set in, so a :host rule's name is not found by a query in a
		// section's own shadow root (Safari holds to that, Chromium does not).
		// Content follows layout-container in any surface; only the page
		// sections query page-container, so no container between them counts.
		this.style.containerType = 'inline-size';
		this.style.containerName = 'layout-container page-container';
		this._inOverlay = inOverlay(this);
		this._scrollProvider = findScrollModeProvider(this);
		if (this._scrollProvider) {
			// Push-driven inside a shell: it pushes the authoritative mode on
			// register (and on every change), so the page never self-reads the var.
			// A stale getComputedStyle read while re-mounting on navigation
			// otherwise stuck the page in nested mode (clipped, footer not sticky
			// against the viewport) until a resize.
			this._scrollProvider.registerScrollConsumer(this);
			if (this.hasUpdated) this._configureScroll();
		} else {
			// Stand-alone (docs): the scroll mode flips at a media-query breakpoint,
			// so read the inherited var and re-read on resize. The first read waits
			// for the first render, which has the elements it wires up.
			if (this.hasUpdated) {
				this._scrollConfigured = false;
				addStandaloneScrollLayer(this, this.ownerDocument);
			}
			whenScrollModeProviderDefined(this, this._adoptScrollProvider);
		}
		// Moved in the DOM: `firstUpdated` does not come again, and
		// `disconnectedCallback` took this listener and observer down.
		if (this.hasUpdated) {
			this._setupMainSlotListener();
			this._watchSteps();
		}
	}

	/** Switches from stand-alone to push once a shell (or sheet, or modal
	 *  dialog) that was not yet defined when this page connected, is. */
	private _adoptScrollProvider = (provider: ScrollModeProvider): void => {
		if (this._scrollProvider) return;
		removeStandaloneScrollLayer(this);
		this._scrollProvider = provider;
		provider.registerScrollConsumer(this);
		if (this.hasUpdated) this._configureScroll();
	};

	override disconnectedCallback() {
		super.disconnectedCallback();
		_connectedPages.delete(this);
		firstMeasurement.cancel(this);
		removeStandaloneScrollLayer(this);
		this._scrollProvider?.unregisterScrollConsumer(this);
		this._scrollProvider = null;
		this._teardownScrollListener();
		this._teardownInsetObserver();
		this._teardownMainSlotListener();
		this._stepObserver?.disconnect();
		this._stepObserver = null;
	}

	override firstUpdated() {
		// With a provider the mode was already pushed on register (see
		// connectedCallback); only a stand-alone page self-reads the inherited var.
		if (this._scrollProvider) this._configureScroll();
		else addStandaloneScrollLayer(this, this.ownerDocument);
		this._setupMainSlotListener();
		this._watchSteps();
	}

	/** What scrolled before the bars change place, and how far. */
	private _left: { scroller: HTMLElement; top: number } | null = null;

	override willUpdate(changed: PropertyValues) {
		const redrawn = changed.has('stickyHeader') || changed.has('stickyFooter') || this._renderedRegion !== this._isRegion;
		// Another element scrolls from here on, and WebKit takes the document to
		// the top when a slot moves.
		if (this.hasUpdated && redrawn) this._left = { scroller: this.scrollTarget, top: this.scrollTarget.scrollTop };
		this._scrollsInside = this.stickyHeader || this.stickyFooter;
	}

	private _restoreScroll(): void {
		if (!this._left) return;
		const { scroller, top } = this._left;
		this._left = null;
		// The room for the header first: written later it would move the content.
		const header = this._headerEl;
		if (header) this._publish('--_page-header-full-height', `${this._measureHeaderFullHeight(header)}px`);
		// The same one keeps its place, or goes on with a smooth scroll that this
		// would stop, unless it was taken to the top.
		const target = this.scrollTarget;
		if (target === scroller ? target.scrollTop === 0 && top > 0 : target.scrollTop !== top) target.scrollTo({ top, behavior: 'instant' });
	}

	override updated(changed: PropertyValues) {
		// A switch between page and region renders new chrome, so the observer
		// and listeners still hold the old elements.
		const retagged = this._renderedRegion !== null && this._renderedRegion !== this._isRegion;
		this._renderedRegion = this._isRegion;
		if (retagged) this._setupMainSlotListener();
		if (changed.has('stickyHeader') || changed.has('stickyFooter') || (retagged && this._scrollConfigured)) {
			// The header stays as it is when only the footer changes, and scrolled
			// down it can be compact.
			this._configureScroll({ keepsHeader: !changed.has('stickyHeader') && !retagged });
		}
		this._restoreScroll();
		this._syncSecondMain();
		if (changed.has('parent')) this._watchSteps();
		// Not reflected, so the observer of a step does not see it change.
		if (changed.has('accessibleLabel') && this.id) {
			for (const page of this._siblingPages) if (page.parent === this.id) page._syncBackText();
		}
	}

	/** Watches the pages beside a step, so its back button follows the title of
	 *  its parent page and a title bar added later. */
	private _stepObserver: MutationObserver | null = null;

	/** @internal The pages beside this one: same parent, same slot. */
	get _siblingPages(): NLDDPage[] {
		const parent = this.parentElement;
		if (!parent) return [this];
		return [...parent.children].filter((el): el is NLDDPage => el instanceof NLDDPage && el.slot === this.slot);
	}

	/** @internal The page `parent` names, among the pages beside this one. */
	get _parentPage(): NLDDPage | null {
		if (!this.parent) return null;
		return this._siblingPages.find((page) => page !== this && page.id === this.parent) ?? null;
	}

	/** @internal The nldd-top-title-bar in this page's header. */
	get _titleBar(): NLDDTopTitleBar | null {
		const header = this.querySelector<HTMLElement>(':scope > [slot="header"]');
		if (!header) return null;
		if (header.localName === 'nldd-top-title-bar') return header as NLDDTopTitleBar;
		return header.querySelector('nldd-top-title-bar');
	}

	/** @internal What this page is called: its title bar's text, or else its
	 *  label. The attribute first, which is there before the bar is upgraded. */
	get _title(): string {
		const bar = this._titleBar;
		return bar?.getAttribute('text') || bar?.text || this.accessibleLabel;
	}

	/**
	 * Hands the parent page's title to the title bar, which shows it when it has
	 * no `back-text` of its own.
	 * @internal
	 */
	_syncBackText(): void {
		const bar = this._titleBar;
		if (bar) bar._parentPageText = this._parentPage?._title ?? '';
	}

	private _watchSteps(): void {
		this._stepObserver?.disconnect();
		this._stepObserver = null;
		this._syncBackText();
		const container = this.parentElement;
		if (!this.parent || !container) return;
		const observer = new MutationObserver(() => {
			this._syncBackText();
			observe();
		});
		// The pages beside this one, their headers and the title bars in those.
		// Observing a node again replaces its options, so a rerun adds what is new.
		const observe = () => {
			observer.observe(container, { childList: true, subtree: false, attributes: true, attributeFilter: ['id', 'hidden', 'slot'] });
			for (const page of this._siblingPages) {
				observer.observe(page, { childList: true, attributes: true, attributeFilter: ['id', 'hidden', 'slot', 'accessible-label'] });
				for (const header of page.querySelectorAll(':scope > [slot="header"]')) {
					observer.observe(header, { childList: true, subtree: true, attributes: true, attributeFilter: ['text'] });
				}
			}
		};
		this._stepObserver = observer;
		observe();
	}

	/**
	 * ScrollModeConsumer: nldd-shell pushes the derived mode here. Called with
	 * no argument (resize / no shell) it re-reads the inherited var. @internal
	 */
	readScrollMode(mode?: ScrollMode): void {
		if (this._readScrollMode(mode) || !this._scrollConfigured) this._configureScroll();
	}

	// Apply the scroll mode; returns true when it changed so callers can
	// reconfigure. With an explicit mode (shell's push) it is applied directly
	// — race-free, unlike a getComputedStyle read mid-propagation. Otherwise the
	// inherited --context-scroll-mode is read (anything but 'root' means nested).
	/** @internal */
	_readScrollMode(mode?: ScrollMode): boolean {
		const next: ScrollMode = this._inOverlay ? 'nested' : mode ?? this.inheritedScrollMode();
		if (next === this._scrollMode) return false;
		this._scrollMode = next;
		this.dataset.scroll = next;
		return true;
	}

	/** @internal The mode the CSS hands down; a style read. */
	inheritedScrollMode(): ScrollMode {
		return getComputedStyle(this).getPropertyValue('--context-scroll-mode').trim() === 'root' ? 'root' : 'nested';
	}

	/** @internal (Re)wires the scroll listener and inset observer for the current mode. */
	_configureScroll({ keepsHeader = false } = {}) {
		this._scrollConfigured = true;
		this._teardownScrollListener();
		this._setupScrollListener();
		if (!keepsHeader) this._headerFullHeight = 0;
		this._setupInsetObserver();
		// The scroll state is read in the first measurement, with the other pages.
		firstMeasurement.schedule(this, this.ownerDocument);
	}

	/**
	 * Publishes the page's own sticky bars as insets, so sticky content inside
	 * the page knows how far to clear.
	 *
	 * Measured rather than assumed: a top title bar shrinks as you scroll past
	 * its anchor, and a consumer that had written the number down would be wrong
	 * from that moment on. A bar that is not sticky scrolls away and adds
	 * nothing, so it stays at zero.
	 *
	 * It also measures the padding the scroll wrapper reserves for an absolute
	 * sticky header. One observer owns both, because two of them writing styles
	 * that resize what the other watches is what leaves ResizeObserver
	 * notifications undelivered.
	 *
	 * The observer is shared by every page, and the first measurement is one
	 * pass for every page that renders in the same tick; see measurePages.
	 */
	private _setupInsetObserver() {
		this._teardownInsetObserver();
		const header = this._headerEl;
		const footer = this._footerEl;
		if (!header || !footer) return;
		this._insetsReady = true;
		insetObserver.observe(header, this);
		insetObserver.observe(footer, this);
		if (this._scrollEl) insetObserver.observe(this._scrollEl, this);
		const main = this.shadowRoot?.querySelector('.page__main');
		if (main) insetObserver.observe(main, this);
	}

	/** @internal Reads the bars and the scroller; writes nothing. */
	_measureInsets(): PageInsets {
		const header = this._headerEl!;
		return {
			header: this.stickyHeader ? header.offsetHeight : 0,
			headerScrolled: this.stickyHeader ? header.offsetHeight + this._measureBarGrowth() : 0,
			footer: this.stickyFooter ? this._footerEl!.offsetHeight : 0,
			headerFull: this._measureHeaderFullHeight(header),
			// How tall the scroller actually is. Sticky content inside it caps its
			// height on what it can see, and while the page owns the scroller that
			// is not the viewport: the chrome around the page eats into it. In root
			// mode the document scrolls, so nothing is published and 100dvh stands.
			scroll: this._isRoot ? null : this._scrollEl?.clientHeight ?? 0,
		};
	}

	/** @internal */
	_applyInsets(insets: PageInsets): void {
		this._publish('--_page-header-height', `${insets.header}px`);
		this._publish('--_page-header-scrolled-height', `${insets.headerScrolled}px`);
		this._publish('--_page-footer-height', `${insets.footer}px`);
		this._publish('--_page-header-full-height', `${insets.headerFull}px`);
		if (insets.scroll === null) this.style.removeProperty('--_page-scroll-height');
		else this._publish('--_page-scroll-height', `${insets.scroll}px`);
	}

	/**
	 * @internal Content that grows or shrinks moves the end without a scroll
	 * event. And a scroller that holds nothing to focus cannot be scrolled with
	 * the keyboard in Safari and Firefox, where Tab never lands in it. It takes a
	 * tab stop of its own then, and only then: with a link or a field in it, Tab
	 * already gets there and the arrow keys scroll. Without a sticky bar the
	 * host is the scroller, so the host takes it, and gives back only its own.
	 */
	_readScrollState(): { focusable: boolean } {
		// Read phase: _onScroll reads the scroller and sets reactive state, which
		// Lit renders later. Keep DOM writes out of here.
		this._onScroll();
		const scroller = this._scrollsInside ? this._scrollEl : this;
		const scrolls = !!scroller && !this._isRoot && scroller.scrollHeight > scroller.clientHeight;
		return { focusable: scrolls && !holdsFocusable(this) };
	}

	/** Whether the host's tabindex is the tab stop this page gave itself. */
	private _hostTabStop = false;

	/** @internal */
	_applyScrollState({ focusable }: { focusable: boolean }): void {
		const inner = this._scrollEl;
		const onHost = focusable && !this._scrollsInside;
		if (inner) {
			if (focusable && this._scrollsInside) inner.setAttribute('tabindex', '0');
			else inner.removeAttribute('tabindex');
		}
		if (onHost && !this.hasAttribute('tabindex')) {
			this.setAttribute('tabindex', '0');
			this._hostTabStop = true;
		} else if (!onHost && this._hostTabStop) {
			this.removeAttribute('tabindex');
			this._hostTabStop = false;
		}
	}

	private _teardownInsetObserver() {
		this._insetsReady = false;
		insetObserver.unobserveAll(this);
	}

	/**
	 * Writes a published variable only when it changes. These values size the
	 * elements the observer watches, so a rewrite feeds the callback its own
	 * next notification, which is what Chromium reports as "ResizeObserver
	 * loop completed with undelivered notifications".
	 */
	private _publish(name: string, value: string) {
		if (this.style.getPropertyValue(name) === value) return;
		this.style.setProperty(name, value);
	}

	/**
	 * How much a top title bar in the header still grows once it turns compact.
	 * An anchor or a focused field lies past the bar's collapse anchor, so by the
	 * time it is scrolled into view the bar is compact: the scroll padding takes
	 * that height up front, or the bar grows over what was just scrolled to.
	 * A bar belongs straight in the header slot, so only those are measured.
	 */
	private _measureBarGrowth(): number {
		let growth = 0;
		for (const el of this.querySelectorAll<HTMLElement & Partial<CompactingBar>>(':scope > [slot="header"]')) {
			if (el._compactHeight === undefined) continue;
			growth += Math.max(0, el._compactHeight - el.offsetHeight);
		}
		return growth;
	}

	/**
	 * The header at its full height: the last measurement taken at scroll top,
	 * or without one the height it has now, until the page is back at the top.
	 * A top title bar shrinks as you pass its anchor, and the space reserved for
	 * it must not shrink along, or the content it starts under is dragged up
	 * from under the cursor. Which mode reserves that space is the CSS's call.
	 */
	private _measureHeaderFullHeight(header: HTMLElement): number {
		if (!this.stickyHeader) return 0;
		// A page that lays nothing out, such as in a closed sheet, reads 0 at
		// scroll top. Kept, that 0 stays when the sheet opens scrolled.
		if (header.getClientRects().length === 0) return this._headerFullHeight;
		const scrolled = this.scrollTarget.scrollTop > 0;
		if (!scrolled || !this._headerFullHeight) {
			this._headerFullHeight = header.offsetHeight;
			this._headerMeasuredScrolled = scrolled;
		}
		return this._headerFullHeight;
	}

	private _setupScrollListener() {
		// Root mode scrolls the document (listen on window); nested mode scrolls
		// the host, or .page__scroll with a sticky bar. See scrollEventTarget.
		const target = this.scrollEventTarget;
		target.addEventListener('scroll', this._onScroll, { passive: true });
		this._scrollTarget = target;
		if (target === this._announcedTarget) return;
		this._announcedTarget = target;
		this.dispatchEvent(new Event(SCROLLER_CHANGE_EVENT));
	}

	/** The scroller a title bar in the page was last told of. */
	private _announcedTarget: EventTarget | null = null;

	/** Whether the footer stands outside what scrolls. */
	private get _footerStandsApart(): boolean {
		return this.stickyFooter && !this._isRoot;
	}

	/** @internal A sticky footer stands outside what scrolls, but the reader who
	 *  scrolls over it means the page. What scrolls in the footer itself, such as
	 *  a long text in a field, goes first. */
	_handleFooterWheel = (event: WheelEvent): void => {
		if (!this._footerStandsApart || event.defaultPrevented || event.ctrlKey || !event.deltaY) return;
		for (const node of event.composedPath()) {
			if (node === event.currentTarget) break;
			if (node instanceof Element && canScroll(node, event.deltaY)) return;
		}
		const scroller = this.scrollTarget;
		const unit = [1, WHEEL_LINE, scroller.clientHeight][event.deltaMode];
		const before = scroller.scrollTop;
		scroller.scrollBy({ top: event.deltaY * unit, behavior: 'instant' });
		if (scroller.scrollTop !== before) event.preventDefault();
	};

	/** @internal The same for a scroll key that nothing in the footer takes. */
	_handleFooterKeydown = (event: KeyboardEvent): void => {
		if (!this._footerStandsApart || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		const target = event.composedPath()[0];
		if (!(target instanceof HTMLElement) || target.isContentEditable || target.matches('input, textarea, select, audio, video')) return;
		const scroller = this.scrollTarget;
		const page = scroller.clientHeight * KEY_PAGE;
		const tops: Record<string, number> = {
			ArrowUp: scroller.scrollTop - KEY_LINE,
			ArrowDown: scroller.scrollTop + KEY_LINE,
			PageUp: scroller.scrollTop - page,
			PageDown: scroller.scrollTop + page,
			Home: 0,
			End: scroller.scrollHeight,
		};
		if (!(event.key in tops)) return;
		event.preventDefault();
		const still = event.repeat || matchMedia('(prefers-reduced-motion: reduce)').matches;
		scroller.scrollTo({ top: tops[event.key], behavior: still ? 'instant' : 'smooth' });
	};

	private _teardownScrollListener() {
		if (this._scrollTarget) {
			this._scrollTarget.removeEventListener('scroll', this._onScroll);
			this._scrollTarget = null;
		}
	}

	// Runs in the read phase of the measurement too (_readScrollState): it
	// reads and sets state, and writes nothing to the DOM itself.
	private _onScroll = (event?: Event) => {
		if (this._isRoot) {
			const root = document.documentElement;
			this._scrolled = window.scrollY > 0;
			this._atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 1;
			return;
		}
		const scroller = (this._scrollsInside ? this._scrollEl : this) as HTMLElement | null;
		this._scrolled = (scroller?.scrollTop ?? 0) > 0;
		if (event && !this._scrolled && this._headerMeasuredScrolled) firstMeasurement.schedule(this, this.ownerDocument);
		this._atEnd = !scroller || scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
	};

	// Mark the section that takes the remaining height with `data-growing`: the
	// visible main-slot children with `grow`, or the last one when none has it.
	// A data attribute rather than a class, since a framework's class binding
	// rewrites `class` and would wipe it, and not `grow` itself, which is the
	// author's to set. Same shape as nldd-list's _updateItems().
	private _setupMainSlotListener() {
		this._teardownMainSlotListener();
		const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])') ?? null;
		this._mainSlot = slot;
		if (!slot) return;
		slot.addEventListener('slotchange', this._updateMainItems);
		this._mainAttrObserver = new MutationObserver((records) => {
			if (records.some(record => record.target.parentElement === this)) this._updateMainItems();
		});
		this._mainAttrObserver.observe(this, { attributes: true, attributeFilter: ['grow', 'hidden'], subtree: true });
		this._updateMainItems();
	}

	private _teardownMainSlotListener() {
		if (this._mainSlot) {
			this._mainSlot.removeEventListener('slotchange', this._updateMainItems);
			this._mainSlot = null;
		}
		this._mainAttrObserver?.disconnect();
		this._mainAttrObserver = null;
	}

	private _updateMainItems = () => {
		const slot = this._mainSlot;
		if (!slot) return;
		const items = slot.assignedElements() as HTMLElement[];
		const visible = items.filter(el => !el.hasAttribute('hidden'));
		const chosen = visible.filter(el => el.hasAttribute('grow'));
		const growing = chosen.length > 0 ? chosen : visible.slice(-1);
		items.forEach(el => el.toggleAttribute('data-growing', growing.includes(el)));
	};

	override render() {
		return pageTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-page': NLDDPage;
	}
}
