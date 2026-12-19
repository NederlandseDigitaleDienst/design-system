/**
 * Nederlandse Digitale Dienst Tooltip Component (Lit + TypeScript)
 *
 * A wrapper that shows a tooltip on hover or focus of its child element. It
 * uses `display: contents`, so it does not affect the child's layout.
 *
 * @element nldd-tooltip
 * @keywords hint
 * @related nldd-popover, nldd-just-in-time-education, nldd-term
 * @attr {'top'|'bottom'|'left'|'right'} placement - Position: 'top' | 'bottom' | 'left' | 'right' (default: 'bottom'; automatically 'top' on touch devices)
 * @attr {string} text - Tooltip text
 * @attr {string} shortcut - Keyboard shortcut hint shown after the text, e.g. 'Cmd+P'. Display only (rendered via nldd-keyboard-shortcut): it does not bind the key. Joins the description of a light-DOM trigger. Hidden on touch-only devices, where it isn't invokable.
 * @attr {string} shortcut-mac - Override of `shortcut` on macOS, where the keys differ (falls back to `shortcut`).
 * @attr {string} shortcut-windows - Override of `shortcut` on Windows (falls back to `shortcut`).
 * @attr {string} shortcut-linux - Override of `shortcut` on Linux (falls back to `shortcut`).
 * @attr {string} timing - When the tooltip appears on hover: 'instant' shows it right away, without a show delay or a fade, also on the way out. 'delay' (the default) shows it after the standard show delay (700ms). 'never' never shows it: hover and focus events are ignored, aria-describedby is suppressed, and a tooltip that is already visible disappears. The hide delay and the touch suppression stay in force under every value. Focus shows it at once, except the focus a press gives a button, so a click does not flash it up.
 * @attr {boolean} open - Forces the tooltip visible, whatever hover or focus does. Use it for programmatic feedback ("Copied", for instance). Reset it to false to restore the hover behavior.
 *
 * Escape closes a tooltip that hover or focus opened, wherever focus is: the
 * pointer can rest on a button while focus sits somewhere else (WCAG 1.4.13).
 * That press closes the tooltip only. A dialog, sheet or menu around it stays
 * open and takes the next one. The tooltip takes the key in the capture phase
 * on `document` and stops it there, so a handler of your own for Escape does
 * not hear that press either.
 *
 * @slot - The element the tooltip is shown for
 *
 * @fires dismiss - When a user presses Escape while `open=true`. Does not bubble, so a banner or notification around the tooltip does not take it for its own.
 *   The consumer owns the open lifecycle from there (we cannot clear `open`
 *   on our own), so this event is the consumer's chance to set `open` back to
 *   `false`. WCAG 1.4.13: a persistent hover or focus overlay has to be
 *   dismissible without moving focus.
 *
 * @cssprop --context-tooltip-pointer-events - Set it to `none` on the trigger when triggers sit close together, as in nldd-swatch-picker: a click on the tooltip then reaches the control underneath instead of selecting the trigger, and the pointer cannot rest on the tooltip itself. Unset, the tooltip takes the pointer as usual
 *
 * @note It renders through the native Popover API (`popover="manual"`) in the
 * top layer. That escapes every ancestor stacking context and `overflow:
 * hidden` clipping, so no more z-index fights with overlay containers, panes
 * or transform containers. Positioning still goes through Floating UI with
 * `strategy: 'fixed'`.
 *
 * @note aria-describedby only works when the trigger element is in the light
 * DOM. With a web component as the trigger (with a shadow DOM of its own) the
 * link is a known shadow DOM plus ARIA limitation. For nldd-icon-button that
 * does not matter, because aria-label already sits on the inner button. Tooltip
 * text on an icon-button must therefore hold nothing that aria-label does not
 * already say.
 *
 * @note With a disabled trigger (a disabled nldd-icon-button, for instance) the
 * tooltip is not shown, because disabled buttons fire no mouseenter or focusin
 * and `display: contents` has no layout box of its own to catch events on.
 */

