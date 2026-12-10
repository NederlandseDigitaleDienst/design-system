/**
 * Nederlandse Digitale Dienst Status Bar Component (Lit + TypeScript)
 *
 * A narrow, page-wide status bar (24px) with a deep background color per
 * variant. Use it for persistent system state: an outage, planned maintenance,
 * a draft view or a recording in progress. The bar deliberately shows no icon
 * and supports text only. The text itself has to name the status ("Storing: …",
 * "Gepland onderhoud …"), so the meaning does not follow from color alone
 * (WCAG 1.4.1).
 *
 * Keep the text short: the bar shows one line and truncates with an ellipsis,
 * certainly on narrower screens. For a long message with a lot of information
 * only the essence belongs in the bar. Point to a separate page or sheet for
 * the rest (through `href` or `button`, for instance), where the user can read
 * on.
 *
 * The whole bar can be clickable: set `href` (renders an `<a>`) or `button`
 * (renders a `<button>`; listen for the native `click` event). Without either
 * the bar is static. On interaction a chevron appears as an affordance. One
 * action per bar at most: more text, or more actions, go on the page or sheet
 * it opens. nldd-banner is no alternative, since it belongs in the content of a
 * page and not above the app.
 *
 * ## Placement
 * The bar is the first thing on the screen: above nldd-top-navigation-bar or
 * nldd-top-title-bar, across the whole app, also when a split view shows
 * several panes. It reports the state of the service, not of one page, so it
 * never sits inside the content or below a top bar. In a website it goes first
 * in the `header` slot of nldd-page. In an application with
 * nldd-bar-split-view it goes first in the split view, as a bar of its own
 * (`slot="status-bar"`), above the toolbar. Below a top bar, or below a toolbar
 * in a bar of the split view it stands in, it says so in development. At the
 * top of the page, in Safari, its color carries on above the page when the page
 * is pulled down, and the ribbon of an nldd-top-navigation-bar below it then
 * starts under the bar, as it does at rest.
 *
 * ## ARIA
 * role and aria-live are set automatically from the variant:
 * - critical → role="alert" (implies aria-live="assertive"; interrupts the screen reader)
 * - others   → role="status" aria-live="polite"
 * Not overridable. If you need a quieter component, pick a different one. Use
 * `critical` only for a real emergency: role="alert" interrupts the screen
 * reader on every change of the content, so do not put text in it that changes
 * regularly (a counting-down timer, for example).
 *
 * @element nldd-status-bar
 * @keywords statusbalk, storing
 * @related nldd-banner, nldd-notification
 *
 * @attr {'neutral'|'accent'|'success'|'warning'|'critical'} variant - Color of the bar (default: 'neutral')
 * @attr {string} text - The status text (one line; truncated with an ellipsis)
 * @attr {boolean} button - Makes the whole bar a button; ignored when href is set
 * @attr {string} href - Makes the whole bar a link (renders an <a>)
 * @attr {string} target - Link target (e.g. '_blank'); only used with href
 * @attr {string} rel - Link rel, used with href; with target '_blank', 'noopener noreferrer' is added to whatever you set
 */
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { statusBarStyles } from './status-bar.styles.js';
import { statusBarTemplate } from './status-bar.template.js';
import '../../content/icon/icon.js';
import { setState } from '../../../utilities/element-state.js';
import { STATUS_BAR_CHANGE } from '../../../utilities/status-bar-change.js';
import { LayoutPass } from '../../../utilities/layout-pass.js';

/** Every bar reads where it is, then they all write it: one layout for all. */
const atTopPass = new LayoutPass<NLDDStatusBar>((bars) => {
	if (window.scrollY > 0) return;
	const live = bars.filter((bar) => bar.isConnected);
	const atTop = live.map((bar) => {
		const { top, height } = bar.getBoundingClientRect();
		return height > 0 && Math.abs(top) < 1;
	});
	live.forEach((bar, i) => bar.toggleAttribute('data-at-top', atTop[i]));
});

let announcing = false;

/** Tells a top navigation bar that a status bar came or went, so it measures
 *  where its ribbon starts again. Once per tick, however many bars changed. */
function announce(): void {
	if (announcing) return;
	announcing = true;
	queueMicrotask(() => {
		announcing = false;
		window.dispatchEvent(new Event(STATUS_BAR_CHANGE));
	});
}

export type StatusBarVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'critical';

@customElement('nldd-status-bar')
export class NLDDStatusBar extends LitElement {
	static override styles = statusBarStyles;

