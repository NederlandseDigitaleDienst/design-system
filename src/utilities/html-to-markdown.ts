const BLOCK = new Set((
	'address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 '
	+ 'header hr li main nav ol p pre section summary table ul'
).split(' '));

const MARKUP = 'h1, h2, h3, h4, h5, h6, strong, b, em, i, s, del, mark, code, kbd, samp, pre, ul, ol, dl, blockquote, table, hr, img, a, details';

/** Whether text gets backslashes: as Markdown with markup, or for an editor,
 *  which reads it back as Markdown and keeps a line break as it is. */
type Escape = false | 'markup' | 'editor';

const isElement = (node: Node): node is Element => node.nodeType === Node.ELEMENT_NODE;
const isBlock = (node: Node): node is Element => isElement(node) && BLOCK.has(node.localName);

/** Whether there is anything in it that plain text cannot say. */
export function hasMarkup(root: ParentNode): boolean {
	return root.querySelector(MARKUP) !== null;
}

/** A web address without markup of its own, which a renderer makes a link of.
 *  With a sign right after it: a backslash before that would go along. */
const ADDRESS = /(?<=^|[\s*_~(])(?:https?:\/\/|www\.)[^\s<]*[^\s<\\]/gi;

/** A backslash before what would read as markup, and before nothing else: a
 *  name like `aantal_dagen` or a sum like `2 * 3` stays as it is, and so does
 *  an ampersand that starts no entity (`&nbsp;`). A backslash at the end gets
 *  one too, as what comes after it is not known here: a mark, or a line break
 *  that it would take away. In the text of a link or an image a bracket of
 *  either kind would end or start it, so there every bracket gets one. A web
 *  address elsewhere stays whole: a backslash in it would be part of it. `strikes`
 *  says that another `~` stands elsewhere in the same block. */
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
		return `\\${match}`;
	});
}

/** The same for what only means something at the start of a line. A line of
 *  only `-` or `=` would underline the line above it as a heading, or draw a
 *  rule, and `[1]: https://…` would be a link reference definition, which a
 *  renderer takes out of the text. */
function escapeLine(line: string): string {
	if (/^(-{2,}|=+)$/.test(line)) return `\\${line}`;
	if (/^\[(?:\\.|[^\\\]])*\]:/.test(line)) return `\\${line}`;
	return line.replace(/^(#{1,6}|[-+*]|\d+(?=[.)]))(?=[.)]?(\s|$))|^>|^_(?=(\s*_){2,}$)/, (match) => (/^\d/.test(match) ? `${match}\\` : `\\${match}`));
}

/** The mark goes against the words: `** tekst**` is not bold, and neither is a
 *  line break with its backslash. */
function mark(text: string, sign: string): string {
	const [, before, words, after] = /^((?:\\\n|\s)*)([\s\S]*?)((?:\\\n|\s)*)$/.exec(text)!;
	return words ? `${before}${sign}${words}${sign}${after}` : text;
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

function inlineElement(element: Element, escape: Escape, inBrackets: boolean): string {
	const content = () => inline(element.childNodes, escape, inBrackets);
	switch (element.localName) {
		case 'br': return escape === 'markup' ? '\\\n' : '\n';
		case 'strong':
		case 'b': return mark(content(), '**');
		case 'em':
		case 'i': return mark(content(), '*');
		case 's':
		case 'del': return mark(content(), '~~');
		case 'mark': return mark(content(), '==');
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
			return element.textContent === href ? href : `[${inline(element.childNodes, escape, true).trim()}](${destination(href)})`;
		}
		default: return content();
	}
}

/** Whether the block a text is in has a `~` outside that text too. */
function strikesElsewhere(node: Node): boolean {
	if (!node.textContent!.includes('~')) return false;
	let block = node.parentNode;
	while (block?.parentNode && !isBlock(block)) block = block.parentNode;
	const count = (text: string) => text.split('~').length;
	return count(block?.textContent ?? '') > count(node.textContent!);
}

function inline(nodes: Iterable<Node>, escape: Escape, inBrackets = false): string {
	let out = '';
	for (const node of nodes) {
		let text = '';
		if (node.nodeType === Node.TEXT_NODE) {
			const collapsed = node.textContent!.replace(/[ \t\r\n\f]+/g, ' ');
			text = escape ? escapeText(collapsed, inBrackets, strikesElsewhere(node)) : collapsed;
		} else if (isElement(node)) text = inlineElement(node, escape, inBrackets);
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
	const items = [...element.children].filter((child) => child.localName === 'li').map((item) => itemParts(item, escape));
	// As a browser reads it: the digits it starts with, or 1. Markdown has no
	// number below 0.
	const start = Number.parseInt(element.getAttribute('start') ?? '', 10);
	let number = Number.isNaN(start) ? 1 : Math.max(0, start);
	// An item with paragraphs of its own asks for air between them all.
	const loose = [...element.children].some((item) => item.querySelectorAll(':scope > p').length > 1);
	return items.map((parts) => {
		const marker = element.localName === 'ol' ? `${number++}${other ? ')' : '.'} ` : `${other ? '*' : '-'} `;
		const content = parts.reduce((all, part, index) => {
			// Right under a text, only a list that starts at 1 is one.
			const air = loose || /^(?!1[.)])\d+[.)] /.test(part) || (TAKES_NEXT_LINE.test(parts[index - 1]) && !STARTS_BLOCK.test(part));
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
			const text = element.textContent!.replace(/\n$/, '');
			const ticks = fence(text, 3);
			return [`${ticks}${language}\n${text}\n${ticks}`];
		}
		case 'dl': {
			const lines: string[] = [];
			for (const part of element.querySelectorAll('dt, dd')) {
				const text = blocks(part, escape).join(' ');
				if (part.localName === 'dt') lines.push(`- ${mark(text, '**')}:`);
				else lines.push(`${lines.pop() ?? '-'} ${text}`);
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

function blocks(parent: Node, escape: Escape, last: LastWritten = { list: null }): string[] {
	const out: string[] = [];
	let run: Node[] = [];
	const flush = () => {
		// A web address takes the backslash of a line break right after it along.
		const text = inline(run, escape).replace(/(?<!\]\(<?)((?:https?:\/\/|www\.)[^\s<]*)\\\n/gi, '$1 \\\n').split('\n').map((line) => (escape ? escapeLine(line.trim()) : line.trim())).join('\n').replace(/^(\\?\n)+|(\\?\n)+$/g, '').trim();
		if (text) {
			out.push(text);
			last.list = null;
		}
		run = [];
	};
	for (const node of parent.childNodes) {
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
