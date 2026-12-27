import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './rich-text-editor.js';

type View = {
	contentDOM: HTMLElement;
	dispatch(spec: unknown): void;
	state: { doc: { length: number; toString(): string } };
};
type Editor = HTMLElement & { value: string; enterSends: boolean; readonly: boolean; disabled: boolean; view: View; updateComplete: Promise<boolean> };

async function editor(markdown: string, attrs = 'enter-sends'): Promise<Editor> {
	const el = await fixture<Editor>(`<nldd-rich-text-editor accessible-label="Bericht" ${attrs}></nldd-rich-text-editor>`);
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	el.view.dispatch({ selection: { anchor: el.view.state.doc.length } });
	return el;
}

const press = (el: Editor, init: KeyboardEventInit = {}): boolean => el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', {
	key: 'Enter',
	bubbles: true,
	cancelable: true,
	...init,
}));

/** Cmd on macOS, Ctrl elsewhere, as CodeMirror resolves `Mod-`. */
const mod = { metaKey: navigator.platform.includes('Mac'), ctrlKey: !navigator.platform.includes('Mac') };

/** A screen without hover: a touch screen, where shortcuts are not available. */
function stubTouchScreen(): void {
	const real = window.matchMedia.bind(window);
	vi.stubGlobal('matchMedia', (query: string) => (query === '(any-hover: none)' ? { ...real(query), matches: true } : real(query)));
}

