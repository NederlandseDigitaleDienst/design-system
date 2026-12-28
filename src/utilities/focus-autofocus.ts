import { deepActiveElement } from './focus-deep-active-element.js';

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

export interface AutofocusOptions {
	/** Whether the overlay is still open, asked when a late target is ready. */
	isOpen: () => boolean;
	/** How to focus the target, `target.focus()` by default. */
	focus?: (target: HTMLElement) => void;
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
 * An overlay that opens right after an htmx swap can hold a component that has
 * not rendered yet, or whose module the autoloader is still fetching. That one
 * gets focus as soon as it can take it, however long that takes, unless the
 * overlay has closed or the user has moved focus by then.
 *
 * @returns true when the target has focus. On false the caller puts focus on
 *          the overlay itself, where it waits for a late target.
 */
export function focusAutofocusTarget(overlay: Element, options: AutofocusOptions): boolean {
	const target = findAutofocusTarget(overlay);
	if (target) return focusOnceReady(target, overlay, options);

	// What is put in the overlay as it opens can come on screen after the
	// component around it has updated: nldd-inline-dialog in an nldd-modal-dialog
	// shows its content area once there is content. By the next frame it has.
	requestAnimationFrame(() => {
		if (!options.isOpen() || !isFocusOnOverlay(overlay)) return;
		const late = findAutofocusTarget(overlay);
		if (late) focusOnceReady(late, overlay, options);
	});
	return false;
}

function focusOnceReady(target: HTMLElement, overlay: Element, { isOpen, focus = (el) => el.focus() }: AutofocusOptions): boolean {
	focus(target);
	if (target.matches(':focus-within')) return true;

	if (target.localName.includes('-')) {
		void customElements.whenDefined(target.localName)
			.then(() => (target as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete)
			.then(() => {
				if (isOpen() && isOnScreen(target) && isFocusOnOverlay(overlay)) focus(target);
			});
	}
	return false;
}

/** On the overlay or the `<dialog>` in its shadow root, or nowhere, as after a
 *  click on an empty part. */
function isFocusOnOverlay(overlay: Element): boolean {
	const active = deepActiveElement();
	return !active || active === document.body || active === overlay || active.getRootNode() === overlay.shadowRoot;
}
