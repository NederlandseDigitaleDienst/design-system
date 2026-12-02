import { describe, it, expect } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './text-editor.js';

type Api = HTMLElement & {
	value: string;
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: { dispatch(spec: unknown): void };
	toggleHighlight(): void;
	runCommand(name: string): void;
	getState(): { active: { highlight: boolean } };
};

async function withValue(markdown: string, syntax = 'visible'): Promise<Api> {
	const el = await fixture<Api>(`<nldd-text-editor accessible-label="Tekst" syntax="${syntax}"></nldd-text-editor>`);
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	return el;
}

function highlighted(el: Api): string {
	return [...el.shadowRoot.querySelectorAll('.cm-md-highlight')].map((node) => node.textContent).join('');
}

describe('nldd-text-editor highlight', () => {
	it('shows ==text== as marked, and leaves a lone == alone', async () => {
		const el = await withValue('Vul ==de functie== in, want a == b.');
		expect(highlighted(el)).toBe('==de functie==');
		cleanup(el);
	});

	it('opens no highlight on the last two of three', async () => {
		const el = await withValue('a ===b== en c==');
		expect(highlighted(el)).toBe('');
		cleanup(el);
	});

	it('gives highlighted text room at its edges where the == is hidden', async () => {
		const el = await withValue('Vul ==de functie== in.', 'hidden');
		expect(el.shadowRoot.querySelector('.cm-md-highlight-bare')?.textContent).toBe('de functie');
		cleanup(el);
	});

	it('darkens the selected part of highlighted text', async () => {
		const el = await withValue('Vul ==de functie== in.');
		el.view.dispatch({ selection: { anchor: 9, head: 20 } });
		await waitForUpdate(el);
		const selected = [...el.shadowRoot.querySelectorAll('.cm-md-highlight-selected')].map((node) => node.textContent).join('');
		expect(selected).toBe('functie==');
		cleanup(el);
	});

	it('wraps the selection and reports it as active', async () => {
		const el = await withValue('Vul de functie in.');
		el.view.dispatch({ selection: { anchor: 4, head: 15 } });
		el.runCommand('highlight');
		await waitForUpdate(el);
		expect(el.value).toBe('Vul ==de functie== in.');
		expect(el.getState().active.highlight).toBe(true);
		el.toggleHighlight();
		await waitForUpdate(el);
		expect(el.value).toBe('Vul de functie in.');
		cleanup(el);
	});

	it('hides its marks with the syntax hidden, until the caret touches it', async () => {
		const el = await withValue('Vul ==de functie== in.', 'hidden');
		el.view.dispatch({ selection: { anchor: 0 } });
		await waitForUpdate(el);
		expect(highlighted(el)).toBe('de functie');
		cleanup(el);
	});
});
