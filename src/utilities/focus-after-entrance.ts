import { deepActiveElement } from './focus-deep-active-element.js';
import { isTextEntry } from './focus-return.js';

/** Longer than any entrance: a background tab pauses animations, and the
 *  target would then never get its focus. */
const ENTRANCE_TIMEOUT_MS = 1000;

/** iOS zooms in on a focused field with smaller text. */
const NO_ZOOM_FONT_SIZE = '16px';

/**
 * Focuses a text field in a dialog that is still sliding in, on a touch screen.
 *
 * iOS only opens its keyboard for a focus that happens during the tap, and it
 * scrolls the focused field into view from where it is at that moment. In a
 * sheet that slides up, that is below the screen: the page shifts, and the
 * field ends up above the top of the screen. Waiting for the animation loses
 * the tap, and with it the keyboard.
 *
 * So an invisible field at the top of the dialog takes the focus at once, which
 * opens the keyboard without a scroll, and hands it to `target` when the dialog
 * is in place. What was typed in the meantime goes along.
 *
 * Call it right after `showModal()`.
 *
 * @returns true when it takes care of the focus; false when nothing slides or
 *          no keyboard has to open, and the caller can focus `target` itself
 */
export function focusAfterEntrance(dialog: HTMLDialogElement, target: HTMLElement): boolean {
	if (!isTextEntry(target) || !matchMedia('(any-pointer: coarse)').matches) return false;
	if (getComputedStyle(dialog).animationName === 'none') return false;

	const stand = document.createElement('input');
	stand.type = 'text';
	stand.setAttribute('aria-label', nameOf(target));
	stand.style.cssText = `position:fixed;top:0;left:0;opacity:0;pointer-events:none;width:1px;height:1px;border:0;padding:0;font-size:${NO_ZOOM_FONT_SIZE}`;
	// Native and composed: around the overlay it would seem to come from a field.
	for (const type of ['input', 'change']) stand.addEventListener(type, (event) => event.stopPropagation());
	dialog.prepend(stand);
	stand.focus({ preventScroll: true });

	const finish = (event?: Event): void => {
		// animationend bubbles: only the dialog's own counts.
		if (event && event.target !== dialog) return;
		// Of an earlier close: the dialog moved in the DOM and is open again.
		if (event?.type === 'close' && dialog.open) return;
		window.clearTimeout(timer);
		dialog.removeEventListener('animationend', finish);
		dialog.removeEventListener('close', finish);
		// Focus the user moved elsewhere stays there.
		if (dialog.open && !dialog.classList.contains('is-closing') && deepActiveElement() === stand) {
			target.focus({ preventScroll: true });
			// As typing would: the field and the app hear their input events.
			if (stand.value) document.execCommand('insertText', false, stand.value);
		}
		stand.remove();
	};
	const timer = window.setTimeout(finish, ENTRANCE_TIMEOUT_MS);
	dialog.addEventListener('animationend', finish);
	dialog.addEventListener('close', finish);
	return true;
}

function nameOf(target: HTMLElement): string {
	const { accessibleLabel, placeholder } = target as { accessibleLabel?: string; placeholder?: string };
	return accessibleLabel || target.getAttribute('aria-label') || placeholder || '';
}
