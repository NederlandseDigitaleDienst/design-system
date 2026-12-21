/**
 * Nederlandse Digitale Dienst Sidebar Section Component (Lit + TypeScript)
 *
 * A page section with a left sidebar alongside the main content.
 *
 * The sidebar stands on the left, and there is no way to put it on the right.
 * It comes before the main in the source, so a keyboard and a screen reader
 * reach it first; on the left, what you see follows that order on every width.
 * On the right, a wide section would show the main first and then go back to
 * the sidebar. WCAG does not forbid that, but W3C advises a focus order that
 * follows what you see. On a narrow section the order already matches, with the
 * button that opens the sheet under the title. It is also the same on every
 * site that uses NLDD, so a visitor finds a table of contents in one place,
 * whether they look or listen. Content that goes with the main but is no
 * navigation, such as related links, goes under the main.
 *
 * - **Wide (section >= 1008px):** two columns. The sidebar is a sticky, scrollable
 *   box (max-width 320px) beside the main content. It takes the surface of the
 *   section around it and is edged by a divider line, so it reads as a block
 *   without drawing the eye away from the main. Its sticky top/bottom insets
 *   default to 16px; override with `sticky-top` / `sticky-bottom` so it clears
 *   other sticky page elements (e.g. a sticky header).
 * - **Narrow (section < 1008px):** the sidebar collapses behind a sheet (a left panel on
 *   md+ viewports, a bottom sheet on mobile), and the host reflects a `collapsed`
 *   attribute. The consumer owns the trigger: place
 *   any chrome (a button, a chosen-filters bar, …) wherever you want, show it only
 *   while collapsed with `sidebar-section-only="collapsed"` on it, and call `show()` /
 *   `toggle()` to open the sheet. Bind `aria-expanded` via the `open`/`close` events.
 *   The sheet gets a sticky title bar by default, with the `sidebar-label` as title
 *   and a "Sluit" button. Replace it through the `sheet-top-title-bar` slot.
 *
 * A link in the sheet to a place on the page beside it, such as a row of a
 * table of contents, closes the sheet first and then scrolls to that place and
 * moves focus there, with a temporary tab stop as a skip link does. Left to the
 * browser, the page would scroll under a sheet that is still open, and on
 * closing the browser gives focus back to the trigger without scrolling to it,
 * so focus ends up out of sight. A link that opens elsewhere (another page, a
 * new tab, a modifier key, a `download`) or points into the sidebar itself is
 * left alone, as is a click the consumer has already handled with
 * `preventDefault()`. The address gets the fragment through `replaceState`,
 * without a new history entry and without a `hashchange` event or a `:target`
 * match: a router that listens for those does not see the jump.
 *
 * The sidebar content lives in `slot="sidebar"`. Its slot outlet moves between the
 * box (expanded) and the sheet (collapsed) so there is a single, never-duplicated
 * copy: the light DOM (and its state) is preserved across the switch.
 *
 * Like every section it goes in an nldd-page, never in another section, and lays
 * out by the width of that page, not the viewport. A page in a narrow split-view
 * pane collapses the sidebar to the sheet just like a narrow window, and the
 * sidebar never stacks above or crowds the main. Set `no-collapse` to opt out:
 * a narrow section then stacks the sidebar (full-width) above the main instead
 * of using a sheet. A resize across the breakpoint switches a frame after it
 * paints, so the old layout shows for one frame.
 *
 * Inherits block `padding` and `height` from PageSectionMixin.
 *
 * @element nldd-sidebar-section
 * @keywords zijbalk
 * @related nldd-simple-section
 * @descendantattr {'collapsed'|'expanded'} sidebar-section-only - Set on anything inside the section, at any depth: shows that element only while the sidebar is a sheet (`collapsed`), such as the button that opens it, or only while it is a box beside the main (`expanded`), such as a heading the sheet's title bar repeats. Put it on an nldd-spacer next to such an element too, so the space goes with it.
 *
 * @attr {string} [width] - Body max-width: 'full' removes the constraint; any CSS length overrides the default.
 * @attr {boolean} grow - Takes the height the page has left, so the footer sits at the bottom of a short page. Without it, nldd-page lets its last section grow.
 * @attr {string} [sticky-top] - Sticky top inset on lg (CSS length; default = 16px).
 * @attr {string} [sticky-bottom] - Sticky bottom inset on lg (CSS length; default = 16px).
 * @attr {string} [sidebar-label] - Accessible name for the sidebar (the aside landmark on lg and the sheet on sm/md). Default 'Zijbalk'.
 * @attr {boolean} [no-collapse] - Opt out of the sheet: a narrow section stacks the sidebar above the main instead of collapsing. `collapsed` then stays false.
 * @attr {boolean} [collapsed] - Read-only, reflected: true while the sidebar is a sheet (the section is narrower than lg). Target it via CSS to reveal sheet-only chrome.
 * @attr {object} [translations] - Override translation keys (sheet title fallback, dismiss label); unset keys fall back to Dutch.
 *
 * @slot - Main content
 * @slot sidebar - Sidebar content (sticky box when expanded, a left/bottom sheet when collapsed). The box and the sheet add no padding of their own, so wrap the content in a padded container (e.g. nldd-container) for inset spacing.
 * @slot sheet-top-title-bar - Replaces the sheet's default title bar (when collapsed). Empty falls back to an `nldd-top-title-bar` with the `sidebar-label` as title and a "Sluit" button.
 * @slot header - Content above the columns
 * @slot footer - Content below the columns
 *
 * @fires open - The sidebar sheet opened.
 * @fires close - The sidebar sheet closed.
 * @fires collapse-change - The collapsed state flipped because the section's width crossed the lg breakpoint; `{ collapsed }`.
 *
 * @method show() - Opens the sidebar sheet (collapsed only; no-op on lg).
 * @method hide() - Closes the sidebar sheet.
 * @method toggle() - Opens or closes the sidebar sheet (collapsed only).
 */
