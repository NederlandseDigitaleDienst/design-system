import { describe, it, expect } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { TextEditorVariable } from './text-editor.variables.js';
import './text-editor.js';

type Api = HTMLElement & {
	value: string;
	variables: TextEditorVariable[];
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: {
		state: { selection: { main: { head: number; empty: boolean } } };
		contentDOM: HTMLElement;
		dispatch(spec: unknown): void;
		focus(): void;
	};
};

const VARIABLES: TextEditorVariable[] = [
	{ key: 'startdatum', label: 'Startdatum', value: '1 maart' },
	{ key: 'standplaats', label: 'Standplaats' },
];

async function withValue(markdown: string): Promise<Api> {
	const el = await fixture<Api>('<nldd-text-editor accessible-label="Tekst" syntax="visible"></nldd-text-editor>');
	el.variables = VARIABLES;
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	return el;
}

/** Focus the editor and wait for it to know: the focus change reaches the
 *  state a few milliseconds after the event. */
async function focus(el: Api): Promise<void> {
	el.view.focus();
	await new Promise((resolve) => setTimeout(resolve, 30));
}

function key(el: Api): string | null {
	return el.shadowRoot.querySelector('.cm-md-variable-key')?.textContent ?? null;
}

function tokens(el: Api): { text: string; empty: boolean; tooltip: string | null }[] {
	return [...el.shadowRoot.querySelectorAll<HTMLElement>('.cm-md-variable-token')].map((token) => ({
		text: token.querySelector<HTMLElement>('.cm-md-variable-token-text')!.dataset.text!,
		empty: token.hasAttribute('data-empty'),
		tooltip: token.querySelector('nldd-tooltip')?.getAttribute('text') ?? null,
	}));
}

describe('nldd-text-editor variables', () => {
	it('shows the value of a listed key, and says when there is none', async () => {
		const el = await withValue('Je begint op {{startdatum}} in {{ standplaats }}, zie {{onbekend}}.');
		expect(tokens(el)).toEqual([
			{ text: '1 maart', empty: false, tooltip: 'Startdatum' },
			{ text: 'Standplaats nog niet ingevuld', empty: true, tooltip: null },
		]);
		expect(el.value).toBe('Je begint op {{startdatum}} in {{ standplaats }}, zie {{onbekend}}.');
		cleanup(el);
	});

	it('says the value and its label in text, not only in generated content', async () => {
		const el = await withValue('{{startdatum}} {{standplaats}}');
		const spoken = [...el.shadowRoot.querySelectorAll('.cm-md-token-spoken')].map((span) => span.textContent);
		expect(spoken).toEqual(['1 maart (Startdatum)', 'Standplaats nog niet ingevuld']);
		for (const text of el.shadowRoot.querySelectorAll('.cm-md-variable-token-text')) expect(text.getAttribute('aria-hidden')).toBe('true');
		cleanup(el);
	});

	it('follows a new list of variables', async () => {
		const el = await withValue('{{standplaats}}');
		el.variables = [{ key: 'standplaats', label: 'Standplaats', value: 'Den Haag' }];
		await el.updateComplete;
		await waitForUpdate(el);
		expect(tokens(el)[0].text).toBe('Den Haag');
		cleanup(el);
	});

	it('leaves a key in code alone', async () => {
		const el = await withValue('Schrijf `{{startdatum}}` in de tekst.');
		expect(tokens(el)).toEqual([]);
		cleanup(el);
	});

	it('shows the key where the caret is, to edit, and the value again when it leaves', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		el.view.dispatch({ selection: { anchor: 1 } });
		expect(tokens(el)).toHaveLength(1);
		el.view.dispatch({ selection: { anchor: 3 } });
		expect(tokens(el)).toEqual([]);
		expect(key(el)).toBe('{{startdatum}}');
		const { cursorCharRight, deleteCharBackward } = await import('@codemirror/commands');
		// One character at a time: the key is text.
		cursorCharRight(el.view as never);
		expect(el.view.state.selection.main.head).toBe(4);
		el.view.dispatch({ selection: { anchor: 17 } });
		deleteCharBackward(el.view as never);
		expect(el.value).toBe('Op {{startdatum} beginnen.');
		el.view.dispatch({ changes: { from: 16, insert: '}' }, selection: { anchor: 20 } });
		expect(tokens(el)).toHaveLength(1);
		cleanup(el);
	});

	it('puts the caret at the end of the name on a click, wherever it lands', async () => {
		// Without focus: the click gives it, and the key must show at once.
		const el = await withValue('In {{standplaats}} of {{ startdatum }} beginnen.');
		// The first value, and then the second: the first is its key by then.
		for (const [index, share] of [[0, 0.1], [1, 0.5]] as const) {
			const text = el.shadowRoot.querySelector<HTMLElement>('.cm-md-variable-token-text')!;
			const rect = text.getBoundingClientRect();
			const at = { bubbles: true, composed: true, clientX: rect.left + rect.width * share, clientY: rect.top + rect.height / 2, button: 0, detail: 1 };
			text.dispatchEvent(new MouseEvent('mousedown', at));
			await waitForUpdate(el);
			const end = index === 0 ? 'In {{standplaats'.length : 'In {{standplaats}} of {{ startdatum'.length;
			expect(el.view.state.selection.main.head).toBe(end);
			expect(el.view.state.selection.main.empty).toBe(true);
		}
		cleanup(el);
	});

	it('leaves a click on a value to the editor when it is read-only', async () => {
		const el = await withValue('In {{standplaats}} beginnen.');
		el.setAttribute('readonly', '');
		await waitForUpdate(el);
		const text = el.shadowRoot.querySelector<HTMLElement>('.cm-md-variable-token-text')!;
		const rect = text.getBoundingClientRect();
		const event = new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true, clientX: rect.left + 2, clientY: rect.top + rect.height / 2, button: 0, detail: 1 });
		text.dispatchEvent(event);
		await waitForUpdate(el);
		expect(el.view.state.selection.main.head).not.toBe('In {{standplaats'.length);
		cleanup(el);
	});

	it('keeps the value under a selection, selected when it is taken in whole, and the key for a selection inside it', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		el.view.dispatch({ selection: { anchor: 1, head: 20 } });
		expect(key(el)).toBeNull();
		expect(el.shadowRoot.querySelector('.cm-md-variable-token')!.hasAttribute('data-selected')).toBe(true);
		// Dragging across: the selection reaches it before it takes it in.
		el.view.dispatch({ selection: { anchor: 1, head: 3 } });
		expect(key(el)).toBeNull();
		// Inside the key, as with Shift and the arrows there.
		el.view.dispatch({ selection: { anchor: 3 } });
		el.view.dispatch({ selection: { anchor: 5, head: 8 } });
		expect(key(el)).toBe('{{startdatum}}');
		cleanup(el);
	});

	it('keeps the value where the editor has no focus', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		el.view.dispatch({ selection: { anchor: 3 } });
		expect(key(el)).toBe('{{startdatum}}');
		el.view.contentDOM.blur();
		await new Promise((resolve) => setTimeout(resolve, 30));
		expect(key(el)).toBeNull();
		expect(tokens(el)).toHaveLength(1);
		cleanup(el);
	});
});