	@property({ reflect: true, converter: reflectNonDefault<StatusBarVariant>('neutral') })
	variant: StatusBarVariant = 'neutral';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ type: Boolean, reflect: true })
	button = false;

	@property({ type: String })
	href = '';

	/** Link target (e.g. '_blank'). Only used when href is set. */
	@property({ type: String })
	target = '';

	/** Link rel attribute. Only used when href is set. */
	@property({ type: String })
	rel = '';

	override connectedCallback(): void {
		super.connectedCallback();
		// Set role + aria-live here, NOT in the constructor: the custom-element
		// spec forbids a constructor from adding attributes to its element, so
		// document.createElement (the path Vue, React and other createElement-based
		// frameworks use) would throw NotSupportedError and the element would never
		// upgrade. connectedCallback runs at insertion, before the first render, so
		// the live-region role is present from the start; updated() keeps it in sync
		// on later variant changes.
		this._applyAriaForVariant(this.variant);
		// Moved in the DOM or kept by a framework: connects again without a first update.
		window.addEventListener('resize', this._syncAtTop, { passive: true });
		if (this.hasUpdated) {
			this._syncAtTop();
			this._announce();
		}
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		window.removeEventListener('resize', this._syncAtTop);
		this._announce();
	}

	override firstUpdated(): void {
		this._checkPlacement();
		this._syncAtTop();
		this._announce();
	}

	/**
	 * Whether the bar touches the top of the page, the only place where its
	 * color carries on above it. Only read while the page is at the top.
	 */
	private _syncAtTop = (): void => {
		atTopPass.schedule(this, this.ownerDocument);
	};

	private _announce(): void {
		announce();
	}

	/** Whether a top bar, or a toolbar in a bar of the split view around it,
	 *  comes before the status bar. Top bars in an overlay are left out, since a
	 *  sheet or dialog has its own. */
	private _checkPlacement(): void {
		if (!import.meta.env?.DEV) return;
		const root = this.getRootNode() as Document | ShadowRoot;
		const above = [...root.querySelectorAll('nldd-top-navigation-bar, nldd-top-title-bar')].some((bar) =>
			!bar.closest('nldd-sheet, nldd-modal-dialog, nldd-popover, dialog')
			&& (bar.compareDocumentPosition(this) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
			&& !bar.contains(this));
		setState(this, 'below-top-bar', above || this._isBelowToolbarPane());
	}

	private _isBelowToolbarPane(): boolean {
		const ordered = (pane: Element) => pane.matches('[sm-order], [md-order], [lg-order]');
		for (let view = this.closest('nldd-bar-split-view'); view; view = view.parentElement?.closest('nldd-bar-split-view') ?? null) {
			const panes = [...view.children];
			const own = panes.findIndex((pane) => pane.contains(this));
			// An order attribute decides per breakpoint, so the DOM order says nothing.
			if (own < 0 || ordered(panes[own])) continue;
			const below = panes.slice(0, own).some((pane) =>
				pane.slot !== 'main'
				&& !ordered(pane)
				&& [pane, ...pane.querySelectorAll('nldd-toolbar')].some((el) =>
					el.localName === 'nldd-toolbar' && !el.closest('nldd-sheet, nldd-modal-dialog, nldd-popover, dialog')));
			if (below) return true;
		}
		return false;
	}

	override updated(changed: Map<string, unknown>): void {
		if (changed.has('variant')) this._applyAriaForVariant(this.variant);
	}

	private _applyAriaForVariant(variant: StatusBarVariant): void {
		// role + aria-live are component-owned and tied to the variant for correct
		// announcement (critical = assertive alert, else polite status). They are
		// (re)applied unconditionally on every connect/variant change, NOT guarded
		// behind "consumer hasn't set role" — deliberately, since the docs state they
		// are not consumer-overridable: a wrong role here (e.g. presentation on a
		// critical alert) would silently break the a11y contract.
		if (variant === 'critical') {
			this.setAttribute('role', 'alert');
			this.removeAttribute('aria-live');
		} else {
			this.setAttribute('role', 'status');
			this.setAttribute('aria-live', 'polite');
		}
		// The bar is announced as one unit; without aria-atomic some screen
		// readers announce only the changed subtree on text updates.
		this.setAttribute('aria-atomic', 'true');
	}

	override render() {
		return statusBarTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-status-bar': NLDDStatusBar;
	}
}
