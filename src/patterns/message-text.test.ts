import { describe, it, expect } from 'vitest';
import { fromMarkdown, fromTyped, now, streamAnswer } from './message-text.js';

describe('de tekst van een bericht', () => {
	it('houdt de regeleinden en alinea\'s van wat iemand typt', () => {
		expect(fromTyped('Een\nTwee\n\nDrie\n').innerHTML).toBe('<p>Een<br>Twee</p><p>Drie</p>');
	});

	it('toont getypte HTML als tekst', () => {
		const text = fromTyped('<img src=x onerror=alert(1)>');
		expect(text.querySelector('img')).toBeNull();
		expect(text.textContent).toBe('<img src=x onerror=alert(1)>');
	});

	it('maakt van Markdown opmaak, zonder wat een script kan draaien', () => {
		expect(fromMarkdown('Er **mist**\nnog een foto').innerHTML.trim()).toBe('<p>Er <strong>mist</strong><br>nog een foto</p>');
		expect(fromMarkdown('Let op: ==vóór **morgen**== insturen, a==b en \\==niet==').innerHTML.trim()).toBe('<p>Let op: <mark>vóór <strong>morgen</strong></mark> insturen, a==b en ==niet==</p>');
		const unsafe = fromMarkdown('[a](javascript:alert(1)) <img src="/x" onerror="alert(1)"> <script>alert(1)</script>');
		expect(unsafe.querySelector('script, [onerror], [href]')).toBeNull();
	});

	it('geeft de tijd van nu als de lokale datetime van een bericht, op de minuut', () => {
		const date = new Date(2026, 11, 10, 14, 32, 45);
		expect(now(date)).toBe('2026-12-10T14:32');
		expect(new Date(now(date)).getHours()).toBe(14);
	});

	it('stopt een antwoord meteen, zodat een bericht direct daarna geen tweede antwoord ernaast start', async () => {
		const busy = () => Object.assign(document.createElement('div'), { busy: true });
		const composer = busy();
		const first = busy();
		streamAnswer(first, composer, 'een twee drie vier vijf zes');
		await new Promise((resolve) => setTimeout(resolve, 300));
		composer.dispatchEvent(new Event('stop'));
		const stopped = first.textContent;
		const second = busy();
		streamAnswer(second, composer, 'zeven acht');
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(first.textContent).toBe(stopped);
		expect(first.busy).toBe(false);
		expect(second.textContent).toContain('zeven acht');
		expect(composer.busy).toBe(false);
	});
});
