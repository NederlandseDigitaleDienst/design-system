/**
 * Nederlandse Digitale Dienst Top Title Bar Component (Lit + TypeScript)
 *
 * A toolbar for page and container headings with optional navigation and action buttons.
 *
 * The component has two states:
 * - Default: the back button shows the previous page title as a text button
 * - Compact (class `is-compact`): the back button is an icon button, a divider and the
 *   toolbar title are visible
 *
 * When `collapse-anchor` is set, the `is-compact` class is automatically applied
 * as soon as the top of the anchor element reaches this bar's own top edge (the
 * sticky header line). Measuring the bar rather than the page keeps it correct in
 * both nested and root scroll modes; it also re-points at the live scroll target
 * when the page switches mode.
 *
 * Without `collapse-anchor` the bar takes a static state: compact when `text`
 * is set (so the title shows in the title-group), non-compact otherwise (so
 * the `back-text` button stays visible).
 *
 * An anchored bar hides its own title from assistive technology. The anchor is
 * the heading the title swaps in for, so both carry the same words: once you
 * scroll past the heading, a screen reader would otherwise find the same title
 * twice. Sighted readers see one at a time, and this makes that true for
 * everyone. Anchor at the heading, then, and not at some other element that
 * happens to sit at the right height: the bar hands its title over to it.
 * An `nldd-title` anchor without a `heading-level` gets the bar's own, so the
 * title it takes over is a heading of the same level. An anchor that is no
 * heading at all, and holds none, would leave the page without one: the bar
 * then keeps its own title for assistive technology and warns in development.
 *
 * A click or tap on the title of an anchored bar scrolls its page back to the
 * top. It is a shortcut for pointer and touch: the title is hidden from
 * assistive technology there, and a keyboard has Home. A bar that keeps its own
 * title for assistive technology does not have it.
 *
 * The title stays on one line and is cut off with an ellipsis when it does not
 * fit, which on a narrow screen or at 400% zoom is soon. The bar is therefore
 * not the place for the full title: put that in an `nldd-title` at the top of
 * the content, which wraps and always fits, and point `collapse-anchor` at it.
 * A bar without an anchor holds the only copy of its title, so keep that one to
 * a word or two.
 *
 * @element nldd-top-title-bar
 * @keywords app bar, title bar, titelbalk
 * @related nldd-top-navigation-bar
 *
 * @attr {string} text - Title of the bar, rendered as the heading in the title group. One line, cut off with an ellipsis when it does not fit; see above for a title that can run long.
 * @attr {string} supporting-text - Text under the title.
 * @attr {1|2|3|4|5|6} heading-level - Heading level of the title: 1–6 (default: 1). Lower it where the bar is not the top of the page, such as a pane beside content that already has its h1.
 * @attr {string} back-text - Text of the back button and its accessible name. Empty hides the back button (and the divider), except in the header of an nldd-page with `parent`: the bar then takes the title of that parent page.
 * @attr {string} back-href - URL for the back button; renders a link and suppresses the `back` event.
 * @attr {boolean} back-in-pane - The back button goes to an earlier page in the same pane of an nldd-navigation-split-view, such as from a person to the address book they came from. The split view then leaves the button in view. Without it, the button is taken to lead to the pane before this one, and is hidden while that pane is in view.
 * @attr {string} dismiss-text - Text of the dismiss button. Empty hides that button.
 * @attr {string} collapse-anchor - Id of the element whose top edge triggers the compact state on scroll. Without it the state is static (see above).
 *
 * @slot toolbar - Optional buttons to the left of the dismiss button
 *
 * @fires back - Fired when the back button is clicked (not fired when back-href is set). It bubbles and is composed, so an ancestor hears it too, which is how nldd-navigation-split-view lets a consumer catch the back of any pane in one place. Listen in one place then: bound to both this bar and an ancestor, a single press runs the handler twice.
 * @fires dismiss - Fired when the dismiss button is clicked. Bubbles and is composed, with the same caveat as `back`.
 */

import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/attribute-reflect.js';
import { topTitleBarStyles } from './top-title-bar.styles.js';
import { topTitleBarTemplate } from './top-title-bar.template.js';
import type { NLDDPage } from '../../layout/page/page.js';
import { setState } from '../../../utilities/element-state.js';
import { LayoutPass, sharedResizeObserver } from '../../../utilities/layout-pass.js';
import { SCROLLER_CHANGE_EVENT } from '../../../utilities/scroll-mode-controller.js';

/**
 * Every bar that has to check its anchor measures in one pass, and only then
 * toggles: a bar that measures after another one toggled lays out the page
 * again, once per bar.
 */
function checkAnchors(bars: NLDDTopTitleBar[]): void {
	const changes = bars.map((bar) => bar._measureChange());
	bars.forEach((bar, i) => bar._applyChange(changes[i]));
}

