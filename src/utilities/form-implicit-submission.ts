/**
 * Enter in a single-line field submits the form it belongs to.
 *
 * The browser does this by itself and calls it implicit submission, but only
 * for a control that has a form owner. The real `<input>` of an nldd field
 * lives in a shadow root, and form ownership does not cross that boundary:
 * `input.form` is null, so the browser has no form to submit and nothing
 * happens. The component is form-associated through ElementInternals, which
 * does know the form, so the behavior is handed back over that connection. It
 * mirrors what `nldd-button type="submit"` already does from the other side.
 */

import { submitForm, type SubmitterData } from './form-submit.js';

/** Input types that block implicit submission, per the HTML specification. */
const BLOCKING_INPUT_TYPES = new Set([
	'text', 'search', 'url', 'tel', 'email', 'password',
	'date', 'month', 'week', 'time', 'datetime-local', 'number',
]);

/**
 * Whether this control counts for the "more than one field" rule below. Native
 * inputs are classified by type, the way the specification does it; an nldd
 * field says so itself with `static blocksImplicitSubmission = true`.
 */
function blocksImplicitSubmission(el: Element): boolean {
	if (el instanceof HTMLInputElement) return BLOCKING_INPUT_TYPES.has(el.type);
	return (el.constructor as { blocksImplicitSubmission?: boolean }).blocksImplicitSubmission === true;
}

/** A `<button>` without a type is a submit button, and ours carry the same attribute. */
const SUBMIT_BUTTON_SELECTOR = 'button:not([type]), [type="submit"], [type="image"]';

/**
 * Submits as the browser does on Enter: with the name and value of the button
 * it would press, the first submit button in the form. A menu item is no such
 * button, since it is only pressed from its open menu.
 */
function submitWithDefaultButton(form: HTMLFormElement, buttons: Element[]): void {
	const button = buttons.find((candidate) => candidate.localName !== 'nldd-menu-item');
	if (button instanceof HTMLButtonElement || button instanceof HTMLInputElement) {
		form.requestSubmit(button.form === form ? button : null);
		return;
	}
	const { name = '', value = '', disabled, href } = (button ?? {}) as Partial<SubmitterData> & { disabled?: boolean; href?: string };
	submitForm(form, { name: disabled || href ? '' : name, value });
}

/**
 * Submits the form this field belongs to, under the same conditions the browser
 * uses.
 *
 * Does nothing when something already handled the Enter. A component that owns
 * the key calls `preventDefault` when it acts on it and leaves it alone when it
 * does not, so an open date picker keeps its Enter and a token field that
 * commits nothing lets the form through.
 *
 * Without a submit button the specification submits only when the form holds a
 * single field that blocks implicit submission. Reproducing that rule matters
 * more than it looks: an Enter that behaves differently inside this design
 * system than outside it is worse than one that does nothing.
 *
 * @returns whether the form was submitted, so a caller can tell.
 */
export function submitOnEnter(
	host: HTMLElement & { internals: ElementInternals },
	event: KeyboardEvent,
): boolean {
	if (event.key !== 'Enter' || event.isComposing || event.defaultPrevented) return false;

	const form = host.internals.form;
	if (!form) return false;

	const buttons = Array.from(form.querySelectorAll(SUBMIT_BUTTON_SELECTOR));
	if (buttons.length === 0) {
		const blocking = Array.from(form.elements).filter(blocksImplicitSubmission);
		if (blocking.length > 1) return false;
	}

	event.preventDefault();
	submitWithDefaultButton(form, buttons);
	return true;
}
