import { describe, it, expect, afterEach, vi } from 'vitest';
import type { EditorView } from '@codemirror/view';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { sendChanges } from '../../inputs/rich-text-editor/rich-text-editor.outgoing.js';
import './message-composer.js';
import '../../inputs/rich-text-editor/rich-text-editor.js';

// Counts how often the text there is to send is worked out: each time walks
// the whole text.
vi.mock('../../inputs/rich-text-editor/rich-text-editor.outgoing.js', async (original) => {
	const actual = await original<typeof import('../../inputs/rich-text-editor/rich-text-editor.outgoing.js')>();
	return { ...actual, sendChanges: vi.fn(actual.sendChanges) };
});

describe('nldd-message-composer: the text there is to send', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('works out the text there is to send once for each change, also with a limit', async () => {
		el = await fixture('<nldd-message-composer maxlength="500"><nldd-rich-text-editor></nldd-rich-text-editor></nldd-message-composer>');
		await waitForUpdate(el);
		const editor = el.querySelector('nldd-rich-text-editor') as unknown as HTMLElement & { view: EditorView };
		editor.focus();
		vi.mocked(sendChanges).mockClear();
		editor.view.dispatch({ changes: { from: 0, insert: 'Hallo' }, selection: { anchor: 5 }, userEvent: 'input.type' });
		await waitForUpdate(el);
		// Once for each state of the editor, though the composer asks for it in
		// several places as it renders.
		const states = vi.mocked(sendChanges).mock.calls.map(([state]) => state);
		expect(states.length).toBeGreaterThan(0);
		expect(new Set(states).size).toBe(states.length);
	});
});
