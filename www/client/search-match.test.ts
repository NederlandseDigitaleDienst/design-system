import { describe, it, expect } from 'vitest';
import { findPages, type SearchPage } from './search-match.js';

const page = (name: string, keywords = ''): SearchPage => ({ section: 'Componenten', name, href: `/${name}/`, keywords });
const PAGES = [page('Split Button', 'knop'), page('Toggle Button', 'knop'), page('Button', 'knop'), page('Menu', 'keuzelijst')];
const names = (query: string) => findPages(PAGES, query).map(({ name }) => name);

describe('findPages', () => {
	it('puts the page with that name first', () => {
		expect(names('button')).toEqual(['Button', 'Split Button', 'Toggle Button']);
	});

	it('finds a page by its keywords, also in the plural', () => {
		expect(names('knoppen')).toHaveLength(3);
		expect(names('toggles')).toEqual(['Toggle Button']);
	});

	it('wants every word', () => {
		expect(names('toggle menu')).toEqual([]);
	});

	it('counts an alias as a name', () => {
		const icons = [page('magnifier-document'), { ...page('magnifier'), aliases: ['search', 'zoom'] }, { ...page('list-magnifier'), keywords: 'search' }];
		expect(findPages(icons, 'search').map(({ name }) => name)).toEqual(['magnifier', 'list-magnifier']);
		expect(findPages(icons, 'list-magnifier').map(({ name }) => name)).toEqual(['list-magnifier']);
	});

	it('finds nothing without a query', () => {
		expect(names('  ')).toEqual([]);
	});
});
