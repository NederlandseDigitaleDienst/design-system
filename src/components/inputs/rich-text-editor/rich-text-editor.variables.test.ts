import { describe, it, expect } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import type { RichTextEditorVariable } from './rich-text-editor.variables.js';
import './rich-text-editor.js';

type Api = HTMLElement & {
	value: string;
	variables: RichTextEditorVariable[];
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: {
		state: { selection: { main: { head: number; empty: boolean } } };
		contentDOM: HTMLElement;
		dispatch(spec: unknown): void;
		focus(): void;
	};
};

const VARIABLES: RichTextEditorVariable[] = [
	{ key: 'startdatum', label: 'Startdatum', value: '1 maart' },
	{ key: 'standplaats', label: 'Standplaats' },
];

async function withValue(markdown: string): Promise<Api> {
	const el = await fixture<Api>('<nldd-rich-text-editor accessible-label="Tekst" syntax="visible"></nldd-rich-text-editor>');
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

/** The key as text in the editor, where a field should show its value. */
function key(el: Api): string | null {
	return el.shadowRoot.querySelector('.cm-content')!.textContent!.match(/\{\{[^}]*\}\}/)?.[0] ?? null;
}

function tokens(el: Api): { text: string; empty: boolean; tooltip: string | null }[] {
	return [...el.shadowRoot.querySelectorAll<HTMLElement>('.cm-md-variable-token')].map((token) => ({
		text: token.querySelector<HTMLElement>('.cm-md-variable-token-text')!.dataset.text!,
		empty: token.hasAttribute('data-empty'),
		tooltip: token.querySelector('nldd-tooltip')?.getAttribute('text') ?? null,
	}));
}

describe('nldd-rich-text-editor variables', () => {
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

	it('selects a value at the first Backspace or Delete next to it, and removes it at the second', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		const press = (key: string) => el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		el.view.dispatch({ selection: { anchor: 17 } });
		press('Backspace');
		expect(el.value).toBe('Op {{startdatum}} beginnen.');
		expect(el.shadowRoot.querySelector('.cm-md-variable-token')!.hasAttribute('data-selected')).toBe(true);
		press('Backspace');
		expect(el.value).toBe('Op  beginnen.');
		el.value = 'Op {{startdatum}} beginnen.';
		await waitForUpdate(el);
		el.view.dispatch({ selection: { anchor: 3 } });
		press('Delete');
		expect(el.value).toBe('Op {{startdatum}} beginnen.');
		press('Delete');
		expect(el.value).toBe('Op  beginnen.');
		cleanup(el);
	});

	it('is one piece for the caret and for a delete: the arrows step over it, a delete takes it whole', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		const { cursorCharLeft, cursorCharRight, deleteCharBackward, deleteCharForward } = await import('@codemirror/commands');
		el.view.dispatch({ selection: { anchor: 17 } });
		cursorCharLeft(el.view as never);
		expect(el.view.state.selection.main.head).toBe(3);
		cursorCharRight(el.view as never);
		expect(el.view.state.selection.main.head).toBe(17);
		expect(key(el)).toBeNull();
		deleteCharBackward(el.view as never);
		expect(el.value).toBe('Op  beginnen.');
		el.value = 'Op {{startdatum}} beginnen.';
		await waitForUpdate(el);
		el.view.dispatch({ selection: { anchor: 3 } });
		deleteCharForward(el.view as never);
		expect(el.value).toBe('Op  beginnen.');
		cleanup(el);
	});

	it('puts the caret beside a value on a click, and never shows its key', async () => {
		const el = await withValue('In {{standplaats}} beginnen.');
		const text = el.shadowRoot.querySelector<HTMLElement>('.cm-md-variable-token-text')!;
		const rect = text.getBoundingClientRect();
		const at = { bubbles: true, composed: true, clientX: rect.right - 2, clientY: rect.top + rect.height / 2, button: 0, detail: 1 };
		text.dispatchEvent(new MouseEvent('mousedown', at));
		text.dispatchEvent(new MouseEvent('mouseup', at));
		await waitForUpdate(el);
		expect([3, 'In {{standplaats}}'.length]).toContain(el.view.state.selection.main.head);
		expect(key(el)).toBeNull();
		expect(tokens(el)).toHaveLength(1);
		cleanup(el);
	});

	it('makes a field of a key typed whole, at its closing braces', async () => {
		const el = await withValue('Op ');
		await focus(el);
		el.view.dispatch({ changes: { from: 3, insert: '{{startdatum}' }, selection: { anchor: 16 }, userEvent: 'input.type' });
		expect(tokens(el)).toEqual([]);
		el.view.dispatch({ changes: { from: 16, insert: '}' }, selection: { anchor: 17 }, userEvent: 'input.type' });
		expect(el.view.state.selection.main.head).toBe(17);
		expect(tokens(el)).toHaveLength(1);
		expect(el.value).toBe('Op {{startdatum}}');
		cleanup(el);
	});

	it('shows a value selected when a selection takes it in whole', async () => {
		const el = await withValue('Op {{startdatum}} beginnen.');
		await focus(el);
		el.view.dispatch({ selection: { anchor: 1, head: 20 } });
		expect(el.shadowRoot.querySelector('.cm-md-variable-token')!.hasAttribute('data-selected')).toBe(true);
		el.view.dispatch({ selection: { anchor: 1, head: 3 } });
		expect(el.shadowRoot.querySelector('.cm-md-variable-token')!.hasAttribute('data-selected')).toBe(false);
		expect(key(el)).toBeNull();
		cleanup(el);
	});
});
