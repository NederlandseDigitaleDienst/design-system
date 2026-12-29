import { drawnIn } from './ancestor-walk.js';
import { deepActiveElement } from './focus-deep-active-element.js';

interface ScrollPadding {
	top: number;
	bottom: number;
}

const claims = new Map<Element, ScrollPadding>();
let active = false;
let linkTimer: ReturnType<typeof setTimeout> | undefined;
let rule: CSSStyleRule | null = null;

/**
 * Keeps what you reach with Tab, or with a link to a place in the page, clear of
 * the sticky bars while the document scrolls (WCAG 2.4.11). The scroll padding
 * goes on the root element, which the styles of a component cannot reach. More
 * than one host can ask for it; the largest counts. Without specificity, so an
 * app that sets its own wins.
 *
 * It is there only at those two moments. A bar lies in the strip it keeps clear,
 * so with it the browser takes a field in a bar for hidden, and scrolls the page
 * when that gets focus and on every key.
 */
export function setDocumentScrollPadding(host: Element, padding: ScrollPadding): void {
	const watched = claims.size > 0;
	if (padding.top || padding.bottom) claims.set(host, padding);
	else if (!claims.delete(host)) return;
	if (watched !== claims.size > 0) watch(!watched);
	write();
}

function write(): void {
	if (!rule) {
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(':where(html) {}');
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
		rule = sheet.cssRules[0] as CSSStyleRule;
	}
	const all = active ? [...claims.values()] : [];
	const set = (property: string, side: keyof ScrollPadding): void => {
		const value = all.length ? `${Math.max(...all.map((claim) => claim[side]))}px` : '';
		if (rule!.style.getPropertyValue(property) !== value) rule!.style.setProperty(property, value);
	};
	set('scroll-padding-top', 'top');
	set('scroll-padding-bottom', 'bottom');
}

function setActive(value: boolean): void {
	clearTimeout(linkTimer);
	active = value;
	write();
}

function watch(on: boolean): void {
	// The page can load at the place in its address.
	setActive(on && location.hash !== '' && document.readyState !== 'complete');
	const method = on ? 'addEventListener' : 'removeEventListener';
	window[method]('keydown', onKeydown as EventListener, true);
	window[method]('pointerdown', onPointerdown, true);
	window[method]('click', onClick as EventListener, true);
	window[method]('scrollend', onScrollEnd);
}

function onKeydown(event: KeyboardEvent): void {
	setActive(event.key === 'Tab');
	if (event.key !== 'Tab') return;
	// The browser moves the focus and scrolls right after this event.
	const from = window.scrollY;
	setTimeout(() => {
		setActive(false);
		undoScrollToBar(from);
	});
}

function onPointerdown(): void {
	setActive(false);
}

/** How long a router can take to scroll to the place a link leads to. */
const LINK_SCROLL_WITHIN_MS = 1000;

/** Stays until the page has scrolled, or the next key or press. A place that is
 *  in view already gives no scroll to wait for. */
function onClick(event: MouseEvent): void {
	const link = event.composedPath().find((el): el is HTMLAnchorElement => el instanceof HTMLAnchorElement);
	if (link?.hash && link.href.split('#')[0] === location.href.split('#')[0]) {
		setActive(true);
		linkTimer = setTimeout(() => setActive(false), LINK_SCROLL_WITHIN_MS);
	}
}

/** While the page loads, the browser can scroll to the place more than once. */
function onScrollEnd(): void {
	if (document.readyState === 'complete') setActive(false);
}

/** Tab to a control in a bar that was in view already scrolls for nothing. */
function undoScrollToBar(from: number): void {
	const focused = deepActiveElement();
	const to = window.scrollY;
	if (to === from || !focused || !isInStickyBar(focused)) return;
	window.scrollTo({ top: from, behavior: 'instant' });
	const { top, bottom } = focused.getBoundingClientRect();
	// A sticky bar that was not stuck there yet, such as a toolbar further down.
	if (top < 0 || bottom > window.innerHeight) window.scrollTo({ top: to, behavior: 'instant' });
}

function isInStickyBar(node: Node): boolean {
	for (const around of drawnIn(node)) {
		if (around instanceof Element && getComputedStyle(around).position === 'sticky') return true;
	}
	return false;
}
