/* Cutting a text short in the middle: the start gives way, and the end stays in
 * view, the last characters and a part that has to stay whole, such as the
 * extension of a file. The end tells texts apart ("Screenshot … 15.42.11.png",
 * "Aanvraag … A-1042").
 *
 * CSS does the cutting where it can: `splitForTruncation` gives it a start to
 * cut and an end to keep, which costs nothing and follows any width.
 * `truncateMiddleToFit` makes the same cut by measuring, for where CSS cannot,
 * such as a text on more than one line. */

const ELLIPSIS = '…';

/** Characters kept in view before `end`. */
const END_LENGTH = 8;

/** By what reads as one character: an emoji or a letter with a separate accent,
 *  as a file name from a Mac can have, is more than one in a string. */
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function charactersOf(text: string): string[] {
	return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

/** `end` when the text ends in it, otherwise nothing. */
function endOf(text: string, end: string): string {
	return end && text.endsWith(end) ? end : '';
}

/** Where the characters that stay begin. A space goes with the start, so it does
 *  not show beside the ellipsis. */
function tailIndex(base: string[]): number {
	let cut = Math.max(0, base.length - END_LENGTH);
	while (cut < base.length && base[cut] === ' ') cut += 1;
	return cut;
}

/** The split for CSS: a start that is cut short when it does not fit, and an
 *  end, the last characters and `end`, that stays. */
export function splitForTruncation(text: string, end = ''): [string, string] {
	const kept = endOf(text, end);
	const base = charactersOf(text.slice(0, text.length - kept.length));
	const cut = tailIndex(base);
	return [base.slice(0, cut).join(''), base.slice(cut).join('') + kept];
}

/** `kept` characters of `base` around an ellipsis: the start shortened first,
 *  and only when it is gone, the characters at the end. */
function compose(base: string[], end: string, kept: number): string {
	const cut = tailIndex(base);
	const tailLength = base.length - cut;
	if (kept >= tailLength) return `${base.slice(0, kept - tailLength).join('').trimEnd()}${ELLIPSIS}${base.slice(cut).join('')}${end}`;
	return `${ELLIPSIS}${base.slice(base.length - kept).join('').trimStart()}${end}`;
}

/**
 * The text as it fits where `fits` says: whole when it fits, otherwise cut as
 * `splitForTruncation` lets CSS cut it, with the start shortened and the end in
 * view.
 */
export function truncateMiddleToFit(
	text: string,
	fits: (text: string) => boolean,
	{ end = '' }: { end?: string } = {},
): { text: string; truncated: boolean } {
	if (fits(text)) return { text, truncated: false };
	const kept = endOf(text, end);
	const base = charactersOf(text.slice(0, text.length - kept.length));
	let low = 0;
	let high = base.length - 1;
	while (low < high) {
		const mid = Math.ceil((low + high) / 2);
		if (fits(compose(base, kept, mid))) low = mid;
		else high = mid - 1;
	}
	return { text: compose(base, kept, low), truncated: true };
}
