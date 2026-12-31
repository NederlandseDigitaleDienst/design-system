/** Finding a page of the documentation by what someone types. */

/** A page as the generator writes it in search.json. */
export interface SearchPage {
	/** The section it is in, such as "Componenten". */
	section: string;
	name: string;
	href: string;
	/** What else it can be found by, in lower case. */
	keywords: string;
	/** Other names that count as much as `name`: the aliases of an icon. */
	aliases?: string[];
	/** In front of the name: the icon itself, or that of the section. */
	icon?: string;
}

/** The words of a query, in lower case. */
function wordsOf(query: string): string[] {
	return query
		.toLowerCase()
		.split(/[\s-]+/)
		.filter(Boolean);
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

const has = (text: string, word: string) => stems(word).some((stem) => text.includes(stem));

/** Whether every word is somewhere in the text, which is in lower case. */
function matches(text: string, words: string[]): boolean {
	return words.every((word) => has(text, word));
}

/** Lower is better: the name itself, its start, a word in it, the keywords. */
function rank(page: SearchPage, words: string[]): number {
	const best = Math.min(...[page.name, ...(page.aliases ?? [])].map((name) => rankName(name.toLowerCase(), words)));
	// A component has many rules that start with its name. They come after the
	// rest, unless it is the rule itself that is typed.
	return page.section === 'Lintregels' && best > 0 ? best + 3 : best;
}

function rankName(name: string, words: string[]): number {
	name = name.replaceAll('-', ' ');
	const query = words.join(' ');
	if (name === query) return 0;
	if (name.startsWith(query)) return 1;
	return words.every((word) => has(name, word)) ? 2 : 3;
}

/** The pages that match, the best first; within a rank in the order of search.json. */
export function findPages(pages: SearchPage[], query: string): SearchPage[] {
	const words = wordsOf(query);
	if (!words.length) return [];
	return pages
		.filter((page) => matches(`${page.name} ${page.aliases?.join(' ') ?? ''} ${page.keywords}`.toLowerCase(), words))
		.map((page) => ({ page, rank: rank(page, words) }))
		.sort((a, b) => a.rank - b.rank)
		.map(({ page }) => page);
}
