import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import contact from './chat.contact.html?raw';
import team from './chat.team.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Applicaties/Chat',
};

type Composer = HTMLElement & { busy: boolean; value: string };
type Message = HTMLElement & { busy: boolean };
type Toggle = HTMLElement & { selected: boolean; value: string };
type Tooltip = HTMLElement & { open: boolean; text: string };
type Popover = HTMLElement & { anchorElement: Element | null; placement: string; smAnchored: boolean; hide(): void };
/** Who gave what, in the order it was given. */
type Reaction = [name: string, emoji: string];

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
function addOwn(list: Element, value: string): void {
	const message = document.createElement('nldd-message');
	message.setAttribute('author', 'Jij');
	message.setAttribute('outgoing', '');
	const text = document.createElement('nldd-text');
	text.setAttribute('text', value);
	message.append(text);
	// With the avatar and the button of the messages of the user that are there.
	const earlier = list.querySelector('nldd-message[outgoing]');
	for (const part of earlier?.querySelectorAll(':scope > :is([slot="avatar"], [slot="actions"])') ?? []) message.append(part.cloneNode(true));
	list.append(message);
}

/**
 * Copies, and says so the way nldd-code-viewer does: a check mark and a tooltip
 * on the button, until the reader moves on.
 */
function wireCopy(root: HTMLElement) {
	const status = root.querySelector('[role="status"]')!;
	let touch = false;
	let clear = () => {};
	root.addEventListener('pointerdown', (event) => { touch = event.pointerType !== 'mouse'; }, true);
	root.addEventListener('keydown', () => { touch = false; }, true);

	return async (button: HTMLElement, value: string) => {
		const tooltip = button.closest<Tooltip>('nldd-tooltip')!;
		clear();
		// Written at once: a browser allows it only right after the press.
		const writing = navigator.clipboard ? navigator.clipboard.writeText(value) : Promise.reject(new Error('No clipboard'));
		const outcome = await writing.then(() => 'Gekopieerd', () => 'Kopiëren mislukt');
		clear();
		const { text } = tooltip;
		const icon = button.getAttribute('icon')!;
		const leaving = new AbortController();
		let timer = 0;
		clear = () => {
			leaving.abort();
			window.clearTimeout(timer);
			tooltip.open = false;
			tooltip.text = text;
			button.setAttribute('icon', icon);
			status.textContent = '';
			clear = () => {};
		};
		button.focus({ preventScroll: true });
		tooltip.text = outcome;
		tooltip.open = true;
		if (outcome === 'Gekopieerd') button.setAttribute('icon', 'check-mark');
		status.textContent = outcome;
		button.addEventListener('focusout', () => clear(), { signal: leaving.signal });
		tooltip.addEventListener('dismiss', () => clear(), { signal: leaving.signal });
		// A finger leaves no pointer behind, so after a tap it goes by itself.
		if (touch) timer = window.setTimeout(() => clear(), 2000);
	};
}

/**
 * The buttons beside each message, and the reactions under it. The button
 * beside a message and the one under it open the same popover, so what it shows
 * is set on the click, just before the browser opens it. `given` holds the
 * reactions per message that has them, in the order of the page.
 */
