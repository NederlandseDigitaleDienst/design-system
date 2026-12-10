import markup from './send-a-message.html?raw';
import rich from './send-a-message.rich.html?raw';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Algemeen/Bericht sturen',
};

/** Puts what the user sent above the field, as their own message. */
function wire(root: HTMLElement): void {
	const composer = root.querySelector('nldd-message-composer')!;
	composer.addEventListener('send', (event) => {
		const message = document.createElement('nldd-message');
		message.setAttribute('variant', 'plain');
		message.setAttribute('author', 'Jij');
		message.setAttribute('outgoing', '');
		const text = document.createElement('nldd-text');
		text.setAttribute('text', (event as CustomEvent<{ value: string }>).detail.value);
		message.append(text);
		// After the last message, before the space above the field.
		composer.previousElementSibling!.before(message);
	});
}

export const Standaard = patternStory(markup, wire);

export const MetOpmaak = patternStory(rich, wire);
