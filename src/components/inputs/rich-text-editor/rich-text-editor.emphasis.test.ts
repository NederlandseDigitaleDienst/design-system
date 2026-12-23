import { describe, it, expect } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './rich-text-editor.js';
import { putEmptyPair } from './rich-text-editor.emphasis.js';

type Api = HTMLElement & {
	value: string;
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: {
		state: { selection: { main: { from: number; to: number; head: number } } };
		contentDOM: HTMLElement;
		dispatch(spec: unknown): void;
	};
	toggleBold(): void;
	toggleItalic(): void;
	toggleStrikethrough(): void;
	toggleInlineCode(): void;
	undo(): void;
	redo(): void;
	readonly: boolean;
	annotations: unknown[];
	_settle(): void;
	_sendable(): string;
	getState(): { active: { bold: boolean; italic: boolean } };
};

async function withValue(markdown: string): Promise<Api> {
	const el = await fixture<Api>('<nldd-rich-text-editor accessible-label="Tekst" syntax="visible"></nldd-rich-text-editor>');
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	return el;
}

/** Type `text` at the caret, the way a keystroke does. */
function type(el: Api, text: string): void {
	const { head } = el.view.state.selection.main;
	el.view.dispatch({ changes: { from: head, insert: text }, selection: { anchor: head + text.length }, userEvent: 'input.type' });
}

function select(el: Api, anchor: number, head?: number): void {
	el.view.dispatch({ selection: { anchor, head } });
}

/** The text rendered inside bold runs (the `.cm-md-strong` mark), markers included. */
function boldText(el: Api): string {
	return Array.from(el.shadowRoot.querySelectorAll('.cm-md-strong')).map((node) => node.textContent).join('');
}