import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { computePosition, flip, hide, limitShift, shift, offset, type OffsetOptions } from '@floating-ui/dom';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { tooltipStyles } from './tooltip.styles.js';
import { tooltipTemplate } from './tooltip.template.js';
import { InterestIntent } from '../../../utilities/interest-intent.js';
import { ShortcutAvailabilityController, shortcutLabel } from '../../../utilities/shortcut.js';
import '../keyboard-shortcut/keyboard-shortcut.js';
import { carryContext } from '../../../utilities/carried-context.js';
import { onAncestorScroll } from '../../../utilities/ancestor-scroll.js';
import { cssTimeToMs } from '../../../utilities/css-time.js';
import { isPointerMode } from '../../../utilities/input-modality.js';
import { isHandedFocus } from '../../../utilities/return-focus.js';

/** `node` and what it sits in, across shadow roots. */
function* ancestors(node: Node | null): Generator<Node> {
	for (let n = node; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) yield n;
}

/**
 * The element focus last left, inside any open shadow root. The `relatedTarget`
 * of a focusin stops at the host of a shadow root the trigger is not in, so an
 * overlay inside another component would read as that component.
 */
let focusLeft: Node | null = null;
if (typeof document !== 'undefined') {
	document.addEventListener('focusout', (event) => { focusLeft = (event.composedPath()[0] as Node | undefined) ?? null; }, true);
}

/** Whether focus came from a popover, a menu or a dialog that `tooltip` is not in. */
function cameFromOverlay(related: EventTarget | null, tooltip: Element): boolean {
	const from = related instanceof Node && focusLeft && [...ancestors(focusLeft)].includes(related) ? focusLeft : related;
	const overlay = [...ancestors(from as Node | null)].find((n) => n instanceof HTMLElement && (n.hasAttribute('popover') || n.localName === 'dialog'));
	return overlay !== undefined && ![...ancestors(tooltip)].includes(overlay);
}

/**
 * What can clip a trigger. Floating UI walks every ancestor, but a trigger in
 * an open popover, menu or dialog sits in the top layer, where the ancestors
 * of that overlay clip nothing. Past the overlay the viewport is the boundary.
 */
function clippingBoundary(trigger: Element): Element[] | 'clippingAncestors' {
	const clipping: Element[] = [];
	let node: Element | null = trigger;
	while (node) {
		const parent: Node | null = node.assignedSlot ?? node.parentNode;
		node = parent instanceof ShadowRoot ? parent.host : parent instanceof Element ? parent : null;
		if (!node) return 'clippingAncestors';
		const { overflowX, overflowY } = getComputedStyle(node);
		if (overflowX !== 'visible' || overflowY !== 'visible') clipping.push(node);
		if (node.matches(':popover-open, :modal')) return clipping;
	}
	return 'clippingAncestors';
}

/** Whether a trigger is on the screen. One with `display: contents` has no
 *  box of its own, so what is in it counts. */
function shown(trigger: Element): boolean {
	if (trigger.checkVisibility()) return true;
	if (getComputedStyle(trigger).display !== 'contents') return false;
	return [...trigger.children].some(shown);
}


type Placement = 'top' | 'bottom' | 'left' | 'right';
type Timing = 'instant' | 'delay' | 'never';

let tooltipCounter = 0;
// On a server there is no matchMedia; a tooltip only shows in a browser anyway.
const coarsePointerQuery = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : null;

// Defaults mirror the values in tooltip.styles.ts. Used as fallback when the
// CSS variable is unset or non-numeric, most often while the styles have not
// reached the element yet. Without the fallback, parseInt('') returns NaN and
// setTimeout silently coerces it to 0ms, so the tooltip would show instantly.
// Keep these in sync with CSS.
const DEFAULT_SHOW_DELAY_MS = 700;
const DEFAULT_HIDE_DELAY_MS = 50;

@customElement('nldd-tooltip')
export class NLDDTooltip extends LitElement {
	static override styles = tooltipStyles;

	@property({ reflect: true, converter: reflectNonDefault<Placement>('bottom') })
	placement: Placement = 'bottom';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	text = '';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	shortcut = '';

	@property({ reflect: true, attribute: 'shortcut-mac', converter: reflectNonDefault<string>('') })
	shortcutMac = '';

	@property({ reflect: true, attribute: 'shortcut-windows', converter: reflectNonDefault<string>('') })
	shortcutWindows = '';

	@property({ reflect: true, attribute: 'shortcut-linux', converter: reflectNonDefault<string>('') })
	shortcutLinux = '';

