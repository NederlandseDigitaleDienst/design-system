/**
 * The search over every page of the documentation. The pages
 * come from search.json, which the generator writes, and are fetched when the
 * search first opens. A result is a link: navigate.ts takes it from there, and
 * on the landing page the browser does.
 */

import type { NLDDSearch } from '../../src/components/navigation/search/search.js';
import { findPages, type SearchPage } from './search-match.js';

/** More of one section than this pushes the next section out of sight. */
const MAX_PER_SECTION = 8;

const SEARCH_SELECTOR = 'nldd-search[data-site-search-all]';

let pages: Promise<SearchPage[]> | null = null;

function loadPages(): Promise<SearchPage[]> {
	pages ??= fetch(`${import.meta.env.BASE_URL}search.json`)
		.then((response) => {
			if (!response.ok) throw new Error(`search.json: ${response.status}`);
			return response.json() as Promise<SearchPage[]>;
		})
		.catch((error: unknown) => {
			// The next time it opens is another try.
			pages = null;
			throw error;
		});
	return pages;
}

function row(page: SearchPage): HTMLElement {
	const item = document.createElement('nldd-list-item');
	item.setAttribute('href', page.href);
	const text = document.createElement('nldd-text-cell');
	text.setAttribute('text', page.name);
	item.append(text);
	return item;
}

function show(search: NLDDSearch, found: SearchPage[]): void {
	for (const group of search.querySelectorAll<HTMLElement>('[data-site-results]')) {
		const inSection = found.filter((page) => page.section === group.dataset.siteResults).slice(0, MAX_PER_SECTION);
		group.querySelector('nldd-list')?.replaceChildren(...inSection.map(row));
		group.hidden = inSection.length === 0;
	}
}

/**
 * "/" or Cmd/Ctrl+K opens the search over every page, as in GitHub and most
 * documentation sites. "/" only when you are not typing.
 */
function wireSearchShortcut(): void {
	document.addEventListener('keydown', (event) => {
		const command = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k';
		const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
		if (event.defaultPrevented || (!command && !slash)) return;
		if (slash) {
			const target = event.composedPath()[0];
			if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'))) return;
		}
		if (document.querySelector('nldd-search[open]')) return;
		// One per toolbar: the one whose toolbar is on screen.
		const search = [...document.querySelectorAll<NLDDSearch>(SEARCH_SELECTOR)].find(
			(candidate) => candidate.querySelector('[slot="trigger"]')?.checkVisibility() ?? true,
		);
		if (!search) return;
		event.preventDefault();
		search.show();
	});
}

/** The button in the bar of the landing page stands in a menu bar, so not in the search. */
function wireSearchButton(): void {
	const button = document.querySelector<HTMLElement>('[data-site-search-open]');
	button?.addEventListener('click', () => {
		// Safari does not focus a clicked button, and the focus goes back to it.
		if (!button.matches(':focus-within')) button.focus();
		document.querySelector<NLDDSearch>(SEARCH_SELECTOR)?.show();
	});
}

export function wireSearch(): void {
	wireSearchShortcut();
	wireSearchButton();
	for (const search of document.querySelectorAll<NLDDSearch>(SEARCH_SELECTOR)) {
		const update = async () => {
			const query = search.value;
			if (!query.trim()) {
				// Fetches ahead, without a loading state that comes and goes.
				loadPages().catch(() => {});
				show(search, []);
				search.loading = false;
				return;
			}
			search.loading = true;
			const found = await loadPages().then((all) => findPages(all, query), () => []);
			// Something else was typed in the meantime.
			if (query !== search.value) return;
			show(search, found);
			search.loading = false;
		};
		search.addEventListener('open', (event) => {
			if (event.target === search) void update();
		});
		search.addEventListener('input', (event) => {
			if (event.target === search) void update();
		});
	}
}
