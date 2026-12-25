import type { EditorState } from '@codemirror/state';
import { CODE_BLOCK_NODES, enclosingNamed } from './rich-text-editor.syntax.js';
import { ITEM_RE, itemsAbove } from './rich-text-editor.list-input.js';
import { ITEM_LINE_RE } from './rich-text-editor.outgoing.js';

/* Pasted text, made into the markdown it looks like. Applies when the paste
 * lands at the start of a line (or on an empty list item), never in a code
 * block, and Cmd/Ctrl+Shift+V skips it. A list of more than one line pasted at
 * the end of a line with text starts on the next line, as if pasted there.
 *
 * - The indent all pasted lines share goes; what one line has more stays, so a
 *   nested list stays nested.
 * - A list from Word, Outlook or a formatted mail arrives as `•`, a tab and the
 *   text: such a bullet becomes `- `, and a tab in the indent counts as four
 *   spaces.
 * - A pasted list nests the way typing does. With indent of its own (or typed
 *   spaces before the caret) it goes one level under the item above; without,
 *   it takes the level of the empty item it lands on, or of the item above.
 *   Each item takes the indent markdown needs under its parent. Without a list
 *   above it starts a list of its own. */

// A bullet from a word processor, with what separates it from the text. Outlook
// writes a second-level bullet as `o` and a tab.
const GLYPH_RE = /^([ \t]*)(?:[•◦▪‣·]|o(?=\t))[ \t]+/;
// A markdown marker with a tab after it, as a word processor writes a number.
const TABBED_MARKER_RE = /^([ \t]*)([-*+]|\d{1,9}[.)])\t+/;
/** The text before the caret on an empty list item: the indent, the marker
 *  and one space. */
const EMPTY_ITEM_BEFORE_CARET_RE = /^( *)([-*+]|\d{1,9}[.)]) $/;
const FENCE_RE = /^ *(`{3,}|~{3,})/;

/** The start of a block: a heading, quote, table, code block or list. */
const BLOCK_START_RE = /^(?:#{1,6}[ \t]|>|\||```|~~~|[-*+][ \t]|\d{1,9}[.)][ \t])/;

/** Formatted text that starts or ends with a block, on lines of its own when
 *  it lands among text: `## Kop` after `Zie ` would be no heading, and text
 *  right after a quote, table or list would be part of it. A table also needs
 *  an empty line before it. A list pasted at the end of a line is left to
 *  planPaste(), which starts it on the next line, and so is one on an empty
 *  item; text under it still gets an empty line. Other blocks on an empty item
 *  are indented under it, so all their lines are in it. */
export function onLinesOfItsOwn(state: EditorState, markdown: string): string {
	const lines = markdown.split('\n');
	const first = lines[0];
	const last = lines[lines.length - 1].trimStart();
	const startsBlock = BLOCK_START_RE.test(first);
	const endsBlock = BLOCK_START_RE.test(last);
	if (!startsBlock && !endsBlock) return markdown;
	const { from, to } = state.selection.main;
	const line = state.doc.lineAt(from);
	const end = state.doc.lineAt(to);
	const before = line.text.slice(0, from - line.from);
	const after = end.text.slice(to - end.from);
	const list = /^(?:[-*+]|\d{1,9}[.)])[ \t]/.test(first);
	if (EMPTY_ITEM_BEFORE_CARET_RE.test(before)) return list ? markdown : lines.map((text, index) => (index && text ? ' '.repeat(before.length) + text : text)).join('\n');
	// Text before it on this line, or right above it.
	const textBefore = before.trim() !== '' || (!before && line.number > 1 && state.doc.line(line.number - 1).text.trim() !== '');
	const textAfter = after.trim() !== '' || (!after && end.number < state.doc.lines && state.doc.line(end.number + 1).text.trim() !== '');
	// The list goes on in an item under it, which stays tight.
	const itemBelow = end.number < state.doc.lines && ITEM_LINE_RE.test(state.doc.line(end.number + 1).text);
	if (startsBlock && list && before.trim() && !after.trim() && markdown.includes('\n')) return textAfter && endsBlock && !itemBelow ? `${markdown}\n` : markdown;
	const apart = first.startsWith('|');
	const head = startsBlock && textBefore ? (before.trim() ? '\n' : '') + (apart ? '\n' : '') : '';
	const continues = /^(?:>|\||[-*+][ \t]|\d{1,9}[.)][ \t])/.test(last);
	const tail = endsBlock && textAfter ? (after.trim() ? '\n' : '') + (continues ? '\n' : '') : '';
	return `${head}${markdown}${tail}`;
}

/** Leading tabs as four columns each. */
function expandIndent(line: string): string {
	const indent = /^[ \t]*/.exec(line)![0];
	let columns = 0;
	for (const char of indent) columns = char === '\t' ? columns + 4 - (columns % 4) : columns + 1;
	return ' '.repeat(columns) + line.slice(indent.length);
}

