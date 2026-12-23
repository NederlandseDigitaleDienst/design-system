import { hasMarkup, textWithBreaks, toMarkdown } from './html-to-markdown.js';
import { sanitizeUrl } from './sanitize-url.js';

/** The elements that mean the same in any app you paste in, with the attributes
 *  that go along. Any other element gives only what is in it. */
const KEPT: Record<string, readonly string[]> = {
	a: ['href', 'title'], img: ['src', 'alt'], ol: ['start'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan', 'scope'],
	...Object.fromEntries((
		'h1 h2 h3 h4 h5 h6 p br hr strong b em i u s del ins sub sup mark small q kbd samp var abbr cite '
		+ 'ul li dl dt dd blockquote figure figcaption details summary table caption thead tbody tfoot tr'
	).split(' ').map((name) => [name, []])),
};

/** What is no text: a control, a drawing, a player. */
const SKIPPED = new Set(['style', 'script', 'template', 'button', 'input', 'select', 'textarea', 'svg', 'video', 'audio', 'iframe', 'object', 'nldd-icon']);

const BLOCK = 'h1, h2, h3, h4, h5, h6, p, hr, ul, ol, dl, blockquote, figure, details, table, pre';

/** What stands apart from the words before and after it. */
const APART = `${BLOCK}, br, div, li, dt, dd, th, td, caption, figcaption, summary`;

function contentOf(element: Element): Node[] {
	if (element instanceof HTMLSlotElement) {
		const assigned = element.assignedNodes({ flatten: true });
		return assigned.length ? assigned : [...element.childNodes];
	}
	return [...(element.shadowRoot ?? element).childNodes];
}

/** `content` in an element, except that a block does not go into a paragraph. */
function wrap(name: string, content: DocumentFragment): Element | DocumentFragment {
	if (name === 'p' && content.querySelector(`${BLOCK}, div`)) return content;
	const element = document.createElement(name);
	element.append(content);
	return element;
}

function code(element: Element, language: string): Element {
	const block = document.createElement('pre');
	const inner = document.createElement('code');
	if (language) inner.className = `language-${language}`;
	inner.textContent = textWithBreaks(element).replace(/^\n|\n$/g, '');
	block.append(inner);
	return block;
}

/** The line breaks in an attribute are written ones; in HTML they are a space. */
function lines(text: string): DocumentFragment {
	const fragment = document.createDocumentFragment();
	text.split(/\r?\n/).forEach((line, index) => fragment.append(...(index ? [document.createElement('br'), line] : [line])));
	return fragment;
}

/** The components whose shadow root says something else than what they mean. */
const COMPONENTS: Record<string, (element: Element) => Node> = {
	'nldd-text': (element) => wrap('p', element.textContent!.trim() ? convertAll(element.childNodes) : lines(element.getAttribute('text') ?? '')),
	'nldd-link': (element) => {
		const content = element.textContent!.trim() ? convertAll(element.childNodes) : lines(element.getAttribute('text') ?? '');
		const href = element.getAttribute('href');
		if (!href || content.querySelector('a')) return content;
		const link = wrap('a', content) as HTMLAnchorElement;
		try { setAddress(link, 'href', href); } catch { /* No address. */ }
		return link;
	},
	'nldd-code-viewer': (element) => code(element, element.getAttribute('language') ?? ''),
	'nldd-table': (element) => {
		// Its own rows, not those of a table in a cell.
		const rows = [...element.querySelectorAll('nldd-table-row')].filter((row) => row.closest('nldd-table') === element);
		return wrap('table', fragmentOf(rows.map((row) => wrap('tr', fragmentOf([...row.children].map((cell) => wrap(row.slot === 'header' ? 'th' : 'td', convertAll([cell]))))))));
	},
};

function fragmentOf(nodes: Node[]): DocumentFragment {
	const fragment = document.createDocumentFragment();
	fragment.append(...nodes);
	return fragment;
}

/** The whole address, since the text is read on another page. A link gets
 *  none that runs or holds a page of its own; an image may show a `data:` one. */
function setAddress(element: Element, name: string, value: string): void {
	// No address is none: never the address of the page it is on.
	if (!value.trim()) return;
	const { href, protocol } = new URL(value, document.baseURI);
	const safe = name === 'href' ? sanitizeUrl(href) : protocol === 'javascript:' ? null : href;
	if (safe) element.setAttribute(name, safe);
}

/** Bold that draws nothing, as the `<b>` Google Docs puts around all it
 *  copies: no heavier than what is around it. */
function isLight(element: Element): boolean {
	if (element.id.startsWith('docs-internal-guid')) return true;
	const weight = Number(getComputedStyle(element).fontWeight);
	const around = element.parentElement && Number(getComputedStyle(element.parentElement).fontWeight);
	return Boolean(weight && around) && weight <= around!;
}

function convert(node: Node): Node | null {
	if (node.nodeType === Node.TEXT_NODE) return node.cloneNode();
	if (!(node instanceof Element)) return null;
	const name = node.localName;
	// A list with boxes from a Markdown renderer.
	if (name === 'input' && (node as HTMLInputElement).type === 'checkbox') {
		const box = document.createElement('input');
		box.type = 'checkbox';
		box.toggleAttribute('checked', (node as HTMLInputElement).checked);
		return box;
	}
	if (SKIPPED.has(name) || node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true' || getComputedStyle(node).display === 'none') return null;
	if (name in COMPONENTS) return COMPONENTS[name](node);
	if (name === 'pre') return code(node, /\blanguage-([\w+#-]+)/.exec(node.querySelector('code')?.className ?? '')?.[1] ?? '');
	// Not in KEPT with the rest: in a `pre` it is part of the block above.
	if (name === 'code') return wrap('code', fragmentOf([new Text(textWithBreaks(node))]));
	const content = convertAll(contentOf(node));
	// The rich text draws the @ in front of a mention.
	if (node.hasAttribute('data-mention')) content.prepend('@');
	if ((name === 'b' || name === 'strong') && isLight(node)) return content;
	const attributes = KEPT[name];
	if (!attributes) {
		const inline = node instanceof HTMLSlotElement || /^(inline|contents)/.test(getComputedStyle(node).display);
		if (!inline) return wrap('div', content);
		// Inline, and only drawn with boxes: a tag is a word in the sentence.
		return content.querySelector('div') && !content.querySelector(BLOCK) ? new Text(content.textContent!.trim()) : content;
	}
	const kept = wrap(name, content);
	if (!(kept instanceof Element)) return kept;
	for (const attribute of attributes) {
		const value = node.getAttribute(attribute);
		if (value === null) continue;
		if (attribute === 'href' || attribute === 'src') {
			try { setAddress(kept, attribute, value); } catch { /* No address. */ }
		} else kept.setAttribute(attribute, value);
	}
	return kept;
}

function convertAll(nodes: Iterable<Node>): DocumentFragment {
	return fragmentOf([...nodes].map(convert).filter((node) => node !== null));
}

/**
 * What these nodes say, as HTML without anything of the page: no classes,
 * styles, controls or components, for the clipboard or for `toMarkdown()`. Of a
 * component it takes what is drawn, through its shadow root. The box of a task is
 * the character for it, or with `tasks` a checkbox, which `toMarkdown()` writes
 * as `[x]`.
 */
export function toPlainHtml(nodes: Iterable<Node>, { tasks = false } = {}): DocumentFragment {
	const content = convertAll(nodes);
	for (const box of content.querySelectorAll('input')) {
		if (!tasks || !box.closest('li')) box.replaceWith(box.checked ? '☑ ' : '☐ ');
	}
	return content;
}

/** What these nodes say as one line of text, for a voice: an image says its
 *  `alt`. */
export function toPlainText(nodes: Iterable<Node>): string {
	const words = (node: Node): string => {
		if (node.nodeType === Node.TEXT_NODE) return node.textContent!;
		if (node instanceof HTMLImageElement) return ` ${node.alt} `;
		const text = [...node.childNodes].map(words).join('');
		return node instanceof Element && node.matches(APART) ? ` ${text} ` : text;
	};
	return words(toPlainHtml(nodes)).replace(/\s+/g, ' ').trim();
}

/**
 * HTML from the clipboard as Markdown, or null when it says nothing plain text
 * cannot, so the text is pasted as it is: code from an editor comes as `<div>`
 * and `<span>` with colors. It is parsed in a document of its own, where
 * nothing runs or loads, and stays there. Nothing in it is drawn, so what
 * toPlainHtml() reads from the page is read from its markup: what is no text,
 * what is hidden, and bold that draws nothing, as the `<b>` Google Docs puts
 * around all it copies.
 */
export function clipboardMarkdown(html: string): string | null {
	const body = new DOMParser().parseFromString(html, 'text/html').body;
	for (const element of body.querySelectorAll(`${[...SKIPPED].join(', ')}, [hidden], [aria-hidden="true"]`)) element.remove();
	for (const element of body.querySelectorAll<HTMLElement>('[style]')) if (element.style.display === 'none') element.remove();
	for (const bold of body.querySelectorAll<HTMLElement>('b, strong')) {
		if (bold.id.startsWith('docs-internal-guid') || /^(?:normal|lighter|[1-4]00)$/.test(bold.style.fontWeight)) bold.replaceWith(...bold.childNodes);
	}
	return hasMarkup(body) ? toMarkdown(body, { escape: true }) : null;
}
