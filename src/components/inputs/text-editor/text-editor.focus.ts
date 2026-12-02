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

/** CodeMirror reports a change of focus later, with the focus it saw then. A
 *  toolbar command dispatches while its button has focus and then gives focus
 *  back: the report of the blur arrives after that, and nothing reports the
 *  focus again. This sets the state to the real focus after such an update. */
const focusRepair = ViewPlugin.fromClass(class {
	private pending = false;
	private destroyed = false;

	constructor(private readonly view: EditorView) {}

	update(update: ViewUpdate): void {
		if (this.pending || update.view.hasFocus === hasFocus(update.state)) return;
		this.pending = true;
		queueMicrotask(() => {
			this.pending = false;
			const { view } = this;
			if (!this.destroyed && view.hasFocus !== hasFocus(view.state)) view.dispatch({ effects: setFocused.of(view.hasFocus) });
		});
	}

	destroy(): void {
		this.destroyed = true;
	}
});

export const focusTracking: Extension = [focused, EditorView.focusChangeEffect.of((_state, focusing) => setFocused.of(focusing)), focusRepair];

/** Whether the editor has focus. True where focus is not tracked. */
export function hasFocus(state: EditorState): boolean {
	return state.field(focused, false) ?? true;
}

/** Whether the focus changed in this transaction. */
export function focusChanged(tr: { effects: readonly StateEffect<unknown>[] }): boolean {
	return tr.effects.some((effect) => effect.is(setFocused));
}
