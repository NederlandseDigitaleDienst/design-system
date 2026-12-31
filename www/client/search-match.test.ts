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

	it('puts a lint rule after the rest, unless its name is typed', () => {
		const rule = { ...page('list-needs-name'), section: 'Lintregels' };
		const pages = [rule, page('Message List'), page('Menu', 'list')];
		expect(findPages(pages, 'list').map(({ name }) => name)).toEqual(['Message List', 'Menu', 'list-needs-name']);
		expect(findPages([page('Menu', 'list needs name'), rule], 'list-needs-name')[0]).toBe(rule);
	});

	it('finds nothing without a query', () => {
		expect(names('  ')).toEqual([]);
	});
});