	@property({ reflect: true, converter: reflectNonDefault<Timing>('delay') })
	timing: Timing = 'delay';

	/** Programmatically force the tooltip visible regardless of hover/focus. */
	@property({ type: Boolean, reflect: true })
	open = false;

	private get _effectivePlacement(): Placement {
		return this.placement;
	}

	@state()
	_visible = false;

	private _tooltipId = `nldd-tooltip-${++tooltipCounter}`;
	private _descriptionEl: HTMLSpanElement | null = null;
	private _currentTrigger: Element | null = null;
	private _boundSlotChange = () => this._syncAriaDescribedBy();
	/** Refreshes the description when shortcuts become available or unavailable, for the shortcut in it. */
	private _shortcutAvailability = new ShortcutAvailabilityController(this, () => this._syncAriaDescribedBy());
	private _positionVersion = 0;
	private _stopScroll?: () => void;
	private _fadeTimer?: ReturnType<typeof setTimeout>;
	private _pressed = false;
	/** What can clip the trigger, found once per showing: every scroll repositions. */
	private _boundary?: Element[] | 'clippingAncestors';

	/** The text it fades out with. Feedback such as "Gekopieerd" turns back
	 *  into its label as it goes, and the label flashed in the fade. */
	@state()
	_fadingText?: string;

	/** The text it shows: the one it had while it fades out. */
	get _shownText(): string {
		return this._fadingText ?? this.text;
	}

	private _interest = new InterestIntent({
		showDelay: () => this.timing === 'instant' ? 0 : this._delay('--_tooltip-show-delay', DEFAULT_SHOW_DELAY_MS),
		hideDelay: () => this._delay('--_tooltip-hide-delay', DEFAULT_HIDE_DELAY_MS),
		isOpen: () => this._visible,
		available: () => this.timing !== 'never' && this._hasContent,
		show: () => { this._visible = true; },
		// A forced tooltip stays: `open` belongs to the consumer.
		hide: () => { if (!this.open) this._visible = false; },
	});

	/** The delays are tokens, so a consumer can tune them from CSS. */
	private _delay(name: string, fallback: number): number {
		const parsed = parseInt(getComputedStyle(this).getPropertyValue(name), 10);
		return Number.isFinite(parsed) ? parsed : fallback;
	}

	override connectedCallback(): void {
		super.connectedCallback();
		if (this._visible) {
			document.addEventListener('keydown', this._handleKeyDown, true);
			this._listenToScroll();
		}
		// Re-register slotchange after reconnect (firstUpdated only runs once)
		if (this.hasUpdated) {
			this.shadowRoot?.querySelector('slot')?.addEventListener('slotchange', this._boundSlotChange);
		}
	}

	override firstUpdated(): void {
		this.shadowRoot?.querySelector('slot')?.addEventListener('slotchange', this._boundSlotChange);
	}

	override willUpdate(changed: PropertyValues): void {
		const hides = (changed.has('open') && !this.open && this._visible)
			|| (changed.has('_visible') && !this._visible && changed.get('_visible') === true);
		if (hides) this._fadingText ??= changed.has('text') ? changed.get('text') as string : this.text;
		else if (this._visible) this._fadingText = undefined;
	}

	override updated(changed: PropertyValues): void {
		if (changed.has('open')) {
			// Forced or released, it starts over: what hover and focus did before no longer counts.
			this._interest.reset();
			if (this.open) this._visible = true;
			else if (this._visible) this._visible = false;
		}
		if (changed.has('_visible')) {
			// On the document and only while showing: a tooltip opened by hover
			// has no focus inside it, so a listener on the host never hears the
			// Escape that WCAG 1.4.13 asks for.
			if (this._visible) {
				document.addEventListener('keydown', this._handleKeyDown, true);
				this._listenToScroll();
			} else {
				document.removeEventListener('keydown', this._handleKeyDown, true);
				if (changed.get('_visible') === true) this._afterFade();
			}
			const tooltip = this._getTooltipElement();
			if (tooltip) {
				if (this._visible) {
					if (!tooltip.matches(':popover-open')) {
						// Hold it invisible until Floating UI has placed it, so it fades in at
						// the right spot instead of flashing at the popover's default position.
						tooltip.removeAttribute('positioned');
						tooltip.showPopover();
					}
					this._updatePosition();
				} else if (tooltip.matches(':popover-open')) {
					tooltip.hidePopover();
				}
			}
		}
		if (changed.has('text') || changed.has('timing') || changed.has('shortcut')
			|| changed.has('shortcutMac') || changed.has('shortcutWindows') || changed.has('shortcutLinux')) {
			this._syncAriaDescribedBy();
		}
		if (changed.has('text') && this._visible) {
			/* Text changed mid-display (e.g. action feedback like "Gekopieerd").
			 * Re-position so the popover snaps to the new content's box. */
			this._updatePosition();
		}
		if (changed.has('timing') && this.timing === 'never') {
			// A pending show would otherwise open it after all.
			this._interest.reset();
			if (this._visible) this._visible = false;
		}
	}

