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
function addOwn(list: Element, value: string, attachTo?: (message: Element) => void): HTMLElement {
	const message = document.createElement('nldd-message');
	message.setAttribute('author', 'Jij');
	message.setAttribute('outgoing', '');
	attachTo?.(message);
	// Files can go without text.
	if (value) message.append(fromTyped(value));
	// With the avatar and the actions the messages of the user that are there have.
	const own = list.querySelector('nldd-message[outgoing]');
	const avatar = own?.querySelector(':scope > [slot="avatar"]');
	if (avatar) message.append(avatar.cloneNode(true));
	if (own?.hasAttribute('actions')) message.setAttribute('actions', own.getAttribute('actions')!);
	list.append(message);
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

/** The text of a message, as it reads: for a quote, and to edit it. */
function textOf(message: Element): string {
	return [...message.querySelectorAll(':scope > nldd-rich-text > p')].map((paragraph) => paragraph.textContent).join('\n\n');
}

/** A name or title, and under it the text it is about, in small type. */
function quoteLines(title: string, text: string | null): HTMLElement {
	const lines = document.createElement('nldd-container');
	for (const [content, color] of [[title, 'content'], [text, 'secondary']]) {
		if (!content) continue;
		const line = document.createElement('nldd-text');
		line.setAttribute('size', 'sm');
		line.setAttribute('color', color!);
		line.setAttribute('text', content);
		lines.append(line);
	}
	return lines;
}

/**
 * The message a reply is to, above the text of the reply: a tinted box with
 * the name and the text. On a bubble, which is tinted itself, it is `base`.
 */
function quoteOf(message: Element): HTMLElement[] {
	const box = document.createElement('nldd-box');
	const inset = quoteLines(message.getAttribute('author')!, textOf(message));
	inset.setAttribute('padding', '8');
	box.append(inset);
	const spacer = document.createElement('nldd-spacer');
	spacer.setAttribute('size', '4');
	return [box, spacer];
}

/**
 * What the composer is busy with, above the text: the message you reply to or
 * edit, with a button that stops it. In `slot="top"`, so it goes with the field.
 */
function contextBar(title: string, text: string | null, cancelText: string, cancel: () => void): HTMLElement {
	const bar = document.createElement('nldd-container');
	bar.setAttribute('slot', 'top');
	bar.setAttribute('layout', 'row');
	bar.setAttribute('vertical-alignment', 'center');
	const lines = quoteLines(title, text);
	const spacer = document.createElement('nldd-spacer');
	spacer.setAttribute('size', 'flexible');
	const button = document.createElement('nldd-icon-button');
	button.setAttribute('icon', 'close');
	button.setAttribute('appearance', 'neutral-transparent');
	button.setAttribute('size', 'sm');
	button.setAttribute('text', cancelText);
	button.addEventListener('click', cancel);
	bar.append(lines, spacer, button);
	return bar;
}

/**
 * The actions the app does itself: reply with the message quoted above the
 * field, edit your own in the field, and delete it after a confirmation. What
 * remains of a deleted message is a line that says so, in its place.
 */
function wireActions(root: HTMLElement): void {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<Composer>('nldd-message-composer')!;
	const dialog = root.querySelector<HTMLElement & { open: boolean }>('nldd-modal-dialog')!;
	const attachTo = wireAttachments(composer);
	let replyTo: Element | null = null;
	let editing: Element | null = null;
	let deleting: Element | null = null;

	const stop = () => {
		composer.querySelector(':scope > [slot="top"]')?.remove();
		if (editing) composer.value = '';
		replyTo = null;
		editing = null;
	};
	const start = (title: string, text: string | null, cancelText: string) => {
		stop();
		composer.append(contextBar(title, text, cancelText, () => {
			stop();
			composer.focus();
		}));
		composer.focus();
	};

	list.addEventListener('action', (event) => {
		const message = event.target as HTMLElement;
		const { action } = (event as CustomEvent<{ action: string }>).detail;
		if (action === 'reply') {
			start(`Antwoord op ${message.getAttribute('author')}`, textOf(message), 'Annuleer antwoord');
			replyTo = message;
		} else if (action === 'edit') {
			// The text itself is in the field.
			start('Bericht bewerken', null, 'Annuleer bewerken');
			editing = message;
			composer.value = textOf(message);
		} else if (action === 'delete') {
			deleting = message;
			dialog.open = true;
		}
	});

	composer.addEventListener('send', (event) => {
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		if (editing) {
			editing.querySelector(':scope > nldd-rich-text')!.replaceWith(fromTyped(value));
			if (!editing.querySelector(':scope > [slot="footer"]')) {
				const edited = document.createElement('nldd-text');
				edited.setAttribute('slot', 'footer');
				edited.setAttribute('size', 'xs');
				edited.setAttribute('color', 'secondary');
				edited.setAttribute('text', 'Bewerkt');
				editing.append(edited);
			}
			editing = null;
			stop();
			return;
		}
		const message = addOwn(list, value, attachTo);
		if (replyTo) message.querySelector(':scope > nldd-rich-text')?.before(...quoteOf(replyTo));
		stop();
	});

	dialog.querySelectorAll('nldd-button').forEach((button) => {
		button.addEventListener('click', () => {
			if (deleting && button.getAttribute('appearance') === 'destructive') {
				const gone = document.createElement('nldd-text');
				gone.setAttribute('color', 'secondary');
				gone.setAttribute('text', 'Dit bericht is verwijderd');
				deleting.querySelectorAll(':scope > :not([slot="avatar"])').forEach((child) => child.remove());
				deleting.append(gone);
				deleting.setAttribute('actions', '');
				deleting.removeAttribute('reactions');
				if (deleting === editing) stop();
				// The button that opened the menu is gone with the actions.
				const deleted = deleting as HTMLElement;
				dialog.addEventListener('close', () => focusQuietly(deleted), { once: true });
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
