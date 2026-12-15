import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './send-a-message.html?raw';
import rich from './send-a-message.rich.html?raw';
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

	it('zet de berichten plain op de pagina, zonder lijst die de pagina scrolt', async () => {
		for (const html of [markup, rich]) {
			await render(html);
			expect(root.querySelector('nldd-message-list')).toBeNull();
			const messages = [...root.querySelectorAll('nldd-message')];
			expect(messages.length).toBeGreaterThan(0);
			expect(messages.every((message) => message.getAttribute('variant') === 'plain')).toBe(true);
			root.remove();
		}
	});

	it('zet het veld onder de berichten, met een label dat zegt aan wie', async () => {
		await render(markup);
		const composer = root.querySelector('nldd-message-composer')!;
		expect(composer.previousElementSibling!.previousElementSibling!.localName).toBe('nldd-message');
		expect(composer.getAttribute('accessible-label')).toBe('Bericht aan team Uitvoering');
		expect(composer.querySelector('nldd-rich-text-editor')).toBeNull();
	});

	it('neemt met opmaak een editor in de composer, met een korte werkbalk', async () => {
		await render(rich);
		const editor = root.querySelector('nldd-message-composer > nldd-rich-text-editor')!;
		expect(editor).not.toBeNull();
		expect(editor.hasAttribute('embedded')).toBe(true);
		expect(editor.hasAttribute('enter-sends')).toBe(true);
		expect(editor.querySelectorAll('nldd-toolbar > nldd-toolbar-item').length).toBeLessThanOrEqual(4);
	});
});
