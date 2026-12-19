import { keymap, type EditorView } from '@codemirror/view';
import { Prec, type EditorState, type Extension } from '@codemirror/state';
import { completionStatus, currentCompletions } from '@codemirror/autocomplete';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { CODE_BLOCK_NODES, enclosingNamed } from './rich-text-editor.syntax.js';
import { continueMarkup } from './rich-text-editor.list-input.js';
import { selectsTask } from './rich-text-editor.tasks.js';

/** Whether the caret is in a code block, where Enter stays a new line. Looks at
 *  the node that ends at the caret: an unclosed fence runs to the end of the
 *  text, with the caret after its last character. */
function caretInCodeBlock(state: EditorState): boolean {
	return enclosingNamed(state, state.selection.main.head, -1, CODE_BLOCK_NODES) !== null;
}

/** Whether a typeahead shows. Right after each letter its status is pending for
 *  a moment, with nothing in view, and Enter then sends. */
function typeaheadOpen(state: EditorState): boolean {
	return completionStatus(state) === 'active' || currentCompletions(state).length > 0;
}

/**
 * Enter sends, for an editor that is a message field. Off while `enabled()`
 * says so, and on a touch screen (where `shortcutsAvailable()` says no): the
 * keyboard there has no Shift for a new line, so the send button sends. An open
 * typeahead keeps Enter for its choice, a composition for its candidate, and a
 * code block for a new line. Shift+Enter is a new line that continues a list or
 * a quote, as Enter does without this. Cmd/Ctrl+Enter sends as well, also from
 * a code block or a typeahead, except on a task line, where it checks the task.
 */
export function sendOnEnter(enabled: () => boolean, send: () => void): Extension {
	const applies = (view: EditorView): boolean => enabled() && shortcutsAvailable() && !view.composing;
	return Prec.highest(keymap.of([
		{
			key: 'Enter',
			run: (view) => {
				if (!applies(view) || typeaheadOpen(view.state) || caretInCodeBlock(view.state)) return false;
				send();
				return true;
			},
		},
		{
			key: 'Shift-Enter',
			run: (view) => applies(view) && continueMarkup(view),
		},
		{
			key: 'Mod-Enter',
			run: (view) => {
				if (!applies(view) || selectsTask(view.state)) return false;
				send();
				return true;
			},
		},
	]));
}
