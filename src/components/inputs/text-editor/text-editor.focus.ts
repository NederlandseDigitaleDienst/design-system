import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import { StateEffect, StateField, type EditorState, type Extension } from '@codemirror/state';

/* Whether the editor has focus, in its state, so a decoration can depend on it.
 * Without focus there is no caret, and the selection that stays behind is not
 * one the user is working in: hidden marks and the keys of variables stay
 * hidden. */

/** Says the editor has focus, or not. The editor sends it itself, a few
 *  milliseconds after the event; a handler that focuses the editor and acts
 *  on it at once sends it along. */
export const setFocused = StateEffect.define<boolean>();

const focused = StateField.define<boolean>({
	create: () => false,
	update(value, tr) {
		for (const effect of tr.effects) if (effect.is(setFocused)) return effect.value;
		return value;
	},
});

/** Whether the user is in the editor: its text has focus, or something inside
 *  its text does, such as the open badge of a link that Tab moves to. To
 *  CodeMirror the editor blurs then, but the caret is still where it was, and
 *  the marks around it stay: hiding them rebuilds the badge and drops the
 *  focus it has. */
function holdsFocus(view: EditorView): boolean {
	if (view.hasFocus) return true;
	const active = (view.root as Document | ShadowRoot).activeElement;
	return active !== null && active !== view.contentDOM && view.contentDOM.contains(active) && view.dom.ownerDocument.hasFocus();
}

/** Keeps the state in step with `holdsFocus`. CodeMirror reports a change of
 *  focus later, with the focus it saw then: a toolbar command dispatches
 *  while its button has focus and then gives focus back, the report of the
 *  blur arrives after that, and nothing reports the focus again. And it knows
 *  nothing of focus inside its text, so a blur is checked here, and so is
 *  focus leaving a badge. */
const focusRepair = ViewPlugin.fromClass(class {
	private pending = false;
	private destroyed = false;
	// Focus has not moved on yet when focusout fires; a task later it has. A timer
	// that fires after destroy() does nothing, because repair() checks `destroyed`.
	private readonly onFocusOut = (): void => {
		setTimeout(() => this.repair(), 0);
	};

	constructor(private readonly view: EditorView) {
		view.dom.addEventListener('focusout', this.onFocusOut);
	}

	update(update: ViewUpdate): void {
		if (this.pending || holdsFocus(update.view) === hasFocus(update.state)) return;
		this.pending = true;
		queueMicrotask(() => {
			this.pending = false;
			this.repair();
		});
	}

	private repair(): void {
		if (this.destroyed) return;
		const held = holdsFocus(this.view);
		if (held !== hasFocus(this.view.state)) this.view.dispatch({ effects: setFocused.of(held) });
	}

	destroy(): void {
		this.destroyed = true;
		this.view.dom.removeEventListener('focusout', this.onFocusOut);
	}
});

// Focus is reported at once; a blur goes through focusRepair, which knows
// whether the focus only moved into the text.
export const focusTracking: Extension = [focused, EditorView.focusChangeEffect.of((_state, focusing) => (focusing ? setFocused.of(true) : null)), focusRepair];

/** Whether the editor has focus. True where focus is not tracked. */
export function hasFocus(state: EditorState): boolean {
	return state.field(focused, false) ?? true;
}

/** Whether the focus changed in this transaction. */
export function focusChanged(tr: { effects: readonly StateEffect<unknown>[] }): boolean {
	return tr.effects.some((effect) => effect.is(setFocused));
}
