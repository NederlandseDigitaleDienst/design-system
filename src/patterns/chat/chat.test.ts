import { describe, it, expect, afterEach } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import '../../components/index.js';

describe('patroon: chat', () => {
	let root: HTMLElement;

	afterEach(() => {
		root?.remove();
	});

	async function render(html: string): Promise<void> {
		root = document.createElement('div');
		root.innerHTML = html;
		document.body.append(root);
		for (const el of root.querySelectorAll('nldd-page, nldd-message-list, nldd-message, nldd-message-composer')) await waitForUpdate(el as HTMLElement);
	}

	it('zet het gesprek in de pagina en de composer in haar footer', async () => {
		for (const html of [markup, assistant]) {
			await render(html);
			const list = root.querySelector('nldd-message-list')!;
			// In a section that takes the height the page has left, so a short
			// conversation still starts at the bottom, next to the field.
			const section = list.parentElement!;
			expect(section.matches('nldd-simple-section[grow][vertical-alignment="bottom"]')).toBe(true);
			const page = section.parentElement!;
			expect(page.localName).toBe('nldd-page');
			// The list scrolls with the page, so it has no height of its own and
			// the composer stays in view as the page's sticky footer.
			expect(list.hasAttribute('style')).toBe(false);
			expect(page.hasAttribute('sticky-footer')).toBe(true);
			const composer = page.querySelector(':scope > nldd-message-composer')!;
			expect(composer.getAttribute('slot')).toBe('footer');
			expect(list.getAttribute('accessible-label')).toBeTruthy();
			expect(composer.getAttribute('accessible-label')).toBeTruthy();
			root.remove();
		}
	});

	it('houdt één main over, bij het gesprek', async () => {
		await render(markup);
		const [sidebar, main] = root.querySelectorAll('nldd-page');
		expect(main.getAttribute('landmarks')).toBe('page');
		expect(sidebar.getAttribute('accessible-label')).toBe('Gesprekken');
		expect(sidebar.querySelector('nldd-top-title-bar')!.getAttribute('heading-level')).toBe('2');
		expect(main.querySelector('nldd-top-title-bar')!.getAttribute('back-text')).toBe('Gesprekken');
	});

	it('laat een reactie zeggen wat hij betekent', async () => {
		await render(markup);
		const reaction = root.querySelector('nldd-message nldd-toggle-button')!;
		expect(reaction.closest('[slot="footer"]')).not.toBeNull();
		expect(reaction.getAttribute('accessible-label')).toContain('reactie');
	});

	it('zegt bij elk antwoord van de assistent dat het van een AI komt', async () => {
		await render(assistant);
		const answers = [...root.querySelectorAll('nldd-message:not([outgoing])')];
		expect(answers.length).toBeGreaterThan(0);
		for (const answer of answers) {
			expect(answer.hasAttribute('ai')).toBe(true);
			expect(answer.getAttribute('variant')).toBe('plain');
			// No face or human name: an avatar with an icon, not a photo.
			expect(answer.querySelector('nldd-avatar')!.getAttribute('icon')).toBe('sparkles');
		}
		// Every action on an answer has a name.
		for (const action of root.querySelectorAll('[slot="actions"]')) {
			expect(action.getAttribute('text') || action.getAttribute('accessible-label')).toBeTruthy();
		}
	});
});
