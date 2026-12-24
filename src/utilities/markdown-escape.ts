/** What the Markdown has right before and after a text: a character, `SIGN`
 *  or `MARK`, or nothing at the edge of a block. And the text that follows it
 *  further on, where a bracket can close. With `wrapStart` or `wrapEnd` that
 *  sign is of an element around the text, which spaces at its edge go outside. */
export type Touches = { start?: string; end?: string; following?: string; wrapStart?: boolean; wrapEnd?: boolean };
/** Stands for a sign of markup, or an element whose text is not known there. */
export const SIGN = '\0';
/** Stands for the `==` of a mark. */
export const MARK = '\u0001';


// # Escaping

/** A backslash before what would read as markup, and before nothing else: a
 *  name like `aantal_dagen` or a sum like `2 * 3` stays as it is, and so does
 *  an ampersand that starts no entity (`&nbsp;`). A backslash at the end gets
 *  one too, as what comes after it is not known here: a mark, or a line break
 *  that it would take away. In the text of a link or an image a bracket of
 *  either kind would end or start it, so there every bracket gets one. A web
 *  address goes between angle brackets, where a renderer reads no signs in it
 *  and it ends where they do: `<https://x.nl/a_b>`. A `www.` address shows
 *  with `http://` then. */
export function escapeMarkdown(text: string, inBrackets = false, touches: Touches = {}): string {
	if (inBrackets) return escapeText(text, true, touches);
	// Link by link, from the start: one call per link would go as deep as a
	// pasted list of links is long.
	let out = '';
	let from = 0;
	let around = touches;
	let typed: RegExpExecArray | null | undefined;
	for (;;) {
		const rest = text.slice(from);
		// What shows as `<info@x.nl>` or `<https://x.nl>` becomes the link it is
		// when typed. A renderer reads no signs in it.
		if (typed === undefined || (typed && typed.index < from)) {
			AUTOLINKS.lastIndex = from;
			typed = AUTOLINKS.exec(text);
		}
		const first = firstAddressIn(rest, around);
		let at: number;
		let written: string;
		let length: number;
		let following: string;
		if (typed && (!first || typed.index - from <= first.index)) {
			at = typed.index - from;
			written = typed[0];
			length = typed[0].length;
			following = rest.slice(at) + (around.following ?? '');
		} else {
			// A backslash its end comes to after a bracket goes stays text.
			const link = first && kept(first[0]).replace(/\\+$/, '');
			if (!first || !link) return out + escapeText(rest, false, around);
			at = first.index;
			written = `<${link.startsWith('www.') ? `http://${link}` : link}>`;
			length = link.length;
			following = `<${rest.slice(at)}${around.following ?? ''}`;
		}
		out += escapeText(rest.slice(0, at), false, { ...around, end: '<', following }) + written;
		from += at + length;
		around = { ...around, start: SIGN };
	}
}

