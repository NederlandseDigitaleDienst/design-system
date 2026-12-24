import { codeText, hasMarkup, toMarkdown } from './markdown-from-html.js';
import { SKIPPED } from './plain-html-from-nodes.js';
import { sanitizeUrl } from './url-sanitizer.js';

export interface ClipboardOptions {
	/** Gives the name of the file an image that is only in the clipboard would
	 *  be, or null. */
	nameImage?: (src: string, alt: string) => string | null;
	/** For a field that shows its text as it is: nothing gets a backslash. */
	plain?: boolean;
}

/**
 * HTML from the clipboard as Markdown, or null when it says nothing plain text
 * cannot, so the text is pasted as it is: code from an editor comes as `<div>`
 * and `<span>` with colors. Text in `white-space: pre` is plain text: all of
 * it, as code from an editor with bold or italic in its colors, is pasted as
 * it is, a block of lines among other text is a code block, and a piece of a
 * line, as a tab in a mail, is its text. Line breaks in text that keeps them
 * in `pre-wrap` stay lines. It is parsed in a document of its own, where
 * nothing runs or loads, and stays there. Nothing in it is drawn, so what
 * toPlainHtml() reads from the page is read from its markup: what is no text,
 * what is hidden, and bold that draws nothing, as the `<b>` Google Docs puts
 * around all it copies. Formatting in the style of a span counts, as Google
 * Docs writes it, and so do the paragraphs Word and Outlook write as a list.
 * The text of a button stays, as the name of who wrote a message in a chat;
 * the box of a task stays too. A table of one cell is its text.
 */
export function clipboardMarkdown(html: string, { nameImage, plain = false }: ClipboardOptions = {}): string | null {
	const body = parsed(html);
	if (!body) return null;
	for (const element of body.querySelectorAll(`${[...SKIPPED].join(', ')}, [hidden], [aria-hidden="true"]`)) {
		if (element.matches('input[type="checkbox"]')) continue;
		if (element.localName === 'button' && !element.matches('[hidden], [aria-hidden="true"]')) element.replaceWith(...element.childNodes);
		else element.remove();
	}
	for (const element of body.querySelectorAll<HTMLElement>('[style]')) if (element.style.display === 'none') element.remove();
	if (rewritePreformatted(body)) return null;
	for (const bold of body.querySelectorAll<HTMLElement>('b, strong')) {
		if (bold.id.startsWith('docs-internal-guid') || isBold(bold.style.fontWeight) === false) bold.replaceWith(...bold.childNodes);
	}
	rewriteWordLists(body);
	rewriteStyledSpans(body);
	keepBreaks(body);
	const images = replaceUnsentParts(body, nameImage);
	for (const table of body.querySelectorAll('table')) {
		const cells = [...table.querySelectorAll('th, td')].filter((cell) => cell.closest('table') === table);
		if (cells.length === 1) table.replaceWith(...cells[0].childNodes);
	}
	return images || hasMarkup(body) ? toMarkdown(body, { escape: plain ? 'never' : true }) : null;
}

interface TrustedTypePolicy {
	createHTML(input: string): unknown;
}

/** The policy a page that requires Trusted Types allows by its name, made on
 *  the first paste; null where it does not. It passes the HTML on as it is:
 *  it is read in a document where nothing runs or loads, and only what
 *  `toMarkdown()` knows comes out of it. */
let policy: TrustedTypePolicy | null | undefined;

/** The HTML read in a document of its own, or null where the page does not
 *  let it be read, so the text is pasted as it is. */
function parsed(html: string): HTMLElement | null {
	const types = (globalThis as { trustedTypes?: { createPolicy(name: string, rules: { createHTML(input: string): string }): TrustedTypePolicy } }).trustedTypes;
	if (policy === undefined) {
		try {
			policy = types?.createPolicy('nldd-design-system', { createHTML: (input) => input }) ?? null;
		} catch {
			policy = null;
		}
	}
	try {
		return new DOMParser().parseFromString((policy?.createHTML(html) ?? html) as string, 'text/html').body;
	} catch {
		return null;
	}
}

