import { describe, it, expect } from 'vitest';
import { truncateMiddle } from './file-field.truncate.js';

// One unit per character, so a width is a number of characters.
const length = (text: string) => text.length;

describe('file-field truncation', () => {
	it('leaves a name whole that fits', () => {
		expect(truncateMiddle('rapport.pdf', 11, length)).toEqual({ text: 'rapport.pdf', truncated: false });
	});

	it('shares what fits evenly between start and end, before the extension', () => {
		expect(truncateMiddle('abcdefghijklmnop.pdf', 11, length)).toEqual({ text: 'abc…nop.pdf', truncated: true });
	});

	it('drops a space next to the ellipsis', () => {
		expect(truncateMiddle('ab cdefghijk lm.pdf', 10, length).text).toBe('ab…lm.pdf');
	});
});
