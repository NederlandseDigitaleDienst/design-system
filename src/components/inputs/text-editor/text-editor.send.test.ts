import { describe, it, expect, afterEach, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './text-editor.js';

type View = {
	contentDOM: HTMLElement;
	dispatch(spec: unknown): void;
	state: { doc: { length: number; toString(): string } };
};
type Editor = HTMLElement & { value: string; enterSends: boolean; view: View; updateComplete: Promise<boolean> };

async function editor(markdown: string, attrs = 'enter-sends'): Promise<Editor> {
	const el = await fixture<Editor>(`<nldd-text-editor accessible-label="Bericht" ${attrs}></nldd-text-editor>`);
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

describe('nldd-text-editor – enter-sends', () => {
	let el: Editor;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('fires send on Enter and leaves the text as it is', async () => {
		el = await editor('Hallo');
		const sent = vi.fn();
		el.addEventListener('send', (event) => sent((event as CustomEvent).detail.value));
		const notHandled = press(el);
		expect(notHandled).toBe(false);
		expect(sent).toHaveBeenCalledWith('Hallo');
		expect(el.value).toBe('Hallo');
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

	it('does nothing of the kind without enter-sends', async () => {
		el = await editor('Hallo', '');
		const sent = vi.fn();
		el.addEventListener('send', sent);
		press(el);
		expect(sent).not.toHaveBeenCalled();
	});
});
