import { EditorSelection, EditorState, Prec, StateEffect, StateField, type ChangeSpec, type Extension, type Transaction, type TransactionSpec } from '@codemirror/state';
import { invertedEffects } from '@codemirror/commands';
import { EditorView, ViewPlugin, keymap, type ViewUpdate } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';
import { enclosingNamed, enclosingNode } from './rich-text-editor.syntax.js';


// # Held emphasis

/* Emphasis that holds while you type inside it.
 *
 * CommonMark's flanking rules decide whether a `**` opens or closes, and a
 * closing run may not follow whitespace. So `**woord**` is bold and, the moment
 * a space is typed before the closing markers, `**woord **` is not: the line
 * falls back to plain text (the weight, the markers' size, the line height)
 * until the next letter arrives. A bold sentence flickers on every word
 * boundary (#213).
 *
 * The parse is right; showing it that eagerly is not. So the emphasis the caret
 * is in is remembered, and while the caret stays between its markers the styling
 * is held whatever the parser says. When the hold ends (the caret leaves, the
 * editor blurs, a paragraph break cuts the run) the whitespace that broke it is
 * moved outside the markers, `**woord** `. That is what wrapping a selection
 * produces too (#212), so bold made by typing and bold made by selecting end
 * the same. */

/** The emphasis nodes that live by the flanking rules, with the marker the
 *  editor writes for them. Inline code is not among them: a code span keeps its
 *  whitespace and never fails to close. */
export const EMPHASIS_MARKERS: ReadonlyMap<string, string> = new Map([
	['StrongEmphasis', '**'],
	['Emphasis', '*'],
	['Strikethrough', '~~'],
	['TextHighlight', '=='],
]);

/** The blocks that hold inline content. A held emphasis must stay within one:
 *  a paragraph break inside it (Enter twice) ends the run for good. */
const INLINE_BLOCKS = new Set([
	'Paragraph', 'ATXHeading1', 'ATXHeading2', 'ATXHeading3', 'ATXHeading4', 'ATXHeading5', 'ATXHeading6',
	'SetextHeading1', 'SetextHeading2', 'TableCell', 'Task',
]);

/** What may sit between the end of a run's text and its closing marker for the
 *  marker to be moved back to the text: whitespace, and after a line break the
 *  scaffolding Enter writes for the next list item, task or quote line. Text
 *  there means the break fell inside the run, and that is left alone. */
const TRAIL_RE = /^\s*(?:\n\s*(?:(?:[-*+]|\d+[.)]|>|\[[ xX]\])\s*)*)*$/;

export interface HeldEmphasis {
	from: number;
	to: number;
	name: string;
	/** As written: `**` or `__` for strong, `*` or `_` for emphasis. */
	marker: string;
	/** The tree parses the node right now, so the styling is its own and nothing
	 *  is held. Remembered so the hold can take over the moment it stops. */
	live: boolean;
}

/** Starts a hold on markers just written around an empty selection: `****`
 *  parses as nothing, so there is no node to remember, but what is typed
 *  between them is meant to be bold. */
export const holdEmphasis = StateEffect.define<Omit<HeldEmphasis, 'live'>>({
	map: (value, mapping) => ({ ...value, from: mapping.mapPos(value.from, 1), to: mapping.mapPos(value.to, -1) }),
});

function emphasisAround(state: EditorState, pos: number, side: -1 | 1): SyntaxNode | null {
	return enclosingNode(state, pos, side, (node) => EMPHASIS_MARKERS.has(node.name));
}

function inlineBlockAt(state: EditorState, pos: number): SyntaxNode | null {
	return enclosingNamed(state, pos, 1, INLINE_BLOCKS);
}

/** The innermost emphasis the main selection is inside of on both of its sides,
 *  as the tree parses it now. Just before the opening marker or just after the
 *  closing one is outside: text typed there lands outside the emphasis. */
function liveEmphasis(state: EditorState): HeldEmphasis | null {
	const { from, to } = state.selection.main;
	const left = emphasisAround(state, from, -1);
	const right = left && emphasisAround(state, to, 1);
	if (!left || !right || left.from !== right.from || left.to !== right.to) return null;
	const len = EMPHASIS_MARKERS.get(left.name)!.length;
	return { from: left.from, to: left.to, name: left.name, marker: state.sliceDoc(left.from, left.from + len), live: true };
}

/** Whether a remembered emphasis is still worth holding: the selection is between
 *  its markers, both markers are still there, no paragraph break cut it, and
 *  the parser has not made something else of its start. (Typing `**` inside
 *  bold splits it, and then the tree's own reading should show.) */
