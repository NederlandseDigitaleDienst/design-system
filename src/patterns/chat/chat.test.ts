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
			const first = list.querySelector('nldd-message-list-marker, nldd-message')!.getBoundingClientRect();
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

	it('maakt van een dag en "Nieuw" een kop onder de titel van het gesprek', async () => {
		await render(markup);
		const headings = [...root.querySelectorAll('nldd-message-list nldd-message-list-marker')]
			.map((marker) => marker.shadowRoot!.querySelector('h2')?.textContent);
		expect(headings).toEqual(['Vandaag', 'Nieuw']);
	});

	it('zet in een groep elk bericht plain onder zijn afzender, ook wat je zelf stuurt', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		root.querySelector('nldd-message-composer')!.dispatchEvent(new CustomEvent('send', { detail: { value: 'Is gelukt.' } }));
		// Someone who is typing stays last.
		const messages = [...root.querySelectorAll<HTMLElement>('nldd-message:not([busy])')];
		expect(messages.at(-1)!.querySelector('nldd-rich-text')!.innerHTML).toBe('<p>Is gelukt.</p>');
		expect(root.querySelector('nldd-message-list')!.lastElementChild!.hasAttribute('busy')).toBe(true);
		await waitForUpdate(messages.at(-1)!);
		for (const message of messages) {
			expect(message.shadowRoot!.querySelector('.message--plain')).not.toBeNull();
			expect(message.querySelector(':scope > nldd-avatar[slot="avatar"]')).not.toBeNull();
		}
		// All in one column, your own too.
		expect(new Set(messages.map((message) => Math.round(message.querySelector('nldd-rich-text')!.getBoundingClientRect().left))).size).toBe(1);
	});

	it('zet in de popover van het team wie wat gaf, zoals de markup', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		const message = root.querySelector<HTMLElement>('nldd-message')!;
		await waitForUpdate(message);
		const button = message.shadowRoot!.querySelector<HTMLElement>('.message__reactions-button nldd-button')!;
		await waitForUpdate(button);
		button.shadowRoot!.querySelector('button')!.click();
		const people = [...root.querySelectorAll('nldd-popover nldd-list-item')].map((row) => [...row.querySelectorAll('nldd-text-cell')].map((cell) => cell.getAttribute('text')));
		const template = document.createElement('div');
		template.innerHTML = team;
		expect(people).toEqual([...template.querySelectorAll('nldd-popover nldd-list-item')].map((row) => [...row.querySelectorAll('nldd-text-cell')].map((cell) => cell.getAttribute('text'))));
	});

	it('beantwoordt, bewerkt en verwijdert, met wat het veld doet erboven', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		const [, bram, own] = root.querySelectorAll<HTMLElement>('nldd-message');
		const composer = root.querySelector<HTMLElement & { value: string }>('nldd-message-composer')!;
		const dialog = root.querySelector<HTMLElement & { open: boolean }>('nldd-modal-dialog')!;
		const act = (message: HTMLElement, action: string) => message.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, detail: { action } }));
		const bar = () => [...composer.querySelectorAll(':scope > nldd-message-quote[slot="top"], :scope > [slot="top"] nldd-text')].flatMap((line) => ['author', 'text'].map((name) => line.getAttribute(name)).filter(Boolean));
		const send = (value: string) => composer.dispatchEvent(new CustomEvent('send', { detail: { value } }));
		const shown = () => vi.waitFor(() => expect(dialog.shadowRoot!.querySelector('dialog')!.open).toBe(true));

		act(bram, 'reply');
		expect(bar()).toEqual(['Bram Jansen', 'Mooi. Wie pakt Aanvraag A-1043 op?']);
		// The cross is in the quote, and stops the reply.
		const above = composer.querySelector<HTMLElement & { updateComplete: Promise<boolean> }>(':scope > nldd-message-quote[slot="top"]')!;
		await above.updateComplete;
		above.shadowRoot!.querySelector<HTMLElement>('nldd-icon-button')!.click();
		expect(bar()).toEqual([]);
		act(bram, 'reply');
		send('Ik pak hem op.');
		expect(bar()).toEqual([]);
		const reply = [...root.querySelectorAll('nldd-message:not([busy])')].at(-1)!;
		const quote = reply.querySelector(':scope > nldd-message-quote[slot="quote"]')!;
		expect([quote.getAttribute('author'), quote.getAttribute('text')]).toEqual(['Bram Jansen', 'Mooi. Wie pakt Aanvraag A-1043 op?']);
		expect(quote.hasAttribute('dismissible')).toBe(false);
		expect(reply.getAttribute('actions')).toBe(own.getAttribute('actions'));

		// Edited in its own place: a draft in the field stays.
		composer.value = 'Half geschreven';
		act(own, 'edit');
		expect(own.hasAttribute('editing')).toBe(true);
		expect([bar(), composer.value]).toEqual([[], 'Half geschreven']);
		own.dispatchEvent(new CustomEvent('edit-save', { bubbles: true, composed: true, cancelable: true, detail: { value: 'Die doe ik vandaag.' } }));
		expect(own.querySelector(':scope > nldd-rich-text')!.textContent).toBe('Die doe ik vandaag.');
		expect(composer.value).toBe('Half geschreven');
		expect(own.hasAttribute('edited')).toBe(true);

		// Keeping it changes nothing; deleting leaves a line in its place.
		act(own, 'delete');
		await shown();
		const closed = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }));
		dialog.querySelector<HTMLElement>('nldd-button[appearance="primary"]')!.click();
		await closed;
		expect(own.querySelector(':scope > nldd-rich-text')).not.toBeNull();
		act(own, 'delete');
		await shown();
		dialog.querySelector<HTMLElement>('nldd-button[appearance="destructive"]')!.click();
		expect(dialog.open).toBe(false);
		expect([...own.children].map((child) => child.getAttribute('slot'))).toEqual(['avatar']);
		expect(own.hasAttribute('deleted')).toBe(true);
		await waitForUpdate(own);
		expect(own.shadowRoot!.querySelector('.message__deleted')!.textContent!.trim()).toBe('Dit bericht is verwijderd');
		expect(own.shadowRoot!.querySelector('.message__actions nldd-icon-button')).toBeNull();
		await vi.waitFor(() => expect(document.activeElement).toBe(own));
	});

	it('verstuurt een bericht dat niet aankwam opnieuw, of haalt het weg zonder te vragen', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		const own = root.querySelector<HTMLElement>('nldd-message[outgoing]')!;
		const dialog = root.querySelector<HTMLElement & { open: boolean }>('nldd-modal-dialog')!;
		const act = (action: string) => own.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, detail: { action } }));
		const list = root.querySelector('nldd-message-list')!;
		// Last but for someone who is typing: where it arrives for the others too.
		const isLatest = () => list.lastElementChild!.previousElementSibling === own;

		own.setAttribute('invalid', '');
		expect(isLatest()).toBe(false);
		act('retry');
		expect(own.hasAttribute('invalid')).toBe(false);
		expect(isLatest()).toBe(true);
		list.insertBefore(own, list.firstElementChild);

		own.setAttribute('invalid', '');
		act('edit');
		own.dispatchEvent(new CustomEvent('edit-save', { bubbles: true, composed: true, cancelable: true, detail: { value: 'Korter' } }));
		expect(own.hasAttribute('invalid')).toBe(false);
		expect(own.textContent).toContain('Korter');
		expect(own.hasAttribute('edited')).toBe(false);
		expect(isLatest()).toBe(true);

		own.setAttribute('invalid', '');
		act('delete');
		expect(own.isConnected).toBe(false);
		expect(dialog.open).toBe(false);
	});

	it('zegt bij elke knop naast een bericht bij welk bericht hij hoort', async () => {
		for (const html of [markup, team]) {
			await render(html);
			for (const message of root.querySelectorAll<HTMLElement>('nldd-message:not([busy])')) {
				await waitForUpdate(message);
				const actions = [...message.shadowRoot!.querySelectorAll('.message__actions nldd-icon-button')];
				// Others get an emoji; you do not react to your own.
				if (message.hasAttribute('outgoing')) expect(actions[0]?.getAttribute('icon')).not.toBe('add-emoji');
				else expect(actions[0]?.getAttribute('icon')).toBe('add-emoji');
				const whose = message.hasAttribute('outgoing') ? 'je bericht' : message.getAttribute('author')!;
				for (const action of actions) expect(action.getAttribute('accessible-label')).toContain(whose);
			}
			root.remove();
		}
	});

	it('geeft een reactie, doet mee en haalt hem weer weg', async () => {
		root = MetEenTeam.render();
		document.body.append(root);
		await waitForUpdate(root.querySelector('nldd-message')!);
		const [first, second, own, last] = root.querySelectorAll('nldd-message');
		// Who gave what is a popover; the emoji alone a menu with variant="popover".
		const popover = (message: Element) => [...message.shadowRoot!.querySelectorAll<HTMLElement>('.message__reactions, .message__emoji')].find((overlay) => overlay.matches(':popover-open')) ?? message.shadowRoot!.querySelector<HTMLElement>('.message__reactions')!;
		const kind = (message: Element) => popover(message).localName;
		const reactions = (message: Element) => message.shadowRoot!.querySelector<HTMLElement>('.message__reactions-button nldd-button');
		const react = (message: Element) => message.shadowRoot!.querySelector<HTMLElement>('.message__react-button nldd-icon-button')!;
		const open = async (message: Element, button: HTMLElement) => {
			await waitForUpdate(button);
			button.shadowRoot!.querySelector('button')!.click();
			await vi.waitFor(() => expect(popover(message)?.matches(':popover-open')).toBe(true));
			await waitForUpdate(message as HTMLElement);
		};
		const pick = async (message: Element, emoji: string) => {
			const overlay = popover(message);
			overlay.querySelector(`[value="${emoji}"]`)!.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
			// On a small screen it slides down first.
			await vi.waitFor(() => expect(overlay.matches(':popover-open')).toBe(false));
			await waitForUpdate(message as HTMLElement);
		};
		const given = (message: Element) => [...popover(message).querySelectorAll('nldd-list-item')].map((row) => [...row.querySelectorAll('nldd-text-cell')].map((cell) => cell.getAttribute('text')).join(' '));
		const emoji = (message: Element) => popover(message).querySelectorAll('nldd-toggle-button').length;

		// Under the message: who gave what, and the emoji to join in with.
		await open(first, reactions(first)!);
		expect([emoji(first), given(first)]).toEqual([6, ['🎉 Jij, Bram Jansen 2', '👍 Noor Bakker 1']]);
		await pick(first, '👍');
		expect(reactions(first)!.getAttribute('text')).toBe('🎉 👍 4');
		await open(first, reactions(first)!);
		expect(given(first)).toEqual(['🎉 Jij, Bram Jansen 2', '👍 Jij, Noor Bakker 2']);
		await pick(first, '🎉');
		expect(reactions(first)!.getAttribute('text')).toBe('🎉 👍 3');

		// Beside the message: the emoji alone.
		await open(second, react(second));
		expect([emoji(second), given(second), kind(second)]).toEqual([6, [], 'nldd-menu']);
		await pick(second, '❤️');
		expect(reactions(second)!.getAttribute('text')).toBe('👀 ❤️ 2');

		// Nobody but you: the buttons that are on say it already.
		await open(last, react(last));
		await pick(last, '👍');
		await open(last, reactions(last)!);
		expect([emoji(last), given(last)]).toEqual([6, []]);
		await pick(last, '👍');

		// To a message of your own only others react.
		await open(own, reactions(own)!);
		expect([emoji(own), given(own), kind(own)]).toEqual([0, ['👍 Anouk de Vries, Bram Jansen 2'], 'nldd-popover']);
	});

	it('geeft de focus na de laatste reactie aan de knop om te reageren', async () => {
		for (const input of ['pointer', 'keyboard']) {
			root = Standaard.render();
			document.body.append(root);
			const message = root.querySelector<HTMLElement>('nldd-message[reactions]')!;
			await waitForUpdate(message);
			const button = message.shadowRoot!.querySelector<HTMLElement>('.message__reactions-button nldd-button')!;
			await waitForUpdate(button);
			button.shadowRoot!.querySelector('button')!.click();
			const overlay = () => [...message.shadowRoot!.querySelectorAll('.message__reactions, .message__emoji')].find((element) => element.matches(':popover-open'));
			await vi.waitFor(() => expect(overlay()).toBeTruthy());
			const option = overlay()!.querySelector('[value="👍"]')!;
			if (input === 'keyboard') option.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }));
			else option.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'mouse' }));
			option.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
			await waitForUpdate(message);
			expect(message.shadowRoot!.querySelector('.message__reactions-button')).toBeNull();
			await vi.waitFor(() => expect(message.shadowRoot!.activeElement).toBe(message.shadowRoot!.querySelector('.message__react-button nldd-icon-button')));
			root.remove();
		}
	});

	it('zegt bij elk antwoord van de assistent dat het van een AI komt', async () => {
		await render(assistant);
		const answers = [...root.querySelectorAll('nldd-message:not([outgoing])')];
		expect(answers.length).toBeGreaterThan(0);
		for (const answer of answers) {
			expect(answer.hasAttribute('ai')).toBe(true);
			expect(answer.getAttribute('variant')).toBe('plain');
			// No face or human name: an avatar with an icon, not a photo.
			expect(answer.querySelector('nldd-avatar')!.getAttribute('icon')).toBe('ai');
		}
		// Every action on an answer has a name.
		const actions = answers.flatMap((answer) => [...answer.shadowRoot!.querySelectorAll('.message__actions :is(nldd-icon-button, nldd-toggle-button)')]);
		expect(actions.length).toBeGreaterThan(0);
		for (const action of actions) {
			expect(action.getAttribute('text') || action.getAttribute('accessible-label')).toBeTruthy();
		}
	});

	it('gaat op een smal scherm terug naar de gesprekken zonder huidig gesprek, en weer het gesprek in', async () => {
		root = Standaard.render();
		root.style.width = '375px';
		document.body.append(root);
		const main = root.querySelector<HTMLElement>('nldd-page[slot="main"]')!;
		const row = root.querySelector<HTMLElement>('nldd-list-item[current]')!;
		await vi.waitFor(() => expect([main.checkVisibility(), row.checkVisibility()]).toEqual([true, false]));

		main.querySelector('nldd-top-title-bar')!.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }));
		await vi.waitFor(() => expect([main.checkVisibility(), document.activeElement]).toEqual([false, row]));
		expect(row.hasAttribute('current')).toBe(false);

		row.click();
		await vi.waitFor(() => expect([row.checkVisibility(), document.activeElement]).toEqual([false, main]));
		expect(row.hasAttribute('current')).toBe(true);
	});

	it('laat een antwoord goed of slecht zijn, niet allebei', async () => {
		root = MetEenAssistent.render();
		document.body.append(root);
		const answer = root.querySelector<HTMLElement>('nldd-message[show-actions]')!;
		await waitForUpdate(answer);
		const [good, bad] = answer.shadowRoot!.querySelectorAll<HTMLElementTagNameMap['nldd-toggle-button']>('.message__actions nldd-toggle-button');
		await waitForUpdate(bad);
		const press = async (button: Element) => {
			button.shadowRoot!.querySelector<HTMLElement>('.toggle-button')!.click();
			await waitForUpdate(answer);
			return [good.selected, bad.selected];
		};
		expect(await press(good)).toEqual([true, false]);
		expect(await press(bad)).toEqual([false, true]);
		// A second click takes the verdict back.
		expect(await press(bad)).toEqual([false, false]);
	});
});
