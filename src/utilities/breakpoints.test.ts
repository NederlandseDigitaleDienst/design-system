import { describe, it, expect } from 'vitest';
import { breakpoints, queryBreakpoints } from './breakpoints.js';

describe('breakpoints', () => {
	// Both are written by hand; at the default font size of 16px they must hold
	// for the same whole pixels.
	it.each(Object.keys(breakpoints) as (keyof typeof breakpoints)[])('%s in rem switches at the same whole pixel as its px value at 16px', (name) => {
		const px = parseFloat(queryBreakpoints[name]) * 16;
		expect(name.endsWith('Min') ? Math.ceil(px) : Math.floor(px)).toBe(parseFloat(breakpoints[name]));
	});
});
