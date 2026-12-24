import {
	around,
	aroundEachParagraph,
	escapeLine,
	escapeMarkdown,
	isMarker,
	MARK,
	settle,
	SIGN,
	signed,
	type Touches,
	withoutMarkers,
} from './markdown-escape.js';

/** The elements HTML draws as a block, which start on a line of their own. */
const BLOCK_ELEMENTS = new Set((
	'address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 '
	+ 'header hr li main nav ol p pre section summary table ul'
).split(' '));

/** Any of the block elements, as a selector. */
const BLOCK_SELECTOR = [...BLOCK_ELEMENTS].join(', ');

const SIGNS: Record<string, string> = { strong: '**', b: '**', em: '*', i: '*', s: '~~', del: '~~', mark: '==' };

/** The elements that Markdown writes as inline code. */
const CODE_ELEMENTS = new Set(['code', 'kbd', 'samp']);

const isElement = (node: Node): node is Element => node.nodeType === Node.ELEMENT_NODE;
const isBlock = (node: Node): node is Element => isElement(node) && BLOCK_ELEMENTS.has(node.localName);
/** Runs of white space as HTML collapses them, to one space. */
const collapseSpaces = (text: string): string => text.replace(/[ \t\r\n\f]+/g, ' ');


// # Markdown from HTML

export interface ToMarkdownOptions {
	/** `true`: escape text without markup too, for a field that reads it as
	 *  Markdown. `'never'`: no backslash at all, for a field that shows the
	 *  text as it is. */
	escape?: boolean | 'never';
}

/**
 * The HTML in `root` as Markdown: GitHub flavored, with `==` for a highlight.
 * HTML without any markup, only paragraphs and line breaks, comes out as the
 * plain text it is, so nothing in it gets a backslash: for the clipboard or a
 * plain field. Where the text is read as Markdown again, as in an
 * nldd-rich-text-editor, pass `escape`, so `2 * 3 * 4` keeps its stars.
 * A line break is a plain one, as the editor writes it and chats read it.
 */
export function toMarkdown(root: ParentNode & Node, { escape = false }: ToMarkdownOptions = {}): string {
	const copy = unwrapped(root);
	return blocks(copy, escape !== 'never' && (escape || hasMarkup(copy))).join('\n\n');
}

const MARKUP_SELECTOR = 'h1, h2, h3, h4, h5, h6, strong, b, em, i, s, del, mark, code, kbd, samp, pre, ul, ol, dl, blockquote, table, hr, img, a, details';

/** Whether there is anything in it that plain text cannot say. An address
 *  that is its own link says nothing more: a renderer makes that link again. */
export function hasMarkup(root: ParentNode): boolean {
	return [...root.querySelectorAll(MARKUP_SELECTOR)].some((element) => element.localName !== 'a' || !isBareAddress(element));
}

/** Whether an element is a line of code of its own: a block, or what says
 *  it is one, as `span.line` from shiki, `span.token-line` from Prism or
 *  `div.ec-line` from Expressive Code, whose lines are under each other by CSS. */
function isCodeLine(element: Element): boolean {
	return /^(?:div|p|li|h[1-6])$/.test(element.localName) || element.hasAttribute('data-line')
		|| [...element.classList].some((name) => name === 'line' || name.endsWith('-line'));
}

/** The text of code as the browser shows it: a `<br>` or the end of a line of
 *  its own is a new line. A line break the HTML has after a line is that same
 *  one, so a line that is empty stays and no other comes in between. */
