import { Decoration, EditorView, WidgetType, keymap, type DecorationSet } from '@codemirror/view';
import { Prec, StateEffect, StateField, type EditorState, type Extension, type Range } from '@codemirror/state';
import { CODE_NODES, enclosingNamed, treeAdvanced } from './rich-text-editor.syntax.js';
import { relabel } from './rich-text-editor.labels.js';
import '../../content/tooltip/tooltip.js';

/* A variable is data the app already has, written into the text as its key:
 * `Je begint op {{startdatum}}.` (#529). The stored text keeps the key, so the
 * text stays right when the date changes; the editor shows the value. A field
 * is one fixed piece, as a mention is: the caret steps over it, the first
 * Backspace or Delete next to it selects it and the second removes it, and to
 * change it you put another one in its place. Its key
 * is never text to edit, so a typo cannot turn it into a key nobody lists. A
 * key the app does not list stays text. */

export interface RichTextEditorVariable {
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

export const setVariables = StateEffect.define<readonly RichTextEditorVariable[]>();

const variablesField = StateField.define<ReadonlyMap<string, RichTextEditorVariable>>({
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

	// A click on the value is the editor's: it puts the caret beside it.
	ignoreEvent(): boolean {
		return false;
	}
}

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

/** Whether a selection takes in the whole variable: then it shows selected,
 *  as a code span does. */
function covered(state: EditorState, match: Match): boolean {
	return state.selection.ranges.some((range) => !range.empty && range.from <= match.from && range.to >= match.to);
}

interface VariableTokens {
	matches: Match[];
	/** Which values are selected: a rebuild only when it changes. */
	look: string;
	tokens: DecorationSet;
}

function decorate(state: EditorState, matches: Match[], emptyText: (label: string) => string): VariableTokens {
	const variables = state.field(variablesField);
	const tokens: Range<Decoration>[] = [];
	const shown: number[] = [];
	for (const match of matches) {
		const selected = covered(state, match);
		if (selected) shown.push(match.from);
		const variable = variables.get(match.key)!;
		const empty = variable.value === undefined || variable.value === '';
		const text = empty ? emptyText(variable.label) : variable.value!;
		tokens.push(Decoration.replace({ widget: new VariableWidget(variable.label, text, empty, selected) }).range(match.from, match.to));
	}
	return { matches, look: shown.join(' '), tokens: Decoration.set(tokens) };
}

/** Deletes a variable in two steps, as a mention: the first Backspace (`dir`
 *  -1) or Delete (1) next to it selects it, so you see what goes, the second
 *  removes it. False without a variable at the caret, or with a selection. */
function selectBeforeDelete(field: StateField<VariableTokens>, dir: -1 | 1) {
	return (view: EditorView): boolean => {
		const { main } = view.state.selection;
		if (!main.empty || view.state.readOnly) return false;
		const match = view.state.field(field).matches.find((m) => (dir < 0 ? m.to : m.from) === main.head);
		if (!match) return false;
		view.dispatch({ selection: { anchor: match.from, head: match.to } });
		return true;
	};
}

/** The variables as tokens: each `{{key}}` the app lists is drawn as its value
 *  and is one unit for the caret. `emptyText` says a variable without a value
 *  has not been filled in. */
export function variableTokens(emptyText: (label: string) => string): Extension {
	const field = StateField.define<VariableTokens>({
		create: (state) => decorate(state, findVariables(state), emptyText),
		update: (value, tr) => {
			if (tr.docChanged || treeAdvanced(tr.startState, tr.state)
				|| tr.effects.some((effect) => effect.is(setVariables) || effect.is(relabel))) {
				return decorate(tr.state, findVariables(tr.state), emptyText);
			}
			if (!tr.selection) return value;
			// The caret moved: only which values are selected can change.
			const next = decorate(tr.state, value.matches, emptyText);
			return next.look === value.look ? value : next;
		},
		provide: (f) => EditorView.decorations.from(f, (value) => value.tokens),
	});
	return [
		variablesField,
		Prec.highest(field),
		Prec.high(keymap.of([
			{ key: 'Backspace', run: selectBeforeDelete(field, -1) },
			{ key: 'Delete', run: selectBeforeDelete(field, 1) },
		])),
		EditorView.atomicRanges.of((view) => view.state.field(field, false)?.tokens ?? Decoration.none),
	];
}
