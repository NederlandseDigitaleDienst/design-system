import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDMessageQuote } from './message-quote.js';
import './message-quote.js';
import '../message/message.js';

describe('nldd-message-quote', () => {
	let el: HTMLElement;
	const $ = (selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector);

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('rendert zonder fouten', async () => {
		el = await fixture('<nldd-message-quote></nldd-message-quote>');
		expect(el.shadowRoot).not.toBeNull();
	});

	it('toont de naam en de tekst', async () => {
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		expect($('.message-quote__author')!.textContent!.trim()).toBe('Bram Jansen');
		expect($('.message-quote__text')!.textContent!.trim()).toBe('Mooi.');
	});

	it('zegt een schermlezer dat het een antwoord is, met de naam één keer', async () => {
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		expect($('.message-quote')!.localName).toBe('blockquote');
		expect($('.message-quote__accessible-name')!.textContent!.trim()).toBe('Antwoord op Bram Jansen');
		expect($('.message-quote__author')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('laat zonder naam alleen de tekst staan', async () => {
		el = await fixture('<nldd-message-quote text="Mooi."></nldd-message-quote>');
		expect($('.message-quote__author')).toBeNull();
		expect($('.message-quote__accessible-name')).toBeNull();
	});

	it('kapt de tekst af na twee regels', async () => {
		el = await fixture('<nldd-message-quote style="width: 120px" author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		const text = $('.message-quote__text')!;
		const line = text.getBoundingClientRect().height;
		el.setAttribute('text', 'Ik heb de offerte bekeken. '.repeat(8));
		await waitForUpdate(el);
		expect(text.getBoundingClientRect().height).toBeGreaterThan(line);
		expect(text.getBoundingClientRect().height).toBeLessThanOrEqual(line * 2 + 1);
		expect(text.scrollHeight).toBeGreaterThan(text.clientHeight);
	});

	it('takes the surface it is set to, with the edge of a blockquote on the start side', async () => {
		await loadTokens();
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
		const local = (name: string) => getComputedStyle(el).getPropertyValue(name).trim();
		const quote = el.shadowRoot!.querySelector('.message-quote')!;
		expect(local('--_message-quote-background-color')).toBe(token('--semantics-surfaces-tinted-background-color'));
		expect(local('--_message-quote-edge-color')).toBe(token('--semantics-blockquotes-border-color'));
		expect(getComputedStyle(quote).borderTopWidth).toBe('0px');
		expect(getComputedStyle(quote).boxShadow).toMatch(/\b[1-9]\d*px 0px 0px 0px inset/);
		(el as NLDDMessageQuote).background = 'base';
		await waitForUpdate(el);
		expect(local('--_message-quote-background-color')).toBe(token('--semantics-surfaces-base-background-color'));
		el.setAttribute('dir', 'rtl');
		await waitForUpdate(el);
		expect(getComputedStyle(quote).boxShadow).toMatch(/-[1-9]\d*px 0px 0px 0px inset/);
	});

	it('is a link with href, and a blockquote without', async () => {
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		expect(el.shadowRoot!.querySelector('blockquote.message-quote')).not.toBeNull();
		el.setAttribute('href', '#bericht-2');
		await waitForUpdate(el);
		const link = el.shadowRoot!.querySelector('a.message-quote')!;
		expect(link.getAttribute('href')).toBe('#bericht-2');
		expect(link.textContent!.replace(/\s+/g, ' ').trim()).toBe('Antwoord op Bram Jansen Bram Jansen Mooi.');
	});

	it('has a cross with dismissible, that fires dismiss and names the reply it stops', async () => {
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		expect(el.shadowRoot!.querySelector('nldd-icon-button')).toBeNull();
		el.setAttribute('dismissible', '');
		await waitForUpdate(el);
		const button = el.shadowRoot!.querySelector('nldd-icon-button')!;
		expect(button.getAttribute('text')).toBe('Annuleer antwoord op Bram Jansen');
		// Not in the quote itself, which can be a link.
		expect(el.shadowRoot!.querySelector('.message-quote')!.contains(button)).toBe(false);
		let fired = 0;
		document.addEventListener('dismiss', () => fired++, { once: true });
		(button as HTMLElement).click();
		expect(fired).toBe(1);
		el.removeAttribute('author');
		await waitForUpdate(el);
		expect(el.shadowRoot!.querySelector('nldd-icon-button')!.getAttribute('text')).toBe('Annuleer antwoord');
	});

	describe('in een nldd-message', () => {
		const message = (attributes: string) => fixture(`
			<nldd-message author="Bram Jansen" ${attributes}>
				<nldd-message-quote slot="quote" author="Anna de Vries" text="Wie pakt het op?"></nldd-message-quote>
				<p>Ik pak hem op.</p>
			</nldd-message>
		`);

		it('staat boven de tekst', async () => {
			el = await message('');
			await waitForUpdate(el);
			const quote = el.querySelector('nldd-message-quote')!.getBoundingClientRect();
			const text = el.querySelector('p')!.getBoundingClientRect();
			expect(quote.bottom).toBeLessThanOrEqual(text.top);
		});

		it('krijgt het vlak dat afsteekt tegen de bubbel', async () => {
			el = await message('variant="bubble"');
			await waitForUpdate(el);
			expect(el.querySelector('nldd-message-quote')!.getAttribute('background')).toBe('base');
		});

		it('is in een plain bericht zo breed als wat erin staat, tot de breedte van de tekst', async () => {
			el = await message('variant="plain" style="display: block; width: 600px"');
			await waitForUpdate(el);
			const quote = el.querySelector('nldd-message-quote')!;
			const column = () => el.shadowRoot!.querySelector('.message__quote')!.getBoundingClientRect().width;
			expect(quote.getBoundingClientRect().width).toBeLessThan(column() / 2);
			quote.setAttribute('text', 'Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet. '.repeat(4));
			await waitForUpdate(quote);
			expect(quote.getBoundingClientRect().width).toBe(column());
		});

		it('vult de bubbel', async () => {
			el = await message('variant="bubble"');
			await waitForUpdate(el);
			const quote = el.querySelector('nldd-message-quote')!.getBoundingClientRect().width;
			expect(quote).toBe(el.shadowRoot!.querySelector('.message__quote')!.getBoundingClientRect().width);
		});

		it('krijgt tinted in een plain bericht', async () => {
			el = await message('variant="plain"');
			await waitForUpdate(el);
			expect(el.querySelector('nldd-message-quote')!.getAttribute('background')).toBe('tinted');
		});
	});
});
