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

/** The paragraphs Word and Outlook write for a list, as the list they are: a
 *  `<p>` with `mso-list:l0 level1` in its style and the bullet or number in a
 *  span of its own. Paragraphs of the same list right after each other are one
 *  list, nested by their level, at most one deeper than the item before; a
 *  number or letter makes it a numbered one, also `1.1.`. */
function wordLists(body: HTMLElement): void {
	const document = body.ownerDocument;
	// Each open list with the Word level of its items.
	let current: { id: string; root: Element; lists: Element[]; levels: number[] } | null = null;
	for (const paragraph of body.querySelectorAll<HTMLElement>('[style*="mso-list"]')) {
		const found = /mso-list:\s*(l\d+)\s+level(\d+)/i.exec(paragraph.getAttribute('style')!);
		if (!found) continue;
		const [, id, level] = found;
		const mark = [...paragraph.querySelectorAll('[style]')].find((span) => /mso-list:\s*ignore/i.test(span.getAttribute('style')!));
		const marker = mark?.textContent!.replace(/[\s\u00a0]/g, '') ?? '';
		mark?.remove();
		const kind = /^(?:\w{1,4}[.)])+$/.test(marker) ? 'ol' : 'ul';
		let previous = paragraph.previousElementSibling;
		if (current && previous !== current.root) previous = null;
		if (!current || current.id !== id || !previous) {
			const root = document.createElement(kind);
			paragraph.before(root);
			current = { id, root, lists: [root], levels: [Number(level)] };
		}
		// Back up to a list of this level or less deep. A deeper one is one list
		// deeper, also when Word skips a level, which has no item to hang in.
		const depth = Number(level);
		while (current.levels.length > 1 && current.levels.at(-1)! > depth) {
			current.levels.pop();
			current.lists.pop();
		}
		if (depth < current.levels[0]) current.levels[0] = depth;
		if (depth > current.levels.at(-1)!) {
			const parent = current.lists.at(-1)!;
			const item = parent.lastElementChild ?? parent.appendChild(document.createElement('li'));
			current.lists.push(item.appendChild(document.createElement(kind)));
			current.levels.push(depth);
		}
		const item = document.createElement('li');
		item.append(...paragraph.childNodes);
		current.lists.at(-1)!.append(item);
		paragraph.remove();
	}
}

/** Formatting a document writes in the style of a span, as Google Docs does:
 *  as the elements it would be. */
function styledSpans(body: HTMLElement): void {
	for (const span of body.querySelectorAll<HTMLElement>('span[style]')) {
		const { fontWeight, fontStyle, textDecorationLine, textDecoration } = span.style;
		const tags = [
			(fontWeight === 'bold' || fontWeight === 'bolder' || Number(fontWeight) >= 600) && 'b',
			/italic|oblique/.test(fontStyle) && 'i',
			/line-through/.test(textDecorationLine || textDecoration) && 's',
		].filter((tag): tag is string => Boolean(tag));
		for (const tag of tags) {
			const element = body.ownerDocument.createElement(tag);
			element.append(...span.childNodes);
			span.append(element);
		}
	}
}

/** What pasted HTML holds that cannot come along as text: an image that is
 *  only in the clipboard, a link that runs. `nameImage` gets an image of its
 *  own, as a `data:` address, and gives the name of the file it would make of
 *  it, to write in its place, or null. Else, and for one only on the computer
 *  it came from, its alt text stands there. Says whether an image left text,
 *  which the plain text of the clipboard does not have. */
function unsentParts(body: HTMLElement, nameImage?: (src: string, alt: string) => string | null): boolean {
	let wrote = false;
	for (const image of body.querySelectorAll('img')) {
		const src = image.getAttribute('src')?.trim() ?? '';
		if (!/^(?:data|blob|file):/i.test(src)) continue;
		const alt = image.getAttribute('alt')?.trim() ?? '';
		const text = (/^data:image\//i.test(src) ? nameImage?.(src, alt) : null) ?? alt;
		image.replaceWith(text);
		wrote ||= text !== '';
	}
	for (const link of body.querySelectorAll('a[href]')) if (!sanitizeUrl(link.getAttribute('href'))) link.removeAttribute('href');
	return wrote;
}

export interface ClipboardOptions {
	/** Gives the name of the file an image that is only in the clipboard would
	 *  be, or null. */
	nameImage?: (src: string, alt: string) => string | null;
}

/**
 * HTML from the clipboard as Markdown, or null when it says nothing plain text
 * cannot, so the text is pasted as it is: code from an editor comes as `<div>`
 * and `<span>` with colors. It is parsed in a document of its own, where
 * nothing runs or loads, and stays there. Nothing in it is drawn, so what
 * toPlainHtml() reads from the page is read from its markup: what is no text,
 * what is hidden, and bold that draws nothing, as the `<b>` Google Docs puts
 * around all it copies. Formatting in the style of a span counts, as Google
 * Docs writes it, and so do the paragraphs Word and Outlook write as a list.
 * The text of a button stays, as the name of who wrote a message in a chat;
 * the box of a task stays too. A table of one cell is its text.
 */
export function clipboardMarkdown(html: string, { nameImage }: ClipboardOptions = {}): string | null {
	const body = new DOMParser().parseFromString(html, 'text/html').body;
	for (const element of body.querySelectorAll(`${[...SKIPPED].join(', ')}, [hidden], [aria-hidden="true"]`)) {
		if (element.matches('input[type="checkbox"]')) continue;
		if (element.localName === 'button' && !element.matches('[hidden], [aria-hidden="true"]')) element.replaceWith(...element.childNodes);
		else element.remove();
	}
	for (const element of body.querySelectorAll<HTMLElement>('[style]')) if (element.style.display === 'none') element.remove();
	for (const bold of body.querySelectorAll<HTMLElement>('b, strong')) {
		if (bold.id.startsWith('docs-internal-guid') || /^(?:normal|lighter|[1-4]00)$/.test(bold.style.fontWeight)) bold.replaceWith(...bold.childNodes);
	}
	wordLists(body);
	styledSpans(body);
	const images = unsentParts(body, nameImage);
	for (const table of body.querySelectorAll('table')) {
		const cells = [...table.querySelectorAll('th, td')].filter((cell) => cell.closest('table') === table);
		if (cells.length === 1) table.replaceWith(...cells[0].childNodes);
	}
	return images || hasMarkup(body) ? toMarkdown(body, { escape: true }) : null;
}
