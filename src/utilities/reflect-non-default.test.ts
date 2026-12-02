import { describe, it, expect } from 'vitest';
import { reflectNonDefault } from './reflect-non-default.ts';

describe('reflectNonDefault', () => {
	const conv = reflectNonDefault<string>('md');

	it('reflects a non-default value to the attribute', () => {
		expect(conv.toAttribute!('lg')).toBe('lg');
	});

	it('omits the default from the attribute (returns null so Lit removes it)', () => {
		expect(conv.toAttribute!('md')).toBeNull();
	});

	// #519: String(undefined) became the attribute "undefined".
	it.each([undefined, null])('gives %s no attribute', (value) => {
		expect(conv.toAttribute!(value as unknown as string)).toBeNull();
	});

	it('parses a present attribute to its value', () => {
		expect(conv.fromAttribute!('lg')).toBe('lg');
	});

	it('falls back to the default when the attribute is absent', () => {
		expect(conv.fromAttribute!(null)).toBe('md');
	});
});
