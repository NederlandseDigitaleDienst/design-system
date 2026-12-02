import { Decoration, EditorView, WidgetType, type DecorationSet } from '@codemirror/view';
import { Prec, StateEffect, StateField, type EditorState, type Extension, type Range } from '@codemirror/state';
import { CODE_NODES, enclosingNamed, treeAdvanced } from './text-editor.syntax.js';
import { focusChanged, hasFocus, setFocused } from './text-editor.focus.js';
import { relabel } from './text-editor.labels.js';
import '../../content/tooltip/tooltip.js';

/* A variable is data the app already has, written into the text as its key:
 * `Je begint op {{startdatum}}.` (#529). The stored text keeps the key, so the
 * text stays right when the date changes; the editor shows the value. Where
 * the caret or the selection touches it, in a focused editor, the key shows
 * instead, as text to edit, the way hidden marks come back. A key the app does
 * not list stays text. */

export interface TextEditorVariable {
	/** The name between the braces: `startdatum` in `{{startdatum}}`. */
	key: string;
	/** What the value is, said to someone: "Startdatum". Shown on hover, and in
	 *  the text while there is no value. */
	label: string;
	/** What the editor shows in the place of the key. Without it, the variable
	 *  says that it has not been filled in. */
	value?: string;
}

/** `{{key}}`, with the spaces Mustache allows inside the braces. */
export const VARIABLE_RE = /\{\{\s*([\p{L}\p{N}_.-]+)\s*\}\}/gu;

export const setVariables = StateEffect.define<readonly TextEditorVariable[]>();

const variablesField = StateField.define<ReadonlyMap<string, TextEditorVariable>>({
	create: () => new Map(),
	update(value, tr) {
		for (const effect of tr.effects) {
			if (effect.is(setVariables)) return new Map(effect.value.map((variable) => [variable.key, variable]));
		}
		return value;
	},
});

interface Match {
	from: number;
	to: number;
	key: string;
}

class VariableWidget extends WidgetType {
	constructor(readonly label: string, readonly text: string, readonly empty: boolean, readonly selected: boolean) {
		super();
	}

	eq(other: VariableWidget): boolean {
		return other.label === this.label && other.text === this.text && other.empty === this.empty && other.selected === this.selected;
	}

	toDOM(): HTMLElement {
		const token = document.createElement('span');
		token.className = 'cm-md-variable-token';
		token.setAttribute('spellcheck', 'false');
		if (this.empty) token.setAttribute('data-empty', '');
		if (this.selected) token.setAttribute('data-selected', '');
		// Generated content, as for a mention: Safari spellchecks text in the
		// editor despite spellcheck="false".
		const text = document.createElement('span');
		text.className = 'cm-md-variable-token-text';
		text.dataset.text = this.text;
		// Generated content is read unevenly by assistive technology, and the
		// label is otherwise only on hover: say both in real, hidden text.
		text.setAttribute('aria-hidden', 'true');
		const spoken = document.createElement('span');
		spoken.className = 'cm-md-token-spoken';
		spoken.textContent = this.empty ? this.text : `${this.text} (${this.label})`;
		token.append(spoken);
		// Where the value comes from, on hover. Not when the text already says it.
		if (this.empty) {
			token.append(text);
			return token;
		}
		const tooltip = document.createElement('nldd-tooltip');
		tooltip.setAttribute('text', this.label);
		tooltip.append(text);
		token.append(tooltip);
		return token;
	}

	// A click on the value is the editor's: see `clickIntoKey`.
	ignoreEvent(): boolean {
		return false;
	}
}

const keyMark = Decoration.mark({ class: 'cm-md-variable-key' });

/** Every `{{key}}` the app lists, outside code. A scan of the whole text on
 *  each change, on purpose: a text with merge fields is a letter, not a book,
 *  and scanning only the changed lines would mean mapping every match through
 *  the change and waiting for the syntax tree to say what is code. */
function findVariables(state: EditorState): Match[] {
	const variables = state.field(variablesField);
	if (!variables.size) return [];
	const matches: Match[] = [];
	for (const match of state.doc.toString().matchAll(VARIABLE_RE)) {
		const from = match.index;
		// Code is quoted as it is: a `{{key}}` there is about the syntax.
		if (!variables.has(match[1]) || enclosingNamed(state, from, 1, CODE_NODES)) continue;
		matches.push({ from, to: from + match[0].length, key: match[1] });
	}
	return matches;
}

