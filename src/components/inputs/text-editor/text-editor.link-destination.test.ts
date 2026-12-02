import { describe, it, expect } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { withScheme } from './text-editor.links.js';
import './text-editor.js';

type Api = HTMLElement & {
	value: string;
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: {
		state: { selection: { main: { head: number } } };
		contentDOM: HTMLElement;
		dispatch(spec: unknown): void;
	};
	toggleLink(href?: string): void;
};

async function withValue(markdown: string): Promise<Api> {
	const el = await fixture<Api>('<nldd-text-editor accessible-label="Tekst" syntax="visible"></nldd-text-editor>');
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	return el;
}

function type(el: Api, text: string, userEvent = 'input.type'): void {
	const { head } = el.view.state.selection.main;
	el.view.dispatch({ changes: { from: head, insert: text }, selection: { anchor: head + text.length }, userEvent });
}

function select(el: Api, anchor: number): void {
	el.view.dispatch({ selection: { anchor } });
}

function badges(el: Api): string[] {
	return [...el.shadowRoot.querySelectorAll<HTMLAnchorElement>('.cm-link-badge')].map((a) => a.getAttribute('href')!);
}

describe('withScheme', () => {
	it('gives a site https:// and an email address mailto:', () => {
		expect(withScheme('google.com')).toBe('https://google.com');
		expect(withScheme('www.wies.nl/pad')).toBe('https://www.wies.nl/pad');
		expect(withScheme('wies.nl:8080')).toBe('https://wies.nl:8080');
		expect(withScheme('localhost:3000/x')).toBe('https://localhost:3000/x');
		expect(withScheme('piet@wies.nl')).toBe('mailto:piet@wies.nl');
		expect(withScheme('www.gov.uk?x=1')).toBe('https://www.gov.uk?x=1');
		expect(withScheme('пример.xn--p1ai')).toBe('https://пример.xn--p1ai');
	});

	it('gives https:// to whatever ends its first part in a dot and letters, as a file and a site cannot be told apart', () => {
		for (const href of ['handleiding.md', 'www.example.md', 'www.foo.zip', 'index.ts', 'build.sh', 'README.md', 'пример.xn--p1ai', 'пример.рф', 'www.x', 'www.x.nl']) {
			expect(withScheme(href)).toBe(`https://${href}`);
		}
	});

	it('leaves a scheme, a relative path and a merge field alone', () => {
		for (const href of ['https://google.com', 'http://localhost:3000', 'file:///C:/x.pdf', 'mailto:piet@wies.nl', 'tel:0612345678', 'user:42', '/pad', '#anker', '?q=1', '../x', './README.md', '//host/x', '{{url}}', '{{ url }}/pad', 'contact', 'contact#adres', 'docs/handleiding', 'docs/v1.2/', 'v1.2', 'v1.2/notes', '']) {
			expect(withScheme(href)).toBe(href);
		}
	});
});

describe('nldd-text-editor link destination', () => {
	it('badges a destination without a scheme as the site it names', async () => {
		const el = await withValue('[inderdaad](google.com) en [mail](piet@wies.nl) en [pad](/pad)');
		expect(badges(el)).toEqual(['https://google.com', 'mailto:piet@wies.nl', '/pad']);
		cleanup(el);
	});

	it('badges a bare www. autolink as a site, whatever its last part', async () => {
		// `www.x` alone is no autolink to the parser; as a destination it is a site.
		const el = await withValue('zie www.x.nl, www.voorbeeld.md en [x](www.x)');
		expect(badges(el)).toEqual(['https://www.x.nl', 'https://www.voorbeeld.md', 'https://www.x']);
		cleanup(el);
	});

	it('writes https:// into the destination when the caret leaves it', async () => {
		const el = await withValue('[tekst]()');
		select(el, 8);
		type(el, 'google.com');
		await waitForUpdate(el);
		expect(el.value).toBe('[tekst](google.com)');
		select(el, 0);
		await waitForUpdate(el);
		expect(el.value).toBe('[tekst](https://google.com)');
		cleanup(el);
	});

	it('does so when the link is typed whole, at the closing parenthesis', async () => {
		const el = await withValue('');
		type(el, '[tekst](google.com');
		type(el, ')');
		await waitForUpdate(el);
		expect(el.value).toBe('[tekst](https://google.com)');
		expect(el.view.state.selection.main.head).toBe(el.value.length);
		cleanup(el);
	});

	it('does so on blur, with the caret staying after what was typed', async () => {
		const el = await withValue('[tekst]()');
		select(el, 8);
		type(el, 'piet@wies.nl');
		el.view.contentDOM.dispatchEvent(new FocusEvent('blur'));
		await waitForUpdate(el);
		expect(el.value).toBe('[tekst](mailto:piet@wies.nl)');
		expect(el.view.state.selection.main.head).toBe(27);
		cleanup(el);
	});

	it('leaves a value the app sets, a pasted link, a relative path and an image alone', async () => {
		const el = await withValue('[tekst](google.com)');
		select(el, 0);
		await waitForUpdate(el);
		expect(el.value).toBe('[tekst](google.com)');
		type(el, '[plak](wies.nl) ', 'input.paste');
		await waitForUpdate(el);
		expect(el.value).toBe('[plak](wies.nl) [tekst](google.com)');
		select(el, el.value.length);
		type(el, ' [pad](/pad) ![beeld](beeld.png)');
		select(el, 0);
		await waitForUpdate(el);
		expect(el.value).toBe('[plak](wies.nl) [tekst](google.com) [pad](/pad) ![beeld](beeld.png)');
		cleanup(el);
	});
});
