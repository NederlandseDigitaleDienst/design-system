import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { EmbeddedEditorController, sendsOnEnter } from './embedded-editor.js';
import type { NLDDRichTextEditor } from '../components/inputs/rich-text-editor/rich-text-editor.js';

class EmbeddedEditorHost extends LitElement {
	sent = vi.fn();
	embedded = new EmbeddedEditorController(this, { onSend: this.sent });

	override render() {
		return html`<slot></slot>`;
	}
}
customElements.define('embedded-editor-test-host', EmbeddedEditorHost);

/** A stand-in for the editor: the controller only sets its properties. */
function editorIn(host: HTMLElement, attributes = ''): NLDDRichTextEditor {
	host.insertAdjacentHTML('beforeend', `<nldd-rich-text-editor ${attributes}></nldd-rich-text-editor>`);
	return host.lastElementChild as NLDDRichTextEditor;
}

const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('EmbeddedEditorController', () => {
	let host: EmbeddedEditorHost;

	afterEach(() => host?.remove());

	const mount = async (): Promise<EmbeddedEditorHost> => {
		host = document.createElement('embedded-editor-test-host') as EmbeddedEditorHost;
		document.body.append(host);
		await host.updateComplete;
		return host;
	};

	it('finds the editor among what a slot holds', async () => {
		await mount();
		host.append(document.createElement('p'));
		const editor = editorIn(host);
		const slot = host.shadowRoot!.querySelector('slot')!;
		expect(EmbeddedEditorController.find(slot)).toBe(editor);
		editor.remove();
		expect(EmbeddedEditorController.find(slot)).toBeNull();
	});

	it('gives the editor enter-sends, one row and ten at most', async () => {
		await mount();
		const editor = editorIn(host);
		host.embedded.adopt(editor);
		expect(editor.enterSends).toBe(true);
		expect(editor.rows).toBe(1);
		expect(editor.maxRows).toBe(10);
	});

	it('leaves rows and max-rows the app set', async () => {
		await mount();
		const editor = editorIn(host, 'rows="3" max-rows="6"');
		host.embedded.adopt(editor);
		expect(editor.rows).toBeUndefined();
		expect(editor.maxRows).toBeUndefined();
	});

	it('leaves them too when the app set the properties, as a framework does', async () => {
		await mount();
		const editor = Object.assign(editorIn(host), { rows: 3, maxRows: 6 });
		host.embedded.adopt(editor);
		expect([editor.rows, editor.maxRows]).toEqual([3, 6]);
		// The values an editor has by itself say nothing.
		const other = Object.assign(editorIn(host), { rows: 6, maxRows: 0 });
		host.embedded.adopt(other);
		expect([other.rows, other.maxRows]).toEqual([1, 10]);
	});

	it('sizes the toolbar sm, also one put in later', async () => {
		await mount();
		const editor = editorIn(host);
		host.embedded.adopt(editor);
		editor.insertAdjacentHTML('beforeend', '<nldd-toolbar slot="toolbar" size="md"></nldd-toolbar>');
		await flush();
		expect(editor.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
	});

	it('stops following the toolbar without an editor', async () => {
		await mount();
		const editor = editorIn(host);
		host.embedded.adopt(editor);
		host.embedded.adopt(null);
		editor.insertAdjacentHTML('beforeend', '<nldd-toolbar slot="toolbar" size="md"></nldd-toolbar>');
		await flush();
		expect(editor.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('md');
	});

	it('follows the toolbar again after a move', async () => {
		await mount();
		const editor = editorIn(host);
		host.embedded.adopt(editor);
		document.body.append(host);
		editor.insertAdjacentHTML('beforeend', '<nldd-toolbar slot="toolbar" size="md"></nldd-toolbar>');
		await flush();
		expect(editor.querySelector('nldd-toolbar')!.getAttribute('size')).toBe('sm');
	});

	it('takes the send of the editor, which goes no further', async () => {
		await mount();
		const editor = editorIn(host);
		host.embedded.adopt(editor);
		const outside = vi.fn();
		document.body.addEventListener('send', outside);
		editor.dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true }));
		document.body.removeEventListener('send', outside);
		expect(host.sent).toHaveBeenCalledTimes(1);
		expect(outside).not.toHaveBeenCalled();
	});

	it('lets a send from anything else through', async () => {
		await mount();
		host.embedded.adopt(editorIn(host));
		const outside = vi.fn();
		document.body.addEventListener('send', outside);
		host.dispatchEvent(new CustomEvent('send', { bubbles: true, composed: true }));
		document.body.removeEventListener('send', outside);
		expect(host.sent).not.toHaveBeenCalled();
		expect(outside).toHaveBeenCalledTimes(1);
	});
});

describe('sendsOnEnter', () => {
	const key = (init: KeyboardEventInit) => new KeyboardEvent('keydown', { key: 'Enter', ...init });

	it('sends on Enter, and on Cmd/Ctrl+Enter', () => {
		expect(sendsOnEnter(key({}))).toBe(true);
		expect(sendsOnEnter(key({ ctrlKey: true }))).toBe(true);
	});

	it('sends with mod-enter on Cmd/Ctrl+Enter alone', () => {
		expect(sendsOnEnter(key({}), 'mod-enter')).toBe(false);
		expect(sendsOnEnter(key({ ctrlKey: true }), 'mod-enter')).toBe(true);
		expect(sendsOnEnter(key({ metaKey: true }), 'mod-enter')).toBe(true);
		expect(sendsOnEnter(key({ metaKey: true, shiftKey: true }), 'mod-enter')).toBe(false);
	});

	it('does not send on Shift+Enter, Alt+Enter, another key or while composing', () => {
		expect(sendsOnEnter(key({ shiftKey: true }))).toBe(false);
		expect(sendsOnEnter(key({ altKey: true }))).toBe(false);
		expect(sendsOnEnter(key({ key: 'a' }))).toBe(false);
		expect(sendsOnEnter(key({ isComposing: true }))).toBe(false);
	});
});
