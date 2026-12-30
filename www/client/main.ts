/**
 * What every page of the site runs: the stage, and the few things that belong
 * to the site itself. The components are not loaded here. Each page has an
 * entry of its own that loads the ones its markup uses, so a page does not
 * wait for the hundred components it does not show.
 */

import './autoload.js';
import { chooseScheme, chooseTheme, chosenScheme, chosenTheme, showTheme } from './theme.js';
import './stage.js';
import './navigate.js';
import { fragmentId } from './fragment.js';

/**
 * A title bar with a back button and no link goes back to the sections, which
 * have no page of their own. Main empties, or the list of a section goes away,
 * and the split view shows the pane before it.
 */
function wireBack(): void {
	const view = document.querySelector('nldd-navigation-split-view');
	view?.addEventListener('back', (event) => {
		const pane = (event.target as Element).closest('nldd-navigation-split-view > [slot]');
		if (pane?.getAttribute('slot') === 'secondary-sidebar') pane.remove();
		else pane?.setAttribute('empty', '');
	});
}

/**
 * The way back to the landing page: in the toolbar where the view is wide
 * enough for both sidebars beside main, in the title bar of the sections
 * otherwise, as on a phone. It goes by that width and not by the panes on the
 * screen, so it stays put from page to page at the same width, whether a page
 * has a second sidebar or not.
 */
function wireHome(): void {
	const view = document.querySelector('nldd-navigation-split-view');
	if (!view) return;
	const style = getComputedStyle(view);
	const minWidth = (pane: string) => parseFloat(style.getPropertyValue(`--_navigation-split-view-${pane}-min-width`));
	const update = () => {
		const wide = minWidth('primary-sidebar') + minWidth('secondary-sidebar') + minWidth('main');
		view.toggleAttribute('data-site-wide', view.getBoundingClientRect().width >= wide);
	};
	new ResizeObserver(update).observe(view);
	update();
}

/**
 * Below the width where the sidebar is a sheet, a button opens it. The button
 * says whether the sheet is open, as the article page pattern has it.
 */
function wireSidebar(root: ParentNode = document): void {
	for (const trigger of root.querySelectorAll<HTMLElement & { expanded: boolean }>('[data-site-sidebar]')) {
		const section = trigger.closest('nldd-sidebar-section') as (HTMLElement & { show(): void }) | null;
		if (!section) continue;
		trigger.addEventListener('click', () => section.show());
		section.addEventListener('open', () => {
			trigger.expanded = true;
		});
		section.addEventListener('close', () => {
			trigger.expanded = false;
		});
	}
}

/**
 * A row with `data-site-sheet` opens the sheet with that id, as in the pattern
 * for reading in a sheet: the groups of rules on the page about the linter.
 * Listened for on the document, so it works on a page that came in with a
 * page change.
 */
function wireSheets(): void {
	document.addEventListener('click', (event) => {
		const row = (event.target as Element).closest?.('[data-site-sheet]');
		const sheet = row && document.getElementById(row.getAttribute('data-site-sheet')!);
		(sheet as (HTMLElement & { show(): void }) | null)?.show();
	});
}

/**
 * A typed word and its singular, so a plural finds what is named in the
 * singular: "toggles" finds the toggle button, "velden" a field, "knoppen" a
 * button. Only for words long enough to keep their meaning.
 */
function stems(word: string): string[] {
	if (word.length < 5) return [word];
	return [word, word.replace(/s$/, ''), word.replace(/([^aeiou])\1en$/, '$1').replace(/en$/, '')];
}

/**
 * The field above the components or the patterns shortens the list as you
 * type: a row stays when every word typed is in its name, its tag, its group
 * or its keywords, and a group goes when none of its rows is left. Listened for on the document, so
 * it works in a sidebar that came in with a page change.
 */
function wireFilter(): void {
	document.addEventListener('input', (event: Event) => {
		const field = event
			.composedPath()
			.find((node): node is Element => node instanceof Element && node.hasAttribute('data-site-filter'));
		const pane = field?.closest('nldd-navigation-split-view > [slot]');
		if (!field || !pane) return;
		const words = String((event as CustomEvent<{ value?: string }>).detail?.value ?? '')
			.toLowerCase()
			.split(/[\s-]+/)
			.filter(Boolean);
		let shown = 0;
		for (const group of pane.querySelectorAll<HTMLElement>('[data-site-filter-group]')) {
			let inGroup = 0;
			for (const row of group.querySelectorAll<HTMLElement>('[data-site-search]')) {
				const text = row.dataset.siteSearch ?? '';
				const match = words.every((word) => stems(word).some((stem) => text.includes(stem)));
				row.hidden = !match;
				if (match) inGroup += 1;
			}
			group.hidden = inGroup === 0;
			shown += inGroup;
		}
		// A list that only shows while you search (the lint rules) stands in for
		// another one until then (their groups).
		const searching = words.length > 0;
		for (const idle of pane.querySelectorAll<HTMLElement>('[data-site-filter-idle]')) idle.hidden = searching;
		for (const results of pane.querySelectorAll<HTMLElement>('[data-site-filter-results]')) results.hidden = !searching;
		const empty = pane.querySelector<HTMLElement>('[data-site-filter-empty]');
		if (empty) empty.hidden = shown > 0;
		showRelated(pane, words.length > 0);
	});
}