	private _syncAriaDescribedBy(): void {
		const trigger = this._getTriggerElement();

		// Clean up previous trigger if it changed
		if (this._currentTrigger && this._currentTrigger !== trigger) {
			this._currentTrigger.removeAttribute('aria-describedby');
		}
		this._currentTrigger = trigger;

		if (!trigger) return;

		// aria-describedby ID refs are scoped to the element's root.
		// Only works for triggers in the light DOM (document scope).
		if (trigger.getRootNode() !== document) {
			return;
		}

		// Suppress the description when timing is 'never' — same intent as
		// hiding the visual popover. Without this, screen readers would still
		// announce the redundant tooltip text (the primary use-case for
		// `timing='never'` is `.timing=${isShort ? 'delay' : 'never'}` in
		// document-tab-bar, where the full label is already visible inline).
		const description = [this.text, shortcutLabel(this)].filter(Boolean).join(' ');
		if (description && this.timing !== 'never') {
			if (!this._descriptionEl) {
				this._descriptionEl = document.createElement('span');
				this._descriptionEl.id = this._tooltipId;
				// Pinned to the top-left corner. Absolute without offsets leaves the
				// element at its static position — the end of the body — where its
				// one pixel extends the document and the page grows a scrollbar.
				Object.assign(this._descriptionEl.style, {
					position: 'absolute',
					top: '0',
					left: '0',
					width: '1px',
					height: '1px',
					overflow: 'hidden',
					clipPath: 'inset(50%)',
					whiteSpace: 'nowrap',
				});
				document.body.appendChild(this._descriptionEl);
			}
			// The language for the pronunciation. The description is never seen,
			// so its color scheme does not matter, and reading it would cost a
			// style recalculation per tooltip on mount.
			carryContext(this._descriptionEl, this, { scheme: false });
			// Hover and focus sync too; write only what changed, so nothing is
			// re-announced.
			if (this._descriptionEl.textContent !== description) this._descriptionEl.textContent = description;
			if (trigger.getAttribute('aria-describedby') !== this._tooltipId) trigger.setAttribute('aria-describedby', this._tooltipId);
		} else {
			trigger.removeAttribute('aria-describedby');
			this._descriptionEl?.remove();
			this._descriptionEl = null;
		}
	}

	private _getTriggerElement(): Element | null {
		const slot = this.shadowRoot?.querySelector('slot');
		const assigned = slot?.assignedElements({ flatten: true });
		return assigned?.[0] ?? null;
	}

	private _getTooltipElement(): HTMLElement | null {
		return this.shadowRoot?.querySelector('.tooltip') ?? null;
	}

	/** Whether there is anything to show: the text, or a shortcut on a device
	 *  that shows one. */
	private get _hasContent(): boolean {
		return Boolean(this.text || shortcutLabel(this));
	}

	_handleTriggerEnter(): void {
		if (this.timing === 'never') return;
		// Whether a shortcut shows depends on the pointer, which can change
		// without a property change; refresh the description with it.
		this._syncAriaDescribedBy();
		if (!this._hasContent || coarsePointerQuery?.matches) return;
		this._interest.enter();
	}

	_handleFocusIn(event: FocusEvent): void {
		if (this.timing === 'never') return;
		this._syncAriaDescribedBy();
		// Chrome focuses a button on the press, before its click: shown for
		// that focus, the tooltip flashed up and went again with the click.
		if (this._pressed) return;
		// Back from an overlay the user closed with a pointer: they just used
		// this control. The browser hands it back itself, or the overlay does.
		if (isPointerMode() && (isHandedFocus() || cameFromOverlay(event.relatedTarget, this))) return;
		this._interest.focus();
	}

