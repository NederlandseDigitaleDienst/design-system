import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

/* The mask takes a hairline off every edge in dark mode (see icon.styles.ts).
   Its ids are safe to repeat: each icon has a shadow root of its own. */
const GLYPH_START = `<mask class="icon__edge-mask" id="edge-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96"><rect width="96" height="96" fill="#fff"/><use class="icon__edge" href="#glyph"/></mask><g mask="url(#edge-mask)"><g id="glyph">`;
const GLYPH_END = '</g></g>';

function withEdgeMask(iconSvg: string): string {
	const start = iconSvg.indexOf('>') + 1;
	const end = iconSvg.lastIndexOf('</svg>');
	return iconSvg.slice(0, start) + GLYPH_START + iconSvg.slice(start, end) + GLYPH_END + iconSvg.slice(end);
}

export function template(iconSvg: string | null) {
	if (!iconSvg) {
		return html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"></svg>`;
	}

	return html`${unsafeHTML(withEdgeMask(iconSvg))}`;
}