/** Whether a selection takes in the whole variable: then it stays its value,
 *  selected, as a code span does. */
function covered(state: EditorState, match: Match): boolean {
	return state.selection.ranges.some((range) => !range.empty && range.from <= match.from && range.to >= match.to);
}

/** Whether the key of a variable shows: the caret touches it, or a selection
 *  lies inside it, in a focused editor that can be edited. A selection that
 *  only reaches it, as while dragging across, keeps the value: the key would
 *  widen the line under the pointer. */
function revealed(state: EditorState, match: Match): boolean {
	if (state.readOnly || !hasFocus(state)) return false;
	return state.selection.ranges.some((range) => range.empty
		? range.from >= match.from && range.from <= match.to
		: range.from >= match.from && range.to <= match.to);
}

interface VariableTokens {
	matches: Match[];
	/** Which keys show and which values are selected: a rebuild only when it changes. */
	look: string;
	tokens: DecorationSet;
	keys: DecorationSet;
}

function decorate(state: EditorState, matches: Match[], emptyText: (label: string) => string): VariableTokens {
	const variables = state.field(variablesField);
	const tokens: Range<Decoration>[] = [];
	const keys: Range<Decoration>[] = [];
	const shown: string[] = [];
	for (const match of matches) {
		if (revealed(state, match)) {
			shown.push(`${match.from}`);
			keys.push(keyMark.range(match.from, match.to));
			continue;
		}
		const selected = covered(state, match);
		if (selected) shown.push(`s${match.from}`);
		const variable = variables.get(match.key)!;
		const empty = variable.value === undefined || variable.value === '';
		const text = empty ? emptyText(variable.label) : variable.value!;
		tokens.push(Decoration.replace({ widget: new VariableWidget(variable.label, text, empty, selected) }).range(match.from, match.to));
	}
	return { matches, look: shown.join(' '), tokens: Decoration.set(tokens), keys: Decoration.set(keys) };
}

/** A click on a value puts the caret at the end of the name, inside the
 *  braces, so typing changes the name. Left to the editor, the caret lands
 *  beside the value, and the key that appears there is selected. */
function clickIntoKey(field: StateField<VariableTokens>) {
	return EditorView.domEventHandlers({
		mousedown(event, view) {
			// Read-only shows no key to type in: the editor selects as usual.
			if (view.state.readOnly || event.button !== 0 || event.shiftKey || event.detail > 1) return false;
			const token = (event.target as Element).closest?.('.cm-md-variable-token');
			if (!token || !view.contentDOM.contains(token)) return false;
			const from = view.posAtDOM(token);
			const match = view.state.field(field).matches.find((m) => m.from === from);
			if (!match) return false;
			const end = match.from + view.state.sliceDoc(match.from, match.to).indexOf(match.key) + match.key.length;
			event.preventDefault();
			view.focus();
			// With the focus along: the editor hears of it a few milliseconds
			// later, and the key would show only then.
			view.dispatch({ selection: { anchor: end }, effects: setFocused.of(true), userEvent: 'select.pointer' });
			return true;
		},
	});
}

/** The variables as tokens: each `{{key}}` the app lists is drawn as its value
 *  and is one unit for the caret, until the caret reaches it. `emptyText` says
 *  a variable without a value has not been filled in. */
export function variableTokens(emptyText: (label: string) => string): Extension {
	const field = StateField.define<VariableTokens>({
		create: (state) => decorate(state, findVariables(state), emptyText),
		update: (value, tr) => {
			if (tr.docChanged || treeAdvanced(tr.startState, tr.state)
				|| tr.effects.some((effect) => effect.is(setVariables) || effect.is(relabel))) {
				return decorate(tr.state, findVariables(tr.state), emptyText);
			}
			if (!tr.selection && !focusChanged(tr)) return value;
			// The caret moved: only which keys show, and which values are selected, can change.
			const next = decorate(tr.state, value.matches, emptyText);
			return next.look === value.look ? value : next;
		},
		provide: (f) => [EditorView.decorations.from(f, (value) => value.tokens), EditorView.decorations.from(f, (value) => value.keys)],
	});
	return [
		variablesField,
		Prec.highest(field),
		Prec.highest(clickIntoKey(field)),
		EditorView.atomicRanges.of((view) => view.state.field(field, false)?.tokens ?? Decoration.none),
	];
}
