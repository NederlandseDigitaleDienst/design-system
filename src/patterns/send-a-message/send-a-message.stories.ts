import markup from './send-a-message.html?raw';
import rich from './send-a-message.rich.html?raw';
import { fromMarkdown, fromTyped } from '../message-text.js';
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
		const avatar = document.createElement('nldd-avatar');
		avatar.setAttribute('slot', 'avatar');
		avatar.setAttribute('name', 'Sanne Visser');
		avatar.setAttribute('decorative', '');
		message.append(avatar);
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		// With an editor in the composer the value is Markdown.
		message.append(composer.querySelector('nldd-text-editor') ? fromMarkdown(value) : fromTyped(value));
		// After the last message, before the space above the field.
		composer.previousElementSibling!.before(message);
	});
}

export const Standaard = patternStory(markup, wire);

export const MetOpmaak = patternStory(rich, wire);