const anchorPass = new LayoutPass<NLDDTopTitleBar>(checkAnchors);
const anchorObserver = sharedResizeObserver<NLDDTopTitleBar>(checkAnchors);

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * What nldd-page reads from a bar in its header: the height the bar takes once
 * compact. Shared as a type, so renaming it breaks the page's type check.
 */
export interface CompactingBar {
	readonly _compactHeight: number | undefined;
}

interface CompactChange {
	compact: boolean;
	/** How much higher the bar gets, in px. */
	growth: number;
}

@customElement('nldd-top-title-bar')
export class NLDDTopTitleBar extends LitElement implements CompactingBar {
	static override styles = topTitleBarStyles;

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ reflect: true, attribute: 'supporting-text', converter: reflectNonDefault<string>('') })
	supportingText = '';

	@property({ reflect: true, attribute: 'heading-level', converter: reflectNonDefault<HeadingLevel>(1) })
	headingLevel: HeadingLevel = 1;

	@property({ reflect: true, attribute: 'back-text', converter: reflectNonDefault<string>('') })
	backText = '';

	@property({ type: String, attribute: 'back-href' })
	backHref = '';

	@property({ type: Boolean, reflect: true, attribute: 'back-in-pane' })
	backInPane = false;

	@property({ reflect: true, attribute: 'dismiss-text', converter: reflectNonDefault<string>('') })
	dismissText = '';

	@property({ type: String, attribute: 'collapse-anchor' })
	collapseAnchor = '';

	/**
	 * @internal The height the bar takes once compact, also while it is not:
	 * nldd-page reserves it in its scroll padding. Undefined without
	 * `collapse-anchor`, when the bar keeps one state.
	 */
	get _compactHeight(): number | undefined {
		if (!this.collapseAnchor) return undefined;
		const group = this.shadowRoot?.querySelector('.top-title-bar__title-group');
		if (!group) return undefined;
		const style = getComputedStyle(group);
		return parseFloat(style.marginTop) + parseFloat(style.minHeight);
	}

	@state()
	_hasToolbarItems = false;

	/** @internal The title of the page this bar's page goes back to, set by an
	 *  nldd-page with `parent`. A `back-text` of the consumer wins. */
	@state()
	_parentPageText = '';

	/** @internal The text the back button shows: `back-text`, or else the
	 *  title of the parent page. */
	get _backText(): string {
		return this.backText || this._parentPageText;
	}

	private _pageElement: Element | null = null;

	/** Reactive: the title group hides from assistive software once the anchor is
	 *  really there, not the moment someone types an id. A typo would otherwise
	 *  leave the page without an accessible title at all, and nothing on screen
	 *  would say so. */
	@state()
	private _anchorElement: Element | null = null;
	private _activeScrollTarget: EventTarget | null = null;
	private _scrollTargetStyleObserver: MutationObserver | null = null;
	private _anchorAppearObserver: MutationObserver | null = null;
	private _boundOnScroll = this._onScroll.bind(this);
	private _pageWait = 0;

	override connectedCallback(): void {
		super.connectedCallback();
		this._connectPage();
		this._connectAnchor();
		this._updateAutoCompact();
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		this._teardownAnchor();
	}

	override willUpdate(changed: Map<string, unknown>): void {
		super.willUpdate(changed);
		// Not in updated(): the anchor is reactive, so connecting it there
		// schedules a second update (Lit's change-in-update warning).
		if (changed.has('collapseAnchor')) {
			this._teardownAnchor();
			if (this.collapseAnchor) {
				this._connectAnchor();
			}
			this._updateAutoCompact();
		} else if (changed.has('text')) {
			this._updateAutoCompact();
		}
	}

	override updated(changed: Map<string, unknown>): void {
		if (changed.has('_anchorElement') || (changed.has('headingLevel') && this._gaveHeadingLevel)) {
			this._syncAnchorHeading();
		}
	}

	// Without a scroll anchor the bar can't toggle compact state on scroll,
	// so we settle on a static state. With a `text` value we auto-compact
	// (so the title shows in the title-group); without `text` we stay
	// non-compact so the `back-text` button is visible. With an anchor the
	// scroll listener owns the class — this method is a no-op.
	private _updateAutoCompact(): void {
		if (this.collapseAnchor) return;
		this.classList.toggle('is-compact', Boolean(this.text));
	}

	private _connectPage(): void {
		let el: Element | null = this;
		while (el) {
			if (el.tagName.toLowerCase() === 'nldd-page') {
				this._pageElement = el;
				return;
			}
			// Traverse up, piercing shadow DOM boundaries via getRootNode().host
			el = el.parentElement ?? (
				el.getRootNode() instanceof ShadowRoot
					? (el.getRootNode() as ShadowRoot).host
					: null
			);
		}
	}

	/** @internal */
	get _hasAnchor(): boolean {
		return this._anchorElement !== null;
	}

	/** Whether the anchor takes over the title as a heading, so the bar's own
	 *  copy can go. See the class description. */
	get _hidesTitle(): boolean {
		const anchor = this._anchorElement;
		if (!anchor) return false;
		const heading = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
		return anchor.localName === 'nldd-title'
			|| anchor.matches(heading)
			|| anchor.querySelector(heading) !== null;
	}

	/** Hands the bar's heading level to an nldd-title anchor that has none, and
	 *  states whether the anchor is no heading. */
	private _syncAnchorHeading(): void {
		const anchor = this._anchorElement;
		if (!anchor) return;
		if (anchor.localName === 'nldd-title') {
			if (!anchor.hasAttribute('heading-level') || this._gaveHeadingLevel) {
				anchor.setAttribute('heading-level', String(this.headingLevel));
				this._gaveHeadingLevel = true;
			}
			setState(this, 'anchor-not-heading', false);
			return;
		}
		setState(this, 'anchor-not-heading', !this._hidesTitle);
	}

	private _gaveHeadingLevel = false;

	private _connectAnchor(): void {
		if (!this.collapseAnchor) {
			setState(this, 'no-anchor', false);
			return;
		}

		const root = this.getRootNode() as Document | ShadowRoot;
		this._anchorElement = (root as Document).getElementById?.(this.collapseAnchor)
			?? root.querySelector(`#${this.collapseAnchor}`);

		setState(this, 'no-anchor', !this._anchorElement);
		if (!this._anchorElement) {
			this._waitForAnchor(root);
			return;
		}

		// Loaded on its own, the bar can upgrade before its nldd-page, which has
		// no scroll target yet. Wire up once the page is defined.
		if (this._pageElement && !this._pageElement.matches(':defined')) {
			const wait = ++this._pageWait;
			customElements.whenDefined('nldd-page').then(() => {
				if (wait === this._pageWait && this.isConnected) this._connectAnchor();
			});
			return;
		}

		this._wireScrollTarget();

		// The page has another scroller once it has rendered, when a bar turns
		// sticky, and as its scroll mode changes (nested <-> the document, derived
		// on resize by nldd-shell). Re-wire, so the collapse keeps tracking the
		// live scroller.
		this._pageElement?.addEventListener(SCROLLER_CHANGE_EVENT, this._handleScrollerChange);

		// updateComplete only awaits this bar's own render, not the pane below it.
		// A pane pushed by the app can still be laying out, or mid-transition, so
		// the first measurement can land on an anchor without a box. Re-measure the
		// moment it gets one.
		anchorObserver.observe(this._anchorElement, this);

		// Initial check after layout is complete
		this.updateComplete.then(() => this._checkAnchor());
	}

	// A page that renders its title only once its data has loaded has no anchor
	// when this bar connects. Without this the bar gives up for good: it never
	// collapses, so a `text` that was meant to appear on scroll never does.
	// Watch for the id showing up, then connect as usual.
	private _waitForAnchor(root: Document | ShadowRoot): void {
		this._anchorAppearObserver = new MutationObserver(() => {
			const found = (root as Document).getElementById?.(this.collapseAnchor)
				?? root.querySelector(`#${this.collapseAnchor}`);
			if (!found) return;
			this._anchorAppearObserver?.disconnect();
			this._anchorAppearObserver = null;
			this._connectAnchor();
		});
		this._anchorAppearObserver.observe(root, { childList: true, subtree: true });
	}

	// (Re)attach the scroll + style listeners to the page's current scroll
	// target — the host document in root-scroll mode, the page (or its inner
	// scroller) in nested mode.
	private _wireScrollTarget(): void {
		this._activeScrollTarget?.removeEventListener('scroll', this._boundOnScroll);
		this._scrollTargetStyleObserver?.disconnect();
		this._scrollTargetStyleObserver = null;

		const page = this._pageElement as NLDDPage | null;
		// scrollEventTarget (not scrollTarget): in root-scroll mode the viewport's
		// scroll event fires on `window`, not on document.scrollingElement, so a
		// listener on the latter would never fire and the bar would never collapse.
		this._activeScrollTarget = page ? page.scrollEventTarget : window;
		this._activeScrollTarget.addEventListener('scroll', this._boundOnScroll, { passive: true });

		// nldd-page sets padding-top on its scroll target asynchronously
		// (ResizeObserver on the header). If our initial _onScroll runs
		// before that, the anchor's measured position is wrong and we
		// flash into is-compact until the user scrolls. Observe inline-
		// style changes on the scroll target so we re-check the moment
		// padding-top lands.
		if (this._activeScrollTarget instanceof Element) {
			this._scrollTargetStyleObserver = new MutationObserver(() => this._checkAnchor());
			this._scrollTargetStyleObserver.observe(this._activeScrollTarget, {
				attributes: true,
				attributeFilter: ['style'],
			});
		}

		this._checkAnchor();
	}

	private _handleScrollerChange = (): void => this._wireScrollTarget();

	/** Checks the anchor in the next pass, with the other bars. */
	private _checkAnchor(): void {
		anchorPass.schedule(this, this.ownerDocument);
	}

	private _teardownAnchor(): void {
		this._pageWait++;
		// Compact starts over with the next anchor, as the page lets go of the growth.
		if (this._growth) this.classList.remove('is-compact');
		this._reportGrowth(0);
		this._gaveHeadingLevel = false;
		setState(this, 'anchor-not-heading', false);
		this._activeScrollTarget?.removeEventListener('scroll', this._boundOnScroll);
		this._activeScrollTarget = null;
		this._anchorElement = null;
		this._scrollTargetStyleObserver?.disconnect();
		this._scrollTargetStyleObserver = null;
		this._pageElement?.removeEventListener(SCROLLER_CHANGE_EVENT, this._handleScrollerChange);
		anchorObserver.unobserveAll(this);
		anchorPass.cancel(this);
		this._anchorAppearObserver?.disconnect();
		this._anchorAppearObserver = null;
	}

	private _onScroll(): void {
		this._applyChange(this._measureChange());
	}

	/** @internal The state the bar goes to and how much it grows by it, or null
	 *  when it stays as it is. Reads layout, writes nothing. */
	_measureChange(): CompactChange | null {
		const compact = this._measureCompact();
		if (compact === null || compact === this.classList.contains('is-compact')) return null;
		return { compact, growth: compact ? Math.max(0, (this._compactHeight ?? 0) - this.offsetHeight) : 0 };
	}

	/** @internal The class and the growth together, with no layout in between:
	 *  the page would be longer or shorter for a moment, and the browser could
	 *  correct the scroll position for it. */
	_applyChange(change: CompactChange | null): void {
		if (!change) return;
		this.classList.toggle('is-compact', change.compact);
		this._reportGrowth(change.growth);
	}

	/** How much higher the bar is now than before it turned compact, in px. */
	private _growth = 0;

	/** The page that makes room for the growth. Kept, since a bar that is taken
	 *  out of the page no longer finds it. */
	private _grownPage: NLDDPage | null = null;

	private _reportGrowth(growth: number): void {
		this._growth = growth;
		if (growth) {
			const inHeader = this.closest('[slot="header"]')?.parentElement === this._pageElement;
			this._grownPage = inHeader ? this._pageElement as NLDDPage : null;
		}
		this._grownPage?._setHeaderGrowth(growth);
		if (!growth) this._grownPage = null;
	}

	/** @internal Whether the bar is compact now, or null to leave it as it is.
	 *  Reads layout, writes nothing. */
	_measureCompact(): boolean | null {
		if (!this._anchorElement || !this._pageElement || !this.isConnected) return null;
		// Collapse once the anchor reaches this bar's own top edge. Measuring the
		// bar (not the page) keeps this correct in both scroll modes: in nested
		// scroll the bar is pinned at the page top, so its top equals the page top
		// (unchanged behavior); in root-scroll mode the bar is position:sticky
		// against the document while the page element itself scrolls away, so the
		// page top is no longer the sticky line — the bar's own top still is.
		const anchor = this._anchorElement.getBoundingClientRect();
		// An anchor without a box measures 0, and 0 is above this bar, so a
		// measurement taken before the pane laid out would always read as "scrolled
		// past" and collapse the bar. The title then shows twice: once here and
		// once in the pane, as soon as that does lay out. Leaving the class alone
		// keeps the last known good state until the anchor is real.
		if (anchor.width === 0 && anchor.height === 0) return null;
		const top = this.getBoundingClientRect().top;
		// A bar without a height of its own covers nothing yet: a title right at
		// the top of the page is level with it at rest, and still in view.
		if (anchor.top === top && this.offsetHeight - this._growth <= 0) return false;
		return anchor.top <= top;
	}

	_onToolbarSlotChange = (e: Event) => {
		const slot = e.target as HTMLSlotElement;
		this._hasToolbarItems = slot.assignedElements().length > 0;
	};

	/** Scrolls the page to the top, unless the click ended a text selection. */
	_handleTitleClick(): void {
		if (document.getSelection()?.type === 'Range') return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		(this._pageElement as NLDDPage | null)?.scrollTarget?.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
	}

	_handleBack(): void {
		if (this.backHref) return;
		this.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
	}

	_handleDismiss(): void {
		this.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true }));
	}

	override render() {
		return topTitleBarTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-top-title-bar': NLDDTopTitleBar;
	}
}
