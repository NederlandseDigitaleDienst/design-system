import { describe, it, expect, afterEach, vi } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './send-a-message.html?raw';
import rich from './send-a-message.rich.html?raw';
import { Standaard } from './send-a-message.stories.js';
import '../../components/index.js';

describe('patroon: bericht sturen', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	async function render(html: string): Promise<void> {
		root = document.createElement('div');
		root.innerHTML = html;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-message, nldd-message-composer, nldd-rich-text-editor')) await waitForUpdate(el as HTMLElement);
	}

	it('zet de berichten in een lijst die niet zelf scrolt, plain', async () => {
		for (const html of [markup, rich]) {
			await render(html);
			const list = root.querySelector('nldd-message-list')!;
			expect([list.hasAttribute('scrollable'), list.getAttribute('variant')]).toEqual([false, 'plain']);
			expect(list.querySelectorAll(':scope > nldd-message').length).toBeGreaterThan(0);
			root.remove();
		}
	});

	it('maakt van een tweede bericht van jou een vervolg op het eerste', async () => {
		root = Standaard.render();
		document.body.append(root);
		const composer = root.querySelector<HTMLElement & { value: string }>('nldd-message-composer')!;
		await waitForUpdate(composer);
		for (const value of ['Hallo', 'Zo goed?']) composer.dispatchEvent(new CustomEvent('send', { detail: { value } }));
		await vi.waitFor(() => expect([...root.querySelectorAll<HTMLElement & { continued: boolean }>('nldd-message[outgoing]')].map((m) => m.continued)).toEqual([false, true]));
		// Plain, so under your own name; with one team, no avatars.
		const own = root.querySelector('nldd-message[outgoing]')!;
		expect(own.getAttribute('author')).toBe('Sanne Visser');
		expect(root.querySelector('nldd-message-list')!.hasAttribute('no-avatars')).toBe(true);
		expect(root.querySelector('nldd-message-list nldd-avatar')).toBeNull();
	});

	it('zet het veld onder de berichten, met een label dat zegt aan wie', async () => {
		await render(markup);
		const composer = root.querySelector('nldd-message-composer')!;
		expect(composer.previousElementSibling!.previousElementSibling!.localName).toBe('nldd-message-list');
		expect(composer.getAttribute('accessible-label')).toBe('Bericht aan team Uitvoering');
		expect(composer.querySelector('nldd-rich-text-editor')).toBeNull();
	});

	it('zet een kop boven de berichten, en zegt ook in de placeholder aan wie', async () => {
		for (const html of [markup, rich]) {
			await render(html);
			const list = root.querySelector('nldd-message-list')!;
			let heading = list.previousElementSibling!;
			while (heading.localName === 'nldd-spacer') heading = heading.previousElementSibling!;
			expect([heading.localName, heading.getAttribute('heading-level')]).toEqual(['nldd-title', '2']);
			const composer = root.querySelector('nldd-message-composer')!;
			expect(composer.getAttribute('placeholder')).toBe(composer.getAttribute('accessible-label'));
			root.remove();
		}
		await render(markup);
		const field = root.querySelector('nldd-message-composer')!.shadowRoot!.querySelector('textarea')!;
		expect(field.placeholder).toBe('Bericht aan team Uitvoering');
	});

	it('neemt met opmaak een editor in de composer, met een korte werkbalk', async () => {
		await render(rich);
		const editor = root.querySelector('nldd-message-composer > nldd-rich-text-editor')!;
		expect(editor).not.toBeNull();
		expect(editor.hasAttribute('embedded')).toBe(true);
		expect(editor.hasAttribute('enter-sends')).toBe(true);
		const composer = root.querySelector('nldd-message-composer')!;
		// Not at the bottom of a messenger: it does not collapse.
		expect(composer.hasAttribute('no-collapse')).toBe(true);
		expect(editor.querySelector('nldd-toolbar')).toBeNull();
		const items = composer.querySelectorAll(':scope > nldd-toolbar[slot="formatting-toolbar"] > nldd-toolbar-item').length;
		expect(items).toBeGreaterThan(0);
		expect(items).toBeLessThanOrEqual(4);
	});
});
