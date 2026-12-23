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
const ADDRESS = /(?:(?<![a-zA-Z])(?:[hH][tT][tT][pP][sS]?|[fF][tT][pP]):\/\/|(?<![^\s*_~(<`[])www\.)[a-zA-Z0-9-](?:[^\s<>]*[^\s<>\\])?/g;

/** An address between angle brackets, which a renderer makes a link of. */
const AUTOLINK = /<(?:(?:[hH][tT][tT][pP][sS]?|[fF][tT][pP]):\/\/[^\s<>]+|[mM][aA][iI][lL][tT][oO]:[^\s<>]+|[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/;

/** The addresses in a text. One at its start goes by the Markdown written
 *  before the text: after a sign of markup or a backslash a renderer starts
 *  one in any case, and after a character as it does inside a text. */
function addressesIn(text: string, touches: Touches): RegExpExecArray[] {
	const before = touches.start;
	return [...text.matchAll(ADDRESS)].filter(({ 0: address, index }) => index > 0 || before === undefined || before === SIGN || before === MARK
		|| (address.startsWith('www.') ? /[\s*_~(]/.test(before) : !/[a-zA-Z]/.test(before)));
}

/** What a renderer keeps of an address, without the signs at its end. A
 *  closing quote, backtick or bracket at its end goes too: `‘https://x.nl’`
 *  links to `https://x.nl`. A bracket only when it does not close. */
const KEPT = /(?:[^?!.,:;*_'"~()[\]{}&`’”»…]+|\([^)]*\)|\[[^\]]*\]|\{[^}]*\}|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)\]}`’”»…]+(?!$)|[[{](?!$))+/;

/** The part of an address a renderer makes a link of, as marked does it. */
function kept(address: string): string {
	let before;
	do {
		before = address;
		address = KEPT.exec(address)?.[0] ?? '';
	} while (before !== address);
	return address;
}

/** What the Markdown has right before and after a text: a character, `SIGN`
 *  or `MARK`, or nothing at the edge of a block. And the text that follows it
 *  further on, where a bracket can close. With `wrapStart` or `wrapEnd` that
 *  sign is of an element around the text, which spaces at its edge go outside. */
type Touches = { start?: string; end?: string; following?: string; wrapStart?: boolean; wrapEnd?: boolean };
/** Stands for a sign of markup, or an element whose text is not known there. */
const SIGN = '\0';
/** Stands for the `==` of a mark. */
const MARK = '\u0001';

/** A backslash before what would read as markup, and before nothing else: a
 *  name like `aantal_dagen` or a sum like `2 * 3` stays as it is, and so does
 *  an ampersand that starts no entity (`&nbsp;`). A backslash at the end gets
 *  one too, as what comes after it is not known here: a mark, or a line break
 *  that it would take away. In the text of a link or an image a bracket of
 *  either kind would end or start it, so there every bracket gets one. A web
 *  address goes between angle brackets, where a renderer reads no signs in it
 *  and it ends where they do: `<https://x.nl/a_b>`. A `www.` address shows
 *  with `http://` then. */
function escapeText(text: string, inBrackets = false, touches: Touches = {}): string {
	// What shows as `<info@x.nl>` or `<https://x.nl>` becomes the link it is
	// when typed. A renderer reads no signs in it.
	const typed = inBrackets ? null : AUTOLINK.exec(text);
	const [first] = inBrackets ? [] : addressesIn(text, touches);
	if (typed && (!first || typed.index <= first.index)) {
		const end = typed.index + typed[0].length;
		return `${escapeText(text.slice(0, typed.index), false, { ...touches, end: '<', following: text.slice(typed.index) + (touches.following ?? '') })}${typed[0]}${escapeText(text.slice(end), false, { ...touches, start: SIGN })}`;
	}
	// A backslash its end comes to after a bracket goes stays text.
	const link = first && kept(first[0]).replace(/\\+$/, '');
	if (first && link) {
		const href = link.startsWith('www.') ? `http://${link}` : link;
		const end = first.index + link.length;
		return `${escapeText(text.slice(0, first.index), false, { ...touches, end: '<', following: `<${text.slice(first.index)}${touches.following ?? ''}` })}<${href}>${escapeText(text.slice(end), false, { ...touches, start: SIGN })}`;
	}
	const isWord = (character: string | undefined) => character !== undefined && /[\p{L}\p{N}]/u.test(character);
	const isSpace = (character: string | undefined) => character === undefined || /\s/.test(character);
	return text.replace(/\\(?=[!-/:-@[-`{-~]|\s*$)|[`*_[\]<()]|~+|=+|&(?=(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, (match, at: number) => {
		// In the text of a link `[a](b)` would read as a link of its own.
		if (match === '(' || match === ')') return inBrackets && match === '(' && (at > 0 ? text[at - 1] === ']' : touches.start === SIGN) ? '\\(' : match;
		if (match === ']' && !inBrackets) return match;
		// The end of a link can come in a text further on.
		// One at the end before a `www.` further on gets a backslash: a renderer
		// starts that address after a `[` it leaves as text.
		if (match === '[' && !inBrackets && !/^[^\]]*\][([]/.test(text.slice(at + 1) + (touches.following ?? ''))
			&& !(at === text.length - 1 && /^www\./.test(touches.following ?? ''))) return match;
		// A sign or an element against the text is neither a space nor a word.
		// Spaces at the edge of the text go outside the signs of bold or a link
		// around it, so a sign there is what comes next.
		const before = at > 0 && !(touches.wrapStart && !text.slice(0, at).trim()) ? text[at - 1] : touches.start;
		const after = at + match.length < text.length && !(touches.wrapEnd && !text.slice(at + match.length).trim()) ? text[at + match.length] : touches.end;
		// One `~` strikes through as well as two, in GitHub's Markdown and marked.
		if ((match === '*' || (match[0] === '~' && match.length < 3)) && isSpace(before) && isSpace(after)) return match;
		if (match === '_' && ((isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		// Three or more at the start of a line would open a code block.
		if (match[0] === '~') return match.replaceAll('~', '\\~');
		// One `=` marks nothing, but against the sign of a mark it makes a run of
		// three. A run marks text like `_`: not inside a word nor between spaces.
		if (match === '=' && before !== MARK && after !== MARK) return match;
		// Before an e-mail address it gets one: the address can become a link of
		// its own, and against its bracket the run would close a mark.
		const email = /^[A-Za-z0-9._+-]+@/.test(text.slice(at + match.length));
		if (match.length > 1 && !email && ((isWord(before) && isWord(after)) || (isSpace(before) && isSpace(after)))) return match;
		// From three on, what is left after one would still be two.
		if (match.length > 2) return match.replaceAll('=', '\\=');
		// One against a mark. Before a `www.` address an entity, as after a
		// backslash a renderer would start a link there.
		if (match === '=' && text.startsWith('www.', at + 1)) return '&#61;';
		// Before a sign too: if that sign goes, a letter comes after it.
		if (match === '<' && after !== SIGN && after !== MARK && !/[a-z/!?]/i.test(after ?? '')) return match;
		return `\\${match}`;
	});
}

/** A line that would be a link reference definition, `[1]: https://…`,
 *  which a renderer takes out of the text. What else Markdown does with the
 *  start of a line, a list, a heading, a quote or a rule, it does: the text
 *  stays readable. */
function escapeLine(line: string): string {
	return /^\[(?:\\.|[^\\\]])+\]:(?:[ \t]*\S+(?:[ \t]+(?:"[^"]*"|'[^']*'|\([^)]*\)))?)?[ \t]*$/.test(line) ? `\\${line}` : line;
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

/** Marks a sign of markup, for `settle()`: right before the sign it opens with
 *  or right after the one it closes with, by the kind of sign. */
const OPENS = { star: '\u0002', tilde: '\u0004', always: '\u0006' } as const;
const CLOSES = { star: '\u0003', tilde: '\u0005', always: '\u0007' } as const;
const isMarker = (part?: string) => part !== undefined && part.length === 1 && part >= '\u0002' && part <= '\u0007';
const withoutMarkers = (text: string) => [...text].filter((part) => !isMarker(part)).join('');
type Kind = keyof typeof OPENS;

/** Whether a character counts as neither a space nor punctuation, where a
 *  renderer decides whether a sign of markup opens or closes. */
const isWordLike = (character?: string) => character !== undefined && character !== '' && !/^[\s\p{P}\p{S}]/u.test(character);

/**
 * Bold, italic, struck or marked text, with its signs marked for `settle()`.
 * With `underscore`, bold or italic is written with `_`. A mark ends with its
 * paragraph, so with an empty line in it there are two.
 */
function signed(text: string, sign: string, underscore = false, inBrackets = false): string {
	if (/\n{2,}/.test(text)) return text.split(/(\n{2,})/).map((part) => (part.trim() ? signed(part, sign, underscore, inBrackets) : part)).join('');
	let words = text.trim();
	if (!words) return text;
	const lead = text.slice(0, text.indexOf(words));
	const tail = text.slice(lead.length + words.length);
	// An e-mail address takes a `_` before it along, so right after one it is a
	// link of its own. In the text of a link a renderer makes no link of it.
	const email = underscore && !inBrackets ? EMAIL_START.exec(words)?.[0] : undefined;
	if (email) words = `[${email}](mailto:${email})${words.slice(email.length)}`;
	const kind: Kind = underscore || sign === '==' ? 'always' : sign === '~~' ? 'tilde' : 'star';
	const written = underscore ? sign.replaceAll('*', '_') : sign;
	return `${lead}${OPENS[kind]}${written}${words}${written}${CLOSES[kind]}${tail}`;
}

/** An e-mail address a renderer makes a link of, as marked does, at the start of a text. */
const EMAIL_START = /^[A-Za-z0-9._+-]+@[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+/;

/**
 * A sign against a letter or a digit outside it, with punctuation inside it,
 * does not open or close: `Bijlage**(1)**` stays as it is. There it gets a
 * space outside it: `Bijlage **(1)**`. A mark and a sign of `_` do not open or
 * close against a letter or a digit at all. With one inside too, a mark goes
 * on to the end of the word, `<mark>Aan</mark>vraag` as `==Aanvraag==`, and
 * other signs go, the text staying. So does a mark in a script without spaces,
 * where a word has no end to find, or against a sign it would run into. A character
 * outside the first plane counts as a letter before a sign, as a renderer reads
 * half of it there.
 *
 * Outer signs go first, as without them an inner sign is against what was
 * outside them.
 */
function settle(text: string): string {
	if (![...text].some(isMarker)) return text;
	const parts = [...text];
	const kindOf = (part: string, signs: Record<Kind, string>) => (Object.keys(signs) as Kind[]).find((name) => signs[name] === part);
	const pairs: [number, number, Kind][] = [];
	const open: number[] = [];
	parts.forEach((part, at) => {
		if (kindOf(part, OPENS)) open.push(at);
		const kind = kindOf(part, CLOSES);
		if (kind) pairs.push([open.pop()!, at, kind]);
	});
	pairs.sort(([a], [b]) => a - b);
	const skipped = (part?: string) => part === '' || isMarker(part);
	// The first character from `from` on, past markers and signs that are gone.
	const nextAt = (from: number, step: 1 | -1, also?: RegExp) => {
		let at = from;
		while (skipped(parts[at]) || (also && parts[at] !== undefined && also.test(parts[at]))) at += step;
		return at;
	};
	const next = (from: number, step: 1 | -1, also?: RegExp) => parts[nextAt(from, step, also)];
	// The first character a renderer sees from `at` on, the signs of a mark
	// that moved there included, past what `also` matches.
	const seenFrom = (at: number, step: 1 | -1, also?: RegExp) => {
		const shown = (text?: string) => [...(text ?? '')].filter((character) => character.trim() && !also?.test(character)).at(step === 1 ? 0 : -1);
		for (let index = at; index >= 0 && index < parts.length; index += step) {
			const [early, late] = step === 1 ? [prefix.get(index), suffix.get(index)] : [suffix.get(index), prefix.get(index)];
			const seen = shown(early) ?? (skipped(parts[index]) || also?.test(parts[index]) ? undefined : parts[index]) ?? shown(late);
			if (seen !== undefined) return seen;
		}
		return undefined;
	};
	// Each pair as a renderer sees it: what is right inside its signs and right
	// outside them. For bold and italic it reads past the `*` and `~` of other
	// signs inside, and past the `~` of a strike right after it. Where that
	// strike opens there, a space goes before it rather than in it.
	const look = ([start, end, kind]: [number, number, Kind]) => {
		const sign = parts[start + 1];
		let length = 1;
		while (length < 2 && parts[start + 1 + length] === sign) length += 1;
		const through = kind === 'star' ? /[*~]/ : kind === 'tilde' ? /~/ : undefined;
		let after = end + 1;
		let space: number | undefined;
		for (;;) {
			if (parts[after] === OPENS.tilde && kind === 'star') space ??= after;
			if (skipped(parts[after]) || (kind === 'star' && parts[after] === '~')) after += 1;
			else break;
		}
		// With the signs of a mark that moved there, as they will be written.
		const before = seenFrom(start, -1);
		const first = seenFrom(start + 1 + length, 1, through);
		const last = seenFrom(end - 1 - length, -1, through);
		const needs = (inside?: string) => kind === 'always' || !isWordLike(inside);
		const opens = before !== undefined && (before.length > 1 || isWordLike(before)) && needs(first);
		const closes = isWordLike(seenFrom(end, 1, kind === 'star' ? /~/ : undefined)) && needs(last);
		return { length, after: space ?? after, opens, closes, drop: (opens && isWordLike(first)) || (closes && isWordLike(last)) };
	};
	// Where a mark that goes on to the end of the word puts its signs.
	const prefix = new Map<number, string>();
	const suffix = new Map<number, string>();
	const extended = new Map<[number, number, Kind], { opens: boolean; closes: boolean; after: number }>();
	const inWord = (part: string) => part === '' || isMarker(part) || /^[\p{L}\p{N}\p{M}]/u.test(part);
	const isSpace = (part?: string) => part !== undefined && /^\s/u.test(part);
	const isEnd = (part?: string) => part === undefined || (/^[\s\p{P}\p{S}]/u.test(part) && !/[_=`\\[\]<>&!]/.test(part));
	// From `from` on, the first index past the word: one with a space, a
	// punctuation mark that is no sign, or past the edge. `undefined` where the
	// word runs into a sign or a script without spaces. Bold, italic or a strike
	// in the word the mark goes over, punctuation in it too, and at a space in it
	// it is split: `==Aanv**raag**== **nu**`. Then `marked` says the signs of the
	// mark are in `inserts` already.
	const wordEnd = (from: number, step: 1 | -1, within: [number, number, Kind]) => {
		const inserts: [number, string][] = [];
		let at = from;
		// The signs of bold, italic or a strike around the mark end it there.
		const edge = (index: number) => pairs.some((pair) => {
			if (pair[0] >= within[0] || pair[1] <= within[1] || parts[pair[0] + 1] === '') return false;
			const { length } = look(pair);
			return step === 1 ? index >= pair[1] - length && index < pair[1] : index > pair[0] && index <= pair[0] + length;
		});
		while (parts[at] !== undefined && inWord(parts[at])) {
			if (NO_SPACES.test(parts[at])) return undefined;
			const other = pairs.find((pair) => pair[step === 1 ? 0 : 1] === at && pair[2] !== 'always' && parts[pair[0] + 1] !== '');
			if (other) {
				const { length } = look(other);
				const sign = parts.slice(other[0] + 1, other[0] + 1 + length).join('');
				const first = other[0] + 1 + length;
				const last = other[1] - 1 - length;
				const inside = parts.slice(first, last + 1);
				// Bold punctuation after the word is no part of it.
				if (!inside.some(isWordLike)) return { at, inserts, marked: false };
				const spaces = inside.map(isSpace);
				const broken = step === 1 ? spaces.indexOf(true) : spaces.lastIndexOf(true);
				if (broken === -1 && !inside.some((part) => NO_SPACES.test(part))) {
					at = step === 1 ? other[1] + 1 : other[0] - 1;
					continue;
				}
				if (!inside.some(isMarker) && !inside.some((part) => NO_SPACES.test(part))) {
					// The run of spaces goes outside both.
					const k = first + broken;
					let space = k;
					while (isSpace(parts[space + step])) space += step;
					if (step === 1) {
						inserts.push([k, `${sign}==`], [space + 1, sign]);
						return { at: k, inserts, marked: true };
					}
					inserts.push([space, sign], [k + 1, `==${sign}`]);
					return { at: k, inserts, marked: true };
				}
			}
			at += step;
		}
		return isEnd(parts[at]) || edge(at) ? { at, inserts, marked: false } : undefined;
	};
	// Which edges of a mark are in a word: a letter on both sides of its sign,
	// past bold, italic or a strike with `*` or `~` inside it, which can stand
	// against a letter. Two runs of signs cannot: in `~~**a` the `~~` stands
	// against a `*`.
	const reaches = ([start, end]: [number, number, Kind]) => {
		const seen = look([start, end, 'always']);
		const word = (from: number, step: 1 | -1) => {
			const at = nextAt(from, step, /[*~]/);
			const signs = new Set(parts.slice(Math.min(from, at), Math.max(from, at) + 1).filter((part) => part === '*' || part === '~'));
			return signs.size < 2 && isWordLike(parts[at]);
		};
		return {
			seen,
			opens: seen.opens && word(start + 1 + seen.length, 1),
			closes: seen.closes && word(end - 1 - seen.length, -1),
		};
	};
	const extend = (pair: [number, number, Kind]) => {
		const [start, end] = pair;
		const { seen, opens, closes } = reaches(pair);
		const stay = { at: -1, inserts: [] as [number, string][], marked: true };
		const opener = opens ? wordEnd(start - 1, -1, pair) : stay;
		const closer = closes ? wordEnd(end + 1, 1, pair) : stay;
		if (opener === undefined || closer === undefined) return false;
		for (const [index, text] of [...opener.inserts, ...closer.inserts]) prefix.set(index, (prefix.get(index) ?? '') + text);
		if (opener !== stay) {
			// A renderer reads half of a character outside the first plane before
			// it, which is a letter there.
			if (!opener.marked) prefix.set(opener.at + 1, (parts[opener.at]?.length > 1 ? ' ==' : '==') + (prefix.get(opener.at + 1) ?? ''));
			parts[start + 1] = parts[start + 2] = '';
		}
		if (closer !== stay) {
			if (!closer.marked) suffix.set(closer.at - 1, (suffix.get(closer.at - 1) ?? '') + '==');
			parts[end - 1] = parts[end - 2] = '';
		}
		extended.set(pair, { opens: opener === stay && seen.opens, closes: closer === stay && seen.closes, after: seen.after });
		// A mark it now goes over is in it: one mark, from start to end.
		const from = opener === stay ? start : opener.at;
		const to = closer === stay ? end : closer.at;
		for (const inner of pairs) {
			if (inner === pair || inner[0] <= from || inner[1] >= to || parts[inner[0] + 1] !== '=' || extended.has(inner)) continue;
			parts[inner[0] + 1] = parts[inner[0] + 2] = parts[inner[1] - 1] = parts[inner[1] - 2] = '';
		}
		return true;
	};
	// Italic with `_` that is all of bold against a word, or bold that is all
	// of italic, takes `*` instead of a space: `a***b***c`. Only where the
	// letters in it are against the signs too, or the space stays needed.
	const starred = (pair: [number, number, Kind]) => {
		const [start, end, kind] = pair;
		if (kind !== 'star') return false;
		const seen = look(pair);
		if (!seen.opens && !seen.closes) return false;
		const first = nextAt(start + 1 + seen.length, 1);
		const last = nextAt(end - 1 - seen.length, -1);
		const inner = pairs.find(([from, to]) => from + 1 === first && to - 1 === last && parts[first] === '_');
		if (!inner) return false;
		const { length } = look(inner);
		if (!isWordLike(next(inner[0] + 1 + length, 1, /\*/)) || !isWordLike(next(inner[1] - 1 - length, -1, /\*/))) return false;
		for (let at = 0; at < length; at += 1) parts[inner[0] + 1 + at] = parts[inner[1] - 1 - at] = '*';
		inner[2] = 'star';
		return true;
	};
	// A sign that goes puts what was outside it against the signs next to it, so
	// that goes on until none does.
	for (let changed = true; changed;) {
		changed = false;
		for (const pair of pairs) {
			const [start, end] = pair;
			if (extended.has(pair) || parts[start + 1] === '') continue;
			if (starred(pair)) {
				changed = true;
				continue;
			}
			const mark = parts[start + 1] === '=';
			const { drop } = look(pair);
			if (mark && (reaches(pair).opens || reaches(pair).closes) && extend(pair)) {
				changed = true;
				continue;
			}
			// With a sign at its edge inside, a space does.
			if (!drop) continue;
			changed = true;
			const { length } = look(pair);
			// Bold or italic with `_` against a word can take `*` again, in the middle
			// of a word, unless that makes a run with a `*` before it. Right inside
			// a `*` that opens or closes around it, alone in it, it is one run a
			// renderer splits: `***cd**e*`, `*e**cd***`. Elsewhere in a `*` around
			// it `marked` miscounts, and it goes.
			const alone = (other: [number, number, Kind]) => pairs.every((inner) => inner === other || inner[0] < other[0] || inner[1] > other[1] || (inner[0] >= start && inner[1] <= end));
			const around = pairs.filter((other) => other[0] < start && other[1] > end && parts[other[0] + 1] === '*');
			const touching = around.find((other) => (nextAt(start - 1, -1) === other[0] + look(other).length || nextAt(end + 1, 1) === other[1] - look(other).length) && alone(other));
			// Where its going would run two signs into one, the `*` stays: two marks
			// or a mark and an `=`, two code spans, an image.
			const joins = (left?: string, right?: string) => left !== undefined && right !== undefined
				&& ((left === '=' && right === '=') || (left === '`' && right === '`') || (left === '!' && right === '['));
			const kept = joins(seenFrom(start - 1, -1), seenFrom(start + 1 + length, 1)) || joins(seenFrom(end - 1 - length, -1), seenFrom(end + 1, 1));
			const star = parts[start + 1] === '_' && (touching !== undefined || kept || (next(start - 1, -1) !== '*' && !around.length));
			for (let at = 0; at < length; at += 1) parts[start + 1 + at] = parts[end - 1 - at] = star ? '*' : '';
			if (star) pair[2] = 'star';
		}
	}
	// A space goes before the index it is at.
	const spaces = new Set<number>();
	// Two runs of the same sign that end up against each other, as when what
	// was between them went, read as text: `**a****b**`. Between two letters
	// they are one, `**ab**`; else a space keeps them apart. Two marks are
	// always one.
	for (const one of [...pairs]) {
		const sign = parts[one[0] + 1];
		if (sign === '' || !pairs.includes(one)) continue;
		const { length } = look(one);
		const opensAt = (at: number) => pairs.find((other) => other[0] === at && parts[other[0] + 1] !== '');
		let at = one[1] + 1;
		while (at < parts.length && !opensAt(at) && skipped(parts[at]) && !prefix.has(at) && !suffix.has(at)) at += 1;
		const two = opensAt(at);
		if (!two || prefix.has(at) || suffix.has(one[1]) || parts[two[0] + 1] !== sign || look(two).length !== length) continue;
		const last = seenFrom(one[1] - 1 - length, -1);
		const first = seenFrom(two[0] + 1 + length, 1);
		if (sign !== '=' && isWordLike(last) !== isWordLike(first)) {
			spaces.add(two[0]);
			continue;
		}
		for (let index = 0; index < length; index += 1) parts[one[1] - 1 - index] = parts[two[0] + 1 + index] = '';
		one[1] = two[1];
		pairs.splice(pairs.indexOf(two), 1);
	}
	for (const pair of pairs) {
		if (!extended.has(pair) && parts[pair[0] + 1] === '') continue;
		const { after: outside, opens, closes } = extended.get(pair) ?? look(pair);
		if (opens) spaces.add(pair[0]);
		if (closes) spaces.add(outside);
	}
	return parts.map((part, at) => (spaces.has(at) ? ' ' : '') + (prefix.get(at) ?? '') + (isMarker(part) ? '' : part) + (suffix.get(at) ?? '')).join('');
}

/** A script written without spaces, where a word has no end to find. */
const NO_SPACES = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u;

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

/** Whether an address leads nowhere: none, only white space, only an empty
 *  `#` or a script, as a link that a script on its page answers. */
function noAddress(address: string | null): boolean {
	const trimmed = address?.trim() ?? '';
	return !trimmed || /^(?:[a-z][a-z\d+.-]*:\/\/[^#]*)?#$/i.test(trimmed) || /^(?:java|vb)script:/i.test(trimmed.replace(/\s/g, ''));
}

function inlineElement(element: Element, escape: boolean, inBrackets: boolean, touches: Touches, signs: ReadonlySet<string>): string {
	const content = (around = touches) => inline(element.childNodes, escape, inBrackets, around, signs);
	switch (element.localName) {
		case 'br': return '\n';
		case 'q': return `“${content({ start: '“', end: '”', following: touches.following })}”`;
		case 'img': {
			const alt = (element.getAttribute('alt') ?? '').replace(/[ \t\r\n\f]+/g, ' ');
			const src = element.getAttribute('src');
			return `![${escape ? escapeText(alt, true) : alt}](${destination(noAddress(src) ? '' : src!.trim())})`;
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
	// Right after a sign `settle()` still looks at.
	if (isMarker(written.at(-1))) return edge(node, true) === MARK && withoutMarkers(written).endsWith('==') ? MARK : SIGN;
	if (/(?:^|[^\\])(?:\\\\)*\\[!-/:-@[-`{-~]$/.test(written)) return SIGN;
	const link = LINK_END.exec(written);
	const unescaped = link?.[0].replace(/\\([!-/:-@[-`{-~])/g, '$1');
	if (unescaped && !node.textContent!.replace(/[ \t\r\n\f]+/g, ' ').trimEnd().endsWith(unescaped)) return SIGN;
	if (node.nodeType === Node.TEXT_NODE) return written.at(-1)!;
	// A mark or a sign written as text is that text.
	const sign = edge(node, true);
	if (sign === MARK) return written.endsWith('==') ? MARK : written.at(-1)!;
	return sign === SIGN && /[*~`>]$/.test(written) ? SIGN : written.at(-1)!;
}

/** The end of a link: `](address)` or `](<address>)`. */
const LINK_END = /\]\((?:<(?:\\.|[^\\>\n])*>|[^\s()<>]*)\)$/;

const CODE = new Set(['code', 'kbd', 'samp']);

/** A line break, or an element that writes no more than spaces. */
function isBlankElement(element: Element): boolean {
	const writing = 'a[href], img, input, q, code, kbd, samp';
	return element.localName === 'br' || (!element.textContent!.trim() && !element.matches(writing) && !element.querySelector(writing));
}

function inline(nodes: Iterable<Node>, escape: boolean, inBrackets = false, touches: Touches = {}, signs: ReadonlySet<string> = new Set()): string {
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
		// Spaces and line breaks at the edge of bold or a link go outside it, so
		// with only those after it a text ends against what comes after the bold.
		// So does an element with only spaces in it, as `<b> </b>` from a word
		// processor: they go outside it as well.
		const blank = (node: Node) => !writes(node) || (isElement(node) ? isBlankElement(node) : !node.textContent!.trim());
		const wrapStart = touches.wrapStart && all.slice(0, index).every(blank);
		const wrapEnd = touches.wrapEnd && all.slice(index + 1).every(blank);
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
				text = escape ? signed(content, sign, underscore, inBrackets) : mark(content, sign);
			}
		} else if (isElement(node) && CODE.has(node.localName)) {
			// A code span is one line. Code right after code is one span: two would
			// read as one with a run of backticks in it.
			let code = textWithBreaks(node);
			while (all[index + 1] && isElement(all[index + 1]) && CODE.has((all[index + 1] as Element).localName)) code += textWithBreaks(all[index += 1] as Element);
			text = codeSpan(code.replace(/\n/g, ' '));
		} else {
			if (node.nodeType === Node.TEXT_NODE) {
				const collapsed = node.textContent!.replace(/[ \t\r\n\f]+/g, ' ');
				text = escape ? escapeText(collapsed, inBrackets, edges) : collapsed;
			} else if (isElement(node)) text = inlineElement(node, escape, inBrackets, edges, signs);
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

/** The text of a heading Markdown does not have, as bold: what is bold in it
 *  already is part of that, as bold in bold is. */
function bold(element: Element, escape: boolean): string {
	const wrapper = element.ownerDocument.createElement('b');
	wrapper.append(...[...element.childNodes].map((node) => node.cloneNode(true)));
	// Blocks in it are lines of one line: a space between them.
	for (const part of wrapper.querySelectorAll([...BLOCK].join(', '))) {
		part.before(' ');
		part.after(' ');
	}
	return oneLine(settle(inline([wrapper], escape)));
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

/** A cell as one line. A table in it, which Markdown has no way to write, is
 *  the text of its cells. */
/** A copy without bold, for what shows bold of itself: a heading, a header
 *  cell. */
function unbolded(element: Element): Element {
	const copy = element.cloneNode(true) as Element;
	for (const bold of copy.querySelectorAll('b, strong')) bold.replaceWith(...bold.childNodes);
	return copy;
}

function cellText(cell: Element, escape: boolean): string {
	const copy = cell.localName === 'th' ? unbolded(cell) : cell.cloneNode(true) as Element;
	for (const inner of [...copy.querySelectorAll('table')].reverse()) {
		// Its caption is its title, so it goes first.
		const parts = [...inner.querySelectorAll('caption, th, td')].filter((part) => part.closest('table') === inner);
		inner.replaceWith(...parts.flatMap((part) => [' ', ...part.childNodes, ' ']));
	}
	return oneLine(blocks(copy, escape).join(' ')).replace(/\|/g, '\\|');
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
			const language = /\blanguage-([\w+#-]+)/.exec(element.querySelector('code')?.className ?? '')?.[1] ?? '';
			const text = textWithBreaks(element).replace(/\n$/, '');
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
					while (first && isElement(first) && BLOCK.has(first.localName) && !['ul', 'ol', 'dl'].includes(first.localName));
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

/** What writes something of its own, or holds a table, a list or a task. */
const KEPT_ELEMENTS = new Set([...Object.keys(SIGNS), ...CODE, 'br', 'q', 'img', 'input', 'li', 'dt', 'dd', 'summary', 'details',
	'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'colgroup', 'col']);

const BLOCKS = [...BLOCK].join(', ');

/** Bold that draws nothing: the `<b>` Google Docs puts around all it copies,
 *  with a normal weight. */
function isLight(element: Element): boolean {
	if (element.localName !== 'b' && element.localName !== 'strong') return false;
	const weight = (element as HTMLElement).style?.fontWeight;
	return element.id.startsWith('docs-internal-guid') || weight === 'normal' || (Boolean(weight) && Number(weight) <= 400);
}

/** Bold, italic or the like around blocks, which Markdown has no way to write,
 *  goes into them: around the text of each. */
function pushDown(element: Element): void {
	const same = Object.keys(SIGNS).filter((name) => SIGNS[name] === SIGNS[element.localName]).join(', ');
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
			if (isElement(child) && (BLOCK.has(child.localName) || child.querySelector(BLOCKS))) {
				flush();
				if (child.localName !== 'pre') wrapRuns(child);
			} else run.push(child);
		}
		flush();
	};
	wrapRuns(element);
	element.replaceWith(...element.childNodes);
}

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
	for (const light of [...copy.querySelectorAll('b, strong')].filter(isLight)) light.replaceWith(...light.childNodes);
	// What stays one line, with blocks in it: a space between them.
	for (const part of copy.querySelectorAll(`:is(a[href], q, h1, h2, h3, h4, h5, h6) :is(${BLOCKS})`)) {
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
	const aroundBlocks = (element: Element) => SIGNS[element.localName] !== undefined && element.querySelector(BLOCKS) !== null;
	const same = (element: Element) => Object.keys(SIGNS).filter((name) => SIGNS[name] === SIGNS[element.localName]).join(', ');
	for (const element of [...copy.querySelectorAll('*')].reverse()) {
		if (!copy.contains(element)) continue;
		const name = element.localName;
		if (aroundBlocks(element)) {
			pushDown(element);
			continue;
		}
		const outer = SIGNS[name] !== undefined ? element.parentElement?.closest(same(element)) : null;
		const inSame = Boolean(outer && copy.contains(outer) && !aroundBlocks(outer));
		if (!inSame && (BLOCK.has(name) || KEPT_ELEMENTS.has(name) || (name === 'a' && element.hasAttribute('href')))) continue;
		element.replaceWith(...element.childNodes);
	}
	copy.normalize();
	for (const mark of copy.querySelectorAll('mark')) hoist(mark);
	return copy;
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

export interface ToMarkdownOptions {
	/** Escape text without markup too, for a field that reads it as Markdown. */
	escape?: boolean;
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
	return blocks(copy, escape || hasMarkup(copy)).join('\n\n');
}
