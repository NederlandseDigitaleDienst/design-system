import { deepActiveElement } from './focus-deep-active-element.js';
import { ancestorsAcross, isWithin } from './ancestor-walk.js';
import { isPointerMode } from './input-modality.js';

/**
 * Hands focus back to `target` once `overlay` (a popover, menu, sheet or window)
 * has closed. Call it after the close, with the element that had focus when the
 * overlay opened.
 *
 * - Focus the user moved elsewhere, by a click into a field or Tab out of the
 *   overlay, stays there. Only focus still in the overlay, on nothing, or on
 *   `target` itself is handed back.
 * - After the keyboard, `target` gets a plain `focus()` and its ring.
 * - After a mouse or a finger, it gets no ring. The browser's own close step
 *   has often moved focus back already, and WebKit draws a ring for that
 *   script focus. A second `focus()` would be a no-op, so it blurs first and
 *   focuses with `focusVisible: false`. Chromium leaves the ring off itself.
 *   A text field keeps its ring, as it does on any click.
 */
export function returnFocus(target: HTMLElement | null | undefined, overlay: Element): void {
	if (!target || target === document.body || !target.isConnected) return;
	// Compared deep: in a shadow root, document.activeElement is the same host
	// for the opener, the overlay and any other field beside them.
	// On the target or inside it counts as free too: the anchor fallback is a
	// host, such as an nldd-button, whose inner button the browser may have focused.
	if (!focusIsFree(overlay) && !focusIsFree(target)) return;
	focusAsLastInput(target);
}

/**
 * Focuses `target` the way the last input asks for: with its ring after the
 * keyboard, without one after a mouse or a finger. For a component that moves
 * focus itself once its own overlay has closed, where `returnFocus` would leave
 * it where the browser put it. `options` go to `focus()`, such as
 * `preventScroll` for a target that is scrolled to smoothly.
 */
export function focusAsLastInput(target: HTMLElement, options?: FocusOptions): void {
	// A text field keeps its ring, as it does on any click.
	if (!isPointerMode() || isTextEntry(target)) {
		target.focus(options);
		return;
	}
	const active = deepActiveElement();
	if (active && isWithin(active, target)) {
		if (!active.matches(':focus-visible') || isTextEntry(active)) return;
		active.blur();
	}
	const noRing: FocusOptions = { ...options, focusVisible: false };
	target.focus(noRing);
}

/**
 * Focuses `element`, which takes no focus otherwise, with `focusAsLastInput`.
 * It has `tabindex="-1"` only while it has the focus, so a click does not focus
 * it later. The tabindex stays when the window lost the focus, not the
 * element, or when `keep` says so.
 */
export function focusUntilBlur(element: HTMLElement, options?: FocusOptions, keep?: () => boolean): void {
	element.tabIndex = -1;
	const release = (): void => {
		// The window lost the focus, not the element.
		if ((element.getRootNode() as Document | ShadowRoot).activeElement === element) return;
		element.removeEventListener('blur', release);
		if (!keep?.()) element.removeAttribute('tabindex');
	};
	element.addEventListener('blur', release);
	focusAsLastInput(element, options);
}

/**
 * Focuses `container`, or else the first element in it that takes the focus: a
 * component of the app can stand in an element around it. Returns whether
 * something did. `focusAsLastInput` decides on the ring.
 */
export function focusFirstWithin(container: HTMLElement): boolean {
	return [container, ...container.querySelectorAll<HTMLElement>('*')].some((element) => {
		focusAsLastInput(element);
		return element.matches(':focus-within');
	});
}

/**
 * Whether focus is on nothing or still inside `container`, so moving it does
 * not take it from something the user chose. After a click beside an overlay,
 * the browser has put it back where the overlay found it, and in Safari, where
 * a click does not focus a button, that can be a text field next to it.
 */
export function focusIsFree(container: Element): boolean {
	return focusIsNowhere() || isWithin(deepActiveElement()!, container);
}

/** Whether focus is on nothing: no element, or the body. */
export function focusIsNowhere(): boolean {
	const active = deepActiveElement();
	return !active || active === document.body;
}

/** Whether you type in `el`: a text field, a component that says so, or an editor. */
export function isTextEntry(el: HTMLElement): boolean {
	// A component says so itself: its input sits in its shadow root.
	if ((el.constructor as { isTextEntry?: boolean }).isTextEntry === true) return true;
	if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true;
	return el instanceof HTMLInputElement
		&& !['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit'].includes(el.type);
}

type MenuLike = Element & { _rootMenu?: MenuLike; _getAnchorEl?: () => Element | null };

/**
 * The button that opened the menu `el` sits in, if it sits in one: an item or
 * anything else in the menu. An overlay that opens from a choice opens while
 * the item still blinks, and by the time it closes, the menu is closed and the
 * item out of view (#503). A menu without a button leaves `el` as it is.
 */
function openerOfMenu(el: Element): HTMLElement | null {
	for (const n of ancestorsAcross(el)) {
		if (!(n instanceof Element) || n.localName !== 'nldd-menu') continue;
		const root = (n as MenuLike)._rootMenu ?? (n as MenuLike);
		const anchor = root._getAnchorEl?.();
		return anchor instanceof HTMLElement ? anchor : null;
	}
	return null;
}

/**
 * Remembers where focus was when an overlay opened, and hands it back when it
 * closes, through `returnFocus`. One per overlay:
 *
 * ```ts
 * private _focusReturn = new FocusReturn();
 * // on open, before the overlay takes focus
 * this._focusReturn.remember(anchor);
 * // once it has closed
 * this._focusReturn.restore(this);
 * ```
 */
export class FocusReturn {
	private _target: HTMLElement | null = null;
	private _fallback: HTMLElement | null = null;

	/** Remembers what has focus now, inside any shadow roots, so focus goes
	 *  back to that element and not to the host it sits in. With nothing
	 *  focused, as after a click on a button in Safari, it remembers
	 *  `fallback`: an overlay's anchor, so Tab goes on from there. The
	 *  fallback also stands in for a remembered element that has left the page
	 *  by the time the overlay closes, as when a framework renders it anew. */
	remember(fallback?: Element | null): void {
		const active = deepActiveElement();
		this._fallback = (fallback as HTMLElement | null | undefined) ?? null;
		this._target = active && active !== document.body ? openerOfMenu(active) ?? active : this._fallback;
	}

	/** Hands focus back once `overlay` has closed. */
	restore(overlay: Element): void {
		const target = this._target?.isConnected ? this._target : this._fallback;
		this._target = null;
		this._fallback = null;
		returnFocus(target, overlay);
	}
}

/**
 * Drops the repeats of a key that is still held down. For a component that
 * moves focus on the press of a key: held a moment longer, Enter would press
 * the control the focus went to as well, or send the text of a field.
 */
export function ignoreHeldKey(): void {
	const stop = (event: KeyboardEvent): void => {
		if (!event.repeat) {
			window.removeEventListener('keydown', stop, true);
			return;
		}
		event.preventDefault();
		event.stopImmediatePropagation();
	};
	window.addEventListener('keydown', stop, true);
}
