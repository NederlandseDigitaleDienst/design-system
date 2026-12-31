/**
 * The pages last chosen in the search, for when the field is still empty. They
 * stay in this browser, and the button beside the title forgets them.
 */

import type { SearchPage } from './search-match.js';

export type RecentPage = Pick<SearchPage, 'section' | 'name' | 'href' | 'icon'>;

const KEY = 'nldd-site-recent-pages';
const MAX_PAGES = 5;

/** The latest first. */
export function recentPages(): RecentPage[] {
	// Storage can be unavailable, or hold something else.
	try {
		const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(kept) ? kept.filter((page) => page?.name && page.href && page.section) : [];
	} catch {
		return [];
	}
}

function keep(pages: RecentPage[]): void {
	try {
		if (pages.length) localStorage.setItem(KEY, JSON.stringify(pages));
		else localStorage.removeItem(KEY);
	} catch {
		// The search works without them.
	}
}

export function rememberPage({ section, name, href, icon }: RecentPage): void {
	keep([{ section, name, href, icon }, ...recentPages().filter((page) => page.href !== href)].slice(0, MAX_PAGES));
}

export function forgetPages(): void {
	keep([]);
}

/**
 * Brings the kept pages up to date with the site: one it no longer has goes,
 * and another name or icon shows. Says whether anything changed.
 */
export function refreshPages(all: RecentPage[]): boolean {
	const known = new Map(all.map((page) => [page.href, page]));
	const recent = recentPages();
	const fresh = recent.flatMap(({ href }) => {
		const page = known.get(href);
		return page ? [{ section: page.section, name: page.name, href, icon: page.icon }] : [];
	});
	if (JSON.stringify(fresh) === JSON.stringify(recent)) return false;
	keep(fresh);
	return true;
}
