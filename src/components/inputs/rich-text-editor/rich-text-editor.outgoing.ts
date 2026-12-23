import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import type { ChangeSet, EditorState } from '@codemirror/state';
import type { SyntaxNode } from '@lezer/common';
import { emptyPairChanges } from './rich-text-editor.emphasis.js';
import { inCodeBlock } from './rich-text-editor.syntax.js';

/* What goes before the text is sent, and only then: while typing, `- ` is a
 * bullet about to get its text and `[tekst]()` a link about to get its address.
 *
 * - A pair pressed on and left empty goes, as when the caret leaves it.
 * - A link without an address keeps its text: `[tekst]()` sends `tekst`. A
 *   link without text is its address: `[](https://x.nl)` sends
 *   `<https://x.nl>`, which shows, where the link would not.
 * - A block without text goes, line and all: a bullet, a numbered item or a
 *   task with nothing after its marker, a heading of only `#`, a quote of only
 *   `>`. Nobody means to send one, and a renderer makes an empty block of it.
 *   A bullet whose text is on the indented line under it gets that text:
 *   `- ` and `  vervolg` send `- vervolg`. No empty bullet stays, so none can
 *   make the line of text above it a heading.
 * - A marker typed on its own, without the space a list item gets, is text:
 *   `-` or `1.` alone sends `\-` or `1\.`, so it shows as it was typed.
 * - Empty lines at the end go. */

const PARSE_BUDGET = 1000;
const HEADINGS = /^ATXHeading[1-6]$/;
/** A list or task marker with nothing after it. Right under a line of text
 *  Markdown reads it as more of that text, or `- ` as a line that makes it a
 *  heading, but the editor shows a bullet, and that is what was meant. */
const EMPTY_ITEM_RE = /^[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]*)?$/;
/** A line that starts a list item of its own. */
const ITEM_RE = /^[ \t]*(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)/;

function parsed(state: EditorState) {
	return ensureSyntaxTree(state, state.doc.length, PARSE_BUDGET) ?? syntaxTree(state);
}

/** `[tekst]()` as its text: the marks are `[`, `]`, `(` and `)`, with no
 *  address between the last two. */
function linkWithoutAddress(state: EditorState, node: SyntaxNode): { from: number; to: number; insert: string } | null {
	const marks = node.getChildren('LinkMark');
	if (node.getChild('URL') || marks.length !== 4 || state.sliceDoc(marks[2].from, marks[2].to) !== '(') return null;
	if (state.sliceDoc(marks[2].to, marks[3].from).trim()) return null;
	return { from: node.from, to: node.to, insert: state.sliceDoc(marks[0].to, marks[1].from) };
}

/** `[](https://x.nl)` as `<https://x.nl>`, or the address as it is when it
 *  has no scheme: a link without text shows nothing. */
