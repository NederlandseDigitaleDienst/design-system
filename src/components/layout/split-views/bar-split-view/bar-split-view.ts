/**
 * Nederlandse Digitale Dienst Bar Split View Component (Lit + TypeScript)
 *
 * A vertical split view with a main area and an unlimited number of bar panels.
 * Each child determines its order per breakpoint via sm-order, md-order, and lg-order.
 * Children without order attributes are sorted by DOM order.
 *
 * All bars are in normal flow at every breakpoint and stack vertically. A
 * divider is drawn only where the main pane meets an adjacent bar (directly
 * above and/or below main), at every breakpoint including sm. Two stacked
 * bars on the same side never get a divider between them, so a toolbar and a
 * tab-bar read as one visual unit. Consumers never manage dividers themselves.
 *
 * ## Slot names
 * Give each bar a unique slot name (e.g. slot="toolbar", slot="status-bar").
 * Use slot="bar-1", slot="bar-2" if no meaningful name applies.
 * The main panel always uses slot="main".
 * An nldd-status-bar is a bar of its own and comes first, above the toolbar.
 *
 * ## Background color
 * Sets --context-background-color, which cascades to all descendants.
 *
 * @element nldd-bar-split-view
 * @related nldd-navigation-split-view, nldd-side-by-side-split-view, nldd-stacked-split-view
 *
 * @attr {'inherit'|'base'|'tinted'} background - Background color variant (default: inherit)
 *
 * Responsive visibility and order per child (direct children of nldd-bar-split-view):
 * @childattr {string} hide-below - Hides this panel below this breakpoint: `sm` | `md` | `lg`, or a length in px, rem or em that the view's width is compared with. The same attribute as on a cell: `hide-below="md"` is hidden in sm and shown from md up. `sm` is the open edge and never hides.
 * @childattr {string} hide-above - Hides this panel above this breakpoint: `sm` | `md` | `lg`, or a length. `hide-above="sm"` is shown in sm only. `lg` is the open edge and never hides. Together with `hide-below` it keeps a panel to one breakpoint: `hide-below="md" hide-above="md"` shows it in md only.
 * @childattr {number} sm-order - Position of this panel at sm (lower comes first)
 * @childattr {number} md-order - Position of this panel at md (lower comes first)
 * @childattr {number} lg-order - Position of this panel at lg (lower comes first)
 *
 * @slot main - Central panel for primary content
 * @slot * - Any other unique slot name creates a bar panel
 */
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../../utilities/custom-element.js';
import { barSplitViewStyles } from './bar-split-view.styles.js';
import { barSplitViewTemplate } from './bar-split-view.template.js';
import { breakpointPx, rootFontSize } from '../../../../assets/styles/breakpoints.js';
import { ScrollModeController } from '../../../../utilities/scroll-mode-controller.js';
import { reflectNonDefault } from '../../../../utilities/reflect-non-default.js';
import { LayoutPass, sharedResizeObserver } from '../../../../utilities/layout-pass.js';

export type Breakpoint = 'sm' | 'md' | 'lg';
type BreakpointOrUnmeasured = Breakpoint | null;

const BREAKPOINTS: Breakpoint[] = ['sm', 'md', 'lg'];
const LENGTH = /^(\d*\.?\d+)(px|rem|em)$/;

/** Every bar split view that changed size measures, then they all apply: one
 *  layout for all of them, where an observer each lays out once per view. */
function measureViews(views: NLDDBarSplitView[]): void {
	const live = views.filter((view) => view.isConnected);
	const widths = live.map((view) => view.getBoundingClientRect().width);
	live.forEach((view, i) => view._applyWidth(widths[i]));
}

const sizeObserver = sharedResizeObserver<NLDDBarSplitView>(measureViews);
const firstMeasurement = new LayoutPass<NLDDBarSplitView>(measureViews);

@customElement('nldd-bar-split-view')
export class NLDDBarSplitView extends LitElement {
	static override styles = barSplitViewStyles;

	// Reflects --context-scroll-mode to [data-scroll]; on change, re-computes the
	// sticky-bar offsets below.
	private _scrollMode = new ScrollModeController(this, () => this._updateInsets());

	@property({ reflect: true, converter: reflectNonDefault<'inherit' | 'base' | 'tinted'>('inherit') })
	background: 'inherit' | 'base' | 'tinted' = 'inherit';

	// null until the view is measured, with the others that connect in the same tick. Before measurement the
	// template falls back to DOM order with dividers — no breakpoint-specific
	// sorting is applied.
	@state()
	_currentBreakpoint: BreakpointOrUnmeasured = null;

	// The measured width and root font size, for a `hide-below` or `hide-above`
	// that is a length rather than a breakpoint.
	private _width: number | null = null;
	private _fontSize = 16;
	// Which panels a length hides at the measured width, so a resize that
	// crosses one renders again while the breakpoint stays the same.
	private _hiddenByLength = '';

	private _observer: MutationObserver | null = null;

	// The bar wrappers the size observer watches: a bar that changes height
	// without the view changing size (content that loads, an element that
	// upgrades) moves every bar and the divider below it.
	private _observedBars = new Set<Element>();

	override connectedCallback() {
		super.connectedCallback();

		this._observer = new MutationObserver(() => this.requestUpdate());
		this._observer.observe(this, { childList: true, attributes: true, attributeFilter: ['hide-below', 'hide-above', 'sm-order', 'md-order', 'lg-order'], subtree: false });

		// Two measurements, each for its own reason: the first picks the
		// breakpoint the first render sorts by; the observer's first report comes
		// after that render, and measures the bars it drew for the insets.
		firstMeasurement.schedule(this, this.ownerDocument);
		sizeObserver.observe(this, this);
		this._observedBars.clear();
		if (this.hasUpdated) this._observeBars();
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		this._observer?.disconnect();
		this._observer = null;
		sizeObserver.unobserveAll(this);
		firstMeasurement.cancel(this);
	}