/**
 * "/" or Cmd/Ctrl+K puts the cursor in the search field of the list, or of a
 * page that searches itself (the icons), as in GitHub and most documentation
 * sites. "/" only when you are not typing.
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
		const field = [...document.querySelectorAll<HTMLElement>('[data-site-filter], [data-site-shortcut]')].find((candidate) => candidate.checkVisibility());
		if (!field) return;
		event.preventDefault();
		field.focus();
	});
}

/**
 * Under the matches, the pages they name as related, once each and never one
 * that is a match itself. The rows are copies of the ones in the groups, so
 * they look and lead the same.
 */
function showRelated(pane: Element, searching: boolean): void {
	const group = pane.querySelector<HTMLElement>('[data-site-filter-related]');
	const list = group?.querySelector('nldd-list');
	if (!group || !list) return;
	const rows = [...pane.querySelectorAll<HTMLElement>('[data-site-filter-group] [data-site-search]')];
	const matches = rows.filter((row) => !row.hidden);
	const matched = new Set(matches.map((row) => row.dataset.siteSlug));
	const slugs = searching
		? [...new Set(matches.flatMap((row) => (row.dataset.siteRelated ?? '').split(' ').filter(Boolean)))].filter((slug) => !matched.has(slug))
		: [];
	const copies = slugs
		.map((slug) => rows.find((row) => row.dataset.siteSlug === slug))
		.filter((row): row is HTMLElement => Boolean(row))
		.map((row) => {
			const copy = row.cloneNode(true) as HTMLElement;
			copy.hidden = false;
			delete copy.dataset.siteSearch;
			return copy;
		});
	list.replaceChildren(...copies);
	group.hidden = copies.length === 0;
}

let contentsWatcher: IntersectionObserver | null = null;

/**
 * The row in the table of contents of the heading being read is current: the
 * last heading past the top third of the window, else the first, as the
 * article page pattern has it.
 */
function wireContents(root: ParentNode = document): void {
	contentsWatcher?.disconnect();
	contentsWatcher = null;
	const rows = [
		...root.querySelectorAll<HTMLElement & { current: boolean }>(
			'nldd-sidebar-section > [slot="sidebar"] nldd-list-item[href^="#"]',
		),
	];
	const headings = rows
		.map((row) => document.getElementById(fragmentId(row.getAttribute('href')!)))
		.filter((heading): heading is HTMLElement => !!heading);
	if (!headings.length) return;
	const mark = () => {
		const line = innerHeight / 3;
		const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= line).length;
		const active = Math.max(passed - 1, 0);
		rows.forEach((row, index) => {
			row.current = index === active;
		});
	};
	contentsWatcher = new IntersectionObserver(mark, { rootMargin: '0px 0px -67% 0px' });
	for (const heading of headings) contentsWatcher.observe(heading);
}

const SCHEME_ICONS: Record<string, string> = { system: 'themes', dark: 'moon', light: 'sun' };

/**
 * The theme picker in the toolbar: swatches for the theme, toggle buttons for
 * the color scheme. The button shows the scheme as its icon and the theme as
 * its text. The overflow menu of the toolbar has the themes as radio items.
 * Both choices go along to the next page.
 */
function wireTheme(): void {
	// Two toolbars, one per width, each with its own picker.
	const buttons = [...document.querySelectorAll<HTMLElement>('[data-site-theme-button]')];
	const pickers = [...document.querySelectorAll<HTMLElement & { value: string }>('[data-site-theme-picker]')];
	const items = [...document.querySelectorAll<HTMLElement>('[data-site-theme-item]')];
	const schemes = [...document.querySelectorAll('[data-site-scheme]')];

	const showChosenTheme = (theme: string) => {
		const name = pickers[0]?.querySelector(`nldd-swatch-picker-item[value="${theme}"]`)?.getAttribute('text');
		// The icon button keeps "Weergave" as its name.
		for (const button of buttons) if (name && button.localName === 'nldd-button') button.setAttribute('text', name);
		for (const picker of pickers) if (picker.value !== theme) picker.value = theme;
		for (const item of items) item.toggleAttribute('selected', item.getAttribute('value') === theme);
	};
	const showChosenScheme = (scheme: string) => {
		const icon = SCHEME_ICONS[scheme] ?? SCHEME_ICONS.system;
		for (const button of buttons) button.setAttribute(button.localName === 'nldd-button' ? 'start-icon' : 'icon', icon);
		for (const toggle of schemes.flatMap((group) => [...group.querySelectorAll('nldd-toggle-button')])) {
			toggle.toggleAttribute('selected', toggle.getAttribute('value') === scheme);
		}
	};

	showTheme(chosenTheme());
	showChosenTheme(chosenTheme());
	showChosenScheme(chosenScheme());

	for (const picker of pickers) {
		picker.addEventListener('change', (event) => {
			const theme = (event as CustomEvent<{ value: string }>).detail.value;
			chooseTheme(theme);
			showChosenTheme(theme);
		});
	}
	for (const item of items) {
		item.addEventListener('select', () => {
			const theme = item.getAttribute('value') ?? '';
			chooseTheme(theme);
			showChosenTheme(theme);
		});
	}
	for (const group of schemes) {
		group.addEventListener('change', (event) => {
			const { selected, value } = (event as CustomEvent<{ selected: boolean; value: string }>).detail;
			if (!selected) return;
			chooseScheme(value);
			showChosenScheme(value);
		});
	}
}

wireTheme();
wireBack();
wireHome();
wireSidebar();
wireContents();
wireFilter();
wireSearchShortcut();
wireSheets();
document.addEventListener('site-navigate', (event) => {
	const { main } = (event as CustomEvent<{ main: Element }>).detail;
	wireSidebar(main);
	wireContents(main);
});
