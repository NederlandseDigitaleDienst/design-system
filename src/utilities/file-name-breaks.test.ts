import { describe, expect, it } from 'vitest';
import { render } from 'lit';
import { fileNameBreaks, fileNameParts, setFileNameBreaks } from './file-name-breaks.js';

describe('fileNameParts', () => {
	it('breaks before a dot and after an underscore or a slash', () => {
		expect(fileNameParts('IMG_20261128_123456.jpg')).toEqual(['IMG_', '20261128_', '123456', '.jpg']);
		expect(fileNameParts('site/assets/logo.svg')).toEqual(['site/', 'assets/', 'logo', '.svg']);
	});

	it('leaves a leading dot, two in a row and a name without any alone', () => {
		expect(fileNameParts('.env')).toEqual(['.env']);
		expect(fileNameParts('a__b..c')).toEqual(['a__', 'b', '..c']);
		expect(fileNameParts('verslagvandevergadering')).toEqual(['verslagvandevergadering']);
	});
});

describe('fileNameBreaks', () => {
	it('puts a wbr between the parts and keeps the text as it is', () => {
		const host = document.createElement('span');
		render(fileNameBreaks('IMG_2026.jpg'), host);
		expect(host.querySelectorAll('wbr')).toHaveLength(2);
		expect(host.textContent).toBe('IMG_2026.jpg');
	});

	it('does the same in an element of your own', () => {
		const probe = document.createElement('span');
		setFileNameBreaks(probe, 'IMG_2026.jpg');
		expect(probe.querySelectorAll('wbr')).toHaveLength(2);
		expect(probe.textContent).toBe('IMG_2026.jpg');
	});
});
