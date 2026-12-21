import { describe, it, expect } from 'vitest';
import { fileFormatIcon, splitName, fileNameBreaks, fileNameParts, setFileNameBreaks } from './file-name.js';
import { render } from 'lit';

describe('file names', () => {
	it('splits a name at its last dot, not at a leading one', () => {
		expect(splitName('rapport.v2.pdf')).toEqual(['rapport.v2', '.pdf']);
		expect(splitName('.env')).toEqual(['.env', '']);
	});

	it('takes only one short word after the dot as an extension', () => {
		expect(splitName('Besluit nr. 12 over de aanvraag')).toEqual(['Besluit nr. 12 over de aanvraag', '']);
		expect(splitName('Notulen 3.vastgesteldeversie')).toEqual(['Notulen 3.vastgesteldeversie', '']);
		expect(splitName('kaart.geojson')).toEqual(['kaart', '.geojson']);
	});

	it('gives the icon of the format, or the plain file', () => {
		expect(fileFormatIcon('offerte.PDF')).toBe('file-pdf');
		expect(fileFormatIcon('foto.jpeg')).toBe('file-jpg');
		expect(fileFormatIcon('notities')).toBe('file');
		expect(fileFormatIcon('archief.zip')).toBe('file');
	});
});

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
