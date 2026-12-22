const BLOCK = new Set((
	'address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 '
	+ 'header hr li main nav ol p pre section summary table ul'
).split(' '));

const MARKUP = 'h1, h2, h3, h4, h5, h6, strong, b, em, i, s, del, mark, code, kbd, samp, pre, ul, ol, dl, blockquote, table, hr, img, a, details';

/** The text of code, where a `<br>` is a new line like any other. */
export function textWithBreaks(element: Element): string {
	const copy = element.cloneNode(true) as Element;
	for (const line of copy.querySelectorAll('br')) line.replaceWith('\n');
	return copy.textContent!;
}

const isElement = (node: Node): node is Element => node.nodeType === Node.ELEMENT_NODE;
const isBlock = (node: Node): node is Element => isElement(node) && BLOCK.has(node.localName);

/** Whether there is anything in it that plain text cannot say. An address
 *  that is its own link says nothing more: a renderer makes that link again. */
export function hasMarkup(root: ParentNode): boolean {
	return [...root.querySelectorAll(MARKUP)].some((element) => element.localName !== 'a' || !isBareAddress(element));
}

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

/** A web address without markup of its own, where a renderer starts a link:
 *  as marked does, `http` not after a letter and `www.` in small letters only
 *  after a space or `*_~(`, or after a sign that gets a backslash (`<`, a
 *  backtick, a `[` before an address), which ends a run of text. Without a
 *  backslash at its end: one before a sign right after it would go along. */