function wireActions(root: HTMLElement, given: Reaction[][]): void {
	const copy = wireCopy(root);
	const popover = root.querySelector<Popover>('nldd-popover')!;
	const picker = popover.querySelector<HTMLElement>('nldd-container[layout="grid"]')!;
	const options = [...picker.querySelectorAll<Toggle>('nldd-toggle-button')];
	// Between two people there is no list: the buttons say what you gave.
	const people = popover.querySelector<HTMLElement>('nldd-list');
	const row = people?.querySelector('nldd-list-item');
	const reactions = new Map<Element, Reaction[]>();
	root.querySelectorAll('nldd-message > nldd-button').forEach((button, index) => reactions.set(button.parentElement!, given[index]));
	let message: HTMLElement;
	let keyboard = false;
	root.addEventListener('keydown', () => { keyboard = true; }, true);
	root.addEventListener('pointerdown', () => { keyboard = false; }, true);

	const isOwn = (emoji: string) => ([name, value]: Reaction) => name === 'Jij' && value === emoji;

	// One button for all of them: each emoji once, in the order it was first
	// given, and from two reactions on how many there are.
	const showButton = () => {
		const all = reactions.get(message)!;
		let button = message.querySelector(':scope > nldd-button');
		if (!all.length) {
			button?.remove();
			return;
		}
		if (!button) {
			button = document.createElement('nldd-button');
			for (const [name, value] of [['slot', 'footer'], ['appearance', 'neutral-base'], ['size', 'xs'], ['popovertarget', popover.id], ['popup-type', 'dialog']]) button.setAttribute(name, value);
			message.append(button);
		}
		const emoji = [...new Set(all.map(([, value]) => value))];
		const names = emoji.map((value) => options.find((option) => option.value === value)!.getAttribute('accessible-label')!.toLowerCase());
		button.setAttribute('text', [...emoji, ...(all.length > 1 ? [all.length] : [])].join(' '));
		button.setAttribute('accessible-label', `${all.length} ${all.length > 1 ? 'reacties' : 'reactie'}: ${names.join(', ')}`);
	};

	const showPopover = (button: Element) => {
		popover.anchorElement = button;
		// Beside the message it goes up, so the message stays in view.
		popover.placement = button.localName === 'nldd-button' ? 'bottom-start' : 'top';
		message = button.closest<HTMLElement>('nldd-message')!;
		if (!reactions.has(message)) reactions.set(message, []);
		const all = reactions.get(message)!;
		// Beside a message you came to react, under it to see who did. To your
		// own message only others react.
		picker.hidden = message.hasAttribute('outgoing');
		for (const option of options) option.selected = all.some(isOwn(option.value));
		if (!people || !row) return;
		const alone = button.localName !== 'nldd-button' || all.every(([name]) => name === 'Jij');
		people.parentElement!.hidden = alone;
		// On a phone the emoji stay beside the button, and the names get a bottom sheet.
		popover.smAnchored = alone;
		if (alone) return;
		people.replaceChildren(...[...new Set(all.map(([name]) => name))].map((name) => {
			const person = row.cloneNode(true) as HTMLElement;
			const [who, what] = person.querySelectorAll('nldd-text-cell');
			who.setAttribute('text', name);
			what.setAttribute('text', all.filter(([other]) => other === name).map(([, value]) => value).join(' '));
			return person;
		}));
	};

	root.addEventListener('click', (event) => {
		const button = (event.target as Element).closest<HTMLElement>('nldd-message nldd-icon-button, nldd-message > nldd-button');
		if (!button) return;
		if (button.hasAttribute('popovertarget')) showPopover(button);
		else void copy(button, button.closest('nldd-message')!.querySelector(':scope > nldd-text')!.getAttribute('text')!);
	});

	picker.addEventListener('change', (event) => {
		const { value, selected } = (event.target as Element).closest<Toggle>('nldd-toggle-button')!;
		const others = reactions.get(message)!.filter((reaction) => !isOwn(value)(reaction));
		reactions.set(message, selected ? [...others, ['Jij', value]] : others);
		popover.hide();
		showButton();
		if (message.querySelector(':scope > nldd-button')) return;
		// The last one is gone, and the button that had the focus with it. After a
		// click the message takes it: the button to react, with its ring and its
		// tooltip, would light up far from the pointer.
		if (keyboard) message.querySelector<HTMLElement>('[slot="actions"] > nldd-icon-button')!.focus();
		else focusQuietly(message);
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
	const list = root.querySelector('nldd-message-list')!;
	root.querySelector('nldd-message-composer')!.addEventListener('send', (event) => {
		addOwn(list, (event as CustomEvent<{ value: string }>).detail.value);
	});
	wireActions(root, [[['Jij', '👍']]]);
	wireBack(root);
}, 560);

export const OpEenPagina = patternStory(contact, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	root.querySelector('nldd-message-composer')!.addEventListener('send', (event) => {
		addOwn(list, (event as CustomEvent<{ value: string }>).detail.value);
	});
}, 720);

export const MetEenTeam = patternStory(team, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	root.querySelector('nldd-message-composer')!.addEventListener('send', (event) => {
		addOwn(list, (event as CustomEvent<{ value: string }>).detail.value);
	});
	wireActions(root, [
		[['Bram Jansen', '🎉'], ['Jij', '🎉'], ['Noor Bakker', '👍']],
		[['Anouk de Vries', '👀']],
		[['Anouk de Vries', '👍'], ['Bram Jansen', '👍']],
	]);
}, 560);

export const MetEenAssistent = patternStory(assistant, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	const composer = root.querySelector<Composer>('nldd-message-composer')!;
	const suggestions = composer.querySelector('[slot="top"]');
	const copy = wireCopy(root);
	let timer = 0;

	list.addEventListener('click', (event) => {
		const button = (event.target as Element).closest<HTMLElement>('nldd-tooltip > nldd-icon-button');
		if (button) void copy(button, button.closest('nldd-message')!.querySelector<HTMLElement>('nldd-rich-text')!.innerText.trim());
	});

	// Good or bad, not both. A second click takes it back, which a radio cannot.
	list.addEventListener('change', (event) => {
		const chosen = (event.target as Element).closest<Toggle>('nldd-toggle-button');
		if (!chosen?.selected) return;
		for (const other of chosen.parentElement!.querySelectorAll<Toggle>('nldd-toggle-button')) {
			if (other !== chosen) other.selected = false;
		}
	});

	// The answer comes in word by word, the way a model streams it.
	const ask = (value: string) => {
		suggestions?.remove();
		addOwn(list, value);
		const answer = document.createElement('nldd-message') as Message;
		answer.setAttribute('variant', 'plain');
		answer.setAttribute('author', 'Assistent');
		answer.setAttribute('ai', '');
		answer.setAttribute('busy', '');
		const avatar = document.createElement('nldd-avatar');
		avatar.setAttribute('slot', 'avatar');
		avatar.setAttribute('icon', 'sparkles');
		avatar.setAttribute('decorative', '');
		answer.append(avatar);
		list.append(answer);
		composer.busy = true;
		const words = 'Maak een foto van het hele dak en voeg hem toe aan Aanvraag A-1042. Team Uitvoering bekijkt hem binnen vijf werkdagen.'.split(' ');
		const text = document.createElement('nldd-text');
		let shown = 0;
		window.clearInterval(timer);
		timer = window.setInterval(() => {
			if (shown === 0) answer.append(text);
			shown += 1;
			text.setAttribute('text', words.slice(0, shown).join(' '));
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