const leading = (line: string): number => /^ */.exec(line)![0].length;

export interface PastePlan {
	from: number;
	to: number;
	insert: string;
}

/** What a paste of `text` at the selection should become, or null to paste it
 *  as it is. */
export function planPaste(state: EditorState, text: string): PastePlan | null {
	const { from, to } = state.selection.main;
	const line = state.doc.lineAt(from);
	// In code the paste stays as it is, unless the selection starts at the block
	// itself (a select all): then the paste replaces it and is no code.
	const code = enclosingNamed(state, from, 1, CODE_BLOCK_NODES) ?? enclosingNamed(state, line.from, 1, CODE_BLOCK_NODES);
	if (code && code.from < from) return null;
	const before = line.text.slice(0, from - line.from);
	const emptyItem = EMPTY_ITEM_BEFORE_CARET_RE.exec(before);
	// After the text at the end of a line, only a list applies: it starts on the next line.
	const afterText = !emptyItem && before.trim() !== '';
	if (afterText && (from !== line.to || state.doc.lineAt(to).to !== to)) return null;

	let lines = text.split('\n').map((raw) => expandIndent(raw.replace(GLYPH_RE, '$1- ').replace(TABBED_MARKER_RE, '$1$2 ')));
	const filled = lines.filter((l) => l.trim() !== '');
	if (filled.length === 0) return null;
	const shared = Math.min(...filled.map(leading));
	lines = lines.map((l) => (l.trim() === '' ? '' : l.slice(shared)));

	const firstFilled = lines.find((l) => l.trim() !== '')!;
	const isList = ITEM_RE.test(firstFilled) && /\S/.test(firstFilled.replace(ITEM_RE, ''));
	// One line stays where it lands: `- x` after text may be just text.
	if (afterText && (!isList || filled.length < 2)) return null;
	let base = 0;
	let replaceFrom = from;
	if (afterText) {
		// As on the line below this one: with indent of its own, under this item.
		const chain = itemsAbove(state, line.number + 1);
		if (chain.length) base = shared > 0 ? chain[0].contentCol : chain[0].markerCol;
		return { from, to, insert: '\n' + reindentList(lines, base).join('\n') };
	}
	if (isList) {
		const chain = itemsAbove(state, line.number);
		if (emptyItem) {
			replaceFrom = line.from; // the pasted marker takes the place of the editor's
			const indent = emptyItem[1].length;
			base = shared > 0 ? (chain.length ? chain[0].contentCol : indent + emptyItem[2].length + 1) : indent;
		} else {
			replaceFrom = line.from; // typed spaces before the caret make it nest
			if (chain.length) base = shared > 0 || before.length > 0 ? chain[0].contentCol : chain[0].markerCol;
		}
		lines = reindentList(lines, base);
	} else if (emptyItem || shared === 0) {
		// Text on an empty item, or nothing to take away: as it is.
		if (lines.join('\n') === text) return null;
	}

	const insert = lines.join('\n');
	const original = state.sliceDoc(replaceFrom, from) + text;
	return insert === original ? null : { from: replaceFrom, to, insert };
}

/** Every item at the indent markdown needs under its parent, the whole list
 *  shifted to `base`. A marker gets one space after it. A line of text under
 *  an item, indented, continues that item at the column of its text, and keeps
 *  what it has more, as the lines of code in a block in the item. */
function reindentList(lines: string[], base: number): string[] {
	const stack: { orig: number; origContent: number; content: number }[] = [];
	// The code block a line is in, and how far its fence moved: its lines move
	// as far, as a `- ` in it is YAML and no item.
	let fence: { marker: string; shift: number } | null = null;
	const moved = (l: string): string => {
		if (l.trim() === '') return '';
		const orig = leading(l);
		const item = ITEM_RE.exec(l);
		if (item) {
			while (stack.length && stack[stack.length - 1].orig >= orig) stack.pop();
			const col = stack.length ? stack[stack.length - 1].content : base;
			stack.push({ orig, origContent: item[0].length, content: col + item[2].length + 1 });
			return `${' '.repeat(col)}${item[2]} ${l.slice(item[0].length)}`;
		}
		const top = stack[stack.length - 1];
		if (top && orig > top.orig) return ' '.repeat(top.content + Math.max(0, orig - top.origContent)) + l.trimStart();
		stack.length = 0;
		return ' '.repeat(base + orig) + l.trimStart();
	};
	return lines.map((l) => {
		const marker = FENCE_RE.exec(l)?.[1];
		if (fence) {
			const line = l.trim() === '' ? '' : ' '.repeat(Math.max(0, leading(l) + fence.shift)) + l.trimStart();
			if (marker && marker[0] === fence.marker[0] && marker.length >= fence.marker.length && !l.trim().slice(marker.length)) fence = null;
			return line;
		}
		const line = moved(l);
		if (marker) fence = { marker, shift: leading(line) - leading(l) };
		return line;
	});
}