	/** @internal */
	_applyWidth(width: number): void {
		this._fontSize = rootFontSize();
		this._width = width;
		this._currentBreakpoint = this._getBreakpoint(width);
		const hiddenByLength = this._panelsHiddenByLength();
		if (hiddenByLength !== this._hiddenByLength) {
			this._hiddenByLength = hiddenByLength;
			this.requestUpdate();
		}
		// Bar heights (and thus the published insets) can change on any
		// resize; in root mode the flowing host resizes with them.
		this._updateInsets();
	}

	private _getBreakpoint(width: number): Breakpoint {
		if (width <= breakpointPx('smMax', this._fontSize)) return 'sm';
		if (width <= breakpointPx('mdMax', this._fontSize)) return 'md';
		return 'lg';
	}

	/** The slots of the panels a length hides at the measured width. */
	private _panelsHiddenByLength(): string {
		return Array.from(this.children)
			.filter((el) => [el.getAttribute('hide-below'), el.getAttribute('hide-above')].some((value) => value && LENGTH.test(value)) && !this._isChildVisible(el))
			.map((el) => el.slot)
			.join(' ');
	}

	/** A length as the view's width in CSS pixels, as a container query reads it: `em` from the view's own font size. */
	private _lengthPx(value: string): number | null {
		const match = LENGTH.exec(value);
		if (!match) return null;
		const [, amount, unit] = match;
		if (unit === 'px') return parseFloat(amount);
		const fontSize = unit === 'rem' ? this._fontSize : parseFloat(getComputedStyle(this).fontSize) || this._fontSize;
		return parseFloat(amount) * fontSize;
	}

	/** The same thresholds as `hide-below` and `hide-above` on a cell. */
	private _hides(value: string | null, side: 'below' | 'above'): boolean {
		if (!value || this._currentBreakpoint === null) return false;
		const named = BREAKPOINTS.indexOf(value as Breakpoint);
		if (named >= 0) {
			const at = BREAKPOINTS.indexOf(this._currentBreakpoint);
			return side === 'below' ? at < named : at > named;
		}
		const px = this._lengthPx(value);
		if (px === null || this._width === null) return false;
		return side === 'below' ? this._width <= px : this._width >= px;
	}

	private _isChildVisible(el: Element): boolean {
		return !this._hides(el.getAttribute('hide-below'), 'below') && !this._hides(el.getAttribute('hide-above'), 'above');
	}

	_getSortedChildren(): Element[] {
		const all = Array.from(this.children).filter(el => {
			if (!el.slot) return false;
			return this._isChildVisible(el);
		});
		if (this._currentBreakpoint === null) return all;
		const attr = `${this._currentBreakpoint}-order`;
		return all.toSorted((a, b) => {
			const aVal = a.hasAttribute(attr) ? parseInt(a.getAttribute(attr)!) : all.indexOf(a);
			const bVal = b.hasAttribute(attr) ? parseInt(b.getAttribute(attr)!) : all.indexOf(b);
			return aVal - bVal;
		});
	}

	override updated(): void {
		// Re-apply after every render — the bar wrappers are re-created, so their
		// inline sticky insets would otherwise be lost.
		this._updateInsets();
		this._observeBars();
	}

	private _observeBars(): void {
		const bars = new Set<Element>(this.shadowRoot?.querySelectorAll('.bar-split-view__bar') ?? []);
		for (const bar of this._observedBars) {
			if (!bars.has(bar)) sizeObserver.unobserve(bar, this);
		}
		for (const bar of bars) {
			if (!this._observedBars.has(bar)) sizeObserver.observe(bar, this);
		}
		this._observedBars = bars;
	}

	// In root-scroll mode the bars stack: each top bar sticks
	// below the ones above it, each bottom bar above the ones below it, and the
	// cumulative heights are published as --context-inset-top/bottom on the main
	// so a descendant nldd-page's sticky header/footer stack against them.
	private _updateInsets = (): void => {
		const block = this.shadowRoot?.querySelector<HTMLElement>('.bar-split-view') ?? null;
		const main = block?.querySelector<HTMLElement>('.bar-split-view__main') ?? null;
		if (!block || !main) return;
		const children = Array.from(block.children) as HTMLElement[];
		const mainIndex = children.indexOf(main);

		if (this._scrollMode.mode !== 'root') {
			children.forEach(el => { el.style.top = ''; el.style.bottom = ''; });
			main.style.removeProperty('--context-inset-top');
			main.style.removeProperty('--context-inset-bottom');
			return;
		}

		// Everything above main sticks to the top and stacks; everything below
		// sticks to the bottom. Dividers are included, so they ride with their bar
		// and count toward the offset. Base offsets are inherited from any
		// bars/shell above this one (px values, so nested bars compose).
		const cs = getComputedStyle(this);
		let top = parseFloat(cs.getPropertyValue('--context-inset-top')) || 0;
		for (let i = 0; i < mainIndex; i++) {
			children[i].style.top = `${top}px`;
			children[i].style.bottom = '';
			top += children[i].offsetHeight;
		}
		main.style.setProperty('--context-inset-top', `${top}px`);

		let bottom = parseFloat(cs.getPropertyValue('--context-inset-bottom')) || 0;
		for (let i = children.length - 1; i > mainIndex; i--) {
			children[i].style.bottom = `${bottom}px`;
			children[i].style.top = '';
			bottom += children[i].offsetHeight;
		}
		main.style.setProperty('--context-inset-bottom', `${bottom}px`);
	};

	override render() {
		return barSplitViewTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-bar-split-view': NLDDBarSplitView;
	}
}
