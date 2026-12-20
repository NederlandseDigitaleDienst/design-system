import { describe, it, expect, afterEach } from 'vitest';
import { dateTimeFormat, numberFormat } from './language-format.ts';

describe('language-format', () => {
	let el: HTMLElement;

	afterEach(() => el?.remove());

	function inLang(lang: string | null): HTMLElement {
		el = document.createElement('div');
		if (lang !== null) el.setAttribute('lang', lang);
		document.body.append(el);
		return el.appendChild(document.createElement('span'));
	}

	it('writes in the language of the element', () => {
		expect(numberFormat(inLang('en-US'), {}).format(1234.5)).toBe('1,234.5');
		expect(numberFormat(inLang('nl'), {}).format(1234.5)).toBe('1.234,5');
	});

	it('falls back to Dutch for a lang that is no language tag, an empty one, or one the browser cannot format', () => {
		for (const lang of ['nl_NL', '', 'pap-AW']) {
			expect(() => dateTimeFormat(inLang(lang), { month: 'long' })).not.toThrow();
			expect(dateTimeFormat(inLang(lang), { month: 'long' }).resolvedOptions().locale).toBe('nl-NL');
			el.remove();
		}
	});

	it('keeps one formatter per language and options', () => {
		const span = inLang('nl');
		expect(dateTimeFormat(span, { hour: '2-digit' })).toBe(dateTimeFormat(span, { hour: '2-digit' }));
		expect(dateTimeFormat(span, { hour: '2-digit' })).not.toBe(dateTimeFormat(span, { minute: '2-digit' }));
	});
});