/** The escaping of `escapeMarkdown` in a text without links. */
function escapeText(text: string, inBrackets: boolean, touches: Touches): string {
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


// # Addresses

/** A web address without markup of its own, where a renderer starts a link:
 *  as marked does, `http` not after a letter and `www.` in small letters only
 *  after a space or `*_~(`, or after a sign that gets a backslash (`<`, a
 *  backtick, a `[` before an address), which ends a run of text. Without a
 *  backslash at its end: one before a sign right after it would go along. */
const ADDRESS = /(?:(?<![a-zA-Z])(?:[hH][tT][tT][pP][sS]?|[fF][tT][pP]):\/\/|(?<![^\s*_~(<`[])www\.)[a-zA-Z0-9-](?:[^\s<>]*[^\s<>\\])?/g;

/** An address between angle brackets, which a renderer makes a link of. Global,
 *  to search on from where the last one ended. */
const AUTOLINKS = /<(?:(?:[hH][tT][tT][pP][sS]?|[fF][tT][pP]):\/\/[^\s<>]+|[mM][aA][iI][lL][tT][oO]:[^\s<>]+|[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/g;

/** The first address in a text. One at its start goes by the Markdown written
 *  before the text: after a sign of markup or a backslash a renderer starts
 *  one in any case, and after a character as it does inside a text. Stops
 *  there: the text after it is searched again from that address on. */
function firstAddressIn(text: string, touches: Touches): RegExpExecArray | undefined {
	const before = touches.start;
	for (const match of text.matchAll(ADDRESS)) {
		const { 0: address, index } = match;
		if (index > 0 || before === undefined || before === SIGN || before === MARK
			|| (address.startsWith('www.') ? /[\s*_~(]/.test(before) : !/[a-zA-Z]/.test(before))) return match;
	}
	return undefined;
}

/** What a renderer keeps of an address, without the signs at its end. A
 *  closing quote, backtick or bracket at its end goes too: `‘https://x.nl’`
 *  links to `https://x.nl`. A bracket only when it does not close. */
const LINKED = /(?:[^?!.,:;*_'"~()[\]{}&`’”»…]+|\([^)]*\)|\[[^\]]*\]|\{[^}]*\}|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)\]}`’”»…]+(?!$)|[[{](?!$))+/;

/** The part of an address a renderer makes a link of, as marked does it. */
function kept(address: string): string {
	let before;
	do {
		before = address;
		address = LINKED.exec(address)?.[0] ?? '';
	} while (before !== address);
	return address;
}


// # Lines

/** A line that would be a link reference definition, `[1]: https://…`,
 *  which a renderer takes out of the text. What else Markdown does with the
 *  start of a line, a list, a heading, a quote or a rule, it does: the text
 *  stays readable. */
export function escapeLine(line: string): string {
	return /^\[(?:\\.|[^\\\]])+\]:(?:[ \t]*\S+(?:[ \t]+(?:"[^"]*"|'[^']*'|\([^)]*\)))?)?[ \t]*$/.test(line) ? `\\${line}` : line;
}


// # Signs around a text

/** `start` and `end` go against the words: `** tekst**` is not bold. */
export function around(text: string, start: string, end = start): string {
	const words = text.trim();
	return words ? text.replace(words, () => `${start}${words}${end}`) : text;
}

/** Inline markup ends with its paragraph, so with an empty line in the text
 *  `sign` goes around each paragraph. */
export function aroundEachParagraph(text: string, sign: string): string {
	return eachParagraph(text, (part) => around(part, sign));
}

/** `change` on each paragraph of `text` with words in it, the empty lines
 *  between them kept. Inline markup ends with its paragraph. */
function eachParagraph(text: string, change: (paragraph: string) => string): string {
	return text.split(/(\n{2,})/).map((part) => (part.trim() ? change(part) : part)).join('');
}

/** Marks a sign of markup, for `settle()`: right before the sign it opens with
 *  or right after the one it closes with, by the kind of sign. */
const OPENS = { star: '\u0002', tilde: '\u0004', always: '\u0006' } as const;
const CLOSES = { star: '\u0003', tilde: '\u0005', always: '\u0007' } as const;
export const isMarker = (part?: string) => part !== undefined && part.length === 1 && part >= '\u0002' && part <= '\u0007';
export const withoutMarkers = (text: string) => [...text].filter((part) => !isMarker(part)).join('');
type Kind = keyof typeof OPENS;

/** An e-mail address a renderer makes a link of, as marked does, at the start of a text. */
const EMAIL_START = /^[A-Za-z0-9._+-]+@[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+/;

/**
 * Bold, italic, struck or marked text, with its signs marked for `settle()`.
 * With `underscore`, bold or italic is written with `_`. Inline markup ends
 * with its paragraph, so with an empty line in the text the signs go around
 * each paragraph.
 */
export function signed(text: string, sign: string, underscore = false, inBrackets = false): string {
	if (/\n{2,}/.test(text)) return eachParagraph(text, (part) => signed(part, sign, underscore, inBrackets));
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


// # Settling

/** Whether a character counts as neither a space nor punctuation, where a
 *  renderer decides whether a sign of markup opens or closes. */
const isWordLike = (character?: string) => character !== undefined && character !== '' && !/^[\s\p{P}\p{S}]/u.test(character);

/** A script written without spaces, where a word has no end to find. */
const NO_SPACES = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u;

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
export function settle(text: string): string {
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
	// By where they open, as searching every pair for each would take seconds in
	// a long text.
	const opening = new Map(pairs.map((pair) => [pair[0], pair]));
	const joined = new Set<[number, number, Kind]>();
	const opensAt = (at: number) => {
		const other = opening.get(at);
		return other && parts[other[0] + 1] !== '' ? other : undefined;
	};
	for (const one of pairs) {
		const sign = parts[one[0] + 1];
		if (sign === '' || joined.has(one)) continue;
		const { length } = look(one);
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
		opening.delete(two[0]);
		joined.add(two);
	}
	for (const pair of pairs) {
		if (joined.has(pair)) continue;
		if (!extended.has(pair) && parts[pair[0] + 1] === '') continue;
		const { after: outside, opens, closes } = extended.get(pair) ?? look(pair);
		if (opens) spaces.add(pair[0]);
		if (closes) spaces.add(outside);
	}
	return parts.map((part, at) => (spaces.has(at) ? ' ' : '') + (prefix.get(at) ?? '') + (isMarker(part) ? '' : part) + (suffix.get(at) ?? '')).join('');
}
