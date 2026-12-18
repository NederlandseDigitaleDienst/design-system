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

	it('pairs its border with its surface', async () => {
		await loadTokens();
		el = await fixture('<nldd-message-quote author="Bram Jansen" text="Mooi."></nldd-message-quote>');
		const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
		const local = (name: string) => getComputedStyle(el).getPropertyValue(name).trim();
		expect(local('--_message-quote-background-color')).toBe(token('--semantics-surfaces-tinted-background-color'));
		expect(local('--_message-quote-highlight-border-color')).toBe(token('--semantics-surfaces-tinted-highlight-border-color'));
		(el as NLDDMessageQuote).background = 'base';
		await waitForUpdate(el);
		expect(local('--_message-quote-background-color')).toBe(token('--semantics-surfaces-base-background-color'));
		expect(local('--_message-quote-highlight-border-color')).toBe(token('--semantics-surfaces-base-highlight-border-color'));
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

		it('krijgt tinted in een plain bericht', async () => {
			el = await message('variant="plain"');
			await waitForUpdate(el);
			expect(el.querySelector('nldd-message-quote')!.getAttribute('background')).toBe('tinted');
		});
	});
});