// #212: the toggles wrapped the selection literally, whitespace at its edges
// included, and `**woord **` is not bold.
describe('nldd-rich-text-editor emphasis: wrapping a selection', () => {
	it('puts the markers around the word, not around the space that came with it', async () => {
		const el = await withValue('een woord hier');
		select(el, 4, 10); // "woord "
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('een **woord** hier');
		// The selection stays on the word, ready for the next toggle.
		expect(el.view.state.selection.main.from).toBe(6);
		expect(el.view.state.selection.main.to).toBe(11);
		cleanup(el);
	});

	it('the same for a space in front, and for italic and strikethrough', async () => {
		const el = await withValue('een woord hier');
		select(el, 3, 9); // " woord"
		el.toggleItalic();
		await waitForUpdate(el);
		expect(el.value).toBe('een *woord* hier');
		select(el, 4, 12); // "*woord* ", the run with the space after it
		el.toggleItalic();
		await waitForUpdate(el);
		expect(el.value).toBe('een woord hier');
		select(el, 4, 10);
		el.toggleStrikethrough();
		await waitForUpdate(el);
		expect(el.value).toBe('een ~~woord~~ hier');
		cleanup(el);
	});

	it('takes an empty pair away on a second press, also of inline code, which would otherwise become a code block', async () => {
		for (const [toggle, pair] of [['toggleInlineCode', '``'], ['toggleBold', '****'], ['toggleStrikethrough', '~~~~']] as const) {
			const el = await withValue('Zie ');
			select(el, 4);
			el[toggle]();
			expect(el.value, toggle).toBe(`Zie ${pair}`);
			el[toggle]();
			expect([el.value, el.view.state.selection.main.head], toggle).toEqual(['Zie ', 4]);
			cleanup(el);
		}
		// Not one pair of a longer run.
		const el = await withValue('a ``` b');
		select(el, 4);
		el.toggleInlineCode();
		expect(el.value).toBe('a ``` b'.slice(0, 4) + '``' + 'a ``` b'.slice(4));
		cleanup(el);
	});

	it('starts a new run after a space when pressed right after a closed one, which a pair against it would break', async () => {
		for (const [toggle, closed, pair] of [['toggleInlineCode', '`a`', '``'], ['toggleBold', '**a**', '****'], ['toggleStrikethrough', '~~a~~', '~~~~']] as const) {
			const el = await withValue(`Zie ${closed} nu`);
			select(el, 4 + closed.length);
			el[toggle]();
			expect(el.value, toggle).toBe(`Zie ${closed} ${pair} nu`);
			expect(el.view.state.selection.main.head, toggle).toBe(5 + closed.length + pair.length / 2);
			cleanup(el);
		}
		// On, type, off, on: the second run starts after a space.
		const el = await withValue('Zie ');
		select(el, 4);
		el.toggleInlineCode();
		type(el, 'a');
		el.toggleInlineCode();
		el.toggleInlineCode();
		type(el, 'b');
		expect(el.value).toBe('Zie `a` `b`');
		cleanup(el);
		// A third press takes the space away with the empty pair.
		const again = await withValue('Zie **a**');
		select(again, 9);
		again.toggleBold();
		again.toggleBold();
		expect([again.value, again.view.state.selection.main.head]).toEqual(['Zie **a**', 9]);
		cleanup(again);
	});

	it('keeps a space you typed when a pair goes on and off again beside a run', async () => {
		for (const [toggle, closed] of [['toggleBold', '**a**'], ['toggleInlineCode', '`a`'], ['toggleStrikethrough', '~~a~~']] as const) {
			const el = await withValue(`Zie ${closed} en`);
			select(el, 5 + closed.length);
			el[toggle]();
			el[toggle]();
			expect([el.value, el.view.state.selection.main.head], toggle).toEqual([`Zie ${closed} en`, 5 + closed.length]);
			cleanup(el);
		}
		const end = await withValue('Zie **a** ');
		select(end, 10);
		end.toggleBold();
		end.toggleBold();
		expect(end.value).toBe('Zie **a** ');
		cleanup(end);
	});

	it('starts a new run after a space at the start of a run, which the toolbar shows as off', async () => {
		for (const [toggle, run, pair] of [['toggleBold', '**a**', '****'], ['toggleItalic', '*a*', '**'], ['toggleInlineCode', '`a`', '``'], ['toggleStrikethrough', '~~a~~', '~~~~']] as const) {
			const el = await withValue(`x ${run}`);
			select(el, 2);
			el[toggle]();
			expect([el.value, el.view.state.selection.main.head], toggle).toEqual([`x ${pair} ${run}`, 2 + pair.length / 2]);
			// A second press takes the pair and its space away again.
			el[toggle]();
			expect([el.value, el.view.state.selection.main.head], toggle).toEqual([`x ${run}`, 2]);
			cleanup(el);
		}
		const typed = await withValue('**a** x');
		select(typed, 0);
		typed.toggleBold();
		type(typed, 'z');
		expect(typed.value).toBe('**z** **a** x');
		cleanup(typed);
	});

	it('unwraps code between two backticks whole, also with a backtick in it', async () => {
		const el = await withValue('x ``a`b`` y');
		select(el, 5);
		el.toggleInlineCode();
		expect([el.value, el.view.state.selection.main.head]).toEqual(['x a`b y', 3]);
		cleanup(el);
	});

	it('leaves a selection of nothing but whitespace alone', async () => {
		const el = await withValue('een woord hier');
		select(el, 3, 4);
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('een woord hier');
		cleanup(el);
	});

	it('unwraps a run selected whole, markers and trailing space included', async () => {
		const el = await withValue('een **woord** hier');
		select(el, 4, 14); // "**woord** "
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('een woord hier');
		expect(el.view.state.selection.main.from).toBe(4);
		expect(el.view.state.selection.main.to).toBe(10);
		cleanup(el);
	});
});

