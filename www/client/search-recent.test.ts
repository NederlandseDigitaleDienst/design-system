import { afterEach, describe, expect, it } from 'vitest';
import { forgetPages, recentPages, refreshPages, rememberPage } from './search-recent.js';

const page = (name: string) => ({ section: 'Componenten', name, href: `/componenten/${name}/` });
const names = () => recentPages().map((recent) => recent.name);

describe('the pages last chosen', () => {
	afterEach(() => localStorage.clear());

	it('has the latest first, each once, and no more than five', () => {
		for (const name of ['a', 'b', 'c', 'd', 'e', 'f', 'c']) rememberPage(page(name));
		expect(names()).toEqual(['c', 'f', 'e', 'd', 'b']);
	});

	it('forgets them all', () => {
		rememberPage(page('a'));
		forgetPages();
		expect(names()).toEqual([]);
		expect(localStorage.length).toBe(0);
	});

	it('drops a page the site no longer has', () => {
		rememberPage(page('a'));
		rememberPage(page('b'));
		expect(refreshPages([page('a')])).toBe(true);
		expect(names()).toEqual(['a']);
		expect(refreshPages([page('a')])).toBe(false);
	});

	it('takes over the icon and the name a page has now', () => {
		rememberPage(page('a'));
		expect(refreshPages([{ ...page('a'), name: 'b', icon: 'component' }])).toBe(true);
		expect(recentPages()).toEqual([{ ...page('a'), name: 'b', icon: 'component' }]);
	});

	it('has none when the storage holds something else', () => {
		localStorage.setItem('nldd-site-recent-pages', '{"a":');
		expect(names()).toEqual([]);
	});
});
