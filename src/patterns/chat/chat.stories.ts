import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import contact from './chat.contact.html?raw';
import team from './chat.team.html?raw';
import { wireAttachments } from '../attachments.js';
import { fromTyped, now, streamAnswer } from '../message-text.js';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Applicaties/Chat',
};

type Composer = HTMLElement & { waiting: boolean };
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

/** Puts a message of the user last: where it arrives for the others too. Before
 *  someone who is typing, as their message comes after it. */
function toLatest(list: Element, message: Element): void {
	// By the property: an answer that was just stopped has its attribute until it updates.
	const typing = [...list.querySelectorAll<Message>(':scope > nldd-message:not([outgoing])')].find((other) => other.busy);
	list.insertBefore(message, typing ?? null);
}

/** Adds what the user sent to the list, as a message of their own. */
function addOwn(list: Element, value: string, attachTo?: (message: Element) => void): HTMLElement {
	// With the author, the avatar and the actions the messages of the user that
	// are there have: "Jij" beside a bubble, their own name in a group.
	const own = list.querySelector('nldd-message[outgoing]');
	const message = document.createElement('nldd-message');
	message.setAttribute('author', own?.getAttribute('author') ?? 'Jij');
	message.setAttribute('datetime', now());
	message.setAttribute('outgoing', '');
	attachTo?.(message);
	// Files can go without text.
	if (value) message.append(fromTyped(value));
	const avatar = own?.querySelector(':scope > [slot="avatar"]');
	if (avatar) message.append(avatar.cloneNode(true));
	if (own?.hasAttribute('actions')) message.setAttribute('actions', own.getAttribute('actions')!);
	toLatest(list, message);
	return message;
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
 * with `empty` on main the split view shows the sidebar. No conversation is
 * open then, so the row is no longer current until someone picks it again.
 */
function wireBack(root: HTMLElement): void {
	const main = root.querySelector<HTMLElement>('nldd-page[slot="main"]')!;
	const row = root.querySelector<HTMLElement>('nldd-list-item[current]')!;
	const inView = async (element: HTMLElement) => {
		while (element.isConnected && !element.checkVisibility()) await new Promise(requestAnimationFrame);
	};
	main.addEventListener('back', async () => {
		main.setAttribute('empty', '');
		row.removeAttribute('current');
		await inView(row);
		row.focus();
	});
	row.addEventListener('click', async () => {
		const stacked = !main.checkVisibility();
		main.removeAttribute('empty');
		row.setAttribute('current', '');
		if (!stacked) return;
		await inView(main);
		// The row with the focus is gone, so the conversation takes it.
		focusQuietly(main);
	});
}

/**
 * Moves the conversation to today. The markup has a day of its own, as the
 * messages of an app have theirs; shown, a moment then says "Vandaag", as it
 * does in an app on the day itself.
 */
function toToday(root: HTMLElement): void {
	const today = now().slice(0, 10);
	for (const element of root.querySelectorAll('nldd-message-list [datetime]')) {
		element.setAttribute('datetime', element.getAttribute('datetime')!.replace(/^\d{4}-\d{2}-\d{2}/, today));
	}
}

export const Standaard = patternStory(markup, (root) => {
	toToday(root);
	wireSend(root);
	wireBack(root);
}, 560);

export const OpEenPagina = patternStory(contact, wireSend, 720);

/** The text of a message, as it reads: for a quote. */
function textOf(message: Element): string {
	const lines = (paragraph: Element) => [...paragraph.childNodes].map((node) => (node.nodeName === 'BR' ? '\n' : node.textContent)).join('');
	return [...message.querySelectorAll(':scope > nldd-rich-text > p')].map(lines).join('\n\n');
}

/** The message a reply is to: its author and its text, as plain text. */
function quoteOf(message: Element): HTMLElement {
	const quote = document.createElement('nldd-message-quote');
	quote.setAttribute('author', message.getAttribute('author')!);
	quote.setAttribute('text', textOf(message));
	return quote;
}

/**
 * The actions the app does itself: reply with the message quoted above the
 * field, edit your own in its place, and delete it after a confirmation. What
 * remains of a deleted message is a line that says so, in its place.
 */
function wireActions(root: HTMLElement): void {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<Composer>('nldd-message-composer')!;
	const dialog = root.querySelector<HTMLElement & { open: boolean }>('nldd-modal-dialog')!;
	const attachTo = wireAttachments(composer);
	let replyTo: Element | null = null;
	let deleting: Element | null = null;

	const stop = () => {
		composer.querySelector(':scope > [slot="top"]')?.remove();
		replyTo = null;
	};
	const start = (top: HTMLElement) => {
		stop();
		top.setAttribute('slot', 'top');
		composer.append(top);
		composer.focus();
	};

	list.addEventListener('action', (event) => {
		const message = event.target as HTMLElement;
		const { action } = (event as CustomEvent<{ action: string }>).detail;
		if (action === 'reply') {
			const quote = quoteOf(message);
			quote.setAttribute('dismissible', '');
			// The composer puts the focus back in the field after a keyboard dismiss.
			quote.addEventListener('dismiss', stop);
			start(quote);
			replyTo = message;
		} else if (action === 'edit') {
			// In its own place: what you were writing stays in the field.
			message.setAttribute('editing', '');
		} else if (action === 'retry' && message.hasAttribute('unsent')) {
			// Sent again, so it comes after what was said meanwhile; here it arrives.
			message.removeAttribute('unsent');
			toLatest(list, message);
		} else if (action === 'delete' && message.hasAttribute('unsent')) {
			// Nobody read it, so there is nothing to confirm.
			message.remove();
			composer.focus();
		} else if (action === 'delete') {
			deleting = message;
			dialog.open = true;
		}
	});

	list.addEventListener('edit-save', (event) => {
		const message = event.target as HTMLElement;
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		// A message of only files can get text, and lose it again.
		const text = message.querySelector(':scope > nldd-rich-text');
		if (!value.trim()) text?.remove();
		else if (text) text.replaceWith(fromTyped(value));
		else message.prepend(fromTyped(value));
		// One that never arrived was not edited for anyone. It is sent now, or,
		// without a connection, keeps its new text for "Probeer opnieuw".
		if (!message.hasAttribute('unsent')) {
			message.setAttribute('edited', '');
			return;
		}
		const messenger = list.closest('nldd-messenger');
		if (messenger?.hasAttribute('reconnecting') || messenger?.hasAttribute('closed')) return;
		message.removeAttribute('unsent');
		toLatest(list, message);
	});

	composer.addEventListener('send', (event) => {
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		const message = addOwn(list, value, attachTo);
		if (replyTo) {
			const quote = quoteOf(replyTo);
			quote.setAttribute('slot', 'quote');
			// A link to the message it replies to; your app has an id for each.
			replyTo.id ||= `bericht-${[...list.children].indexOf(replyTo) + 1}`;
			quote.setAttribute('href', `#${replyTo.id}`);
			message.prepend(quote);
		}
		stop();
	});

	dialog.querySelectorAll('nldd-button').forEach((button) => {
		button.addEventListener('click', () => {
			if (deleting && button.getAttribute('appearance') === 'destructive') {
				// The message says it was deleted; the text goes, so no one finds it.
				deleting.querySelectorAll(':scope > :not([slot="avatar"])').forEach((child) => child.remove());
				deleting.setAttribute('deleted', '');
				// The button that opened the menu is gone with the actions.
				const deleted = deleting as HTMLElement;
				dialog.addEventListener('close', () => deleted.focus(), { once: true });
			}
			deleting = null;
			dialog.open = false;
		});
	});
}

export const MetEenTeam = patternStory(team, wireActions, 560);

export const MetEenAssistent = patternStory(assistant, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<Composer>('nldd-message-composer')!;
	const suggestions = composer.querySelector('[slot="top"]');

	const ask = (value: string) => {
		// Sent while an answer comes in: this one stops it and asks at once. An
		// app can also hold the question until the answer is in.
		if (composer.waiting) composer.dispatchEvent(new CustomEvent('stop'));
		suggestions?.remove();
		addOwn(list, value);
		const answer = document.createElement('nldd-message') as Message;
		answer.setAttribute('variant', 'plain');
		answer.setAttribute('author', 'Assistent');
		answer.setAttribute('datetime', now());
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
		streamAnswer(answer, composer, 'Maak een foto van het hele dak en voeg hem toe aan Aanvraag A-1042. Team Uitvoering bekijkt hem binnen vijf werkdagen.');
	};

	composer.addEventListener('send', (event) => ask((event as CustomEvent<{ value: string }>).detail.value));
	suggestions?.querySelectorAll('nldd-button').forEach((button) => {
		button.addEventListener('click', () => ask(button.getAttribute('text')!));
	});
}, 560);