describe('nldd-rich-text-editor – enter-sends', () => {
	let el: Editor;

	afterEach(() => {
		vi.unstubAllGlobals();
		if (el) cleanup(el);
	});

	it('fires send on Enter and leaves the text as it is', async () => {
		el = await editor('Hallo');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		const notCanceled = press(el);
		expect(notCanceled).toBe(false);
		expect(sent).toHaveBeenCalledWith('Hallo');
		expect(el.value).toBe('Hallo');
	});

	it('completes a link address being typed before it sends, as a blur does', async () => {
		el = await editor('[site]()');
		el.view.dispatch({ selection: { anchor: el.view.state.doc.length - 1 } });
		el.view.dispatch({ changes: { from: el.view.state.doc.length - 1, insert: 'example.nl' }, selection: { anchor: el.view.state.doc.length - 1 + 'example.nl'.length }, userEvent: 'input.type' });
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		press(el);
		expect(sent).toHaveBeenCalledWith('[site](https://example.nl)');
	});

	it('closes the bold before it sends, and the next word goes after the space', async () => {
		el = await editor('**woord**');
		el.view.dispatch({ selection: { anchor: 7 } });
		const type = (text: string) => {
			const at = (el.view.state as unknown as { selection: { main: { head: number } } }).selection.main.head;
			el.view.dispatch({ changes: { from: at, insert: text }, selection: { anchor: at + text.length }, userEvent: 'input.type' });
		};
		type(' ');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		press(el);
		expect(sent).toHaveBeenCalledWith('**woord** ');
		// Nobody cleared it: the user writes on.
		type('verder');
		expect(el.view.state.doc.toString()).toBe('**woord** verder');
	});

	it('sends right after typing, and keeps Enter for a typeahead that shows', async () => {
		el = await editor('');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		const type = (insert: string) => {
			const { length } = el.view.state.doc;
			el.view.dispatch({ changes: { from: length, insert }, selection: { anchor: length + insert.length }, userEvent: 'input.type' });
		};
		(el as unknown as { mentionSource: () => unknown[] }).mentionSource = () => [{ id: 'anouk', label: 'Anouk' }];
		await el.updateComplete;
		type('Hallo');
		// The typeahead looks for a match after each letter; this does not wait for it.
		press(el);
		expect(sent).toHaveBeenCalledOnce();
		expect(el.value).toBe('Hallo');

		el.view.contentDOM.focus();
		type(' @An');
		await vi.waitFor(() => expect(el.shadowRoot!.querySelector('.cm-tooltip-autocomplete')).not.toBeNull());
		press(el);
		expect(sent).toHaveBeenCalledOnce();
	});

	it('sends no more than once while Enter is held, with or without Cmd/Ctrl', async () => {
		el = await editor('Hallo');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		for (const init of [{}, mod]) {
			expect(press(el, { ...init, repeat: true })).toBe(false);
			expect(sent).not.toHaveBeenCalled();
		}
		expect(el.value).toBe('Hallo');
		el.enterSends = false;
		await el.updateComplete;
		press(el, { repeat: true });
		expect(el.value).toBe('Hallo\n');
	});

	it('neither sends nor breaks the line on Enter while the list of the letter before is still there', async () => {
		el = await editor('');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		(el as unknown as { mentionSource: () => unknown[] }).mentionSource = () => [{ id: 'anouk', text: 'Anouk' }];
		await el.updateComplete;
		const type = (insert: string) => {
			const { length } = el.view.state.doc;
			el.view.dispatch({ changes: { from: length, insert }, selection: { anchor: length + insert.length }, userEvent: 'input.type' });
		};
		el.view.contentDOM.focus();
		type('@A');
		await vi.waitFor(() => expect(el.shadowRoot!.querySelector('.cm-tooltip-autocomplete')).not.toBeNull());
		// Right after it opens, CodeMirror takes no choice yet.
		press(el);
		expect([el.value, sent.mock.calls.length]).toEqual(['@A', 0]);
		type('n');
		press(el);
		expect([el.value, sent.mock.calls.length]).toEqual(['@An', 0]);
		await vi.waitFor(() => {
			press(el);
			expect(el.value).toBe('[@Anouk](user:anouk) ');
		});
		expect(sent).not.toHaveBeenCalled();
	});

	it('starts a new line on Shift+Enter, continuing a list', async () => {
		el = await editor('- een');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el, { shiftKey: true });
		expect(sent).not.toHaveBeenCalled();
		expect(el.view.state.doc.toString()).toBe('- een\n- ');
	});

	it('keeps Enter a new line in a code block', async () => {
		el = await editor('```\nconst a = 1;');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el);
		expect(sent).not.toHaveBeenCalled();
	});

	it('sends on Enter after the fence that closes a code block, also in a list', async () => {
		for (const text of ['```\nconst a = 1;\n```', 'Kijk:\n\n```js\nx\n```', '- een\n\n  ```\n  x\n  ```']) {
			el = await editor(text);
			const sent = vi.fn();
			el.addEventListener('send', sent);
			press(el);
			expect(sent, text).toHaveBeenCalledTimes(1);
			expect(el.view.state.doc.toString()).toBe(text);
			cleanup(el);
		}
	});

	it('sends on Cmd/Ctrl+Enter, also from a code block', async () => {
		el = await editor('```\nconst a = 1;');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el, mod);
		expect(sent).toHaveBeenCalledOnce();
		expect(el.value).toBe('```\nconst a = 1;');
	});

	it('sends on Cmd/Ctrl+Enter from a task line too, and checks the task with Shift', async () => {
		el = await editor('- [ ] Bellen');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el, { ...mod, shiftKey: true });
		expect(sent).not.toHaveBeenCalled();
		expect(el.view.state.doc.toString()).toBe('- [x] Bellen');
		press(el, mod);
		expect(sent).toHaveBeenCalledOnce();
		expect(el.view.state.doc.toString()).toBe('- [x] Bellen');
	});

	it('does not send while readonly or disabled', async () => {
		el = await editor('Hallo');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		for (const state of ['readonly', 'disabled'] as const) {
			el[state] = true;
			await el.updateComplete;
			press(el);
			press(el, mod);
			el[state] = false;
			await el.updateComplete;
		}
		expect(sent).not.toHaveBeenCalled();
		expect(el.value).toBe('Hallo');
	});

	it('starts a new line on Enter on a touch screen', async () => {
		el = await editor('Hallo');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		stubTouchScreen();
		press(el);
		expect(sent).not.toHaveBeenCalled();
		expect(el.view.state.doc.toString()).toBe('Hallo\n');
	});

	it('does nothing of the kind without enter-sends', async () => {
		el = await editor('Hallo', '');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el);
		expect(sent).not.toHaveBeenCalled();
	});
});
