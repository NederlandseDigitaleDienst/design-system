/**
 * The first element with `autofocus` in an overlay that is on screen, in the
 * order the user meets them, or null.
 *
 * - What a `<slot>` in the overlay shows counts too: the calendar an app puts in
 *   an nldd-date-field stands in the popover of that field through a slot.
 * - What is not on screen does not: that same calendar has `autofocus` for when
 *   its own popover opens, and focusing it before then does nothing.
 */
export function findAutofocusTarget(overlay: Element): HTMLElement | null {
	for (const el of overlay.querySelectorAll<HTMLElement>('[autofocus], slot')) {
		if (!(el instanceof HTMLSlotElement)) {
			if (isOnScreen(el)) return el;
			continue;
		}
		for (const assigned of el.assignedElements({ flatten: true })) {
			if (assigned.matches('[autofocus]') && isOnScreen(assigned)) return assigned as HTMLElement;
			const found = findAutofocusTarget(assigned);
			if (found) return found;
		}
	}
	return null;
}

/** No box means `display: none`, on itself or around it, as in a closed popover. */
function isOnScreen(el: Element): boolean {
	return el.getClientRects().length > 0;
}

/**
 * Focus the `[autofocus]` element inside an overlay, if there is one on screen.
 *
 * The browser's own autofocus only reaches natively focusable elements. A
 * design-system field is a custom element whose input sits in its shadow root,
 * so `<nldd-text-field autofocus>` would be skipped entirely and the overlay
 * would open with focus on the dialog. Calling `focus()` on the host covers
 * both: our components forward it inward, and for a native element the browser
 * has already done it, which makes the second call a no-op.
 *
 * Custom elements may not have rendered yet when an overlay opens right after
 * an htmx swap, so a component that exposes `updateComplete` gets a second
 * attempt once it has.
 *
 * @returns true when an autofocus target was found, so the caller can skip its
 *          own fallback focus.
 */
export function focusAutofocusTarget(host: Element): boolean {
	const target = findAutofocusTarget(host);
	if (!target) return false;

	target.focus();

	const pending = (target as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete;
	if (pending && typeof pending.then === 'function') {
		pending.then(() => {
			// Only if focus is still sitting where the overlay left it: a user who
			// clicked elsewhere in the meantime should not be yanked back.
			if (!host.contains(document.activeElement) || document.activeElement === host) {
				target.focus();
			}
		});
	}
	return true;
}
