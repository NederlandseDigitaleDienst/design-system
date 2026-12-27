import { describe, it, expect } from 'vitest';
import { itemsThatStay, rowWidth, type OverflowFit } from './overflow-fit.js';

const stay = (fit: Partial<OverflowFit>): number[] =>
	[...itemsThatStay({ widths: [50, 50, 50, 50], budget: 150, current: -1, ...fit })].sort((a, b) => a - b);

describe('rowWidth', () => {
	it('counts the space between items, not around them', () => {
		expect(rowWidth([10, 20, 30], 4)).toBe(68);
		expect(rowWidth([], 4)).toBe(0);
	});
});

describe('itemsThatStay', () => {
	it('keeps the items in order for as long as they fit', () => {
		expect(stay({})).toEqual([0, 1, 2]);
		expect(stay({ gap: 1 })).toEqual([0, 1]);
		expect(stay({ widths: [50, 120, 10, 10] })).toEqual([0]);
		expect(stay({ budget: 40 })).toEqual([]);
	});

	it('takes a fraction of a pixel too much for rounding', () => {
		expect(stay({ budget: 149.6 })).toEqual([0, 1, 2]);
		expect(stay({ budget: 149 })).toEqual([0, 1]);
	});

	it('keeps the current item, also when it does not fit', () => {
		expect(stay({ current: 3 })).toEqual([0, 1, 3]);
		expect(stay({ current: 3, budget: 40 })).toEqual([3]);
	});

	it('changes nothing for a current item that is in the bar', () => {
		expect(stay({ current: 0, previous: new Set([0, 1, 3]) })).toEqual([0, 1, 3]);
		expect(stay({ current: -1, previous: new Set([0, 1, 3]) })).toEqual([0, 1, 3]);
	});

	it('swaps a current item from the menu with the last one in the bar', () => {
		expect(stay({ current: 2, previous: new Set([0, 1, 3]) })).toEqual([0, 1, 2]);
	});

	it('drops more items for a wider current one', () => {
		expect(stay({ widths: [50, 50, 50, 90], current: 3, previous: new Set([0, 1, 2]) })).toEqual([0, 3]);
	});

	it('chooses the whole set when everything was in the bar, or nothing', () => {
		expect(stay({ current: 3, previous: new Set([0, 1, 2, 3]) })).toEqual([0, 1, 3]);
		expect(stay({ current: 3, previous: new Set() })).toEqual([0, 1, 3]);
	});
});
