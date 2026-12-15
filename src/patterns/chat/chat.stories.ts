import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import contact from './chat.contact.html?raw';
import team from './chat.team.html?raw';
import { wireAttachments } from '../attachments.js';
import { fromTyped } from '../message-text.js';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Applicaties/Chat',
};

type Composer = HTMLElement & { busy: boolean; value: string };
type Message = HTMLElement & { busy: boolean };

/**
 * Focus for something that is no control, when what had it is gone: announced,
 * without a ring. Not -1: Safari would then tab past all that is in it.
 */
function focusQuietly(element: HTMLElement): void {
	element.tabIndex = 0;
	element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });
	const quiet: FocusOptions & { focusVisible: boolean } = { preventScroll: true, focusVisible: false };
	element.focus(quiet);
}

/** Adds what the user sent to the list, as a message of their own. */
function addOwn(list: Element, value: string, attachTo?: (message: Element) => void): void {
	const message = document.createElement('nldd-message');
	message.setAttribute('author', 'Jij');
	message.setAttribute('outgoing', '');
	attachTo?.(message);
	// Files can go without text.
	if (value) message.append(fromTyped(value));
	// With the avatar the messages of the user that are there have.
	const avatar = list.querySelector('nldd-message[outgoing] > [slot="avatar"]');
	if (avatar) message.append(avatar.cloneNode(true));
	list.append(message);
}

function wireSend(root: HTMLElement): void {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<HTMLElement>('nldd-message-composer')!;
	const attachTo = wireAttachments(composer);
	composer.addEventListener('send', (event) => {
		addOwn(list, (event as CustomEvent<{ value: string }>).detail.value, attachTo);
	});
}

/**
 * The way back to the conversations where only one pane fits, as on a phone:
 * with `empty` on main the split view shows the sidebar. The row stays current,
 * so on a wider screen it still says which conversation is open beside it.
 */
function wireBack(root: HTMLElement): void {
	const main = root.querySelector<HTMLElement>('nldd-page[slot="main"]')!;
	const current = root.querySelector<HTMLElement>('nldd-list-item[current]')!;
	const inView = async (element: HTMLElement) => {
		while (element.isConnected && !element.checkVisibility()) await new Promise(requestAnimationFrame);
	};
	main.addEventListener('back', async () => {
		main.setAttribute('empty', '');
		await inView(current);
		current.focus();
	});
	current.addEventListener('click', async () => {
		const stacked = !main.checkVisibility();
		main.removeAttribute('empty');
		if (!stacked) return;
		await inView(main);
		// The row with the focus is gone, so the conversation takes it.
		focusQuietly(main);
	});
}

export const Standaard = patternStory(markup, (root) => {
	wireSend(root);
	wireBack(root);
}, 560);

export const OpEenPagina = patternStory(contact, wireSend, 720);

export const MetEenTeam = patternStory(team, wireSend, 560);

export const MetEenAssistent = patternStory(assistant, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<Composer>('nldd-message-composer')!;
	const suggestions = composer.querySelector('[slot="top"]');
	let timer = 0;

	// The answer comes in word by word, the way a model streams it.
	const ask = (value: string) => {
		suggestions?.remove();
		addOwn(list, value);
		const answer = document.createElement('nldd-message') as Message;
		answer.setAttribute('variant', 'plain');
		answer.setAttribute('author', 'Assistent');
		answer.setAttribute('ai', '');
		answer.setAttribute('busy', '');
		answer.setAttribute('actions', 'copy rate retry');
		answer.setAttribute('show-actions', '');
		const avatar = document.createElement('nldd-avatar');
		avatar.setAttribute('slot', 'avatar');
		avatar.setAttribute('icon', 'ai');
		avatar.setAttribute('decorative', '');
		answer.append(avatar);
		list.append(answer);
		composer.busy = true;
		const words = 'Maak een foto van het hele dak en voeg hem toe aan Aanvraag A-1042. Team Uitvoering bekijkt hem binnen vijf werkdagen.'.split(' ');
		const text = fromTyped('');
		let shown = 0;
		window.clearInterval(timer);
		timer = window.setInterval(() => {
			if (shown === 0) answer.append(text);
			shown += 1;
			text.firstElementChild!.textContent = words.slice(0, shown).join(' ');
			if (shown === words.length || !composer.busy) {
				window.clearInterval(timer);
				answer.busy = false;
				composer.busy = false;
			}
		}, 120);
	};

	composer.addEventListener('send', (event) => ask((event as CustomEvent<{ value: string }>).detail.value));
	composer.addEventListener('stop', () => { composer.busy = false; });
	suggestions?.querySelectorAll('nldd-button').forEach((button) => {
		button.addEventListener('click', () => ask(button.getAttribute('text')!));
	});
}, 560);
