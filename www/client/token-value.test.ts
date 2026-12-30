import { describe, it, expect } from 'vitest';
import { tokenValue } from './token-value.js';

describe('tokenValue', () => {
	it.each([
		['a short value as it is', 'Zoek een aanvraag', 'Zoek een aanvraag'],
		['40 characters as they are', 'a'.repeat(40), 'a'.repeat(40)],
		['a longer one as dots', 'a'.repeat(41), '…'],
		['several lines as dots', '# Aanvraag\nDakisolatie', '…'],
	])('shows %s', (_, value, shown) => {
		expect(tokenValue(value)).toBe(shown);
	});
});