function linkWithoutText(state: EditorState, node: SyntaxNode): { from: number; to: number; insert: string } | null {
	const marks = node.getChildren('LinkMark');
	const url = node.getChild('URL');
	if (!url || marks.length < 2 || state.sliceDoc(marks[0].to, marks[1].from).trim()) return null;
	const address = state.sliceDoc(url.from, url.to).replace(/^<|>$/g, '');
	// With a scheme it can be an autolink. Without, `<…>` would read as HTML, so
	// the address is the text of the link, with a backslash before what would
	// format it.
	const text = address.replace(/[\\`*_[\]<>~|!]/g, '\\$&');
	return { from: node.from, to: node.to, insert: /^[a-z][a-z\d+.-]*:\S+$/i.test(address) ? `<${address}>` : `[${text}](${address})` };
}

/** The marker of a list item that holds nothing at all, not even the space
 *  after it: a `-` or `1.` that was typed as text. */
function bareMark(state: EditorState, node: SyntaxNode): SyntaxNode | null {
	const mark = node.name === 'ListItem' ? node.getChild('ListMark') : null;
	return mark && mark.to === node.to && !/[ \t]/.test(state.sliceDoc(mark.to, mark.to + 1)) ? mark : null;
}

/** Whether a block holds nothing but its markers and white space. */
function emptyBlock(state: EditorState, node: SyntaxNode): boolean {
	const text = state.sliceDoc(node.from, node.to);
	if (node.name === 'ListItem') {
		const mark = node.getChild('ListMark');
		return !!mark && !bareMark(state, node) && !state.sliceDoc(mark.to, node.to).replace(/^\s*\[[ xX]\]/, '').trim();
	}
	if (HEADINGS.test(node.name)) return !text.replace(/^#{1,6}/, '').replace(/(?:^|\s)#+\s*$/, '').trim();
	if (node.name === 'Blockquote') return !text.replace(/^[ \t]*>/gm, '').trim();
	return false;
}

function linkChanges(state: EditorState): { from: number; to: number; insert: string }[] {
	const changes: { from: number; to: number; insert: string }[] = [];
	parsed(state).iterate({
		enter: (ref) => {
			if (ref.name !== 'Link') return undefined;
			const change = linkWithoutAddress(state, ref.node) ?? linkWithoutText(state, ref.node);
			if (change) changes.push(change);
			return false;
		},
	});
	return changes;
}

/** The lines of each empty block, with one line break that went with them,
 *  and each empty bullet joined to the text on the indented line under it. */
function blockChanges(state: EditorState): { from: number; to: number; insert?: string }[] {
	const lines: { from: number; to: number }[] = [];
	const joins: { from: number; to: number; insert: string }[] = [];
	const take = (start: number, end: number): void => {
		const from = state.doc.lineAt(start).from;
		const to = state.doc.lineAt(end).to;
		lines.push(to < state.doc.length ? { from, to: to + 1 } : { from: Math.max(0, from - 1), to });
	};
	parsed(state).iterate({
		enter: (ref) => {
			if (ref.name !== 'ListItem' && ref.name !== 'Blockquote' && !HEADINGS.test(ref.name)) return undefined;
			if (!emptyBlock(state, ref.node)) return undefined;
			take(ref.from, ref.to);
			return false;
		},
	});
	for (let number = 1; number <= state.doc.lines; number++) {
		const line = state.doc.line(number);
		if (!EMPTY_ITEM_RE.test(line.text) || inCodeBlock(state, line.from)) continue;
		// Text on an indented line right under it is the text of the item. An
		// item there is an item of its own.
		const below = number < state.doc.lines ? state.doc.line(number + 1) : null;
		const indent = below ? /^[ \t]+(?=\S)/.exec(below.text) : null;
		if (below && indent && !ITEM_RE.test(below.text)) {
			// A task keeps its box, ticked or not.
			const mark = /^[ \t]*(?:[-*+]|\d{1,9}[.)])(?:[ \t]+\[[ xX]\])?/.exec(line.text)![0];
			joins.push({ from: line.from + mark.length, to: below.from + indent[0].length, insert: ' ' });
		} else take(line.from, line.to);
	}
	const merged: { from: number; to: number }[] = [];
	for (const range of lines.sort((one, two) => one.from - two.from)) {
		const last = merged[merged.length - 1];
		if (last && range.from <= last.to) last.to = Math.max(last.to, range.to);
		else merged.push({ ...range });
	}
	return [...merged, ...joins.filter((join) => !merged.some((range) => join.from < range.to && join.to > range.from))]
		.sort((one, two) => one.from - two.from);
}

/** A backslash before each marker typed on its own: before the `.` or `)` of
 *  a number, before a bullet. */
function bareMarkChanges(state: EditorState): { from: number; insert: string }[] {
	const changes: { from: number; insert: string }[] = [];
	parsed(state).iterate({
		enter: (ref) => {
			if (ref.name !== 'ListItem') return undefined;
			const mark = bareMark(state, ref.node);
			if (mark) changes.push({ from: /\d/.test(state.sliceDoc(mark.from, mark.from + 1)) ? mark.to - 1 : mark.from, insert: '\\' });
			return undefined;
		},
	});
	return changes;
}

/** The white space at the end, unless it is in code. */
function endChanges(state: EditorState): { from: number; to: number }[] {
	const end = /\s*$/.exec(state.doc.toString())!;
	if (!end[0] || inCodeBlock(state, end.index)) return [];
	return [{ from: end.index, to: state.doc.length }];
}

/** The changes that make the text ready to send, in one set, or null when
 *  there is nothing to change. Each step reads the text the step before it
 *  left: `- []()` is an empty bullet once its link has gone. */
export function sendChanges(state: EditorState): ChangeSet | null {
	let all: ChangeSet | null = null;
	let current = state;
	// The step for empty blocks goes again on what it left: a quote holding
	// only an empty bullet is an empty quote once that bullet has gone.
	const steps = [emptyPairChanges, linkChanges, blockChanges, blockChanges, blockChanges, bareMarkChanges, endChanges];
	for (const step of steps) {
		const specs = step(current);
		if (!specs.length) continue;
		const changes = current.changes(specs);
		all = all ? all.compose(changes) : changes;
		current = current.update({ changes }).state;
	}
	return all;
}
