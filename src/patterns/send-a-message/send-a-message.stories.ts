import markup from './send-a-message.html?raw';
import rich from './send-a-message.rich.html?raw';
import { wireAttachments } from '../attachments.js';
import { fromMarkdown, fromTyped, now } from '../message-text.js';
import { patternStory } from '../pattern-story.js';

export default {
	title: 'Patronen/Algemeen/Bericht sturen',
};

/** Puts what the user sent above the field, as their own message. */
function wire(root: HTMLElement): void {
	const composer = root.querySelector<HTMLElement>('nldd-message-composer')!;
	const attachTo = wireAttachments(composer);
	composer.addEventListener('send', (event) => {
		const message = document.createElement('nldd-message');
		message.setAttribute('variant', 'plain');
		message.setAttribute('author', 'Jij');
		message.setAttribute('datetime', now());
		message.setAttribute('outgoing', '');
		const avatar = document.createElement('nldd-avatar');
		avatar.setAttribute('slot', 'avatar');
		avatar.setAttribute('name', 'Sanne Visser');
		avatar.setAttribute('decorative', '');
		message.append(avatar);
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		attachTo(message);
		// With an editor in the composer the value is Markdown.
		if (value) message.append(composer.querySelector('nldd-rich-text-editor') ? fromMarkdown(value) : fromTyped(value));
		// After the last message, before the space above the field.
		composer.previousElementSibling!.before(message);
	});
}

export const Standaard = patternStory(markup, wire);

export const MetOpmaak = patternStory(rich, wire);