	/** A press on the trigger, until the pointer lets go or focus leaves: a release can get lost. */
	_handleTriggerPress(): void {
		this._pressed = true;
		document.addEventListener('pointerup', this._release, true);
		document.addEventListener('pointercancel', this._release, true);
	}

	private _release = (): void => {
		this._pressed = false;
		document.removeEventListener('pointerup', this._release, true);
		document.removeEventListener('pointercancel', this._release, true);
	};

	_handleTriggerLeave(): void {
		this._interest.leave();
	}

	/** Focus guard checks one shadow root level deep for composite triggers. */
	_handleFocusOut(e: FocusEvent): void {
		const slot = this.shadowRoot?.querySelector('slot');
		const assigned = slot?.assignedElements({ flatten: true }) ?? [];
		const related = e.relatedTarget as Node | null;
		const stillInside = related && assigned.some(el =>
			el.contains(related) || (el as HTMLElement).shadowRoot?.contains(related)
		);
		if (stillInside) return;
		this._release();
		this._interest.blur();
	}

	/* A tooltip is transient help for a control; once you activate that control
	 * it has done its job. Without this it lingers on top of whatever the click
	 * opened: a tooltip is popover="manual" and an nldd-popover is
	 * popover="auto", so both sit in the top layer, where z-index does not
	 * apply between them and the last one shown simply paints over the other.
	 * `open` is the consumer's programmatic feedback state (e.g. "Gekopieerd"),
	 * which activation must not cancel. */
	_handleTriggerActivate(): void {
		if (this.open) return;
		this._interest.close();
	}

	_handleTooltipEnter(): void {
		this._interest.enter();
	}

	_handleTooltipLeave(): void {
		this._interest.leave();
	}

	private _listenToScroll(): void {
		this._boundary = undefined;
		clearTimeout(this._fadeTimer);
		this._stopScroll?.();
		const stopScroll = onAncestorScroll(this, this._handleScroll);
		// A resize moves the trigger just as a scroll does, or hides it.
		window.addEventListener('resize', this._handleScroll);
		this._stopScroll = () => {
			stopScroll();
			window.removeEventListener('resize', this._handleScroll);
		};
	}

	/** It fades out beside its trigger, with the text it had. Stopped at once,
	 *  it stood still on the screen while the page scrolled on under it. */
	private _afterFade(): void {
		clearTimeout(this._fadeTimer);
		this._fadeTimer = setTimeout(() => {
			this._stopScroll?.();
			this._stopScroll = undefined;
			this._fadingText = undefined;
		}, cssTimeToMs(getComputedStyle(this).getPropertyValue('--_tooltip-hide-duration')));
	}

	/** A hover tooltip goes when the page scrolls or resizes: it is fixed to the screen,
	 *  and the pointer leaves its trigger without a mouseleave until the
	 *  scrolling stops. One shown by focus or `open` follows its trigger, and
	 *  so does one that is fading out. */
	private _handleScroll = (): void => {
		// A trigger that is gone from the screen (a toolbar that is only there
		// at another width) takes its tooltip along, focused or not.
		if (this._visible && !this.open && this._currentTrigger && !shown(this._currentTrigger)) {
			this._interest.close();
			return;
		}
		if (!this._visible || this.open || this._interest.focused) {
			this._updatePosition();
			return;
		}
		this._interest.close();
	};

	private _handleKeyDown = (e: KeyboardEvent): void => {
		if (e.key !== 'Escape' || !this._visible) return;
		if (this.open) {
			// A forced tooltip belongs to whoever opened it, so only an Escape
			// from inside it counts: one pressed elsewhere is meant for
			// something else, such as the dialog around it.
			if (!e.composedPath().includes(this)) return;
			// WCAG 1.4.13 (Content on Hover or Focus): persistent
			// keyboard-triggered overlay content must be dismissible without
			// moving focus. The consumer controls the open lifecycle (e.g.
			// action-feedback timers) so we can't unilaterally set open=false
			// here — but we DO emit dismiss so the consumer can
			// honor the request. preventDefault keeps the keystroke from
			// bubbling to something else (modal close, etc.) when handled.
			// Does not bubble: nldd-banner and nldd-notification fire a `dismiss`
			// of their own, and a tooltip inside one would close it.
			this.dispatchEvent(new CustomEvent('dismiss'));
			e.preventDefault();
			e.stopPropagation();
			return;
		}
		// Hover/focus-shown tooltips: we own the lifecycle, dismiss directly.
		// The key stops here: with a tooltip showing inside a dialog, sheet or
		// menu, the first press takes the tooltip and the second whatever is
		// around it. Two tooltips showing at once both close on that first
		// press, since each hears it on the document.
		this._interest.dismiss();
		e.preventDefault();
		e.stopPropagation();
	};

