import { drawnIn } from './ancestor-walk.js';

interface ScrollPadding {
	top: number;
	bottom: number;
}

const claims = new Map<Element, ScrollPadding>();
let sheet: CSSStyleSheet | null = null;
let rule = '';

/**
 * Keeps an anchor or a focused field clear of the sticky bars while the document
 * scrolls (WCAG 2.4.11). The scroll padding goes on the root element, which the
 * styles of a component cannot reach. More than one host can ask for it; the
 * largest counts. Without specificity, so an app that sets its own wins.
 */
export function setDocumentScrollPadding(host: Element, padding: ScrollPadding): void {
	const claimed = claims.size > 0;
	if (padding.top || padding.bottom) claims.set(host, padding);
	else if (!claims.delete(host)) return;
	if (claimed !== claims.size > 0) watchFocus(!claimed);
	write();
}

function write(): void {
	const all = focusInBar ? [] : [...claims.values()];
	const top = Math.max(0, ...all.map((claim) => claim.top));
	const bottom = Math.max(0, ...all.map((claim) => claim.bottom));
	const next = all.length ? `:where(html) { scroll-padding-top: ${top}px; scroll-padding-bottom: ${bottom}px; }` : '';
	// The page measures often, and a new sheet makes the browser style the
	// whole document again.
	if (next === rule) return;
	rule = next;
	if (!sheet) {
		sheet = new CSSStyleSheet();
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
	}
	sheet.replaceSync(rule);
}

// — Focus in a bar ————————————————————————————————————————————————————————————
//
// A sticky bar lies in the strip the padding keeps clear. The browser takes a
// control in it for hidden, and scrolls the page on focus and on every key,
// while the bar comes along. So the padding steps aside while the focus is there.

let focusInBar = false;
let scrollTop = 0;

function watchFocus(on: boolean): void {
	focusInBar = false;
	scrollTop = window.scrollY;
	const method = on ? 'addEventListener' : 'removeEventListener';
	window[method]('scroll', rememberScroll, { passive: true });
	document[method]('focusin', onFocusIn as EventListener);
	document[method]('focusout', onFocusOut as EventListener);
	document[method]('keydown', onKeydown as EventListener, true);
}

function rememberScroll(): void {
	scrollTop = window.scrollY;
}

function setFocusInBar(value: boolean): void {
	focusInBar = value;
	write();
}

function isInStickyBar(node: Node): boolean {
	for (const around of drawnIn(node)) {
		if (around instanceof Element && getComputedStyle(around).position === 'sticky') return true;
	}
	return false;
}

function onFocusIn(event: FocusEvent): void {
	const inBar = isInStickyBar(event.composedPath()[0] as Node);
	setFocusInBar(inBar);
	if (!inBar) return;
	// The browser scrolled before this event, and the scroll event is still to
	// come. At the very start or end, the app itself scrolled there.
	const end = document.documentElement.scrollHeight - window.innerHeight;
	if (window.scrollY > 0 && window.scrollY < end - 1) window.scrollTo({ top: scrollTop, behavior: 'instant' });
}

/** Before the browser scrolls to what gets the focus next. */
function onFocusOut(event: FocusEvent): void {
	const next = event.relatedTarget as Node | null;
	if (!next || !isInStickyBar(next)) setFocusInBar(false);
}

/** Tab can leave the bar, and then the padding has to be there already. */
function onKeydown(event: KeyboardEvent): void {
	if (event.key === 'Tab') setFocusInBar(false);
}
