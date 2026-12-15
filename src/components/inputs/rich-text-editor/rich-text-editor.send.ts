import { keymap, type EditorView } from '@codemirror/view';
import { Prec, type EditorState, type Extension } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';
import type { SyntaxNode } from '@lezer/common';
import { completionStatus, currentCompletions } from '@codemirror/autocomplete';
import { insertNewlineContinueMarkupCommand } from '@codemirror/lang-markdown';
import { shortcutsAvailable } from '../../../utilities/shortcut.js';

/** Whether the caret is in a code block, where Enter stays a new line. An
 *  unclosed fence runs to the end of the text, so that counts too. */
function inCodeBlock(state: EditorState): boolean {
	for (let node: SyntaxNode | null = syntaxTree(state).resolveInner(state.selection.main.head, -1); node; node = node.parent) {
		if (node.name === 'FencedCode') return true;
	}
	return false;
}

const continueMarkup = insertNewlineContinueMarkupCommand({ nonTightLists: false });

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
 * a quote, as Enter does without this.
 */
export function sendOnEnter(enabled: () => boolean, send: () => void): Extension {
	const applies = (view: EditorView): boolean => enabled() && shortcutsAvailable() && !view.composing;
	return Prec.highest(keymap.of([
		{
			key: 'Enter',
			run: (view) => {
				if (!applies(view) || typeaheadOpen(view.state) || inCodeBlock(view.state)) return false;
				send();
				return true;
			},
		},
		{
			key: 'Shift-Enter',
			run: (view) => applies(view) && continueMarkup(view),
		},
	]));
}