export function codeText(element: Element): string {
	let text = '';
	// Where the last line ended, while nothing has started since.
	let end: number | null = null;
	const close = (): void => {
		if (end !== null && !text.slice(end).includes('\n')) text += '\n';
		end = null;
	};
	const walk = (node: Node): void => {
		if (node.nodeType === Node.TEXT_NODE) {
			const value = node.nodeValue!;
			// Space between lines is no part of either.
			if (end !== null && !value.trim() && !value.includes('\n')) return;
			if (value.trim()) close();
			text += value;
		} else if (node instanceof Element && node.localName === 'br') {
			close();
			text += '\n';
		} else if (node instanceof Element) {
			const line = isCodeLine(node);
			if (line) {
				close();
				if (text && !text.endsWith('\n')) text += '\n';
			}
			const start = text.length;
			node.childNodes.forEach(walk);
			// A line that ends with a break of its own has ended already.
			if (line) end = text.length > start && text.endsWith('\n') ? null : text.length;
		}
	};
	element.childNodes.forEach(walk);
	return text;
}


// # The copy it writes

/** What writes something of its own, or holds a table, a list or a task. */
const KEPT_ELEMENTS = new Set([...Object.keys(SIGNS), ...CODE_ELEMENTS, 'br', 'q', 'img', 'input', 'li', 'dt', 'dd', 'summary', 'details',
	'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'colgroup', 'col']);

/** A copy without the elements around text that write nothing, as a `<span>`,
 *  a link without an address, bold in bold or bold without weight, and with
 *  bold or the like around blocks pushed into them. Blocks in a link or a
 *  quote are words in one line. With the text on either side of them as one:
 *  what is next to each other in the HTML is next to each other here. */
function unwrapped(root: ParentNode & Node): ParentNode & Node {
	const copy = root.cloneNode(true) as ParentNode & Node;
	const comments = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT);
	const gone: ChildNode[] = [];
	while (comments.nextNode()) gone.push(comments.currentNode as ChildNode);
	for (const comment of gone) comment.remove();
	// What stays one line, with blocks in it: a space between them.
	for (const part of copy.querySelectorAll(`:is(a[href], q, h1, h2, h3, h4, h5, h6) :is(${BLOCK_SELECTOR})`)) {
		part.before(' ');
		part.after(' ');
	}
	// Quotes right after each other are one: a page that draws one quote of
	// paragraphs may write one per paragraph.
	for (const quote of [...copy.querySelectorAll('blockquote')].reverse()) {
		let next = quote.nextSibling;
		while (next && next.nodeType === Node.TEXT_NODE && !next.textContent!.trim()) next = next.nextSibling;
		if (!next || !isElement(next) || next.localName !== 'blockquote') continue;
		const part = copy.ownerDocument!.createElement('div');
		part.append(...next.childNodes);
		quote.append(part);
		next.remove();
	}
	const aroundBlocks = (element: Element) => SIGNS[element.localName] !== undefined && element.querySelector(BLOCK_SELECTOR) !== null;
	for (const element of [...copy.querySelectorAll('*')].reverse()) {
		if (!copy.contains(element)) continue;
		// Code is read as the browser shows it, by the elements of its lines.
		if (element.parentElement?.closest('pre')) continue;
		const name = element.localName;
		if (aroundBlocks(element)) {
			pushDown(element);
			continue;
		}
		const outer = SIGNS[name] !== undefined ? element.parentElement?.closest(sameSign(element)) : null;
		const inSame = Boolean(outer && copy.contains(outer) && !aroundBlocks(outer));
		if (!inSame && (BLOCK_ELEMENTS.has(name) || KEPT_ELEMENTS.has(name) || (name === 'a' && element.hasAttribute('href')))) continue;
		element.replaceWith(...element.childNodes);
	}
	copy.normalize();
	for (const mark of copy.querySelectorAll('mark')) hoist(mark);
	return copy;
}

/** A selector for the elements written with the same sign as `element`: `b,
 *  strong` for a `b`. */
function sameSign(element: Element): string {
	return Object.keys(SIGNS).filter((name) => SIGNS[name] === SIGNS[element.localName]).join(', ');
}

/** Bold, italic or the like around blocks, which Markdown has no way to write,
 *  goes into them: around the text of each. */
function pushDown(element: Element): void {
	const same = sameSign(element);
	const wrapRuns = (parent: Element) => {
		let run: ChildNode[] = [];
		const flush = () => {
			if (run.some((node) => node.textContent!.trim())) {
				const wrapper = element.cloneNode(false) as Element;
				run[0].before(wrapper);
				wrapper.append(...run);
				for (const inner of wrapper.querySelectorAll(same)) inner.replaceWith(...inner.childNodes);
			}
			run = [];
		};
		for (const child of [...parent.childNodes]) {
			if (isElement(child) && (BLOCK_ELEMENTS.has(child.localName) || child.querySelector(BLOCK_SELECTOR))) {
				flush();
				if (child.localName !== 'pre') wrapRuns(child);
			} else run.push(child);
		}
		flush();
	};
	wrapRuns(element);
	element.replaceWith(...element.childNodes);
}

/** A mark in bold, italic or a strike that is one word with what is around
 *  it goes around that: `==**cd**e==`, not `**==cd==**e`, where the bold cannot
 *  close, and `==on**belang**rijk==`. */
function hoist(mark: Element): void {
	for (let parent = mark.parentElement; parent && SIGNS[parent.localName] && SIGNS[parent.localName] !== '=='; parent = mark.parentElement) {
		// Only over letters, which the mark goes on over anyway.
		if (!/^[\p{L}\p{N}]+$/u.test(parent.textContent!)) return;
		// Next to another mark the two stay apart.
		const text = (node: ChildNode | null) => (node && !(isElement(node) && node.localName === 'mark') ? node.textContent ?? '' : '');
		const before = /[\p{L}\p{N}]$/u.test(text(parent.previousSibling));
		const after = /^[\p{L}\p{N}]/u.test(text(parent.nextSibling));
		if (!before && !after) return;
		mark.replaceWith(...mark.childNodes);
		parent.replaceWith(mark);
		mark.append(parent);
	}
}


// # Blocks

function blocks(parent: Node, escape: boolean): string[] {
	return blocksOf(parent.childNodes, escape);
}

function blocksOf(nodes: Iterable<Node>, escape: boolean): string[] {
	const out: string[] = [];
	let run: Node[] = [];
	const flush = () => {
		out.push(settle(inline(run, escape)).trim().split('\n').map((line) => (escape ? escapeLine(line.trim()) : line.trim())).join('\n'));
		run = [];
	};
	for (const node of nodes) {
		if (isBlock(node)) {
			flush();
			out.push(...block(node, escape));
		} else run.push(node);
	}
	flush();
	return out.filter(Boolean);
}

function block(element: Element, escape: boolean): string[] {
	const name = element.localName;
	switch (name) {
		case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
			// A `#` at the end would close the heading, and go.
			// A heading is bold of itself: bold in it says nothing more.
			return [`${'#'.repeat(Number(name[1]))} ${oneLine(settle(inline(unbolded(element).childNodes, escape))).replace(/(?<=^|\s)#+$/, '\\$&')}`];
		case 'hr': return ['---'];
		case 'table': return table(element, escape);
		case 'blockquote': return [blocks(element, escape).join('\n\n').replace(/^/gm, '> ').replace(/^> $/gm, '>')];
		case 'pre': {
			// Through its code, as a label or a copy button can be next to it.
			const code = element.querySelector('code');
			const language = /\blanguage-([\w+#-]+)/.exec(code?.className ?? '')?.[1] ?? '';
			const text = codeText(code ?? element).replace(/\n$/, '');
			const ticks = fence(text, 3);
			return [`${ticks}${language}\n${text}\n${ticks}`];
		}
		case 'dl': {
			const terms: { term: string; descriptions: { text: string; list: boolean }[] }[] = [];
			for (const part of [...element.querySelectorAll('dt, dd')].filter((term) => term.closest('dl') === element)) {
				if (part.localName === 'dt') {
					// A term without text is no term.
					const term = bold(part, escape);
					terms.push({ term: term ? `- ${term}:` : '-', descriptions: [] });
				} else {
					if (!terms.length) terms.push({ term: '-', descriptions: [] });
					const parts = blocks(part, escape);
					// One without text is no description.
					if (!parts.length) continue;
					// Blocks in it stay apart: text after a list is not its last item. Right
					// under text only a list is a block of its own, as in an item.
					const text = parts.reduce((all, block) => `${all}${/^(?:-|1\.) /.test(block) ? '\n' : '\n\n'}${block}`);
					// A list is what the HTML says, also in an element around it, not text
					// that starts with a number.
					let first: Node | undefined = part;
					do first = [...first.childNodes].find((node) => isElement(node) || node.textContent?.trim());
					while (first && isElement(first) && BLOCK_ELEMENTS.has(first.localName) && !['ul', 'ol', 'dl'].includes(first.localName));
					const list = first !== undefined && isElement(first) && ['ul', 'ol', 'dl'].includes(first.localName);
					terms.at(-1)!.descriptions.push({ text, list });
				}
			}
			return [terms.map(({ term, descriptions }) => {
				if (descriptions.length === 1) {
					// One goes on the line of the term when it starts with text, and
					// what goes on in it is indented under it, as in a list item.
					const [{ text, list }] = descriptions;
					const content = indent(text, '  ');
					return list || /^>|^\||^#{1,6} |^```|^~~~/.test(content) ? `${term}\n  ${content}` : `${term} ${content}`;
				}
				// More are items under the term: a list gives its own items.
				return [term, ...descriptions.map(({ text, list }) => (list ? `  ${indent(text, '  ')}` : `  - ${indent(text, '    ')}`))].join('\n');
			}).join('\n')];
		}
		case 'summary': return [bold(element, escape)];
		case 'ul': case 'ol': return [list(element, escape)];
		default: return blocks(element, escape);
	}
}

function list(element: Element, escape: boolean): string {
	const items: string[][] = [];
	for (const child of element.childNodes) {
		if (isElement(child) && child.localName === 'li') {
			const parts = itemParts(child, escape);
			if (parts.some(Boolean)) items.push(parts);
			continue;
		}
		// What stands in the list itself, as older editors write a nested list,
		// belongs to the item before it.
		const parts = blocksOf([child], escape);
		if (!parts.length) continue;
		if (items.length) items.at(-1)!.push(...parts);
		else items.push(parts);
	}
	let number = (element as HTMLOListElement).start;
	// An item with paragraphs of its own asks for air between them all.
	const loose = [...element.children].some((item) => item.querySelectorAll(':scope > p').length > 1);
	return items.map((parts) => {
		const marker = element.localName === 'ol' ? `${number++}. ` : '- ';
		// Right under a text only a list is a block of its own, and a numbered one
		// only when it starts at 1.
		const content = parts.reduce((all, part) => `${all}${loose || !/^(?:-|1\.) /.test(part) ? '\n\n' : '\n'}${part}`);
		return marker + indent(content, ' '.repeat(marker.length));
	}).join(loose ? '\n\n' : '\n');
}

/** The parts of an item. The box of a task goes before its text; words that only
 *  look like one get a backslash. */
function itemParts(item: Element, escape: boolean): string[] {
	const [first = '', ...rest] = blocks(item, escape);
	const box = [...item.querySelectorAll('input')].find((input) => input.closest('li') === item);
	const text = escape ? first.replace(/^\[[ x]\](?=\s|$)/i, '\\$&') : first;
	return [box ? `[${box.checked ? 'x' : ' '}] ${text}` : text, ...rest];
}

const indent = (text: string, by: string) => text.replace(/\n(?=.)/g, `\n${by}`);

/** The text of a heading Markdown does not have, as bold: what is bold in it
 *  already is part of that, as bold in bold is. */
function bold(element: Element, escape: boolean): string {
	const wrapper = element.ownerDocument.createElement('b');
	wrapper.append(...[...element.childNodes].map((node) => node.cloneNode(true)));
	// Blocks in it are lines of one line: a space between them.
	for (const part of wrapper.querySelectorAll(BLOCK_SELECTOR)) {
		part.before(' ');
		part.after(' ');
	}
	return oneLine(settle(inline([wrapper], escape)));
}

/** A copy without bold, for what shows bold of itself: a heading, a header
 *  cell. */
function unbolded(element: Element): Element {
	const copy = element.cloneNode(true) as Element;
	for (const bold of copy.querySelectorAll('b, strong')) bold.replaceWith(...bold.childNodes);
	return copy;
}

function table(element: Element, escape: boolean): string[] {
	// Its own rows and caption, not those of a table in a cell.
	const own = (part: Element) => part.closest('table') === element;
	const caption = [...element.querySelectorAll('caption')].find(own);
	const rows = [...element.querySelectorAll('tr')].filter(own).map((row) => [...row.children].map((cell) => cellText(cell, escape)));
	if (!rows.length) return [];
	const width = Math.max(...rows.map((row) => row.length));
	const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, index) => cells[index] ?? '').join(' | ')} |`;
	const [head, ...body] = rows;
	return [...(caption ? blocks(caption, escape) : []), [line(head), line(Array.from({ length: width }, () => '---')), ...body.map(line)].join('\n')];
}

/** A cell as one line. A table in it, which Markdown has no way to write, is
 *  the text of its cells. */
function cellText(cell: Element, escape: boolean): string {
	const copy = cell.localName === 'th' ? unbolded(cell) : cell.cloneNode(true) as Element;
	for (const inner of [...copy.querySelectorAll('table')].reverse()) {
		// Its caption is its title, so it goes first.
		const parts = [...inner.querySelectorAll('caption, th, td')].filter((part) => part.closest('table') === inner);
		inner.replaceWith(...parts.flatMap((part) => [' ', ...part.childNodes, ' ']));
	}
	return oneLine(blocks(copy, escape).join(' ')).replace(/\|/g, '\\|');
}


// # Inline

function inline(nodes: Iterable<Node>, escape: boolean, inBrackets = false, touches: Touches = {}, signs: ReadonlySet<string> = new Set()): string {
	let out = '';
	let last = '';
	const all = [...nodes];
	let previous: { node: Node; text: string } | undefined;
	const neighbors = surroundings(all, touches);
	for (let index = 0; index < all.length; index += 1) {
		const node = all[index];
		let text = '';
		const sign = isElement(node) ? SIGNS[node.localName] : undefined;
		// What follows with the same mark goes in it too: `**Een****Twee**` is
		// not bold twice.
		const same = [node];
		while (sign && all[index + 1] && isElement(all[index + 1]) && SIGNS[(all[index + 1] as Element).localName] === sign) same.push(all[index += 1]);
		const following = neighbors.following(index + 1);
		const after = neighbors.writer(index + 1);
		const wrapStart = touches.wrapStart && neighbors.blankBefore(index);
		const wrapEnd = touches.wrapEnd && neighbors.blankFrom(index + 1);
		const edges = {
			start: previous && !wrapStart ? writtenEdge(previous.node, previous.text) : touches.start,
			end: after && !wrapEnd ? edge(after, false) : touches.end,
			following,
			wrapStart,
			wrapEnd,
		};
		if (sign) {
			const children = same.flatMap((element) => [...element.childNodes]);
			// The same sign inside it would close it, or make it longer: `****`.
			if (signs.has(sign)) text = inline(children, escape, inBrackets, edges, signs);
			else {
				const inner = sign === '==' ? MARK : SIGN;
				// Bold in italic or italic in bold takes the other of `*` and `_`, as a
				// renderer can count a run of `*` in a run of `*` wrong. So does bold or
				// italic right after another: `**a***b*` reads as one run.
				const star = sign[0] === '*';
				const nested = [...signs].some((other) => other[0] === '*');
				const underscore = star && (nested ? !signs.has('_') : /(?:^|[^\\])(?:\\\\)*\*$/.test(withoutMarkers(previous?.text ?? '')));
				const within = new Set([...signs].filter((other) => !star || other !== '_'));
				within.add(sign);
				if (underscore) within.add('_');
				const content = inline(children, escape, inBrackets, { start: inner, end: inner, following, wrapStart: true, wrapEnd: true }, within);
				text = escape ? signed(content, sign, underscore, inBrackets) : aroundEachParagraph(content, sign);
			}
		} else if (isElement(node) && CODE_ELEMENTS.has(node.localName)) {
			// A code span is one line. Code right after code is one span: two would
			// read as one with a run of backticks in it.
			let code = codeText(node);
			while (all[index + 1] && isElement(all[index + 1]) && CODE_ELEMENTS.has((all[index + 1] as Element).localName)) code += codeText(all[index += 1] as Element);
			text = codeSpan(code.replace(/\n/g, ' '));
		} else {
			if (node.nodeType === Node.TEXT_NODE) {
				const collapsed = collapseSpaces(node.textContent!);
				text = escape ? escapeMarkdown(collapsed, inBrackets, edges) : collapsed;
			} else if (isElement(node)) text = inlineElement(node, escape, inBrackets, edges, signs);
		}
		// With a sign right before it a link is an image. The last part is kept
		// apart, as reading the end of the whole would join it again each time.
		if (text.startsWith('[') && last.endsWith('!')) last = `${last.slice(0, -1)}\\!`;
		// Whitespace collapses across elements too.
		if (/^ /.test(text) && /\s$/.test(last)) text = text.slice(1);
		if (text) {
			out += last;
			last = text;
			previous = { node: all[index], text };
		}
	}
	return out + last;
}

/** What surrounds each node of `all`, worked out once from both ends: asked
 *  of every node it would read all the others again, and a page pasted with a
 *  few thousand lines took seconds.
 *
 *  - `following(i)`: the text from node `i` on, and what follows the nodes.
 *  - `writer(i)`: the first node from `i` on that writes anything.
 *  - `blankBefore(i)` and `blankFrom(i)`: whether the nodes before `i`, or
 *    from `i` on, write no more than spaces. Spaces and line breaks at the
 *    edge of bold or a link go outside it, so with only those after it a text
 *    ends against what comes after the bold. So does an element with only
 *    spaces in it, as `<b> </b>` from a word processor. */
function surroundings(all: Node[], touches: Touches) {
	const count = all.length;
	const following: string[] = [];
	const writer: (Node | undefined)[] = [];
	following[count] = touches.following ?? '';
	for (let at = count - 1; at >= 0; at -= 1) {
		following[at] = (all[at].textContent ?? '') + following[at + 1];
		writer[at] = writes(all[at]) ? all[at] : writer[at + 1];
	}
	const blank = (node: Node) => !writes(node) || (isElement(node) ? isBlankElement(node) : !node.textContent!.trim());
	let blanks: boolean[] | undefined;
	const blankAt = (at: number) => (blanks ??= all.map(blank))[at];
	let before: boolean[] | undefined;
	let from: boolean[] | undefined;
	return {
		following: (at: number) => following[at],
		writer: (at: number) => writer[at],
		blankBefore(at: number): boolean {
			if (!before) {
				before = [true];
				for (let i = 0; i < count; i += 1) before[i + 1] = before[i] && blankAt(i);
			}
			return before[at];
		},
		blankFrom(at: number): boolean {
			if (!from) {
				from = [];
				from[count] = true;
				for (let i = count - 1; i >= 0; i -= 1) from[i] = blankAt(i) && from[i + 1];
			}
			return from[at];
		},
	};
}

/** A line break, or an element that writes no more than spaces. */
function isBlankElement(element: Element): boolean {
	const writing = 'a[href], img, input, q, code, kbd, samp';
	return element.localName === 'br' || (!element.textContent!.trim() && !element.matches(writing) && !element.querySelector(writing));
}

function inlineElement(element: Element, escape: boolean, inBrackets: boolean, touches: Touches, signs: ReadonlySet<string>): string {
	const content = (around = touches) => inline(element.childNodes, escape, inBrackets, around, signs);
	switch (element.localName) {
		case 'br': return '\n';
		case 'q': return `“${content({ start: '“', end: '”', following: touches.following })}”`;
		case 'img': {
			const alt = collapseSpaces(element.getAttribute('alt') ?? '');
			const src = element.getAttribute('src');
			return `![${escape ? escapeMarkdown(alt, true) : alt}](${destination(noAddress(src) ? '' : src!.trim())})`;
		}
		case 'a': {
			if (noAddress(element.getAttribute('href'))) return content();
			const href = element.getAttribute('href')!.trim();
			// A web address between angle brackets, as typed text gets it. An e-mail
			// address only between spaces: against anything else it can take that
			// along. Plain text has no other links.
			const alone = (character?: string) => character === undefined || /\s/.test(character);
			if (isBareAddress(element)) {
				const text = element.textContent!;
				if (!escape) return text;
				if (!text.includes('@')) return `<${/^www\./i.test(text) ? `http://${text}` : text}>`;
				if (alone(touches.start) && alone(touches.end)) return text;
			}
			// The brackets around the text are the punctuation its signs need. An
			// empty line would end the paragraph, and the link with it.
			const text = settle(inline(element.childNodes, escape, true, { start: SIGN, end: SIGN, wrapStart: true, wrapEnd: true }, signs)).replace(/\n{2,}/g, '\n');
			return around(text, '[', `](${destination(href)})`);
		}
		default: return content();
	}
}

/** The character the Markdown of a node starts with, or ends with. An
 *  element that writes no sign of its own has that of its text. */
function edge(node: Node, end: boolean): string {
	if (node.nodeType === Node.TEXT_NODE) {
		const text = collapseSpaces(node.textContent!);
		return (end ? text.at(-1) : text[0]) ?? SIGN;
	}
	if (!isElement(node)) return SIGN;
	if (node.localName === 'br') return '\n';
	if (SIGNS[node.localName]) return SIGNS[node.localName] === '==' ? MARK : SIGN;
	// The quotes of a quote are characters, not signs.
	if (node.localName === 'q') return end ? '”' : '“';
	if (['img', 'code', 'kbd', 'samp'].includes(node.localName) || (node.localName === 'a' && node.hasAttribute('href'))) return SIGN;
	const children = [...node.childNodes].filter(writes);
	const child = end ? children.at(-1) : children[0];
	return child ? edge(child, end) : SIGN;
}

/** Whether a node writes any Markdown: a comment, an empty element or a
 *  bookmark around nothing does not. */
function writes(node: Node): boolean {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent !== '';
	if (!isElement(node)) return false;
	return ['br', 'img', 'q'].includes(node.localName) || [...node.childNodes].some(writes);
}

/** What a renderer sees right before what comes next: a sign of markup, an
 *  escaped character or a link of its own, which end a run of text, or the
 *  last character written. */
function writtenEdge(node: Node, written: string): string {
	// Right after a sign `settle()` still looks at.
	if (isMarker(written.at(-1))) return edge(node, true) === MARK && withoutMarkers(written).endsWith('==') ? MARK : SIGN;
	if (/(?:^|[^\\])(?:\\\\)*\\[!-/:-@[-`{-~]$/.test(written)) return SIGN;
	const link = LINK_END.exec(written);
	const unescaped = link?.[0].replace(/\\([!-/:-@[-`{-~])/g, '$1');
	if (unescaped && !collapseSpaces(node.textContent!).trimEnd().endsWith(unescaped)) return SIGN;
	if (node.nodeType === Node.TEXT_NODE) return written.at(-1)!;
	// A mark or a sign written as text is that text.
	const sign = edge(node, true);
	if (sign === MARK) return written.endsWith('==') ? MARK : written.at(-1)!;
	return sign === SIGN && /[*~`>]$/.test(written) ? SIGN : written.at(-1)!;
}

/** The end of a link: `](address)` or `](<address>)`. */
const LINK_END = /\]\((?:<(?:\\.|[^\\>\n])*>|[^\s()<>]*)\)$/;


// # Addresses and code

/**
 * Whether a link is an address as typed, which a renderer made a link of:
 * `https://voorbeeld.nl`, `www.voorbeeld.nl` or `info@voorbeeld.nl`. Its
 * address can be written out in full, as `https://voorbeeld.nl/`.
 */
function isBareAddress(link: Element): boolean {
	const text = link.textContent!;
	const href = link.getAttribute('href');
	// Markup in it would be lost.
	if (!href || /\s/.test(text) || link.childNodes.length !== 1 || link.firstChild!.nodeType !== Node.TEXT_NODE) return false;
	// Only what a renderer makes a link of, whole: not a path, an anchor or a
	// `tel:`, nor an address it would end before a sign at its end, an entity
	// or a bracket that does not close.
	const mail = /^[a-z\d][\w.+-]*@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(text);
	const web = (/^https?:\/\//i.test(text) || /^www\./.test(text)) && /^[^\s<>]*[^\s<>?!.,:;*_'"~(]$/.test(text) && !/&[a-z\d]+$/i.test(text) && closes(text);
	if (!mail && !web) return false;
	const typed = mail ? `mailto:${text}` : /^www\./i.test(text) ? `http://${text}` : text;
	if (text === href) return true;
	try {
		return new URL(typed).href === new URL(href, document.baseURI).href;
	} catch {
		return false;
	}
}

/** Whether every bracket in a text closes, in order. */
function closes(text: string): boolean {
	let open = 0;
	for (const character of text) {
		if (character === '(') open += 1;
		else if (character === ')' && (open -= 1) < 0) return false;
	}
	return open === 0;
}

/** Whether an address leads nowhere: none, only white space, only an empty
 *  `#` or a script, as a link that a script on its page answers. */
function noAddress(address: string | null): boolean {
	const trimmed = address?.trim() ?? '';
	return !trimmed || /^(?:[a-z][a-z\d+.-]*:\/\/[^#]*)?#$/i.test(trimmed) || /^(?:java|vb)script:/i.test(trimmed.replace(/\s/g, ''));
}

/** A link or image address, in brackets of its own when it has a space or a
 *  bracket in it. A backslash in it would escape what comes after it. */
function destination(address: string): string {
	const escaped = address.replace(/\\/g, '\\\\');
	return /[\s()<>]/.test(address) ? `<${escaped.replace(/[<>]/g, '\\$&')}>` : escaped;
}

/** A run of backticks in the code asks for a longer one around it. */
function fence(text: string, least: number): string {
	const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
	return '`'.repeat(Math.max(least, longest + 1));
}

function codeSpan(text: string): string {
	if (!text) return '';
	const ticks = fence(text, 1);
	// A renderer takes one space off each side, when there is one on both.
	const space = /^`|`$/.test(text) || /^ (?=.*\S).* $/s.test(text) ? ' ' : '';
	return `${ticks}${space}${text}${space}${ticks}`;
}

/** Markdown on one line: a line break or a run of spaces is one space, but
 *  not in code, where every space counts. */
function oneLine(markdown: string): string {
	const flat = (text: string): string => text.replace(/\s*\n\s*| {2,}/g, ' ');
	// The runs of backticks, each whole: a span is closed by the next run of the
	// same length, and a run without one is text. A backslash before a run
	// makes its first backtick text, outside code.
	const runs = [...markdown.matchAll(/`+/g)];
	let out = '';
	let at = 0;
	for (let open = 0; open < runs.length; open++) {
		const escaped = (/\\*$/.exec(markdown.slice(at, runs[open].index))![0].length % 2) === 1;
		const start = runs[open].index + (escaped ? 1 : 0);
		const length = runs[open][0].length - (escaped ? 1 : 0);
		if (!length) continue;
		let close = open + 1;
		while (close < runs.length && runs[close][0].length !== length) close++;
		if (close === runs.length) continue;
		const end = runs[close].index + length;
		out += flat(markdown.slice(at, start)) + markdown.slice(start, end).replace(/\n/g, ' ');
		at = end;
		open = close;
	}
	return (out + flat(markdown.slice(at))).trim();
}
