import { Marked } from 'marked';
import { toPlainHtml } from '../utilities/plain-html-from-nodes.js';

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

/** Not inside a word, as `_` and the editor's `==`. A code span and the
 *  address of a link stay whole, also with `==` in them. A `==` in the text
 *  that cannot close stays in it, and of a longer run the last two close. */
const HIGHLIGHT = /^==(?![\s=])((?:\\.|`[^`]*`|\]\([^)]*\)|<[^<>\s]*>|[^\\])+?)(?<!\s)==(?![=\p{L}\p{N}])/u;

/** `==text==` as marked text, which the editor writes and standard Markdown
 *  does not know: a renderer without it sets `no-text-highlight` on the editor. */
const marked = new Marked({ breaks: true }).use({
	extensions: [{
		name: 'highlight',
		level: 'inline',
		start: (source) => source.match(/(?<![\p{L}\p{N}])==/u)?.index,
		tokenizer(source, tokens) {
			// `start` sees the source from the second character on: what came
			// before is in the tokens.
			if (/[\p{L}\p{N}]$/u.test(tokens.at(-1)?.raw ?? '')) return undefined;
			const match = HIGHLIGHT.exec(source);
			if (match) return { type: 'highlight', raw: match[0], tokens: this.lexer.inlineTokens(match[1]) };
		},
		renderer(token) {
			return `<mark>${this.parser.parseInline(token.tokens!)}</mark>`;
		},
	}],
});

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

/**
 * The time it is now as the `datetime` of a message: the local date and time,
 * to the minute, so the message shows the time on the clock of the reader.
 */
export function now(date = new Date()): string {
	const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
	return local.toISOString().slice(0, 16);
}

type Busy = HTMLElement & { busy: boolean };
type Waiting = HTMLElement & { waiting: boolean };

/**
 * Writes `text` into an answer that came in `busy`, word by word, the way a
 * model streams it. `composer` is `waiting` meanwhile. Once the last word is
 * there, or the user stopped it, the answer is no longer `busy` and the
 * composer no longer `waiting`. An answer stopped before its first word goes.
 */
export function streamAnswer(answer: Busy, composer: Waiting, text: string): void {
	const words = text.split(' ');
	const content = fromTyped('');
	let shown = 0;
	composer.waiting = true;
	const timer = window.setInterval(() => {
		if (shown === 0) answer.append(content);
		shown += 1;
		content.firstElementChild!.textContent = words.slice(0, shown).join(' ');
		if (shown === words.length) end();
	}, 120);
	// At once, so a message sent right after it starts no second answer beside it.
	const end = (): void => {
		window.clearInterval(timer);
		composer.removeEventListener('stop', end);
		answer.busy = false;
		composer.waiting = false;
		// Stopped before its first word, it is no answer.
		if (shown === 0) answer.remove();
	};
	composer.addEventListener('stop', end);
}
