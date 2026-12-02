import { ViewPlugin, type EditorView, type ViewUpdate } from '@codemirror/view';
import type { ChangeDesc, EditorState } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';
import type { SyntaxNode } from '@lezer/common';
import { enclosingNode } from './text-editor.syntax.js';
import { withScheme } from './text-editor.links.js';

/* A link destination typed without a scheme gets one when the caret leaves it.
 *
 * `[tekst](google.com)` is a path under whatever page renders the value, and
 * nobody who typed it meant that (#506). The badge already follows the site;
 * this writes the scheme into the markdown too, so every renderer gets a link
 * that works. Only what the user typed in the destination: a value the app
 * sets, a pasted link and the source of an image stay as they are. The moment
 * is the same as for bold that a space broke: when the caret leaves, or the
 * editor blurs. */

const DESTINATION_PARENTS = new Set(['Link', 'LinkReference']);

interface Range {
	from: number;
	to: number;
}

function isDestination(node: SyntaxNode): boolean {
	return node.name === 'URL' && !!node.parent && DESTINATION_PARENTS.has(node.parent.name);
}

/** The destination of a link or a reference definition that the caret is in. */
function destinationAt(state: EditorState): Range | null {
	const { main } = state.selection;
	if (!main.empty) return null;
	const node = enclosingNode(state, main.head, -1, isDestination);
	if (!node || main.head < node.from || main.head > node.to) return null;
	return { from: node.from, to: node.to };
}

function mapRange(range: Range, changes: ChangeDesc): Range {
	return { from: changes.mapPos(range.from, 1), to: changes.mapPos(range.to, -1) };
}

/** Typing and deleting, not pasting or dropping: a pasted link stays as it is. */
function typed(update: ViewUpdate): boolean {
	return update.transactions.some((tr) => tr.docChanged
		&& (tr.isUserEvent('input.type') || tr.isUserEvent('input.complete') || tr.isUserEvent('delete')));
}

/** The destinations a change touched, the character right after one included:
 *  typing the `)` is what turns `[x](google.com` into a link. */
function touchedDestinations(update: ViewUpdate): Range[] {
	const found: Range[] = [];
	const tree = syntaxTree(update.state);
	update.changes.iterChangedRanges((_fromA, _toA, fromB, toB) => {
		tree.iterate({
			from: Math.max(0, fromB - 1),
			to: toB,
			enter: (node) => {
				if (isDestination(node.node) && node.from <= toB && node.to >= fromB) found.push({ from: node.from, to: node.to });
			},
		});
	});
	return found;
}

/** Writes the scheme in front of the destination that starts at `from`, if it
 *  still needs one. */
function complete(view: EditorView, from: number): void {
	if (view.state.readOnly) return;
	const node = enclosingNode(view.state, from, 1, (n) => isDestination(n) && n.from === from);
	if (!node) return;
	const text = view.state.sliceDoc(node.from, node.to);
	const href = withScheme(text);
	if (href === text || !href.endsWith(text)) return;
	view.dispatch({ changes: { from: node.from, insert: href.slice(0, href.length - text.length) }, userEvent: 'input.link' });
}

class LinkDestination {
	/** The destination the user is typing in, while the caret is in it. */
	editing: Range | null = null;
	private destroyed = false;

	constructor(private readonly view: EditorView) {}

	update(update: ViewUpdate): void {
		const before = this.editing && update.docChanged ? mapRange(this.editing, update.changes) : this.editing;
		const here = destinationAt(update.state);
		const touched = typed(update) ? touchedDestinations(update).map((range) => range.from) : [];
		const done = touched.filter((from) => from !== here?.from);
		const stays = here && (before?.from === here.from || touched.includes(here.from));
		this.editing = stays ? here : null;
		if (before && before.from !== this.editing?.from && !done.includes(before.from)) done.push(before.from);
		if (!done.length) return;
		// A dispatch during an update is an error: wait for it to finish. The
		// last one first, so an earlier insertion does not move a later start.
		queueMicrotask(() => {
			if (this.destroyed) return;
			for (const from of done.sort((a, b) => b - a)) complete(this.view, from);
		});
	}

	destroy(): void {
		this.destroyed = true;
	}
}

export const linkDestination = ViewPlugin.fromClass(LinkDestination);

/** Completes the destination being typed at once, for a blur: the value the
 *  editor commits must hold a link that works. */
export function completeLinkDestination(view: EditorView): void {
	const plugin = view.plugin(linkDestination);
	const editing = plugin?.editing;
	if (!plugin || !editing) return;
	plugin.editing = null;
	complete(view, editing.from);
}