function holds(state: EditorState, held: HeldEmphasis): boolean {
	const len = held.marker.length;
	const { from, to } = state.selection.main;
	if (from < held.from + len || to > held.to - len) return false;
	const text = state.sliceDoc(held.from, held.to);
	if (text.length < 2 * len || !text.startsWith(held.marker) || !text.endsWith(held.marker)) return false;
	const block = inlineBlockAt(state, held.from);
	if (!block || block.to < held.to) return false;
	const parsed = emphasisAround(state, held.from, 1);
	return !(parsed && parsed.name === held.name && parsed.from === held.from);
}

function mapHeld(held: HeldEmphasis, through: { changes: { mapPos(pos: number, assoc: number): number } }): HeldEmphasis {
	return { ...held, from: through.changes.mapPos(held.from, 1), to: through.changes.mapPos(held.to, -1) };
}

/** The emphasis the caret is in: the tree's own while it parses, and the held
 *  one, mapped along through edits, once it does not. Null outside any. */
export const heldEmphasisField = StateField.define<HeldEmphasis | null>({
	create: (state) => liveEmphasis(state),
	update(prev, tr) {
		// Neither the text nor the caret moved (focus came, the parse went on):
		// a hold stays. `****` on a line of its own parses as a rule, not as an
		// empty bold, and would end the hold before anything is typed.
		if (prev && !prev.live && !tr.docChanged && !tr.selection) return prev;
		// The run the caret was in comes first, live or held: if the tree has let
		// go of it (or still has not taken it up) it is held from here. The tree
		// may well parse an outer emphasis around it, and that one needs no holding.
		if (prev) {
			const held = mapHeld({ ...prev, live: false }, tr);
			if (holds(tr.state, held)) return held;
		}
		const live = liveEmphasis(tr.state);
		if (live) return live;
		const seed = tr.effects.find((effect) => effect.is(holdEmphasis));
		return seed ? { ...seed.value, live: false } : null;
	},
});

interface Repair {
	from: number;
	to: number;
	len: number;
	/** Whitespace between the opening marker and the text. */
	lead: number;
	/** What sits between the text and the closing marker. */
	trail: number;
	/** A space or the start of a line is before the run already, so the lead
	 *  goes rather than moves: `Zie **hoi**`, not `Zie  **hoi**`. */
	dropLead: boolean;
}

/** The whitespace at the inside edges of `held`, or null when there is nothing
 *  to move: no whitespace at the edges, nothing but whitespace inside, or the
 *  markers are gone. The text ends where the opening block's text does: past
 *  a paragraph break the rest of the run can never be inside the emphasis, so
 *  it counts as trail, provided it is scaffolding and not text. */
function repairFor(state: EditorState, held: HeldEmphasis): Repair | null {
	const len = held.marker.length;
	const text = state.sliceDoc(held.from, held.to);
	if (text.length < 2 * len || !text.startsWith(held.marker) || !text.endsWith(held.marker)) return null;
	const inner = text.slice(len, text.length - len);
	const lead = /^\s*/.exec(inner)![0].length;
	const block = inlineBlockAt(state, held.from);
	const inBlock = state.sliceDoc(held.from + len, Math.min(held.to - len, block ? block.to : held.to - len));
	const contentEnd = held.from + len + inBlock.replace(/\s+$/, '').length;
	if (contentEnd <= held.from + len + lead) return null;
	const trail = held.to - len - contentEnd;
	if (!lead && !trail) return null;
	if (!TRAIL_RE.test(state.sliceDoc(contentEnd, held.to - len))) return null;
	const dropLead = held.from === state.doc.lineAt(held.from).from || /\s/.test(state.sliceDoc(held.from - 1, held.from));
	return { from: held.from, to: held.to, len, lead, trail, dropLead };
}

/** Moves the lead in front of the opening marker and the trail past the closing
 *  one. Moving the whitespace rather than the markers keeps an annotation on
 *  the text on the text. */
function repairChanges(state: EditorState, r: Repair): ChangeSpec[] {
	const changes: ChangeSpec[] = [];
	if (r.lead) {
		if (!r.dropLead) changes.push({ from: r.from, insert: state.sliceDoc(r.from + r.len, r.from + r.len + r.lead) });
		changes.push({ from: r.from + r.len, to: r.from + r.len + r.lead });
	}
	if (r.trail) {
		changes.push(
			{ from: r.to - r.len - r.trail, to: r.to - r.len },
			{ from: r.to, insert: state.sliceDoc(r.to - r.len - r.trail, r.to - r.len) },
		);
	}
	return changes;
}

