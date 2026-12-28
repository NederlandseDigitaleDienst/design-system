import { html, type TemplateResult } from 'lit';

/**
 * Renders text with `**bold**` markdown segments as `<b>` elements.
 * Returns the original string when no markers are present (cheap path).
 */
export function renderBold(text: string | null): TemplateResult | string {
	// null when a label attribute is removed.
	if (!text?.includes('**')) return text ?? '';
	const parts = text.split(/\*\*(.+?)\*\*/g);
	return html`${parts.map((part, i) => i % 2 === 1 ? html`<b>${part}</b>` : part)}`;
}

/** The text of `**bold**` markdown without its markers, for an accessible name. */
export function stripBold(text: string | null): string {
	return text?.replace(/\*\*(.+?)\*\*/g, '$1') ?? '';
}
