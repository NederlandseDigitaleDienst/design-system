import { html, nothing, type TemplateResult } from 'lit';
import { renderBold } from './markdown-bold.js';
import { findFolded } from './text-fold.js';

export type QueryMarkMode = 'match' | 'predictive';

/**
 * Renders text with the query (or its complement) wrapped in `<b>`, based on `mode`.
 *
 * - `mode: 'match'` bolds the typed query — useful in long texts where the user
 *   wants to spot the search term quickly (search-result highlighting).
 * - `mode: 'predictive'` bolds all non-matched segments. Named for the ARIA APG
 *   combobox pattern where the query is a prefix, so the non-matched tail
 *   reads as a predictive completion.
 *
 * Uses `<b>` (not `<mark>`) deliberately: `<mark>` triggers a screen-reader
 * "highlight start/end" announcement AND a yellow background by default. We
 * want neither the yellow background (visually disruptive in cell contexts)
 * nor the cherry-picked SR-only semantics without the matching visual. `<b>`
 * gives consistent presentation for sighted and AT users.
 *
 * The match is a substring, whatever its case or accents. If the query is empty or does not
 * appear in the text, the text is returned as-is (falls back to `renderBold`
 * so existing `**bold**` syntax still renders).
 */
export function renderQueryMark(
	text: string,
	query: string,
	mode: QueryMarkMode = 'predictive',
): TemplateResult | string | typeof nothing {
	if (!text) return nothing;
	const q = query.trim();
	if (!q) return renderBold(text);

	const found = findFolded(text, q);
	if (found.length === 0) return renderBold(text);

	const segments: Array<{ text: string; bold: boolean }> = [];
	let cursor = 0;
	for (const [start, end] of found) {
		if (start > cursor) segments.push({ text: text.slice(cursor, start), bold: mode === 'predictive' });
		segments.push({ text: text.slice(start, end), bold: mode === 'match' });
		cursor = end;
	}
	if (cursor < text.length) segments.push({ text: text.slice(cursor), bold: mode === 'predictive' });

	return html`${segments.map(s => s.bold ? html`<b>${s.text}</b>` : s.text)}`;
}