/** Where a position lands after the repair. The markers and the whitespace swap
 *  places, and a caret in the whitespace goes with it past the marker: after
 *  the space it typed, outside the run. With `stay` it stays with the text,
 *  inside the markers. That is what a blur wants: a toolbar click blurs the
 *  editor before its command runs, and the command must find the caret where
 *  the typing was. */
function mapRepair(pos: number, r: Repair, stay: boolean): number {
	const contentStart = r.from + r.len + r.lead;
	const contentEnd = r.to - r.len - r.trail;
	// A lead that goes takes its length from what comes after it.
	const gone = r.dropLead ? r.lead : 0;
	if (r.lead) {
		if (pos > r.from && pos < r.from + r.len) return r.dropLead ? pos : pos + r.lead;
		if (pos >= r.from + r.len && pos < contentStart) return stay ? contentStart - gone : r.dropLead ? r.from : pos - r.len;
	}
	if (r.trail) {
		if (pos > contentEnd && pos <= r.to - r.len) return (stay ? contentEnd : pos + r.len) - gone;
		if (pos > r.to - r.len && pos < r.to) return pos - r.trail - gone;
	}
	return pos >= contentStart ? pos - gone : pos;
}

function repairSpec(state: EditorState, held: HeldEmphasis, stay: boolean): TransactionSpec | null {
	const r = repairFor(state, held);
	if (!r) return null;
	const sel = state.selection;
	return {
		changes: repairChanges(state, r),
		selection: EditorSelection.create(
			sel.ranges.map((range) => EditorSelection.range(mapRepair(range.anchor, r, stay), mapRepair(range.head, r, stay))),
			sel.mainIndex,
		),
		userEvent: 'input.emphasis',
	};
}

/** The changes that move edge whitespace out of `held`, for a command that
 *  steps out of the run itself. Empty when there is nothing to move. */
export function repairChangesFor(state: EditorState, held: HeldEmphasis): ChangeSpec[] {
	const r = repairFor(state, held);
	return r ? repairChanges(state, r) : [];
}

/** Ends a hold at once, for a blur. The display must be right while the editor
 *  is unfocused, and the value it commits must be markdown that renders the way
 *  it looked. With `stay` the caret stays in the run, for a command of the
 *  toolbar that follows; without, it goes along with the space, as when it
 *  leaves the run, for what the user types next. */
export function repairHeldEmphasis(view: EditorView, stay = true): void {
	const held = view.state.field(heldEmphasisField, false);
	if (!held || held.live || view.state.readOnly) return;
	const spec = repairSpec(view.state, held, stay);
	if (spec) view.dispatch(spec);
}

/** Repairs an emphasis the moment its hold ends: the caret left it, or a
 *  paragraph break cut it. A dispatch during an update is an error, so the
 *  repair waits for the update to finish. A microtask is soon enough to land
 *  before the paint, so nothing flickers. */
const repairOnRelease = ViewPlugin.fromClass(class {
	private pending: HeldEmphasis | null = null;
	private destroyed = false;

	constructor(private readonly view: EditorView) {}

	update(update: ViewUpdate): void {
		if (this.pending) this.pending = mapHeld(this.pending, update);
		const before = update.startState.field(heldEmphasisField);
		if (!before) return;
		const gone = mapHeld(before, update);
		const after = update.state.field(heldEmphasisField);
		if (after && after.name === gone.name && after.from === gone.from && after.to === gone.to) return;
		this.pending = gone;
		queueMicrotask(() => this.flush());
	}

	private flush(): void {
		const held = this.pending;
		this.pending = null;
		if (!held || this.destroyed || this.view.state.readOnly) return;
		// Bold with nothing typed in it: dropOnLeave takes it away.
		if (this.view.state.sliceDoc(held.from, held.to) === held.marker + held.marker) return;
		const spec = repairSpec(this.view.state, held, false);
		if (spec) this.view.dispatch(spec);
	}

	destroy(): void {
		this.destroyed = true;
	}
});


// # Empty pairs

/** A pair a press put down around nothing, with whether it put a space beside
 *  it, because a pair against a run that closes or opens there would break it. */
export interface EmptyPair {
	from: number;
	to: number;
	marker: string;
	/** The closing marker when it is not the opening one: `]()` after the `[`
	 *  of a link with neither text nor address. */
	close?: string;
	before: boolean;
	after: boolean;
}

export const putEmptyPair = StateEffect.define<EmptyPair>();

interface DroppedStretch {
	from: number;
	text: string;
	pairs: EmptyPair[];
}

