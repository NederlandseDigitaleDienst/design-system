interface ScrollPadding {
	top: number;
	bottom: number;
}

const claims = new Map<Element, ScrollPadding>();
let sheet: CSSStyleSheet | null = null;

/**
 * Keeps an anchor or a focused field clear of the sticky bars while the document
 * scrolls (WCAG 2.4.11). The scroll padding goes on the root element, which the
 * styles of a component cannot reach. More than one host can ask for it; the
 * largest counts. Without specificity, so an app that sets its own wins.
 */
export function setDocumentScrollPadding(host: Element, padding: ScrollPadding): void {
	if (padding.top || padding.bottom) claims.set(host, padding);
	else if (!claims.delete(host)) return;
	const all = [...claims.values()];
	const top = Math.max(0, ...all.map((claim) => claim.top));
	const bottom = Math.max(0, ...all.map((claim) => claim.bottom));
	if (!sheet) {
		sheet = new CSSStyleSheet();
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
	}
	sheet.replaceSync(claims.size ? `:where(html) { scroll-padding-top: ${top}px; scroll-padding-bottom: ${bottom}px; }` : '');
}
