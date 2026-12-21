const BLOCK = new Set((
	'address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 '
	+ 'header hr li main nav ol p pre section summary table ul'
).split(' '));

const MARKUP = 'h1, h2, h3, h4, h5, h6, strong, b, em, i, s, del, mark, code, kbd, samp, pre, ul, ol, dl, blockquote, table, hr, img, a, details';

/** Whether text gets backslashes: as Markdown with markup, or for an editor,
 *  which reads it back as Markdown and keeps a line break as it is. */
type Escape = false | 'markup' | 'editor';

/** The text of code, where a `<br>` is a new line like any other. */
export function textWithBreaks(element: Element): string {
	const copy = element.cloneNode(true) as Element;
	for (const line of copy.querySelectorAll('br')) line.replaceWith('\n');
	return copy.textContent!;
}

const isElement = (node: Node): node is Element => node.nodeType === Node.ELEMENT_NODE;
const isBlock = (node: Node): node is Element => isElement(node) && BLOCK.has(node.localName);

/** Whether there is anything in it that plain text cannot say. */
export function hasMarkup(root: ParentNode): boolean {
	return root.querySelector(MARKUP) !== null;
}

/** A web address without markup of its own, which a renderer makes a link of.
 *  With a sign right after it: a backslash before that would go along. */
const ADDRESS = /(?<![\p{L}\p{N}])(?:https?:\/\/|www\.)[^\s<]*[^\s<\\]/giu;

/** A backslash before what would read as markup, and before nothing else: a
 *  name like `aantal_dagen` or a sum like `2 * 3` stays as it is, and so does
 *  an ampersand that starts no entity (`&nbsp;`). A backslash at the end gets
 *  one too, as what comes after it is not known here: a mark, or a line break
 *  that it would take away. In the text of a link or an image a bracket of
 *  either kind would end or start it, so there every bracket gets one. A web
 *  address elsewhere stays whole: a backslash in it would be part of it, and so
 *  would one right after it, which a space keeps apart. `strikes` says that
 *  another `~` stands elsewhere in the same block. */
