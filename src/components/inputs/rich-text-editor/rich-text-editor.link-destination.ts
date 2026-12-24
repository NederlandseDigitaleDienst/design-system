import { ViewPlugin, type EditorView, type ViewUpdate } from '@codemirror/view';
import type { ChangeDesc, EditorState } from '@codemirror/state';
import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import type { SyntaxNode } from '@lezer/common';
import { enclosingNode } from './rich-text-editor.syntax.js';
import { withScheme } from './rich-text-editor.links.js';

/* A link destination typed without a scheme gets one when the caret leaves it.
 *
 * `[tekst](google.com)` is a path under whatever page renders the value, and
 * nobody who typed it meant that (#506). The badge already follows the site;
 * this writes the scheme into the markdown too, so every renderer gets a link
 * that works. Only what the user typed, pasted or dropped: a value the app sets
 * and the source of an image stay as they are. The moment is the same as for
 * bold that a space broke: when the caret leaves, or the editor blurs. A link
 * pasted whole is left at once, so it gets its scheme right away. */

const DESTINATION_PARENTS = new Set(['Link', 'LinkReference']);
/** How long the parser may take at most, before the tree it has so far is used. */
const PARSE_BUDGET_MS = 1000;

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

/** Typing, deleting, pasting and dropping: what the user wrote, not what the app set. */
function typed(update: ViewUpdate): boolean {
	return update.transactions.some((tr) => tr.docChanged
		&& ['input.type', 'input.complete', 'input.paste', 'input.drop', 'delete'].some((event) => tr.isUserEvent(event)));
}

/** The destinations a change touched, the character right after one included:
 *  typing the `)` is what turns `[x](google.com` into a link. */
function touchedDestinations(update: ViewUpdate): Range[] {
	const found: Range[] = [];
	let end = 0;
	update.changes.iterChangedRanges((_fromA, _toA, _fromB, toB) => { end = Math.max(end, toB); });
	const tree = parsedTo(update.state, end);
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

/** The tree up to `pos`. CodeMirror parses a long document in slices, as
 *  far as the viewport and a bit beyond: a long paste needs the rest parsed
 *  first, or its later links are not found. */
function parsedTo(state: EditorState, pos: number) {
	return ensureSyntaxTree(state, pos, PARSE_BUDGET_MS) ?? syntaxTree(state);
}

/** The scheme in front of each destination that starts at one of `starts`
 *  and still needs one: one tree to find them all in. */
function schemeChanges(state: EditorState, starts: number[]): { from: number; insert: string }[] {
	if (state.readOnly || !starts.length) return [];
	const tree = parsedTo(state, state.doc.lineAt(Math.max(...starts)).to);
	return starts.flatMap((from) => {
		let node: SyntaxNode | null = tree.resolveInner(from, 1);
		while (node && !(isDestination(node) && node.from === from)) node = node.parent;
		if (!node) return [];
		const text = state.sliceDoc(node.from, node.to);
		const href = withScheme(text);
		if (href === text || !href.endsWith(text)) return [];
		return [{ from, insert: href.slice(0, href.length - text.length) }];
	});
}

/** Writes those schemes in one change: one step for Cmd/Ctrl+Z. */
function complete(view: EditorView, starts: number[]): void {
	const changes = schemeChanges(view.state, starts);
	if (changes.length) view.dispatch({ changes, userEvent: 'input.link' });
}

class LinkDestination {
	/** The destination the user is typing in, while the caret is in it. */
	editing: Range | null = null;
	/** The starts of the destinations to complete once this update is over. */
	private pending: number[] = [];
	private destroyed = false;

	constructor(private readonly view: EditorView) {}

	update(update: ViewUpdate): void {
		const before = this.editing && update.docChanged ? mapRange(this.editing, update.changes) : this.editing;
		const here = destinationAt(update.state);
		const touched = typed(update) ? touchedDestinations(update).map((range) => range.from) : [];
		const done = touched.filter((from) => from !== here?.from);
		const stays = here && (before?.from === here.from || touched.includes(here.from));
		this.editing = stays ? here : null;
		if (before && before.from !== this.editing?.from) done.push(before.from);
		// A paste dispatches again at once, to make the markdown it looks like:
		// what waits follows that change.
		const waiting = this.pending.length > 0;
		if (waiting && update.docChanged) this.pending = this.pending.map((from) => update.changes.mapPos(from, 1));
		this.pending = [...new Set([...this.pending, ...done])];
		if (!this.pending.length || waiting) return;
		// A dispatch during an update is an error: wait for it to finish.
		queueMicrotask(() => {
			const { pending } = this;
			this.pending = [];
			if (!this.destroyed) complete(this.view, pending);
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
	complete(view, [editing.from]);
}

/** What completeLinkDestination() would write, without writing it: the text
 *  that goes out is counted with its scheme. */
export function pendingDestinationChanges(view: EditorView): { from: number; insert: string }[] {
	const editing = view.plugin(linkDestination)?.editing;
	return editing ? schemeChanges(view.state, [editing.from]) : [];
}