/** Each stretch of text a drop took away, where it stood and with the pairs in
 *  it from its start: undo puts the stretch back, and the pairs with it. The
 *  history maps the place through what happened since. */
const restoreEmptyPairs = StateEffect.define<DroppedStretch[]>({
	map: (stretches, mapping) => stretches.map((stretch) => ({ ...stretch, from: mapping.mapPos(stretch.from, -1) })),
});

/** The pairs undo put back, where it put their stretch back. The text there
 *  confirms it: a stretch the undo did not bring back brings no pairs. */
function restoredPairs(tr: Transaction, stretches: DroppedStretch[]): EmptyPair[] {
	return stretches.flatMap((stretch) => tr.state.sliceDoc(stretch.from, stretch.from + stretch.text.length) === stretch.text
		? stretch.pairs.map((pair) => ({ ...pair, from: stretch.from + pair.from, to: stretch.from + pair.to }))
		: []);
}

function closeOf(pair: EmptyPair): string {
	return pair.close ?? pair.marker;
}

/** Whether the markers of `pair` are still at its edges. */
function intact(state: EditorState, pair: EmptyPair): boolean {
	const open = pair.marker.length;
	const close = closeOf(pair).length;
	return pair.to - pair.from >= open + close
		&& state.sliceDoc(pair.from, pair.from + open) === pair.marker
		&& state.sliceDoc(pair.to - close, pair.to) === closeOf(pair);
}

/** Every pair a press put down, followed through the edits for as long as its
 *  markers stay: bold and then italic puts down two. Whether one is still
 *  empty is asked of the text when it counts. */
export const emptyPairsField = StateField.define<readonly EmptyPair[]>({
	create: () => [],
	update(pairs, tr) {
		const mapped = tr.docChanged
			? pairs.map((pair) => ({ ...pair, from: tr.changes.mapPos(pair.from, 1), to: tr.changes.mapPos(pair.to, -1) }))
			: [...pairs];
		for (const effect of tr.effects) {
			if (effect.is(putEmptyPair)) mapped.push(effect.value);
			if (effect.is(restoreEmptyPairs)) mapped.push(...restoredPairs(tr, effect.value));
		}
		return tr.docChanged || mapped.length !== pairs.length ? mapped.filter((pair) => intact(tr.state, pair)) : pairs;
	},
});

/** The pairs that hold nothing but other empty pairs and white space, each
 *  with the spaces its press put beside it. */
function emptyRanges(state: EditorState): { pair: EmptyPair; from: number; to: number }[] {
	const pairs = [...state.field(emptyPairsField, false) ?? []].sort((one, two) => (one.to - one.from) - (two.to - two.from));
	const empty: { pair: EmptyPair; from: number; to: number }[] = [];
	for (const pair of pairs) {
		const len = pair.marker.length;
		const end = pair.to - closeOf(pair).length;
		// What is in it once the empty pairs in it are left out, wherever they stand.
		let rest = '';
		let at = pair.from + len;
		for (const inner of [...empty].sort((one, two) => one.from - two.from)) {
			if (inner.pair.from < at || inner.pair.to > end) continue;
			rest += state.sliceDoc(at, Math.max(at, inner.from));
			at = Math.min(Math.max(at, inner.to), end);
		}
		rest += state.sliceDoc(at, end);
		if (rest.trim()) continue;
		const from = pair.from - (pair.before && state.sliceDoc(pair.from - 1, pair.from) === ' ' ? 1 : 0);
		const to = pair.to + (pair.after && state.sliceDoc(pair.to, pair.to + 1) === ' ' ? 1 : 0);
		empty.push({ pair, from, to });
	}
	return empty;
}

/** The outermost empty pairs, as changes that take them away. A space in one
 *  goes with it, a line break stays. */
function emptyChanges(state: EditorState, keep?: (pair: EmptyPair) => boolean): { from: number; to: number; insert: string }[] {
	const ranges = emptyRanges(state).filter((range) => !keep?.(range.pair)).sort((one, two) => one.from - two.from);
	const outer: { from: number; to: number }[] = [];
	for (const range of ranges) {
		const last = outer[outer.length - 1];
		if (last && range.from < last.to) last.to = Math.max(last.to, range.to);
		else outer.push({ from: range.from, to: range.to });
	}
	return outer.map((range) => ({ ...range, insert: state.sliceDoc(range.from, range.to).replace(/[^\n]/g, '') }));
}

/** The empty pair put down at `from`–`to`, if the editor put it there. */
export function emptyPairAt(state: EditorState, from: number, to: number): EmptyPair | null {
	return state.field(emptyPairsField, false)?.find((pair) => pair.from === from && pair.to === to) ?? null;
}

