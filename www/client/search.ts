/**
 * The search over every page of the documentation, and every icon. The pages
 * come from search.json, which the generator writes, and are fetched when the
 * search first opens. A result is a link: navigate.ts takes it from there, and
 * on the landing page the browser does.
 */

import type { NLDDSearch } from '../../src/components/navigation/search/search.js';
import type { NLDDListItem } from '../../src/components/lists-and-tables/list-item/list-item.js';
import { focusTitle } from './focus-title.js';
import { findPages, type SearchPage } from './search-match.js';
import { forgetPages, recentPages, refreshPages, rememberPage, type RecentPage } from './search-recent.js';

/** The best come first, so past this another word finds it sooner. */
const MAX_RESULTS = 40;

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

/** The page a row leads to. */
const pageOf = new WeakMap<Element, RecentPage>();

function row(page: RecentPage & Pick<SearchPage, 'aliases'>): HTMLElement {
	const item = document.createElement('nldd-list-item');
	item.setAttribute('href', page.href);
	if (page.icon) {
		const icon = document.createElement('nldd-icon-cell');
		icon.setAttribute('icon', page.icon);
		const space = document.createElement('nldd-spacer-cell');
		space.setAttribute('size', '8');
		item.append(icon, space);
	}
	const text = document.createElement('nldd-text-cell');
	// The aliases say why it was found: "search" is one of the magnifier.
	text.setAttribute('text', page.aliases?.length ? `${page.name} (${page.aliases.join(', ')})` : page.name);
	const section = document.createElement('nldd-text-cell');
	section.setAttribute('text', page.section);
	section.setAttribute('width', 'fit-content');
	section.setAttribute('horizontal-alignment', 'right');
	section.setAttribute('color', 'secondary');
	item.append(text, section);
	pageOf.set(item, page);
	return item;
}

function fill(search: NLDDSearch, selector: string, pages: RecentPage[]): void {
	const group = search.querySelector<HTMLElement>(selector);
	if (!group) return;
	group.querySelector('nldd-list')?.replaceChildren(...pages.map(row));
	group.hidden = pages.length === 0;
}

const show = (search: NLDDSearch, found: SearchPage[]) => fill(search, '[data-site-results]', found.slice(0, MAX_RESULTS));

/** Without the pages there is nothing to say about what matches. */
function showFailure(search: NLDDSearch, failed: boolean): void {
	search.querySelector('[data-site-search-failed]')?.remove();
	if (!failed) return;
	const message = document.createElement('nldd-inline-dialog');
	message.slot = 'empty';
	message.dataset.siteSearchFailed = '';
	message.setAttribute('variant', 'alert');
	message.setAttribute('text', 'Zoeken lukt nu niet');
	message.setAttribute('supporting-text', 'Controleer je verbinding en probeer het opnieuw.');
	search.append(message);
}

/** The search shows these only while the field is empty. */
const showRecent = (search: NLDDSearch, pages: RecentPage[]) => fill(search, '[data-site-recent]', pages);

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
				show(search, []);
				showRecent(search, recentPages());
				// Fetches ahead, without a loading state that comes and goes.
				loadPages().then((all) => {
					if (refreshPages(all)) showRecent(search, recentPages());
				}, () => {});
				search.loading = false;
				return;
			}
			search.loading = true;
			let failed = false;
			const found = await loadPages().then((all) => findPages(all, query), () => {
				failed = true;
				return [];
			});
			// Something else was typed in the meantime.
			if (query !== search.value) return;
			showFailure(search, failed);
			show(search, found);
			search.loading = false;
		};
		let hasChosen = false;
		let arrived: Element | null = null;
		const choose = (page: RecentPage) => {
			rememberPage(page);
			hasChosen = true;
			arrived = null;
		};
		document.addEventListener('site-navigate', (event) => {
			arrived = (event as CustomEvent<{ main: Element }>).detail.main;
		});
		search.addEventListener('open', (event) => {
			if (event.target === search) void update();
		});
		search.addEventListener('input', (event) => {
			if (event.target === search) void update();
		});
		search.addEventListener('choose', (event) => {
			const page = pageOf.get((event as CustomEvent<{ item: NLDDListItem }>).detail.item);
			if (page) choose(page);
		});
		// The next search starts with the pages last chosen, not with what was found.
		search.addEventListener('close', (event) => {
			if (event.target !== search || !hasChosen) return;
			hasChosen = false;
			search.value = '';
			// The sheet of a phone slides out for longer than a page takes to
			// arrive, and until then the title could not get the focus.
			if (arrived) focusTitle(arrived);
		});
		// These are links in a plain list, so the search does not hear of a choice.
		search.querySelector('[data-site-recent] nldd-list')?.addEventListener('click', (event) => {
			const { metaKey, ctrlKey, shiftKey, altKey } = event as MouseEvent;
			const page = pageOf.get((event.target as Element).closest('nldd-list-item')!);
			if (!page || metaKey || ctrlKey || shiftKey || altKey) return;
			choose(page);
			search.hide();
		});
		search.querySelector('[data-site-forget]')?.addEventListener('click', () => {
			forgetPages();
			showRecent(search, []);
			search.focus();
		});
	}
}
