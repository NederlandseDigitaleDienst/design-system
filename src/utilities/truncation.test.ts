import { describe, it, expect } from 'vitest';
import { splitForTruncation, truncateMiddleToFit } from './truncate-middle.js';

// One unit per character, so a width is a number of characters.
const within = (width: number) => (text: string) => text.length <= width;

describe('truncateMiddleToFit', () => {
	it('leaves a text whole that fits', () => {
		expect(truncateMiddleToFit('rapport.pdf', within(11), { end: '.pdf' })).toEqual({ text: 'rapport.pdf', truncated: false });
	});

	it('shortens the start and keeps the last characters and the end', () => {
		expect(truncateMiddleToFit('Screenshot 2026-10-27 at 15.42.11.png', within(23), { end: '.png' })).toEqual({ text: 'Screenshot…15.42.11.png', truncated: true });
		expect(truncateMiddleToFit('Aanvraag dakisolatie A-1042', within(14)).text).toBe('Aanvr…e A-1042');
	});

	it('cuts as CSS does, at the same place', () => {
		const name = 'Offerte dakisolatie met spouwmuur en vloer, versie 3.pdf';
		const [, end] = splitForTruncation(name, '.pdf');
		expect(truncateMiddleToFit(name, within(24), { end: '.pdf' }).text.endsWith(`…${end}`)).toBe(true);
	});

	it('shortens the end only once the start is gone', () => {
		expect(truncateMiddleToFit('abcdefghijklmnop.pdf', within(8), { end: '.pdf' }).text).toBe('…nop.pdf');
	});

	it('drops a space next to the ellipsis', () => {
		expect(truncateMiddleToFit('ab cdefghijk lm.pdf', within(16), { end: '.pdf' }).text).toBe('ab…ghijk lm.pdf');
	});
});

describe('splitForTruncation', () => {
	it('keeps the last characters and the end apart for CSS', () => {
		expect(splitForTruncation('Screenshot 2026-10-27 at 15.42.11.png', '.png')).toEqual(['Screenshot 2026-10-27 at ', '15.42.11.png']);
		expect(splitForTruncation('Offerte en vloer.pdf', '.pdf')).toEqual(['Offerte ', 'en vloer.pdf']);
		expect(splitForTruncation('foto.png', '.png')).toEqual(['', 'foto.png']);
		expect(splitForTruncation('Aanvraag dakisolatie A-1042')).toEqual(['Aanvraag dakisolati', 'e A-1042']);
	});

	it('cuts between characters, not in an emoji or before a separate accent', () => {
		expect(splitForTruncation('Vakantie 😀1234567.pdf', '.pdf')).toEqual(['Vakantie ', '😀1234567.pdf']);
		expect(splitForTruncation('Notulen cafe\u0301bezoekt.pdf', '.pdf')).toEqual(['Notulen caf', 'e\u0301bezoekt.pdf']);
		for (let width = 5; width < 22; width++) {
			expect(truncateMiddleToFit('Vakantie 😀👩‍💻1234567.pdf', within(width), { end: '.pdf' }).text).not.toMatch(/\p{Surrogate}/u);
		}
	});

	it('ignores an end the text does not end in', () => {
		expect(splitForTruncation('notities', '.pdf')).toEqual(['', 'notities']);
	});
});