/** The changes that take away the empty pairs a press put down. */
export function emptyPairChanges(state: EditorState): { from: number; to: number; insert: string }[] {
	return emptyChanges(state);
}

/** Takes away every empty pair a press put down, as the value goes out. */
export function dropEmptyPairs(view: EditorView): void {
	if (view.state.readOnly) return;
	const changes = emptyChanges(view.state);
	if (changes.length) view.dispatch({ changes, userEvent: 'input.emphasis' });
}

/** A pair taken away comes back with undo, as one the editor follows: also
 *  after a redo took it away again, or a second press. */
const restoreOnUndo = invertedEffects.of((tr) => {
	if (!tr.docChanged) return [];
	const pairs = tr.startState.field(emptyPairsField, false) ?? [];
	const stretches: DroppedStretch[] = [];
	tr.changes.iterChangedRanges((from, to) => {
		const gone = pairs.filter((pair) => pair.from >= from && pair.to <= to);
		if (gone.length) stretches.push({ from, text: tr.startState.sliceDoc(from, to), pairs: gone.map((pair) => ({ ...pair, from: pair.from - from, to: pair.to - from })) });
	});
	return stretches.length ? [restoreEmptyPairs.of(stretches)] : [];
});

/** Whether the caret is between the markers of `pair`. */
function inside(state: EditorState, pair: EmptyPair): boolean {
	const { empty, head } = state.selection.main;
	// A link has a second part to type in: its address, before the `)`.
	const end = closeOf(pair).endsWith('()') ? pair.to - 1 : pair.to - closeOf(pair).length;
	return empty && head >= pair.from + pair.marker.length && head <= end;
}

/** An empty pair goes with its spaces once the caret leaves it: no renderer
 *  makes anything of it. Not on blur, where a toolbar click is about to add a
 *  second format to the first. One that undo brings back gets the caret, so
 *  it stays. A dispatch during an update is an error, so it waits for the
 *  update to finish, and a microtask lands before the paint. */
const dropOnLeave = ViewPlugin.fromClass(class {
	private destroyed = false;

	constructor(private readonly view: EditorView) {}

	update(update: ViewUpdate): void {
		if (!update.selectionSet || !update.state.field(emptyPairsField).length) return;
		const restored = update.transactions.some((tr) => tr.effects.some((effect) => effect.is(restoreEmptyPairs)));
		queueMicrotask(() => {
			if (this.destroyed || this.view.state.readOnly) return;
			const { state } = this.view;
			if (restored) {
				// The innermost empty pair the caret is in, or else the innermost.
				const empty = emptyRanges(state).map((range) => range.pair);
				const innermost = empty.find((pair) => inside(state, pair)) ?? empty[0];
				if (!innermost) return;
				// Held as after a press, so a space typed first goes before it.
				const name = [...EMPHASIS_MARKERS].find(([, marker]) => marker === innermost.marker.replaceAll('_', '*'))?.[0];
				this.view.dispatch({
					selection: inside(state, innermost) ? undefined : { anchor: innermost.from + innermost.marker.length },
					effects: name ? holdEmphasis.of({ from: innermost.from, to: innermost.to, name, marker: innermost.marker }) : [],
				});
				return;
			}
			const changes = emptyChanges(state, (pair) => inside(state, pair));
			if (changes.length) this.view.dispatch({ changes, userEvent: 'input.emphasis' });
		});
	}

	destroy(): void {
		this.destroyed = true;
	}
});

/** Backspace or Delete with the caret in an empty pair takes the pair away,
 *  with the spaces its press put beside it: the innermost one, so bold and
 *  italic go one press at a time. */
function deleteEmptyPair(view: EditorView): boolean {
	const { state } = view;
	if (state.readOnly) return false;
	const { empty, head } = state.selection.main;
	if (!empty) return false;
	const range = emptyRanges(state).find(({ pair }) => head === pair.from + pair.marker.length && head === pair.to - closeOf(pair).length);
	if (!range) return false;
	view.dispatch({ changes: { from: range.from, to: range.to }, selection: { anchor: range.from }, userEvent: 'delete.emphasis' });
	return true;
}


// # Extension

export const emphasisEditing: Extension = [
	heldEmphasisField,
	repairOnRelease,
	emptyPairsField,
	restoreOnUndo,
	dropOnLeave,
	Prec.high(keymap.of([{ key: 'Backspace', run: deleteEmptyPair }, { key: 'Delete', run: deleteEmptyPair }])),
];