import { LitElement, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { customElement } from '../../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../../utilities/reflect-non-default.js';
import { PageSectionMixin, pageSectionBackgroundStyles } from '../../../../utilities/page-section-mixin.js';
import { breakpointPx } from '../../../../assets/styles/breakpoints.js';
import { ScrollFadeController } from '../../../../assets/styles/scroll-fade.js';
import { sidebarSectionStyles } from './sidebar-section.styles.js';
import { sidebarSectionTemplate } from './sidebar-section.template.js';
import { nlddSidebarSectionTranslations } from './sidebar-section.i18n.js';
import '../../sheet/sheet.js';
import '../../page/page.js';
import '../../../navigation/top-title-bar/top-title-bar.js';
import type { NLDDSheet } from '../../sheet/sheet.js';
import { withTranslations } from '../../../../utilities/with-translations.js';
import { focusTemporarily, hashTarget, samePageHash } from '../../../../utilities/focus-target.js';
import { LayoutPass, sharedResizeObserver, FramePass } from '../../../../utilities/layout-pass.js';

/**
 * Every section reads its width, then every section applies it: one layout for
 * all of them. A section that reads right after another one collapsed reads a
 * layout that one just made dirty, and a page full of them lays out once per
 * section. The same goes for the resize notifications: one observer for all.
 */
function measureSections(sections: NLDDSidebarSection[], observed: boolean): void {
	const live = sections.filter((section) => section.isConnected);
	const widths = live.map((section) => section.clientWidth);
	live.forEach((section, i) => {
		// The observer's first delivery is the initial measurement, not a breakpoint crossing.
		const announce = observed && section._hasMeasured;
		if (observed) section._hasMeasured = true;
		section._applyCollapsed(widths[i], announce);
	});
}

/** The first measurement, before the first paint; see firstUpdated. */
const firstMeasurement = new LayoutPass<NLDDSidebarSection>((sections) => measureSections(sections, false));

/** A resize is applied at the next frame, not in the observer's callback:
 *  collapsing changes the height of the page around the section, which the
 *  page's own observer has already been told about in this round, and the
 *  browser reports that as a "ResizeObserver loop" error. A resize that
 *  crosses the breakpoint therefore paints the old layout for one frame. */
const resizeFrame = new FramePass<NLDDSidebarSection>((sections) => measureSections(sections, true));

/** Like any ResizeObserver it reports a section once when observed: by then
 *  the first measurement has seeded it, and announces nothing. It watches the
 *  sizer in each section and not the section, whose height the collapse
 *  changes. */
const sizeObserver = sharedResizeObserver<NLDDSidebarSection>((sections) => {
	for (const section of sections) resizeFrame.schedule(section);
});

/**
 * `sidebar-section-only` sits on elements in the light DOM, at any depth, which the
 * section's own styles cannot reach. So the rule goes into the tree the section is
 * in, once, and needs no stylesheet from the app.
 */
const onlyRule = typeof CSSStyleSheet === 'undefined' ? null : new CSSStyleSheet();
onlyRule?.replaceSync(`
	nldd-sidebar-section:not([collapsed]) [sidebar-section-only="collapsed"],
	nldd-sidebar-section[collapsed] [sidebar-section-only="expanded"] {
		display: none;
	}
`);

function adoptOnlyRule(root: Node): void {
	if (!onlyRule || !(root instanceof Document || root instanceof ShadowRoot)) return;
	if (!root.adoptedStyleSheets.includes(onlyRule)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, onlyRule];
}

@customElement('nldd-sidebar-section')
export class NLDDSidebarSection extends PageSectionMixin(withTranslations(LitElement, nlddSidebarSectionTranslations)) {
	static override styles = [pageSectionBackgroundStyles, sidebarSectionStyles];

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	width = '';

	@property({ reflect: true, attribute: 'sticky-top', converter: reflectNonDefault<string>('') })
	stickyTop = '';

	@property({ reflect: true, attribute: 'sticky-bottom', converter: reflectNonDefault<string>('') })
	stickyBottom = '';

	@property({ type: String, attribute: 'sidebar-label' })
	sidebarLabel = '';

	@property({ type: Boolean, reflect: true, attribute: 'no-collapse' })
	noCollapse = false;

	@property({ type: Boolean, reflect: true })
	collapsed = false;

	@query('.sidebar-section__sheet')
	private _sheet?: NLDDSheet;

	/** @internal Whether the observer reported since it connected. */
	_hasMeasured = false;
	private _sheetOpen = false;
	/** The scroller is as high as what is in it, so its size says when that fits. */
	private _fade = new ScrollFadeController(this, () => this.shadowRoot!.querySelector<HTMLElement>('.sidebar-section__sidebar-scroller'));

	get _resolvedSidebarLabel(): string {
		return this.sidebarLabel || this._t('components.sidebar-section.sidebar-label');
	}

	/** Dismiss-button label for the sheet's default title bar (i18n). */
	get _sheetDismissText(): string {
		return this._t('components.sidebar-section.sheet-dismiss-action');
	}

	override connectedCallback(): void {
		super.connectedCallback();
		adoptOnlyRule(this.getRootNode());
		// Collapse on the width of the page, measured on the section, which
		// spans it. The sizer is in the shadow root, so from the first render on:
		// on a first connect there is none yet and firstUpdated observes it; this
		// is for a section that connects again. That one is measured at once
		// too, as on a first connect, not at the observer's next frame.
		const sizer = this._sizer;
		if (sizer) {
			sizeObserver.observe(sizer, this);
			firstMeasurement.schedule(this, this.ownerDocument);
		}
		this.addEventListener('click', this._onClick);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		sizeObserver.unobserveAll(this);
		firstMeasurement.cancel(this);
		resizeFrame.cancel(this);
		this._hasMeasured = false;
		this.removeEventListener('click', this._onClick);
		this._pendingJump?.abort();
	}

	private get _sizer(): Element | null {
		return this.shadowRoot?.querySelector('.sidebar-section__sizer') ?? null;
	}

	override firstUpdated(): void {
		const sizer = this._sizer;
		if (sizer) sizeObserver.observe(sizer, this);
		// Seed the collapsed state from the rendered width before the first paint,
		// so there's no flash of the wrong layout; the ResizeObserver owns it after.
		// In one pass with every section that renders now, see measureSections.
		firstMeasurement.schedule(this, this.ownerDocument);
	}

	/** @internal */
	_applyCollapsed(width: number, announce: boolean): void {
		// no-collapse opts out of the sheet entirely — the sidebar stacks instead.
		const next = width < breakpointPx('lgMin') && !this.noCollapse;
		if (next === this.collapsed) return;
		this.collapsed = next;
		if (announce) {
			this.dispatchEvent(new CustomEvent('collapse-change', {
				detail: { collapsed: next },
				bubbles: true,
				composed: true,
			}));
		}
	}

	override updated(changed: PropertyValues): void {
		super.updated(changed);
		if (changed.has('width')) {
			const w = this.width;
			// 'full' is handled by CSS (--_sidebar-section-max-width: none); CSS lengths feed the var.
			if (w && w !== 'full' && CSS.supports('max-width', w)) {
				this.style.setProperty('--_sidebar-section-max-width', w);
			} else {
				this.style.removeProperty('--_sidebar-section-max-width');
			}
		}
		if (changed.has('stickyTop')) this._applyInset('--_sidebar-section-sticky-top', this.stickyTop);
		if (changed.has('stickyBottom')) this._applyInset('--_sidebar-section-sticky-bottom', this.stickyBottom);
		// Toggling no-collapse flips whether a narrow section collapses — re-evaluate.
		if (changed.has('noCollapse')) firstMeasurement.schedule(this, this.ownerDocument);
		// Expanding to the box (lg) moves the sidebar slot out of the sheet, so close
		// any open sheet rather than leave an empty modal behind.
		if (changed.has('collapsed') && !this.collapsed) this._sheet?.hide();
	}

	private _applyInset(name: string, value: string): void {
		if (value && CSS.supports('top', value)) {
			this.style.setProperty(name, value);
		} else {
			this.style.removeProperty(name);
		}
	}

	/** Opens the sidebar sheet. No-op on lg, where the sidebar is always visible. */
	show(): void {
		if (!this.collapsed) return;
		this._sheet?.show();
	}

	/** Closes the sidebar sheet. */
	hide(): void {
		this._sheet?.hide();
	}

	/** Opens or closes the sidebar sheet. No-op on lg. */
	toggle(): void {
		if (!this.collapsed) return;
		if (this._sheetOpen) this._sheet?.hide();
		else this._sheet?.show();
	}

	/** A link in the open sheet to a place on the page: close first, then go there. */
	private _onClick = (event: MouseEvent): void => {
		if (!this.collapsed || !this._sheetOpen || event.defaultPrevented) return;
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const path = event.composedPath();
		if (!path.some((node) => node instanceof Element && node.parentElement === this && node.slot === 'sidebar')) return;
		const anchor = path.find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement && node.hasAttribute('href'));
		if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
		const hash = samePageHash(anchor.href);
		const target = hash ? hashTarget(hash, this) : null;
		if (!target || this._inSidebar(target)) return;
		event.preventDefault();
		// The sheet gives focus back to its trigger as it closes; go on from there.
		// A jump that never came (the close did not happen) must not fire on a
		// later close, so a new click or the sheet opening again calls it off.
		this._pendingJump?.abort();
		const jump = new AbortController();
		this._pendingJump = jump;
		this._sheet?.addEventListener('close', () => queueMicrotask(() => {
			if (jump.signal.aborted) return;
			this._pendingJump = undefined;
			target.scrollIntoView();
			focusTemporarily(target, { preventScroll: true });
			history.replaceState(history.state, '', hash);
		}), { once: true, signal: jump.signal });
		this.hide();
		// The sheet clears `open` as soon as it starts to close. Still open means
		// no close is coming, and a jump left waiting would fire on a later one.
		if (this._sheet?.open) jump.abort();
	};

	private _pendingJump?: AbortController;

	private _inSidebar(node: Node): boolean {
		return [...this.children].some((child) => child.slot === 'sidebar' && child.contains(node));
	}

	// Track open state for toggle(); the open/close events still bubble out to the
	// consumer (for aria-expanded) — these handlers don't stop them.
	_onSheetOpen = (): void => {
		this._sheetOpen = true;
		this._pendingJump?.abort();
		this._pendingJump = undefined;
	};
	_onSheetClose = (): void => { this._sheetOpen = false; };

	override render() {
		return sidebarSectionTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-sidebar-section': NLDDSidebarSection;
	}
}