const ADDRESS = /(?:(?<![a-zA-Z])(?:[hH][tT][tT][pP][sS]?|[fF][tT][pP]):\/\/|(?<![^\s*_~(<`[])www\.)[a-zA-Z0-9-](?:[^\s<]*[^\s<\\])?/g;

/** The addresses in a text. One at its start goes by the Markdown written
 *  before the text: after a sign of markup or a backslash a renderer starts
 *  one in any case, and after a character as it does inside a text. */
function addressesIn(text: string, touches: Touches): RegExpExecArray[] {
	const before = touches.start;
	return [...text.matchAll(ADDRESS)].filter(({ 0: address, index }) => index > 0 || before === undefined || before === SIGN || before === MARK
		|| (address.startsWith('www.') ? /[\s*_~(]/.test(before) : !/[a-zA-Z]/.test(before)));
}

/** Where a renderer would start an address. */
const STARTS_ADDRESS = /^(?:www\.|(?:https?|ftp):\/\/)/i;

/** What a renderer keeps of an address, without the signs at its end. */
const KEPT = /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/;

/** The part of an address a renderer makes a link of, as marked does it. */
function kept(address: string): string {
	let before;
	do {
		before = address;
		address = KEPT.exec(address)?.[0] ?? '';
	} while (before !== address);
	return address;
}

/** What a renderer leaves out of the end of an address, from a `>` on. */
const ADDRESS_END = />[>?!.,:;'")]*$/;

/** What the Markdown has right before and after a text: a character, `SIGN`
 *  or `MARK`, or nothing at the edge of a block. And the text that follows it
 *  further on, where a bracket can close. */
type Touches = { start?: string; end?: string; following?: string };
/** Stands for a sign of markup, or an element whose text is not known there. */
const SIGN = '\0';
/** Stands for the `==` of a mark. */
const MARK = '\u0001';

/** A backslash before what would read as markup, and before nothing else: a
 *  name like `aantal_dagen` or a sum like `2 * 3` stays as it is, and so does
 *  an ampersand that starts no entity (`&nbsp;`). A `>` that ends an address
 *  is written `&gt;`, as it would go along. A backslash at the end gets
 *  one too, as what comes after it is not known here: a mark, or a line break
 *  that it would take away. In the text of a link or an image a bracket of
 *  either kind would end or start it, so there every bracket gets one. A web
 *  address elsewhere stays whole: a backslash in it would be part of it, and so
 *  would one right after it, which a space keeps apart. */
function escapeText(text: string, inBrackets = false, touches: Touches = {}): string {
	// An address against anything but a space would take that along, also the
	// text of an element without a sign: a link of its own ends it there. What a
	// renderer leaves out of its end comes after it.
	// So does one before a `<` or a backslash that gets a backslash of its own,
	// which would go along too.
	const against = (end: number) => (end === text.length ? touches.end !== undefined && !/\s/.test(touches.end) : /^(?:<[a-z/!?]|\\)/i.test(text.slice(end)));
	const last = inBrackets ? undefined : addressesIn(text, touches).find(({ 0: address, index }) => against(index + address.length));
	if (last) {
		const link = kept(last[0]);
		const href = link.startsWith('www.') ? `http://${link}` : link;
		const end = last.index + link.length;
		// With a sign right before it a link is an image.
		const before = escapeText(text.slice(0, last.index), false, { ...touches, end: '[' }).replace(/!$/, '\\!');
		return `${before}[${escapeText(link, true)}](${destination(href)})${escapeText(text.slice(end), false, { ...touches, start: SIGN })}`;
	}
	const isWord = (character: string | undefined) => character !== undefined && /[\p{L}\p{N}]/u.test(character);
	const isSpace = (character: string | undefined) => character === undefined || /\s/.test(character);
	// An address ends at a space; a `>` before that, with only signs after it,
	// is no part of it. Against more text it is, as the renderer takes that along.
	const ends: number[] = [];
	const addresses = inBrackets ? [] : addressesIn(text, touches).map(({ 0: address, index }) => {
		const end = ADDRESS_END.exec(address);
		const last = index + address.length;
		if (!end || !isSpace(last < text.length ? text[last] : touches.end)) return [index, last];
		for (let at = index + end.index; at < last; at += 1) if (text[at] === '>') ends.push(at);
		return [index, index + end.index];
	});
	return text.replace(/\\(?=[!-/:-@[-`{-~]|\s*$)|[`*_[\]<>()]|~+|=+|&(?=(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, (match, at: number) => {
		// In the text of a link `[a](b)` would read as a link of its own.
		if (match === '(' || match === ')') return inBrackets && match === '(' && (at > 0 ? text[at - 1] === ']' : touches.start === SIGN) ? '\\(' : match;
		if (match === '>') return ends.includes(at) ? '&gt;' : match;
		if (match === ']' && !inBrackets) return match;
		if (addresses.some(([start, end]) => at >= start && at < end)) return match;
		// The end of a link can come in a text further on.
		// One right before an address gets a backslash, so the address starts a link.
		// So does one at the end before a `www.` further on: a renderer starts that
		// address after a `[` it leaves as text.
		if (match === '[' && !inBrackets && !/^[^\]]*\][([]/.test(text.slice(at + 1) + (touches.following ?? '')) && !addresses.some(([start]) => start === at + 1)
			&& !(at === text.length - 1 && /^www\./.test(touches.following ?? ''))) return match;
		// A sign or an element against the text is neither a space nor a word.
		const before = at > 0 ? text[at - 1] : touches.start;
		const after = at + match.length < text.length ? text[at + match.length] : touches.end;
		// One `~` strikes through as well as two, in GitHub's Markdown and marked.
		if ((match === '*' || (match[0] === '~' && match.length < 3)) && isSpace(before) && isSpace(after)) return match;
		if (match === '_' && ((isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		// Three or more at the start of a line would open a code block.
		if (match[0] === '~') return match.replaceAll('~', '\\~');
		// One `=` marks nothing, but against the sign of a mark it makes a run of
		// three. A run marks text like `_`: not inside a word nor between spaces.
		if (match === '=' && before !== MARK && after !== MARK) return match;
		if (match.length > 1 && ((isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		// From three on, what is left after one would still be two.
		if (match.length > 2) return match.replaceAll('=', '\\=');
		// One against a mark. Before an address an entity, as after a backslash the
		// address would start a link and take the backslashes in it along.
		if (match === '=' && STARTS_ADDRESS.test(text.slice(at + 1))) return '&#61;';
		if (match === '<' && !/[a-z/!?]/i.test(after ?? '')) return match;
		return `\\${match}`;
	});
}

/** The same for what only means something at the start of a line. A line of
 *  only `-` or `=` would underline the line above it as a heading, or draw a
 *  rule, as `_ _ _` would, and `[1]: https://…` would be a link reference
 *  definition, which a renderer takes out of the text. */
function escapeLine(line: string): string {
	if (/^(?:-[-\s]*-|_[_\s]*_|=+)$/.test(line)) return `\\${line}`;
	// The row under the head of a table.
	if (/^(?=.*[|:])(?=.*-)[\s|:-]+$/.test(line)) return `\\${line}`;
	if (/^\[(?:\\.|[^\\\]])*\]:/.test(line)) return `\\${line}`;
	// Before an address an entity, as after a backslash it would start a link.
	if (line.startsWith('>') && STARTS_ADDRESS.test(line.slice(1))) return `&gt;${line.slice(1)}`;
	return line.replace(/^(#{1,6}|[-+*]|\d+(?=[.)]))(?=[.)]?(\s|$))|^>/, (match) => (/^\d/.test(match) ? `${match}\\` : `\\${match}`));
}

/** `start` and `end` go against the words: `** tekst**` is not bold. */
function around(text: string, start: string, end = start): string {
	const words = text.trim();
	return words ? text.replace(words, () => `${start}${words}${end}`) : text;
}

/** A mark ends with its paragraph, so with an empty line in it there are two. */
function mark(text: string, sign: string): string {
	return text.split(/(\n{2,})/).map((part) => around(part, sign)).join('');
}

/** Punctuation as written that reads the same on either side of a sign: an
 *  escaped character, an entity, or a sign that starts no markup. */
const LOOSE = /(?:\\[!-/:-@[-`{-~]|&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);|[^\s\p{L}\p{N}\p{M}[\]`<>\\&!*_~=]|=(?!=)(?<!==)|!(?!\[))/iu.source;
const LEADING = new RegExp(`^${LOOSE}+`, 'iu');
const TRAILING = new RegExp(`${LOOSE}+$`, 'iu');

/**
 * Bold, italic or struck text against a letter or a digit outside it needs one
 * inside it too, or the signs stay signs. Punctuation at its edge goes outside
 * the signs, where it reads the same: `Bijlage(**1**)`. Without anything left,
 * or with a link or code at that edge, it is plain text: `null`.
 */
function flanked(inner: string, sign: string, start?: string, end?: string): string | null {
	if (inner.includes('\n\n')) return mark(inner, sign);
	const words = inner.trim();
	if (!words) return inner;
	const word = (character?: string) => character !== undefined && /[\p{L}\p{N}\p{M}]/u.test(character);
	const lead = word(start) && !word(words[0]) ? LEADING.exec(words)?.[0] ?? '' : '';
	// Nothing of a link goes: its address ends in what reads as punctuation.
	const link = [...words.matchAll(LINK_ENDS)].at(-1);
	const from = Math.max(lead.length, link ? link.index + link[0].length : 0);
	const tail = word(end) && !word(words.at(-1)) ? TRAILING.exec(words.slice(from))?.[0] ?? '' : '';
	const rest = words.slice(lead.length, words.length - tail.length);
	if (!rest || (word(start) && !word(rest[0])) || (word(end) && !word(rest.at(-1)))) return null;
	return inner.replace(words, () => `${lead}${sign}${rest}${sign}${tail}`);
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

/** A link or image address, in brackets of its own when it has a space or a
 *  bracket in it. A backslash in it would escape what comes after it. */
function destination(address: string): string {
	const escaped = address.replace(/\\/g, '\\\\');
	return /[\s()<>]/.test(address) ? `<${escaped.replace(/[<>]/g, '\\$&')}>` : escaped;
}

const SIGNS: Record<string, string> = { strong: '**', b: '**', em: '*', i: '*', s: '~~', del: '~~', mark: '==' };

function inlineElement(element: Element, escape: boolean, inBrackets: boolean, touches: Touches): string {
	const content = (around = touches) => inline(element.childNodes, escape, inBrackets, around);
	switch (element.localName) {
		case 'br': return '\n';
		// A code span is one line.
		case 'code':
		case 'kbd':
		case 'samp': return codeSpan(textWithBreaks(element).replace(/\n/g, ' '));
		case 'q': return `“${content({ start: '“', end: '”', following: touches.following })}”`;
		case 'img': {
			const alt = (element.getAttribute('alt') ?? '').replace(/[ \t\r\n\f]+/g, ' ');
			return `![${escape ? escapeText(alt, true) : alt}](${destination(element.getAttribute('src') ?? '')})`;
		}
		case 'a': {
			const href = element.getAttribute('href');
			if (!href) return content();
			// Only between spaces: against anything else it can take that along, or
			// lose a sign at its end. Plain text has no other links.
			const alone = (character?: string) => character === undefined || /\s/.test(character);
			if (isBareAddress(element) && (!escape || (alone(touches.start) && alone(touches.end)))) return element.textContent!;
			return around(inline(element.childNodes, escape, true, { start: SIGN, end: SIGN }), '[', `](${destination(href)})`);
		}
		default: return content();
	}
}

/** The character the Markdown of a node starts with, or ends with. An
 *  element that writes no sign of its own has that of its text. */
function edge(node: Node, end: boolean): string {
	if (node.nodeType === Node.TEXT_NODE) {
		const text = node.textContent!.replace(/[ \t\r\n\f]+/g, ' ');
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
	if (/(?:^|[^\\])(?:\\\\)*\\[!-/:-@[-`{-~]$/.test(written)) return SIGN;
	const link = LINK_END.exec(written);
	const unescaped = link?.[0].replace(/\\([!-/:-@[-`{-~])/g, '$1');
	if (unescaped && !node.textContent!.replace(/[ \t\r\n\f]+/g, ' ').trimEnd().endsWith(unescaped)) return SIGN;
	if (node.nodeType === Node.TEXT_NODE) return written.at(-1)!;
	// A mark or a sign written as text, or with punctuation moved after it, is
	// that text.
	const sign = edge(node, true);
	if (sign === MARK) return written.endsWith('==') ? MARK : written.at(-1)!;
	return sign === SIGN && /[*~`>]$/.test(written) ? SIGN : written.at(-1)!;
}

/** The end of a link: `](address)` or `](<address>)`. */
const LINK_END = /\]\((?:<(?:\\.|[^\\>\n])*>|[^\s()<>]*)\)$/;
const LINK_ENDS = new RegExp(LINK_END.source.slice(0, -1), 'g');

function inline(nodes: Iterable<Node>, escape: boolean, inBrackets = false, touches: Touches = {}): string {
	let out = '';
	const all = [...nodes];
	let previous: { node: Node; text: string } | undefined;
	const next = (from: number) => all.slice(from).find(writes);
	for (let index = 0; index < all.length; index += 1) {
		const node = all[index];
		let text = '';
		const sign = isElement(node) ? SIGNS[node.localName] : undefined;
		// What follows with the same mark goes in it too: `**Een****Twee**` is
		// not bold twice.
		const same = [node];
		while (sign && all[index + 1] && isElement(all[index + 1]) && SIGNS[(all[index + 1] as Element).localName] === sign) same.push(all[index += 1]);
		const following = all.slice(index + 1).map((node) => node.textContent).join('') + (touches.following ?? '');
		const after = next(index + 1);
		const edges = {
			start: previous ? writtenEdge(previous.node, previous.text) : touches.start,
			end: after ? edge(after, false) : touches.end,
			following,
		};
		if (sign) {
			const inner = sign === '==' ? MARK : SIGN;
			const children = same.flatMap((element) => [...element.childNodes]);
			// A mark against a letter or a digit reads as text, as in the editor.
			const word = (character?: string) => character !== undefined && /[\p{L}\p{N}]/u.test(character);
			const marked = () => inline(children, escape, inBrackets, { start: inner, end: inner, following });
			if (sign === '==') {
				text = escape && (word(edges.start) || word(edges.end)) ? inline(children, escape, inBrackets, edges) : mark(marked(), sign);
			} else text = escape ? flanked(marked(), sign, edges.start, edges.end) ?? inline(children, escape, inBrackets, edges) : mark(marked(), sign);
		} else {
			if (node.nodeType === Node.TEXT_NODE) {
				const collapsed = node.textContent!.replace(/[ \t\r\n\f]+/g, ' ');
				text = escape ? escapeText(collapsed, inBrackets, edges) : collapsed;
			} else if (isElement(node)) text = inlineElement(node, escape, inBrackets, edges);
		}
		// With a sign right before it a link is an image.
		if (text.startsWith('[') && out.endsWith('!')) out = `${out.slice(0, -1)}\\!`;
		// Whitespace collapses across elements too.
		if (/^ /.test(text) && /\s$/.test(out)) text = text.slice(1);
		out += text;
		if (text) previous = { node: all[index], text };
	}
	return out;
}

const indent = (text: string, by: string) => text.replace(/\n(?=.)/g, `\n${by}`);

/** The parts of an item. The box of a task goes before its text; words that only
 *  look like one get a backslash. */
function itemParts(item: Element, escape: boolean): string[] {
	const [first = '', ...rest] = blocks(item, escape);
	const box = [...item.querySelectorAll('input')].find((input) => input.closest('li') === item);
	const text = escape ? first.replace(/^\[[ x]\](?=\s|$)/i, '\\$&') : first;
	return [box ? `[${box.checked ? 'x' : ' '}] ${text}` : text, ...rest];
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

function table(element: Element, escape: boolean): string[] {
	const caption = element.querySelector('caption');
	const rows = [...element.querySelectorAll('tr')].map((row) => [...row.children].map((cell) => blocks(cell, escape).join(' ').replace(/\n+/g, ' ').replace(/\|/g, '\\|')));
	if (!rows.length) return [];
	const width = Math.max(...rows.map((row) => row.length));
	const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, index) => cells[index] ?? '').join(' | ')} |`;
	const [head, ...body] = rows;
	return [...(caption ? blocks(caption, escape) : []), [line(head), line(Array.from({ length: width }, () => '---')), ...body.map(line)].join('\n')];
}

function block(element: Element, escape: boolean): string[] {
	const name = element.localName;
	switch (name) {
		case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
			// A `#` at the end would close the heading, and go.
			return [`${'#'.repeat(Number(name[1]))} ${inline(element.childNodes, escape).replace(/\n+/g, ' ').trim().replace(/(?<=^|\s)#+$/, '\\$&')}`];
		case 'hr': return ['---'];
		case 'table': return table(element, escape);
		case 'blockquote': return [blocks(element, escape).join('\n\n').replace(/^/gm, '> ').replace(/^> $/gm, '>')];
		case 'pre': {
			const language = /\blanguage-([\w+#-]+)/.exec(element.querySelector('code')?.className ?? '')?.[1] ?? '';
			const text = textWithBreaks(element).replace(/\n$/, '');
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
		case 'ul': case 'ol': return [list(element, escape)];
		default: return blocks(element, escape);
	}
}

function blocks(parent: Node, escape: boolean): string[] {
	return blocksOf(parent.childNodes, escape);
}

function blocksOf(nodes: Iterable<Node>, escape: boolean): string[] {
	const out: string[] = [];
	let run: Node[] = [];
	const flush = () => {
		out.push(inline(run, escape).trim().split('\n').map((line) => (escape ? escapeLine(line.trim()) : line.trim())).join('\n'));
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
 * A line break is a plain one, as the editor writes it and chats read it.
 */
export function toMarkdown(root: ParentNode & Node, { escape = false }: ToMarkdownOptions = {}): string {
	return blocks(root, escape || hasMarkup(root)).join('\n\n');
}
