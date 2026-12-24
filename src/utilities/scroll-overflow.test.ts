import { describe, it, expect } from 'vitest';
import { overflowsBlock } from './scroll-overflow.js';

describe('overflowsBlock', () => {
	it('says whether an element has more than it shows, past a pixel of rounding, and no for none', () => {
		const box = document.createElement('div');
		box.style.cssText = 'height: 100px; overflow: auto';
		const content = document.createElement('div');
		box.append(content);
		document.body.append(box);
		content.style.height = '101px';
		expect(overflowsBlock(box)).toBe(false);
		content.style.height = '140px';
		expect(overflowsBlock(box)).toBe(true);
		expect(overflowsBlock(null)).toBe(false);
		box.remove();
	});
});
