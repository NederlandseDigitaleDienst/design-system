import { EditorView, keymap } from '@codemirror/view';
import { Prec, type EditorState, type Extension } from '@codemirror/state';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';
import { CODE_BLOCK_NODES, enclosingNamed } from './rich-text-editor.syntax.js';
import { continueMarkup } from './rich-text-editor.list-input.js';
import { selectsTask } from './rich-text-editor.tasks.js';
import { typeaheadOpen } from './rich-text-editor.mentions.js';

/** Whether the caret is in a code block, where Enter stays a new line. Looks at
 *  the node that ends at the caret: an unclosed fence runs to the end of the
 *  text, with the caret after its last character. After the closing fence the
 *  code is done, and Enter sends. */
function caretInCodeBlock(state: EditorState): boolean {
	const head = state.selection.main.head;
	const block = enclosingNamed(state, head, -1, CODE_BLOCK_NODES);
	const closing = block?.lastChild;
	return block !== null && !(closing?.name === 'CodeMark' && closing !== block.firstChild && head >= closing.to);
}

/**
 * Enter sends, for an editor that is a message field. Off while `enabled()`
 * says so, and on a touch screen (where `shortcutsAvailable()` says no): the
 * keyboard there has no Shift for a new line, so the send button sends. An open
 * typeahead keeps Enter for its choice, a composition for its candidate, and a
 * code block for a new line. Shift+Enter is a new line that continues a list or
 * a quote, as Enter does without this. Cmd/Ctrl+Enter sends as well, also from
 * a code block or a typeahead, except on a task line, where it checks the task.
 * Held down it sends no more than once: the repeats do nothing.
 */
export function sendOnEnter(enabled: () => boolean, send: () => void): Extension {
	// A composition keeps Enter for its candidate: CodeMirror drops the key then.
	const applies = (): boolean => enabled() && shortcutsAvailable();
	const enterSends = (view: EditorView): boolean => applies() && !typeaheadOpen(view.state) && !caretInCodeBlock(view.state);
	const modEnterSends = (view: EditorView): boolean => applies() && !selectsTask(view.state);
	// Also after a press that brought the focus here or chose from a list. The
	// keymap does not say whether a key repeats.
	const ignoreRepeats = EditorView.domEventHandlers({
		keydown: (event, view) => event.key === 'Enter' && event.repeat && !event.shiftKey && !event.altKey
			&& (event.metaKey || event.ctrlKey ? modEnterSends(view) : enterSends(view)),
	});
	return Prec.highest([ignoreRepeats, keymap.of([
		{
			key: 'Enter',
			run: (view) => {
				if (!enterSends(view)) return false;
				send();
				return true;
			},
		},
		{
			key: 'Shift-Enter',
			run: (view) => applies() && continueMarkup(view),
		},
		{
			key: 'Mod-Enter',
			run: (view) => {
				if (!modEnterSends(view)) return false;
				send();
				return true;
			},
		},
	])]);
}
