import { describe, it, expect } from 'vitest';
import { fileFormatIcon, splitName } from './file-name.js';

describe('file names', () => {
	it('splits a name at its last dot, not at a leading one', () => {
		expect(splitName('rapport.v2.pdf')).toEqual(['rapport.v2', '.pdf']);
		expect(splitName('.env')).toEqual(['.env', '']);
	});

	it('gives the icon of the format, or the plain file', () => {
		expect(fileFormatIcon('offerte.PDF')).toBe('file-pdf');
		expect(fileFormatIcon('foto.jpeg')).toBe('file-jpg');
		expect(fileFormatIcon('notities')).toBe('file');
		expect(fileFormatIcon('archief.zip')).toBe('file');
	});
});