// #213: every space typed before the closing markers made the run fall back
// to plain text until the next letter arrived.
describe('nldd-rich-text-editor emphasis: holding while typing', () => {
	it('keeps the bold styling when a space is typed before the closing markers', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		type(el, ' ');
		await waitForUpdate(el);
		expect(el.value).toBe('**woord **');
		expect(boldText(el)).toBe('**woord **');
		expect(el.getState().active.bold).toBe(true);
		type(el, 'en');
		await waitForUpdate(el);
		expect(boldText(el)).toBe('**woord en**');
		cleanup(el);
	});

	it('keeps the bold styling through a space in a task, as in a paragraph', async () => {
		for (const start of ['', '- ', '- [ ] ']) {
			const el = await withValue(start);
			select(el, start.length);
			el.toggleBold();
			type(el, 'Dak');
			type(el, ' ');
			await waitForUpdate(el);
			expect(el.getState().active.bold, start).toBe(true);
			type(el, 'isolatie');
			await waitForUpdate(el);
			expect(el.value, start).toBe(`${start}**Dak isolatie**`);
			cleanup(el);
		}
	});

	it('moves the space outside the markers when the caret leaves', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		type(el, ' ');
		select(el, 10); // past the closing markers
		await waitForUpdate(el);
		expect(el.value).toBe('**woord** ');
		expect(el.view.state.selection.main.head).toBe(10);
		expect(boldText(el)).toBe('**woord**');
		expect(el.getState().active.bold).toBe(false);
		cleanup(el);
	});

	it('does so on blur too, with the caret staying inside for the toolbar command that follows', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		type(el, ' ');
		el.view.contentDOM.dispatchEvent(new FocusEvent('blur'));
		await waitForUpdate(el);
		expect(el.value).toBe('**woord** ');
		expect(el.view.state.selection.main.head).toBe(7);
		expect(el.getState().active.bold).toBe(true);
		// The toolbar's bold button, clicked to switch bold off: steps out, past the space.
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('**woord** ');
		expect(el.view.state.selection.main.head).toBe(10);
		cleanup(el);
	});

	it('holds fresh markers too, and takes a leading space away where nothing is before it', async () => {
		const el = await withValue('');
		select(el, 0);
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('****');
		expect(boldText(el)).toBe('****');
		type(el, ' woord');
		await waitForUpdate(el);
		expect(boldText(el)).toBe('** woord**');
		el.toggleBold();
		await waitForUpdate(el);
		// At the start of a line the space goes.
		expect(el.value).toBe('**woord**');
		expect(el.view.state.selection.main.head).toBe(9);
		cleanup(el);
	});

	it('a paragraph break ends the run and closes it after the text', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		type(el, '\n\n');
		await waitForUpdate(el);
		expect(el.value).toBe('**woord**\n\n');
		expect(el.view.state.selection.main.head).toBe(11);
		cleanup(el);
	});

	it('the same in a list, where Enter writes the next item marker', async () => {
		const el = await withValue('- **woord**');
		select(el, 9);
		type(el, '\n- ');
		await waitForUpdate(el);
		expect(el.value).toBe('- **woord**\n- ');
		expect(el.view.state.selection.main.head).toBe(14);
		cleanup(el);
	});

	it('leaves a break that fell inside the run alone', async () => {
		const el = await withValue('*woord meer*');
		select(el, 6);
		type(el, '\n\n');
		await waitForUpdate(el);
		expect(el.value).toBe('*woord\n\n meer*');
		cleanup(el);
	});

	it('lets go when the markers are typed apart', async () => {
		const el = await withValue('**woord**');
		select(el, 4);
		type(el, '**');
		await waitForUpdate(el);
		expect(el.value).toBe('**wo**ord**');
		expect(boldText(el)).toBe('**wo**');
		cleanup(el);
	});

	it('is undone as its own step', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		type(el, ' ');
		select(el, 10);
		await waitForUpdate(el);
		expect(el.value).toBe('**woord** ');
		el.undo();
		await waitForUpdate(el);
		expect(el.value).toBe('**woord **');
		cleanup(el);
	});
});

describe('nldd-rich-text-editor emphasis: the toggle at the end of a run', () => {
	it('steps out of the run instead of unwrapping it', async () => {
		const el = await withValue('**woord**');
		select(el, 7);
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('**woord**');
		expect(el.view.state.selection.main.head).toBe(9);
		cleanup(el);
	});

	it('takes a typed trailing space along, so bold, type, bold ends where the next word starts', async () => {
		const el = await withValue('');
		el.toggleBold();
		await waitForUpdate(el);
		type(el, 'woord ');
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('**woord** ');
		expect(el.view.state.selection.main.head).toBe(10);
		expect(el.getState().active.bold).toBe(false);
		cleanup(el);
	});

	it('still unwraps for a caret inside the word', async () => {
		const el = await withValue('**woord**');
		select(el, 4);
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('woord');
		expect(el.view.state.selection.main.head).toBe(2);
		cleanup(el);
	});

	it('removes markers with nothing between them', async () => {
		const el = await withValue('');
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('****');
		el.toggleBold();
		await waitForUpdate(el);
		expect(el.value).toBe('');
		cleanup(el);
	});

	it('also steps out of inline code', async () => {
		const el = await withValue('`code`');
		select(el, 5);
		el.toggleInlineCode();
		await waitForUpdate(el);
		expect(el.value).toBe('`code`');
		expect(el.view.state.selection.main.head).toBe(6);
		cleanup(el);
	});
});