/** Text in `white-space: pre` that is no `<pre>`, as plain text: a block of
 *  lines among other text as a code block, as it is the only way its lines and
 *  spaces stay, and a piece of a line, as a tab in a mail, as its text. Says
 *  whether it is all the text there is, as code from an editor is, which is
 *  then pasted as it is. */
function rewritePreformatted(body: HTMLElement): boolean {
	const styled = [...body.querySelectorAll<HTMLElement>('[style*="white-space"]')]
		.filter((element) => element.style.whiteSpace === 'pre' && !element.closest('pre'));
	const all = new Set(styled);
	const outer = styled.filter((element) => {
		for (let parent = element.parentElement; parent; parent = parent.parentElement) if (all.has(parent)) return false;
		return true;
	});
	if (!outer.length) return false;
	const letters = (text: string): number => text.replace(/\s+/g, '').length;
	if (letters(outer.map((element) => element.textContent).join('')) === letters(body.textContent!)) return true;
	for (const element of outer) {
		const text = codeText(element).replace(/\n+$/, '');
		const isBlock = /^(?:div|p|section|article|figure)$/.test(element.localName);
		if (isBlock && text.includes('\n')) {
			const pre = body.ownerDocument.createElement('pre');
			pre.textContent = text;
			element.replaceWith(pre);
		} else element.replaceChildren(text);
	}
	return false;
}

/** Whether a weight makes text bold, from the style of an element: `bold`,
 *  `bolder` or 600 and more is, any other weight is not, and none says
 *  nothing. Google Docs puts a `<b>` with a normal weight around all it copies. */
function isBold(weight: string): boolean | null {
	if (!weight) return null;
	return weight === 'bold' || weight === 'bolder' || Number(weight) >= 600;
}

/** The paragraphs Word and Outlook write for a list, as the list they are: a
 *  `<p>` with `mso-list:l0 level1` in its style and the bullet or number in a
 *  span of its own. Paragraphs of the same list right after each other are one
 *  list, nested by their level, at most one deeper than the item before; a
 *  number or letter makes it a numbered one, also `1.1.`. */
function rewriteWordLists(body: HTMLElement): void {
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
		// A numbered list goes on from the number of its first item, as one Word
		// breaks with a paragraph between two items.
		const list = (): Element => {
			const element = document.createElement(kind);
			const number = Number(/(\d+)[.)]$/.exec(marker)?.[1] ?? 1);
			if (kind === 'ol' && number > 1) element.setAttribute('start', String(number));
			return element;
		};
		if (!current || current.id !== id || !previous) {
			const root = list();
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
			current.lists.push(item.appendChild(list()));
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
function rewriteStyledSpans(body: HTMLElement): void {
	for (const span of body.querySelectorAll<HTMLElement>('span[style]')) {
		const { fontWeight, fontStyle, textDecorationLine, textDecoration } = span.style;
		const tags = [
			isBold(fontWeight) && 'b',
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

/** Line breaks in text whose style keeps them, as a chat writes a message in
 *  `pre-wrap`: as `<br>`, so they stay lines. */
function keepBreaks(body: HTMLElement): void {
	const walker = body.ownerDocument.createTreeWalker(body, NodeFilter.SHOW_TEXT);
	const texts: Text[] = [];
	for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue!.includes('\n')) texts.push(node as Text);
	for (const text of texts) {
		const styled = text.parentElement?.closest<HTMLElement>('[style*="white-space"]');
		if (!styled || !/^pre-(?:wrap|line)$/.test(styled.style.whiteSpace)) continue;
		const parts = text.nodeValue!.split('\n');
		text.replaceWith(...parts.flatMap((part, i) => (i ? [body.ownerDocument.createElement('br'), part] : [part])));
	}
}

/** What pasted HTML holds that cannot come along as text: an image that is
 *  only in the clipboard, a link that runs. `nameImage` gets an image of its
 *  own, as a `data:` address, and gives the name of the file it would make of
 *  it, to write in its place, or null. Else, and for one only on the computer
 *  it came from, its alt text stands there. Says whether an image left text,
 *  which the plain text of the clipboard does not have. */
function replaceUnsentParts(body: HTMLElement, nameImage?: (src: string, alt: string) => string | null): boolean {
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
