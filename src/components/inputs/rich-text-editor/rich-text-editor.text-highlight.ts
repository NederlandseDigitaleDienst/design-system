import type { MarkdownConfig } from '@lezer/markdown';

/* `==text==` marks text, as a highlighter does on paper (#528). Not CommonMark
 * or GFM, but the form markdown-it-mark, Obsidian, Typora and Pandoc's `mark`
 * extension read, and it renders to `<mark>`. It parses the way `_` emphasis
 * does: two characters that open and close by the same flanking rules, and
 * never inside a word, so `a == b` and `a==b` stay text. */

const PUNCTUATION = /[\p{S}\p{P}]/u;
const EQUALS = 61;
const TextHighlightDelim = { resolve: 'TextHighlight', mark: 'TextHighlightMark' };

export const TextHighlight: MarkdownConfig = {
	defineNodes: ['TextHighlight', 'TextHighlightMark'],
	parseInline: [{
		name: 'TextHighlight',
		parse(cx, next, pos) {
			// Exactly two: not the last two of `===`, nor the first two.
			if (next !== EQUALS || cx.char(pos + 1) !== EQUALS || cx.char(pos + 2) === EQUALS || cx.char(pos - 1) === EQUALS) return -1;
			const before = cx.slice(pos - 1, pos);
			const after = cx.slice(pos + 2, pos + 3);
			const sBefore = /\s|^$/.test(before);
			const sAfter = /\s|^$/.test(after);
			const pBefore = PUNCTUATION.test(before);
			const pAfter = PUNCTUATION.test(after);
			const leftFlanking = !sAfter && (!pAfter || sBefore || pBefore);
			const rightFlanking = !sBefore && (!pBefore || sAfter || pAfter);
			return cx.addDelimiter(
				TextHighlightDelim,
				pos,
				pos + 2,
				leftFlanking && (!rightFlanking || pBefore),
				rightFlanking && (!leftFlanking || pAfter),
			);
		},
		after: 'Emphasis',
	}],
};