	private async _updatePosition(): Promise<void> {
		/* Multiple position calcs can be queued in the same flow (e.g. the
		 * text-change handler and the _visible handler fire in consecutive
		 * cycles). Each call awaits computePosition, so they may resolve
		 * out of order. Version-stamp every call and bail when a newer one
		 * has started — only the latest gets to write style.left/top. */
		const version = ++this._positionVersion;
		const trigger = this._getTriggerElement();
		const tooltip = this._getTooltipElement();
		// No trigger to anchor to: reveal it anyway so the opacity gate can't strand it.
		if (!trigger || !tooltip) { tooltip?.setAttribute('positioned', ''); return; }

		/* Wait for custom fonts so the first measurement matches the
		 * steady-state width. Without this, on a fresh page load the
		 * tooltip body is measured with the fallback font (wider) and
		 * Floating UI places the popover a few pixels off; once the web
		 * font swaps in, the body shrinks but the position is already
		 * committed. document.fonts.ready resolves immediately when all
		 * fonts are loaded, so this is a no-op after the first show. */
		if (document.fonts?.status !== 'loaded') {
			await document.fonts?.ready;
			if (version !== this._positionVersion) return;
		}

		const styles = getComputedStyle(this);
		// A component that opens its tooltip under a finger passes the size of a
		// fingertip (inherited). On touch the tooltip then keeps half of it from the
		// center of the trigger, whatever the trigger's size. Unset, nothing changes.
		const gap = parseInt(styles.getPropertyValue('--_tooltip-offset'), 10);
		const fingertip = parseFloat(styles.getPropertyValue('--context-tooltip-fingertip-size'));
		const distance: OffsetOptions = coarsePointerQuery?.matches && Number.isFinite(fingertip)
			? ({ placement, rects }) => {
				const across = /^(top|bottom)/.test(placement) ? rects.reference.height : rects.reference.width;
				return Math.max(gap, (fingertip - across) / 2);
			}
			: gap;
		// limitShift keeps the tooltip beside its trigger, and hide takes it away
		// once the trigger has scrolled out of view: without them shift pinned it
		// to the edge of the screen, apart from what it describes.
		const { x, y, middlewareData } = await computePosition(trigger, tooltip, {
			placement: this._effectivePlacement,
			strategy: 'fixed',
			middleware: [
				offset(distance),
				flip(),
				shift({ padding: parseInt(styles.getPropertyValue('--_tooltip-shift-padding'), 10), limiter: limitShift() }),
				hide({ boundary: (this._boundary ??= clippingBoundary(trigger)) }),
			],
		});

		if (version !== this._positionVersion) return;
		tooltip.style.left = `${x}px`;
		tooltip.style.top = `${y}px`;
		tooltip.toggleAttribute('reference-hidden', !!middlewareData.hide?.referenceHidden);
		tooltip.setAttribute('positioned', ''); // placed — let it fade in (see _visible handler)
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		document.removeEventListener('keydown', this._handleKeyDown, true);
		this._release();
		clearTimeout(this._fadeTimer);
		this._fadingText = undefined;
		this._stopScroll?.();
		this._stopScroll = undefined;
		this.shadowRoot?.querySelector('slot')?.removeEventListener('slotchange', this._boundSlotChange);
		this._interest.reset();
		// Clean up aria-describedby on trigger and remove description span from body
		this._currentTrigger?.removeAttribute('aria-describedby');
		this._currentTrigger = null;
		this._descriptionEl?.remove();
		this._descriptionEl = null;
	}

	override render() {
		return tooltipTemplate(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-tooltip': NLDDTooltip;
	}
}
