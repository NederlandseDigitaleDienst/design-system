import { describe, it, expect } from 'vitest';
import { fileFormatIcon, splitForTruncation, splitName } from './file-name.js';

describe('file names', () => {
	it('splits a name at its last dot, not at a leading one', () => {
		expect(splitName('rapport.v2.pdf')).toEqual(['rapport.v2', '.pdf']);
		expect(splitName('.env')).toEqual(['.env', '']);
	});

	it('keeps the last characters and the extension apart in the first render', () => {
		expect(splitForTruncation('Screenshot 2026-10-27 at 15.42.11.png')).toEqual(['Screenshot 2026-10-27 at ', '15.42.11.png']);
		expect(splitForTruncation('Offerte en vloer.pdf')).toEqual(['Offerte ', 'en vloer.pdf']);
		expect(splitForTruncation('foto.png')).toEqual(['', 'foto.png']);
	});

	it('gives the icon of the format, or the plain file', () => {
		expect(fileFormatIcon('offerte.PDF')).toBe('file-pdf');
		expect(fileFormatIcon('foto.jpeg')).toBe('file-jpg');
		expect(fileFormatIcon('notities')).toBe('file');
		expect(fileFormatIcon('archief.zip')).toBe('file');
	});
});
