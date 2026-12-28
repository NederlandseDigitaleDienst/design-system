import { html, render } from 'lit';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { renderBold, stripBold } from './markdown-bold.js';

describe('renderBold', () => {
	let host: HTMLElement;

	beforeEach(() => {
		host = document.createElement('div');
		document.body.appendChild(host);
	});

	afterEach(() => {
		host.remove();
	});

	it('returns plain text when no ** markers', () => {
		const result = renderBold('Hello world');
		expect(result).toBe('Hello world');
	});

	it('renders **...** as <b>', () => {
		render(html`${renderBold('Hello **world**')}`, host);
		expect(host.textContent).toBe('Hello world');
		expect([...host.querySelectorAll('b')].map(b => b.textContent)).toEqual(['world']);
	});

	it('leaves unbalanced ** as plain text', () => {
		render(html`${renderBold('Hello **world')}`, host);
		expect(host.textContent).toBe('Hello **world');
		expect(host.querySelector('b')).toBeNull();
	});
});

describe('stripBold', () => {
	it.each([
		['Per **e-mail** of **sms**', 'Per e-mail of sms'],
		['Per e-mail', 'Per e-mail'],
		['Per **e-mail', 'Per **e-mail'],
		[null, ''],
	])('%s', (text, plain) => {
		expect(stripBold(text)).toBe(plain);
	});
});
