import { describe, it, expect } from 'vitest';
import { findFolded, foldText } from './text-fold.js';

describe('foldText', () => {
	it.each([['België', 'belgie'], ['Curaçao', 'curacao'], ['CÔTE', 'cote'], ['Lodz', 'lodz']])('%s is %s', (text, folded) => {
		expect(foldText(text)).toBe(folded);
	});
});

describe('findFolded', () => {
	const pieces = (text: string, query: string) => findFolded(text, query).map(([start, end]) => text.slice(start, end));

	it('gives the place in the text itself, with its accents', () => {
		expect(pieces('België', 'gie')).toEqual(['gië']);
		expect(pieces('Curaçao', 'CAO')).toEqual(['çao']);
	});

	it('keeps an accent that is a character of its own with its letter', () => {
		expect(pieces('België'.normalize('NFD'), 'gie')).toEqual(['gië'.normalize('NFD')]);
	});

	it('finds every place, and nothing without a query', () => {
		expect(pieces('ananas', 'an')).toEqual(['an', 'an']);
		expect(findFolded('ananas', '')).toEqual([]);
	});

	it('takes a character that folds to two as a whole', () => {
		// The capital I with a dot is an i and a mark once it is lower case.
		expect(pieces('İstanbul', 'i')).toEqual(['İ']);
		expect(pieces('👍 België', 'belgie')).toEqual(['België']);
	});
});
