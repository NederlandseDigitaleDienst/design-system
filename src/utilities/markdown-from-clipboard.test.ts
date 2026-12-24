import { describe, it, expect } from 'vitest';
import { clipboardMarkdown } from './markdown-from-clipboard.js';

describe('clipboardMarkdown', () => {
	it('leaves out bold without weight, as Google Docs puts around what it copies', () => {
		expect(clipboardMarkdown('<b style="font-weight: normal" id="docs-internal-guid-1"><p>Hier</p><ul><li>Een</li><li><b>Twee</b></li></ul></b>')).toBe('Hier\n\n- Een\n- **Twee**');
		// Then it is no markup, and the text is pasted as it is.
		expect(clipboardMarkdown('<b style="font-weight: normal" id="docs-internal-guid-1"><span>Een *ster*</span></b>')).toBeNull();
		expect(clipboardMarkdown('<b id="docs-internal-guid-1">Een *ster*</b>')).toBeNull();
		for (const weight of ['400', 'normal', 'lighter', '500']) expect(clipboardMarkdown(`<strong style="font-weight: ${weight}">Een</strong>`), weight).toBeNull();
	});

	it('takes a weight as bold by the same rule on a span as on a b', () => {
		for (const weight of ['bold', 'bolder', '600', '700']) {
			expect([clipboardMarkdown(`<p><span style="font-weight: ${weight}">Een</span></p>`), clipboardMarkdown(`<p><b style="font-weight: ${weight}">Een</b></p>`)], weight).toEqual(['**Een**', '**Een**']);
		}
		expect(clipboardMarkdown('<p><b>Een</b></p>')).toBe('**Een**');
	});
});
