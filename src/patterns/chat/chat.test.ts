import { describe, it, expect, afterEach, vi } from 'vitest';
import { waitForUpdate } from '../../test-utils.js';
import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import contact from './chat.contact.html?raw';
import team from './chat.team.html?raw';
import { MetEenAssistent, MetEenTeam, Standaard } from './chat.stories.js';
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
		for (const el of root.querySelectorAll('nldd-page, nldd-messenger, nldd-message-list, nldd-message, nldd-message-composer')) await waitForUpdate(el as HTMLElement);
	}

	it('zet elk gesprek in een messenger, met de composer in de footer', async () => {
		for (const html of [markup, assistant, team, contact]) {
			await render(html);
			const messenger = root.querySelector('nldd-messenger')!;
			const list = messenger.querySelector(':scope > nldd-message-list')!;
			const composer = messenger.querySelector(':scope > nldd-message-composer[slot="footer"]')!;
			expect(list.hasAttribute('style')).toBe(false);
			expect(list.getAttribute('accessible-label')).toBeTruthy();
			expect(composer.getAttribute('accessible-label')).toBeTruthy();
			const field = composer.getBoundingClientRect();
			const first = list.querySelector('nldd-divider, nldd-message')!.getBoundingClientRect();
			expect(first.left).toBeCloseTo(field.left, 0);
			expect(first.right).toBeCloseTo(field.right, 0);
			// The conversation is the page, or a block in a page about more.
			const full = html !== contact;
			expect(messenger.parentElement!.localName).toBe(full ? 'nldd-page' : 'nldd-simple-section');
			expect(messenger.hasAttribute('data-fills')).toBe(full);
			expect(root.querySelector('nldd-page[sticky-footer]')).toBeNull();
			root.remove();
		}
	});

	it('houdt één main over, bij het gesprek', async () => {
		await render(markup);
		const [sidebar, main] = root.querySelectorAll('nldd-page');
		expect(main.getAttribute('landmarks')).toBe('page');
		expect(sidebar.getAttribute('accessible-label')).toBe('Gesprekken');
		expect(sidebar.querySelector('nldd-top-title-bar')!.getAttribute('heading-level')).toBe('2');
		// The bar takes the title over while scrolling, so the words are the same.
		const bar = sidebar.querySelector('nldd-top-title-bar')!;
		const title = sidebar.querySelector(`#${bar.getAttribute('collapse-anchor')}`)!;
		expect(title.getAttribute('text')).toBe(bar.getAttribute('text'));
		expect(main.querySelector('nldd-top-title-bar')!.getAttribute('back-text')).toBe('Gesprekken');
	});

	it('zet in een groep elk bericht plain onder zijn afzender, ook wat je zelf stuurt', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		root.querySelector('nldd-message-composer')!.dispatchEvent(new CustomEvent('send', { detail: { value: 'Is gelukt.' } }));
		const messages = [...root.querySelectorAll<HTMLElement>('nldd-message')];
		expect(messages.at(-1)!.querySelector('nldd-text')!.getAttribute('text')).toBe('Is gelukt.');
		await waitForUpdate(messages.at(-1)!);
		for (const message of messages) {
			expect(message.shadowRoot!.querySelector('.message--plain')).not.toBeNull();
			expect(message.querySelector(':scope > nldd-avatar[slot="avatar"]')).not.toBeNull();
		}
		// All in one column, your own too.
		expect(new Set(messages.map((message) => Math.round(message.querySelector('nldd-text')!.getBoundingClientRect().left))).size).toBe(1);
	});

	it('zegt op de knop met reacties hoeveel het er zijn en welke', async () => {
		for (const [story, html] of [[Standaard, markup], [MetEenTeam, team]] as const) {
			await render(html);
			const read = () => [...root.querySelectorAll('nldd-message > nldd-button[slot="footer"]')].map((button) => [button.getAttribute('text'), button.getAttribute('accessible-label')]);
			const written = read();
			expect(written.length).toBeGreaterThan(0);
			for (const [text, label] of written) {
				// The number shows from two on, and the label always has it.
				const count = Number(text!.match(/\d+$/)?.[0] ?? 1);
				expect(label).toMatch(new RegExp(`^${count} ${count > 1 ? 'reacties' : 'reactie'}: `));
			}
			root.remove();
			// The markup says what the reactions behind it make of it.
			root = story.render();
			document.body.append(root);
			const first = root.querySelector<HTMLElement>('nldd-message > nldd-button')!;
			await waitForUpdate(first);
			first.shadowRoot!.querySelector('button')!.click();
			const people = [...root.querySelectorAll('nldd-popover nldd-list-item')].map((row) => [...row.querySelectorAll('nldd-text-cell')].map((cell) => cell.getAttribute('text')));
			const template = document.createElement('div');
			template.innerHTML = html;
			expect(people).toEqual([...template.querySelectorAll('nldd-popover nldd-list-item')].map((row) => [...row.querySelectorAll('nldd-text-cell')].map((cell) => cell.getAttribute('text'))));
			root.remove();
		}
	});

	it('zegt bij elke knop naast een bericht bij welk bericht hij hoort', async () => {
		for (const html of [markup, team]) {
			await render(html);
			for (const message of root.querySelectorAll('nldd-message')) {
				const actions = [...message.querySelectorAll('[slot="actions"] > nldd-icon-button')];
				expect(actions.map((action) => action.getAttribute('icon'))).toEqual(message.hasAttribute('outgoing') ? ['copy'] : ['add-emoji', 'copy']);
				for (const action of actions) expect(action.getAttribute('accessible-label')).toContain(message.hasAttribute('outgoing') ? 'je bericht' : message.getAttribute('author'));
			}
			root.remove();
		}
	});

	it('zegt dat het kopiëren lukte, of niet, tot de lezer verder gaat', async () => {
		root = Standaard.render();
		document.body.append(root);
		const message = root.querySelector('nldd-message[outgoing]')!;
		await waitForUpdate(message as HTMLElement);
		const tooltip = message.querySelector('nldd-tooltip')!;
		const button = tooltip.querySelector('nldd-icon-button')!;
		const status = root.querySelector('[role="status"]')!;
		const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
		const press = async () => {
			button.shadowRoot!.querySelector('button')!.click();
			await vi.waitFor(() => expect(tooltip.open).toBe(true));
		};

		await press();
		expect(write).toHaveBeenCalledWith(message.querySelector('nldd-text')!.getAttribute('text'));
		expect([tooltip.text, button.getAttribute('icon'), status.textContent]).toEqual(['Gekopieerd', 'check-mark', 'Gekopieerd']);
		button.blur();
		expect([tooltip.open, tooltip.text, button.getAttribute('icon'), status.textContent]).toEqual([false, 'Kopieer', 'copy', '']);

		write.mockRejectedValue(new Error('denied'));
		await press();
		expect([tooltip.text, button.getAttribute('icon')]).toEqual(['Kopiëren mislukt', 'copy']);
		write.mockRestore();
	});

	it('geeft een reactie, doet mee en haalt hem weer weg', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		const [first, second, own, last] = root.querySelectorAll('nldd-message');
		const popover = root.querySelector('nldd-popover')!;
		const picker = popover.querySelector<HTMLElement>('nldd-container[layout="grid"]')!;
		const people = popover.querySelector('nldd-list')!.parentElement!;
		const reactions = (message: Element) => message.querySelector<HTMLElement>(':scope > nldd-button');
		const react = (message: Element) => message.querySelector<HTMLElement>('nldd-icon-button[icon="add-emoji"]')!;
		const open = async (button: HTMLElement) => {
			await waitForUpdate(button);
			button.shadowRoot!.querySelector('button')!.click();
			await waitForUpdate(popover as HTMLElement);
			expect(popover.matches(':popover-open')).toBe(true);
			// On a phone the emoji stay beside the button; the names get a sheet.
			expect(popover.hasAttribute('sm-anchored')).toBe(people.hidden);
			expect(popover.anchorElement).toBe(button);
		};
		const pick = async (emoji: string) => {
			picker.querySelector(`[value="${emoji}"]`)!.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
			// On a small screen it slides down first.
			await vi.waitFor(() => expect(popover.matches(':popover-open')).toBe(false));
		};

		// Under the message: who gave what, and the emoji to join in with.
		await open(reactions(first)!);
		expect([picker.hidden, people.hidden]).toEqual([false, false]);
		expect([...picker.querySelectorAll('nldd-toggle-button')].filter((option) => option.selected).map((option) => option.value)).toEqual(['🎉']);
		await pick('👍');
		expect(reactions(first)!.getAttribute('text')).toBe('🎉 👍 4');
		await open(reactions(first)!);
		expect([...people.querySelectorAll('nldd-list-item:nth-child(2) nldd-text-cell')].map((cell) => cell.getAttribute('text'))).toEqual(['Jij', '🎉 👍']);
		await pick('🎉');
		expect(reactions(first)!.getAttribute('text')).toBe('🎉 👍 3');

		// Beside the message: the emoji alone.
		await open(react(second));
		expect([picker.hidden, people.hidden]).toEqual([false, true]);
		await pick('❤️');
		expect(reactions(second)!.getAttribute('text')).toBe('👀 ❤️ 2');

		// Nobody but you: the buttons that are on say it already.
		await open(react(last));
		await pick('👍');
		await open(reactions(last)!);
		expect([picker.hidden, people.hidden]).toEqual([false, true]);
		await pick('👍');

		// To a message of your own only others react.
		await open(reactions(own)!);
		expect([picker.hidden, people.hidden]).toEqual([true, false]);
		expect([picker, people].map((part) => part.checkVisibility())).toEqual([false, true]);
	});

	it('haalt de knop weg met de laatste reactie, en laat de focus bij het bericht', async () => {
		root = Standaard.render();
		document.body.append(root);
		const button = root.querySelector<HTMLElement>('nldd-message > nldd-button')!;
		const message = button.parentElement!;
		await waitForUpdate(button);
		button.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(button);
		root.querySelector('nldd-popover [value="👍"]')!.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
		await waitForUpdate(message);
		expect(message.querySelector(':scope > nldd-button')).toBeNull();
		// After a click the message itself, so no button lights up elsewhere.
		await vi.waitFor(() => expect(document.activeElement).toBe(message));
		(document.activeElement as HTMLElement).blur();
		expect(message.hasAttribute('tabindex')).toBe(false);
	});

	it('zet de focus met het toetsenbord op de knop om te reageren', async () => {
		root = Standaard.render();
		document.body.append(root);
		const button = root.querySelector<HTMLElement>('nldd-message > nldd-button')!;
		const message = button.parentElement!;
		await waitForUpdate(button);
		button.shadowRoot!.querySelector('button')!.click();
		await waitForUpdate(button);
		const option = root.querySelector('nldd-popover [value="👍"]')!;
		option.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }));
		option.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
		await waitForUpdate(message);
		await vi.waitFor(() => expect(document.activeElement).toBe(message.querySelector('nldd-icon-button')));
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
		const actions = root.querySelectorAll('nldd-message [slot="footer"] :is(nldd-icon-button, nldd-toggle-button)');
		expect(actions.length).toBeGreaterThan(0);
		for (const action of actions) {
			expect(action.getAttribute('text') || action.getAttribute('accessible-label')).toBeTruthy();
		}
	});

	it('gaat op een smal scherm terug naar de gesprekken, en weer het gesprek in', async () => {
		root = Standaard.render();
		root.style.width = '375px';
		document.body.append(root);
		const main = root.querySelector<HTMLElement>('nldd-page[slot="main"]')!;
		const row = root.querySelector<HTMLElement>('nldd-list-item[current]')!;
		await vi.waitFor(() => expect([main.checkVisibility(), row.checkVisibility()]).toEqual([true, false]));

		main.querySelector('nldd-top-title-bar')!.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
		await vi.waitFor(() => expect([main.checkVisibility(), document.activeElement]).toEqual([false, row]));

		row.click();
		await vi.waitFor(() => expect([row.checkVisibility(), document.activeElement]).toEqual([false, main]));
	});

	it('laat een antwoord goed of slecht zijn, niet allebei', async () => {
		root = MetEenAssistent.render();
		document.body.append(root);
		const [good, bad] = root.querySelectorAll<HTMLElementTagNameMap['nldd-toggle-button']>('nldd-message nldd-toggle-button');
		await waitForUpdate(bad);
		const press = (button: Element) => {
			button.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
			return [good.selected, bad.selected];
		};
		expect(press(good)).toEqual([true, false]);
		expect(press(bad)).toEqual([false, true]);
		// A second click takes the verdict back.
		expect(press(bad)).toEqual([false, false]);
	});
});
