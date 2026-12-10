import markup from './chat.html?raw';
import assistant from './chat.assistant.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Applicaties/Chat',
};

type Composer = HTMLElement & { busy: boolean; value: string };
type Message = HTMLElement & { busy: boolean };

/** Adds what the user sent to the list, as a message of their own. */
function addOwn(list: Element, value: string): void {
	const message = document.createElement('nldd-message');
	message.setAttribute('author', 'Jij');
	message.setAttribute('outgoing', '');
	const text = document.createElement('nldd-text');
	text.setAttribute('text', value);
	message.append(text);
	list.append(message);
}

export const Standaard = patternStory(markup, (root) => {
	const list = root.querySelector('nldd-message-list')!;
	root.querySelector('nldd-message-composer')!.addEventListener('send', (event) => {
		addOwn(list, (event as CustomEvent<{ value: string }>).detail.value);
	});
}, 560);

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
		const avatar = document.createElement('nldd-avatar');
		avatar.setAttribute('slot', 'avatar');
		avatar.setAttribute('size', '32');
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
