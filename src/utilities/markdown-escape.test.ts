import { describe, it, expect } from 'vitest';
import { escapeMarkdown } from './markdown-escape.js';

describe('escapeMarkdown', () => {
	it('keeps addresses as links and escapes what is around them', () => {
		expect(escapeMarkdown('Zie https://a.nl/x_y en *b* www.c.nl')).toBe('Zie <https://a.nl/x_y> en \\*b\\* <http://www.c.nl>');
	});

	// The time is compared with itself, so a slow machine slows both.
	it('takes twice as long for twice the addresses, not four times, as a pasted list of links', () => {
		const text = (count: number) => Array.from({ length: count }, (_, at) => `zie https://voorbeeld.nl/${at}`).join(' en ');
		const time = (input: string) => {
			const runs = [0, 1, 2, 3, 4].map(() => {
				const start = performance.now();
				escapeMarkdown(input);
				return performance.now() - start;
			});
			return runs.sort((a, b) => a - b)[2];
		};
		const once = time(text(2000));
		const twice = time(text(4000));
		expect(twice / once).toBeLessThan(3);
	});

	it('keeps a long list of links, one call deep', () => {
		const links = Array.from({ length: 20000 }, (_, at) => `https://voorbeeld.nl/${at}`).join(' ');
		expect(escapeMarkdown(links).split(' ').at(-1)).toBe('<https://voorbeeld.nl/19999>');
	});
});