function escapeText(text: string, inBrackets = false, strikes = false): string {
	const isWord = (character: string | undefined) => character !== undefined && /[\p{L}\p{N}]/u.test(character);
	const isSpace = (character: string | undefined) => character === undefined || /\s/.test(character);
	const addresses = inBrackets ? [] : [...text.matchAll(ADDRESS)].map(({ 0: address, index }) => [index, index + address.length]);
	return text.replace(/\\(?=[!-/:-@[-`{-~]|\s*$)|[`*_[\]<]|~+|={2,}|&(?=(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, (match, at: number) => {
		if (match === ']' && !inBrackets) return match;
		if (addresses.some(([start, end]) => at >= start && at < end)) return match;
		if (match === '[' && !inBrackets && !/^[^\]]*\][([]/.test(text.slice(at + 1))) return match;
		const before = text[at - 1];
		const after = text[at + match.length];
		if (match === '*' && isSpace(before) && isSpace(after)) return match;
		if (match === '_' && ((isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		// One marks text as well as two, as long as another one can end it. Three
		// or more at the start of a line would open a code block.
		if (match[0] === '~') {
			const alone = !strikes && text.indexOf('~') === at && !text.includes('~', at + match.length);
			if (match.length < 3 && (alone || (isSpace(before) && isSpace(after)))) return match;
			return match.replaceAll('~', '\\~');
		}
		// Only two at a time mark text, and like `_` not inside a word nor between
		// spaces.
		if (match[0] === '=' && (match.length > 2 || (isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		if (match === '<' && !/[a-z/!?]/i.test(after ?? '')) return match;
		if (addresses.some(([, end]) => at === end)) return ` \\${match}`;
		return `\\${match}`;
	});
}

/** The same for what only means something at the start of a line. A line of
 *  only `-` or `=` would underline the line above it as a heading, or draw a
 *  rule, and `[1]: https://…` would be a link reference definition, which a
 *  renderer takes out of the text. */
function escapeLine(line: string): string {
	if (/^(?:-[-\s]*-|=+)$/.test(line)) return `\\${line}`;
	if (/^\[(?:\\.|[^\\\]])*\]:/.test(line)) return `\\${line}`;
	return line.replace(/^(#{1,6}|[-+*]|\d+(?=[.)]))(?=[.)]?(\s|$))|^>|^_(?=(\s*_){2,}$)/, (match) => (/^\d/.test(match) ? `${match}\\` : `\\${match}`));
}

/** The spaces and line breaks around the words of `text`, a line break with its
 *  backslash, and the words. */
function edges(text: string): [before: string, words: string, after: string] {
	const isSpace = (at: number) => /\s/.test(text[at]);
	let start = 0;
	let end = text.length;
	while (start < end && (isSpace(start) || text.startsWith('\\\n', start))) start += isSpace(start) ? 1 : 2;
	while (end > start && isSpace(end - 1)) {
		end -= 1;
		if (text[end] !== '\n') continue;
		// Two backslashes are one of the text.
		let backslashes = 0;
		while (end - backslashes > start && text[end - backslashes - 1] === '\\') backslashes += 1;
		if (backslashes % 2) end -= 1;
	}
	return [text.slice(0, start), text.slice(start, end), text.slice(end)];
}

/** The mark goes against the words: `** tekst**` is not bold, and neither is a
 *  line break with its backslash. Nor is `**Let op:**de termijn`, where a letter
 *  stands right after the sign that ends it: the punctuation goes out of the
 *  mark there, as it does at the start with a letter before it. */
function mark(text: string, sign: string, next = '', previous = ''): string {
	const isWord = (character: string) => /[\p{L}\p{N}]/u.test(character);
	let [before, words, after] = edges(text);
	if (!after && isWord(next)) {
		// The bracket that ends a link stays with it.
		after = (words.endsWith(')') && words.includes('](') ? null : /[.,:;!?…)"'”’]+$/.exec(words))?.[0] ?? '';
		words = words.slice(0, words.length - after.length);
	}
	if (!before && isWord(previous)) {
		before = /^["'“‘(]+/.exec(words)?.[0] ?? '';
		words = words.slice(before.length);
	}
	return words ? `${before}${sign}${words}${sign}${after}` : `${before}${words}${after}`;
}

/** A run of backticks in the code asks for a longer one around it. */
function fence(text: string, least: number): string {
	const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
	return '`'.repeat(Math.max(least, longest + 1));
}

function codeSpan(text: string): string {
	if (!text) return '';
	const ticks = fence(text, 1);
	const space = /^`|`$/.test(text) ? ' ' : '';
	return `${ticks}${space}${text}${space}${ticks}`;
}

/** A link or image address, in brackets of its own when it has a space or a
 *  bracket in it. */
function destination(address: string): string {
	return /[\s()<>]/.test(address) ? `<${address.replace(/[<>]/g, '\\$&')}>` : address;
}

const SIGNS: Record<string, string> = { strong: '**', b: '**', em: '*', i: '*', s: '~~', del: '~~', mark: '==' };

/** The character right after or before `node` in the same line, or none. */
function besides(node: Node, side: 'nextSibling' | 'previousSibling'): string {
	for (let from: Node | null = node; from; from = from.parentNode) {
		for (let sibling = from[side]; sibling; sibling = sibling[side]) {
			if (isBlock(sibling) || (isElement(sibling) && sibling.localName === 'br')) return '';
			const text = sibling.textContent!;
			if (text) return side === 'nextSibling' ? String.fromCodePoint(text.codePointAt(0)!) : [...text].at(-1)!;
		}
		if (!from.parentNode || isBlock(from.parentNode)) return '';
	}
	return '';
}

function inlineElement(element: Element, escape: Escape, inBrackets: boolean): string {
	const content = () => inline(element.childNodes, escape, inBrackets);
	switch (element.localName) {
		case 'br': return escape === 'markup' ? '\\\n' : '\n';
		case 'code':
		case 'kbd':
		case 'samp': return codeSpan(element.textContent!);
		case 'q': return `“${content()}”`;
		case 'img': {
			const alt = (element.getAttribute('alt') ?? '').replace(/[ \t\r\n\f]+/g, ' ');
			return `![${escape ? escapeText(alt, true) : alt}](${destination(element.getAttribute('src') ?? '')})`;
		}
		case 'a': {
			const href = element.getAttribute('href');
			if (!href) return content();
			if (element.textContent === href) return href;
			const [before, words, after] = edges(inline(element.childNodes, escape, true));
			return `${before}[${words}](${destination(href)})${after}`;
		}
		default: return content();
	}
}

/** Whether the block a text is in has a `~` outside that text too, or gets one
 *  for what is struck in it. */
function strikesElsewhere(node: Node): boolean {
	if (!node.textContent!.includes('~')) return false;
	let block = node.parentNode;
	while (block?.parentNode && !isBlock(block)) block = block.parentNode;
	if ((block as ParentNode | null)?.querySelector('s, del')) return true;
	const count = (text: string) => text.split('~').length;
	return count(block?.textContent ?? '') > count(node.textContent!);
}

function inline(nodes: Iterable<Node>, escape: Escape, inBrackets = false): string {
	let out = '';
	const all = [...nodes];
	for (let index = 0; index < all.length; index += 1) {
		const node = all[index];
		let text = '';
		const sign = isElement(node) ? SIGNS[node.localName] : undefined;
		if (sign) {
			// What follows with the same mark goes in it too: `**Een****Twee**` is
			// not bold twice.
			const same = [node];
			while (all[index + 1] && isElement(all[index + 1]) && SIGNS[(all[index + 1] as Element).localName] === sign) same.push(all[index += 1]);
			text = mark(inline(same.flatMap((element) => [...element.childNodes]), escape, inBrackets), sign, besides(same.at(-1)!, 'nextSibling'), besides(node, 'previousSibling'));
		}
		if (node.nodeType === Node.TEXT_NODE) {
			const collapsed = node.textContent!.replace(/[ \t\r\n\f]+/g, ' ');
			text = escape ? escapeText(collapsed, inBrackets, strikesElsewhere(node)) : collapsed;
		} else if (!sign && isElement(node)) text = inlineElement(node, escape, inBrackets);
		// Whitespace collapses across elements too.
		if (/^ /.test(text) && /\s$/.test(out)) text = text.slice(1);
		out += text;
	}
	return out;
}

const indent = (text: string, by: string) => text.replace(/\n(?=.)/g, `\n${by}`);

/** The parts of an item. The box of a task goes before its text; words that only
 *  look like one get a backslash. */
function itemParts(item: Element, escape: Escape): string[] {
	const [first = '', ...rest] = blocks(item, escape);
	const box = [...item.querySelectorAll('input')].find((input) => input.closest('li') === item);
	const text = escape ? first.replace(/^\[[ x]\](?=\s|$)/i, '\\$&') : first;
	return [box ? `[${box.checked ? 'x' : ' '}] ${text}` : text, ...rest];
}

/** A part of an item that takes the line under it along, as if that were its own. */
const TAKES_NEXT_LINE = /^(?:[-*] |\d+[.)] |>|\|)/;
/** A part that starts a block of its own, whatever stands above it. */
const STARTS_BLOCK = /^(?:[-*] |\d+[.)] |#{1,6} |```)/;

/** `other` takes the other marker: with the same one it would go on with the
 *  list before it. */
function list(element: Element, escape: Escape, other = false): string {
	const items: string[][] = [];
	for (const child of element.childNodes) {
		if (isElement(child) && child.localName === 'li') {
			items.push(itemParts(child, escape));
			continue;
		}
		// What stands in the list itself, as older editors write a nested list,
		// belongs to the item before it.
		const parts = blocksOf([child], escape);
		if (!parts.length) continue;
		if (items.length) items.at(-1)!.push(...parts);
		else items.push(parts);
	}
	// As a browser reads it: the digits it starts with, or 1. Markdown has no
	// number below 0.
	const start = Number.parseInt(element.getAttribute('start') ?? '', 10);
	let number = Number.isNaN(start) ? 1 : Math.max(0, start);
	// An item with paragraphs of its own asks for air between them all.
	const loose = [...element.children].some((item) => item.querySelectorAll(':scope > p').length > 1);
	return items.map((parts) => {
		const marker = element.localName === 'ol' ? `${number++}${other ? ')' : '.'} ` : `${other ? '*' : '-'} `;
		const content = parts.reduce((all, part, index) => {
			// Right under a text, only a list that starts at 1 is one. A text would go
			// on in the text above it, and a rule would make that a heading.
			const air = loose || /^(?!1[.)])\d+[.)] /.test(part)
				|| (!STARTS_BLOCK.test(part) && (!part.startsWith('>') || TAKES_NEXT_LINE.test(parts[index - 1])));
			return `${all}${air ? '\n\n' : '\n'}${part}`;
		});
		return marker + indent(content, ' '.repeat(marker.length));
	}).join(loose ? '\n\n' : '\n');
}

function table(element: Element, escape: Escape): string[] {
	const caption = element.querySelector('caption');
	const rows = [...element.querySelectorAll('tr')].map((row) => [...row.children].map((cell) => blocks(cell, escape).join(' ').replace(/\\?\n/g, ' ').replace(/\|/g, '\\|')));
	if (!rows.length) return [];
	const width = Math.max(...rows.map((row) => row.length));
	const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, index) => cells[index] ?? '').join(' | ')} |`;
	const [head, ...body] = rows;
	return [...(caption ? blocks(caption, escape) : []), [line(head), line(Array.from({ length: width }, () => '---')), ...body.map(line)].join('\n')];
}

function block(element: Element, escape: Escape, last: LastWritten): string[] {
	const name = element.localName;
	switch (name) {
		case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
			return [`${'#'.repeat(Number(name[1]))} ${inline(element.childNodes, escape).replace(/\\?\n/g, ' ').trim().replace(/(?<=^|\s)#+$/, (marks) => (escape ? `\\${marks}` : marks))}`];
		case 'hr': return ['---'];
		case 'table': return table(element, escape);
		case 'blockquote': return [blocks(element, escape).join('\n\n').replace(/^/gm, '> ').replace(/ $/gm, '')];
		case 'pre': {
			const language = /\blanguage-([\w+#-]+)/.exec(element.querySelector('code')?.className ?? '')?.[1] ?? '';
			const text = textWithBreaks(element).replace(/\n$/, '');
			const ticks = fence(text, 3);
			return [`${ticks}${language}\n${text}\n${ticks}`];
		}
		case 'dl': {
			const lines: string[] = [];
			const other = last.list?.name === 'ul' && !last.list.other;
			const marker = other ? '*' : '-';
			last.list = { name: 'ul', other };
			for (const part of element.querySelectorAll('dt, dd')) {
				const text = blocks(part, escape).join(' ');
				if (part.localName === 'dt') lines.push(`${marker} ${mark(text, '**')}:`);
				else lines.push(`${lines.pop() ?? marker} ${text}`);
			}
			return [lines.join('\n')];
		}
		case 'summary': return [mark(inline(element.childNodes, escape), '**').trim()];
		default: return blocks(element, escape, last);
	}
}

/** The list that was written last, when nothing was written after it. Shared with
 *  what an element without a meaning of its own holds, such as a `div`. */
interface LastWritten {
	list: { name: string; other: boolean } | null;
}

function blocks(parent: Node, escape: Escape, last?: LastWritten): string[] {
	return blocksOf(parent.childNodes, escape, last);
}

function blocksOf(nodes: Iterable<Node>, escape: Escape, last: LastWritten = { list: null }): string[] {
	const out: string[] = [];
	let run: Node[] = [];
	const flush = () => {
		// A web address takes the backslash of a line break right after it along.
		const text = edges(inline(run, escape))[1].replace(/(?<!\]\(<?)((?:https?:\/\/|www\.)[^\s<]*)\\\n/gi, '$1 \\\n').split('\n').map((line) => (escape ? escapeLine(line.trim()) : line.trim())).join('\n');
		if (text) {
			out.push(text);
			last.list = null;
		}
		run = [];
	};
	for (const node of nodes) {
		if (isBlock(node)) {
			flush();
			if (node.localName === 'ul' || node.localName === 'ol') {
				const other = last.list?.name === node.localName && !last.list.other;
				const text = list(node, escape, other);
				if (!text) continue;
				out.push(text);
				last.list = { name: node.localName, other };
			} else {
				const before = last.list;
				const written = block(node, escape, last);
				out.push(...written);
				if (last.list === before && written.some(Boolean)) last.list = null;
			}
		} else run.push(node);
	}
	flush();
	return out.filter(Boolean);
}

export interface ToMarkdownOptions {
	/** Escape text without markup too, for a field that reads it as Markdown. */
	escape?: boolean;
}

/**
 * The HTML in `root` as Markdown: GitHub flavored, with `==` for a highlight.
 * HTML without any markup, only paragraphs and line breaks, comes out as the
 * plain text it is, so nothing in it gets a backslash: for the clipboard or a
 * plain field. Where the text is read as Markdown again, as in an
 * nldd-rich-text-editor, pass `escape`, so `1. Ja` does not become a list.
 * A line break then stays a plain one, as the editor writes it itself.
 */
export function toMarkdown(root: ParentNode & Node, { escape = false }: ToMarkdownOptions = {}): string {
	return blocks(root, escape ? 'editor' : hasMarkup(root) && 'markup').join('\n\n');
}