// #414: bold without a selection left `****` in the value when nothing was typed,
// and on an editor that never had focus it landed at the start.
describe('nldd-rich-text-editor emphasis: an empty pair', () => {
	it('takes away an empty pair once the caret leaves it', async () => {
		const el = await withValue('Ontwikkeling en onderhoud');
		el.view.contentDOM.focus();
		select(el, 12);
		el.toggleBold();
		expect(el.value).toBe('Ontwikkeling**** en onderhoud');
		select(el, 0);
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe('Ontwikkeling en onderhoud');
		cleanup(el);
	});

	it('takes the space a press put beside an empty pair away with it, once the caret leaves it', async () => {
		for (const [value, at] of [['Zie **a** en', 9], ['x **a**', 2], ['**Rijks**overheid', 9]] as const) {
			const el = await withValue(value);
			el.view.contentDOM.focus();
			select(el, at);
			el.toggleBold();
			expect(el.value, value).not.toBe(value);
			select(el, el.value.length);
			await Promise.resolve();
			await waitForUpdate(el);
			expect(el.value, value).toBe(value);
			cleanup(el);
		}
	});

	it('takes away every pair pressed on and left empty once the caret leaves, code too', async () => {
		for (const toggles of [['toggleBold', 'toggleItalic'], ['toggleInlineCode'], ['toggleStrikethrough', 'toggleBold']] as const) {
			const el = await withValue('Zie en');
			el.view.contentDOM.focus();
			select(el, 4);
			for (const toggle of toggles) el[toggle]();
			expect(el.value, toggles.join()).not.toBe('Zie en');
			select(el, 0);
			await Promise.resolve();
			await waitForUpdate(el);
			expect(el.value, toggles.join()).toBe('Zie en');
			cleanup(el);
		}
	});

	it('takes an empty pair away with Backspace or Delete, the innermost first, with the space its press put beside it', async () => {
		const press = (el: Api, key: string): void => {
			el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		};
		for (const key of ['Backspace', 'Delete']) {
			const el = await withValue('Zie **a** en');
			el.view.contentDOM.focus();
			select(el, 9);
			el.toggleBold();
			el.toggleItalic();
			press(el, key);
			expect(el.value, key).toBe('Zie **a** **** en');
			press(el, key);
			expect(el.value, key).toBe('Zie **a** en');
			expect(el.view.state.selection.main.head, key).toBe(9);
			cleanup(el);
		}
	});

	it('takes away a pair with only white space in it once the caret leaves, and keeps a line break', async () => {
		for (const [typed, left] of [[' ', 'Zie en'], ['  ', 'Zie en'], ['\n', 'Zie \nen']] as const) {
			const el = await withValue('Zie en');
			el.view.contentDOM.focus();
			select(el, 4);
			el.toggleBold();
			type(el, typed);
			expect(el.value, JSON.stringify(typed)).toContain('**');
			select(el, 0);
			await Promise.resolve();
			await waitForUpdate(el);
			expect(el.value, JSON.stringify(typed)).toBe(left);
			cleanup(el);
		}
	});

	it('brings a pair it took away back with undo, with the caret in it, and still takes it away after', async () => {
		const el = await withValue('Zie en');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		const pressed = el.value;
		select(el, 0);
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe('Zie en');
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe(pressed);
		expect(el.view.state.selection.main.head).toBe(pressed.indexOf('****') + 2);
		select(el, 0);
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe('Zie en');
		cleanup(el);
	});

	/** Moves the caret to the start and lets the pairs go. */
	async function leave(el: Api): Promise<void> {
		select(el, 0);
		await Promise.resolve();
		await waitForUpdate(el);
	}

	it('still follows a pair after undo, redo and undo again', async () => {
		const el = await withValue('Zie en');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		await leave(el);
		el.undo();
		await Promise.resolve();
		el.redo();
		await Promise.resolve();
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toContain('****');
		expect(el._sendable()).toBe('Zie en');
		await leave(el);
		expect(el.value).toBe('Zie en');
		cleanup(el);
	});

	it('still follows a pair a second press took away, after undo', async () => {
		const el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		// Past the time in which undo takes the two presses as one.
		await new Promise((resolve) => setTimeout(resolve, 600));
		el.toggleBold();
		expect(el.value).toBe('Zie ');
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe('Zie ****');
		expect(el._sendable()).toBe('Zie ');
		cleanup(el);
	});

	it('counts a pair as empty with a space and another empty pair in it', async () => {
		const el = await withValue('Hoi ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		type(el, ' ');
		el.toggleItalic();
		expect(el.value).toBe('Hoi ** ****');
		expect(el._sendable()).toBe('Hoi ');
		cleanup(el);
	});

	it('puts a space typed first before a pair that undo brought back, as after a press', async () => {
		const el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		await leave(el);
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		type(el, ' hoi');
		el._settle();
		// A space is before it already, so the typed one goes.
		expect(el.value).toBe('Zie **hoi**');
		cleanup(el);
	});

	it('puts a space typed first before a pair that undo brought back with the caret in it', async () => {
		for (const start of ['Zie ', 'Zie']) {
			const el = await withValue(start);
			el.view.contentDOM.focus();
			select(el, start.length);
			el.toggleBold();
			await new Promise((resolve) => setTimeout(resolve, 600));
			el.toggleBold();
			el.undo();
			await Promise.resolve();
			await waitForUpdate(el);
			type(el, ' hoi');
			el._settle();
			expect(el.value, start).toBe('Zie **hoi**');
			cleanup(el);
		}
	});

	it('follows a pair through an undo that takes a Backspace after it along', async () => {
		const el = await withValue('Zien');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		const pressed = el.value;
		const press = (key: string): void => {
			el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		};
		// Past the time in which undo takes the press along, and with the two
		// Backspaces as one step.
		await new Promise((resolve) => setTimeout(resolve, 600));
		press('Backspace');
		press('Backspace');
		expect(el.value).toBe('Zie');
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toBe(pressed);
		expect(el._sendable()).toBe('Zien');
		cleanup(el);
	});

	it('follows two pairs that went in one step, each in its own place, after undo', async () => {
		const el = await withValue('Zie  en ');
		el.view.contentDOM.focus();
		// Readonly while they go down, so the caret in one does not take the other.
		el.readonly = true;
		await el.updateComplete;
		const pair = { marker: '**', before: false, after: false };
		el.view.dispatch({
			changes: [{ from: 4, insert: '****' }, { from: 8, insert: '****' }],
			selection: { anchor: 6 },
			effects: [putEmptyPair.of({ ...pair, from: 4, to: 8 }), putEmptyPair.of({ ...pair, from: 12, to: 16 })],
		});
		await Promise.resolve();
		el.readonly = false;
		await el.updateComplete;
		expect(el.value).toBe('Zie **** en ****');
		// Past the time in which undo takes the pairs along.
		await new Promise((resolve) => setTimeout(resolve, 600));
		await leave(el);
		expect(el.value).toBe('Zie  en ');
		el.undo();
		await Promise.resolve();
		await waitForUpdate(el);
		// Both came back and are followed: the one with the caret stays, the
		// other goes as any empty pair the caret is not in.
		expect(el.value).toBe('Zie **** en ');
		expect(el.view.state.selection.main.head).toBe(6);
		expect(el._sendable()).toBe('Zie  en ');
		cleanup(el);
	});

	it('leaves the pairs of a readonly editor alone', async () => {
		const el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		el.readonly = true;
		await el.updateComplete;
		await waitForUpdate(el);
		el._settle();
		expect(el.value).toBe('Zie ****');
		cleanup(el);
	});

	it('gives the text to send without the marks of the annotations', async () => {
		const el = await fixture<Api>('<nldd-rich-text-editor accessible-label="Tekst" annotatable></nldd-rich-text-editor>');
		el.value = 'abc def ghi';
		el.annotations = [{ id: 'a1', start: 4, end: 7, quote: 'def' }];
		await el.updateComplete;
		await waitForUpdate(el);
		el.view.contentDOM.focus();
		select(el, 11);
		el.toggleBold();
		expect(el._sendable()).toBe('abc def ghi');
		cleanup(el);
	});

	it('takes an empty pair away when it is moved in the DOM, where it would forget it', async () => {
		const el = await withValue('Zie en');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleBold();
		const parent = el.parentElement!;
		el.remove();
		parent.append(el);
		await el.updateComplete;
		await waitForUpdate(el);
		expect(el.value).toBe('Zie en');
		cleanup(el);
	});

	it('keeps the pair once something is typed in it', async () => {
		const el = await withValue('Ontwikkeling en onderhoud');
		el.view.contentDOM.focus();
		select(el, 12);
		el.toggleBold();
		type(el, ' x');
		select(el, 0);
		await Promise.resolve();
		await waitForUpdate(el);
		expect(el.value).toContain('**x**');
		cleanup(el);
	});

	it('works at the end of the text on an editor that never had focus', async () => {
		const el = await withValue('Ontwikkeling en onderhoud');
		el.toggleBold();
		expect(el.value).toBe('Ontwikkeling en onderhoud****');
		expect(el.view.state.selection.main.head).toBe('Ontwikkeling en onderhoud**'.length);
		cleanup(el);
	});
});
