import { describe, it, expect } from 'vitest';
import { escapeMarkdown } from './markdown-escape.js';

describe('escapeMarkdown', () => {
	it('keeps addresses as links and escapes what is around them', () => {
		expect(escapeMarkdown('Zie https://a.nl/x_y en *b* www.c.nl')).toBe('Zie <https://a.nl/x_y> en \\*b\\* <http://www.c.nl>');
	});

	// The time is compared with itself, so a slow machine slows both.
	it('takes four times as long for four times the addresses, not sixteen, as a pasted list of links', () => {
		const text = (count: number) => Array.from({ length: count }, (_, at) => `zie https://voorbeeld.nl/${at}`).join(' en ');
		// The fastest of several runs, after one to warm up: a pause of the machine only slows a run down.
		const time = (input: string) => {
			escapeMarkdown(input);
			return Math.min(...Array.from({ length: 7 }, () => {
				const start = performance.now();
				escapeMarkdown(input);
				return performance.now() - start;
			}));
		};
		const once = time(text(1000));
		const four = time(text(4000));
		expect(four / once).toBeLessThan(8);
	});

	it('keeps a long list of links, one call deep', () => {
		const links = Array.from({ length: 20000 }, (_, at) => `https://voorbeeld.nl/${at}`).join(' ');
		expect(escapeMarkdown(links).split(' ').at(-1)).toBe('<https://voorbeeld.nl/19999>');
	});
});
