import { Marked } from 'marked';
import { toPlainHtml } from '../utilities/plain-html.js';

function richText(...content: Node[]): HTMLElement {
	const text = document.createElement('nldd-rich-text');
	text.setAttribute('spacing', 'tight');
	text.append(...content);
	return text;
}

/**
 * What someone typed, as the text of a message: an empty line starts a new
 * paragraph and any other line break stays one. It builds the elements, so
 * HTML that someone typed shows as they typed it and does nothing.
 */
export function fromTyped(value: string): HTMLElement {
	return richText(...value.trim().split(/\n\s*\n/).map((lines) => {
		const paragraph = document.createElement('p');
		lines.split('\n').forEach((line, index) => paragraph.append(...(index ? [document.createElement('br')] : []), line));
		return paragraph;
	}));
}

const marked = new Marked({ breaks: true });

/**
 * The Markdown of an nldd-rich-text-editor as the text of a message. Markdown can
 * have HTML in it, so only what `toPlainHtml()` knows comes through. An app
 * takes its own renderer and a sanitizer for this.
 */
export function fromMarkdown(value: string): HTMLElement {
	// The content of a template is inert: nothing in it loads or runs.
	const template = document.createElement('template');
	template.innerHTML = marked.parse(value, { async: false });
	return richText(toPlainHtml(template.content.childNodes));
}
