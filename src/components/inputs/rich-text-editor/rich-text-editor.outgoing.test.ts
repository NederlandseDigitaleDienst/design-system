import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './rich-text-editor.js';

type Api = HTMLElement & {
	value: string;
	updateComplete: Promise<unknown>;
	view: {
		state: { selection: { main: { head: number } }; doc: { length: number } };
		contentDOM: HTMLElement;
		dispatch(spec: unknown): void;
	};
	toggleLink(href?: string): void;
	undo(): void;
	_settle(sending?: boolean): void;
	_sendable(): string;
};

async function withValue(markdown: string, attrs = ''): Promise<Api> {
	const el = await fixture<Api>(`<nldd-rich-text-editor accessible-label="Tekst" syntax="visible" ${attrs}></nldd-rich-text-editor>`);
	el.value = markdown;
	await el.updateComplete;
	await waitForUpdate(el);
	return el;
}

function select(el: Api, anchor: number): void {
	el.view.dispatch({ selection: { anchor } });
}

async function settled(el: Api): Promise<void> {
	await Promise.resolve();
	await waitForUpdate(el);
}

describe('nldd-rich-text-editor: a link with neither text nor address', () => {
	let el: Api;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('goes when the caret leaves it, as an empty pair', async () => {
		el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleLink();
		expect(el.value).toBe('Zie []()');
		expect(el.view.state.selection.main.head).toBe(5);
		select(el, 0);
		await settled(el);
		expect(el.value).toBe('Zie ');
	});

	it('comes back with undo, with the caret in it', async () => {
		el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleLink();
		select(el, 0);
		await settled(el);
		el.undo();
		await settled(el);
		expect(el.value).toBe('Zie []()');
		expect(el.view.state.selection.main.head).toBe(5);
	});

	it('stays once it has text, and once it has an address', async () => {
		for (const typed of [{ at: 5, text: 'tekst' }, { at: 7, text: 'x.nl' }]) {
			el = await withValue('Zie ');
			el.view.contentDOM.focus();
			select(el, 4);
			el.toggleLink();
			el.view.dispatch({ changes: { from: typed.at, insert: typed.text }, selection: { anchor: typed.at + typed.text.length }, userEvent: 'input.type' });
			select(el, 0);
			await settled(el);
			expect(el.value, typed.text).toContain(typed.text);
			cleanup(el);
		}
	});

	it('goes with Backspace with the caret in it', async () => {
		el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleLink();
		el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
		expect(el.value).toBe('Zie ');
	});
});

describe('nldd-rich-text-editor: the text to send', () => {
	let el: Api;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it.each([
		['a link without an address keeps its text', 'Zie [de aanvraag]() nu', 'Zie de aanvraag nu'],
		['a link with neither goes', 'Zie []() nu', 'Zie  nu'],
		['an empty bullet goes', 'Dakisolatie\n- ', 'Dakisolatie'],
		['an empty bullet between others goes', '- Dakisolatie\n- \n- Warmtepomp', '- Dakisolatie\n- Warmtepomp'],
		['an empty numbered item goes', '1. Dakisolatie\n2. ', '1. Dakisolatie'],
		['an empty task goes', '- [ ] Dakisolatie\n- [ ] ', '- [ ] Dakisolatie'],
		['a bullet with only an empty link goes', 'Dakisolatie\n- []()', 'Dakisolatie'],
		['a heading of only # goes', '#', ''],
		['a heading of only marks goes', 'Dakisolatie\n## #', 'Dakisolatie'],
		['a quote of only > goes', '>', ''],
	])('%s', async (_name, value, sent) => {
		el = await withValue(value);
		expect(el._sendable()).toBe(sent);
	});

	it.each([
		['a link with an address', 'Zie [de aanvraag](https://x.nl)'],
		['a quote with a blank line in it', '> Dakisolatie\n>\n> Warmtepomp'],
		['a line under text, which makes it a heading', 'Dakisolatie\n-'],
		['a rule', 'Dakisolatie\n\n---'],
		['markers in code', '`- `\n\n```\n- \n#\n```'],
		['a heading with text', '# Dakisolatie'],
	])('keeps %s', async (_name, value) => {
		el = await withValue(value);
		expect(el._sendable()).toBe(value);
	});

	it('leaves the text alone while typing, and on a blur', async () => {
		el = await withValue('Dakisolatie\n- ');
		el._settle();
		expect(el.value).toBe('Dakisolatie\n- ');
		el._settle(true);
		expect(el.value).toBe('Dakisolatie');
	});

	it('sends with Enter without them', async () => {
		el = await withValue('Zie [de aanvraag]()\n- ', 'enter-sends');
		select(el, el.view.state.doc.length);
		let sent = '';
		el.addEventListener('send', ((event: CustomEvent<{ value: string }>) => { sent = event.detail.value; }) as EventListener);
		el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
		expect(sent).toBe('Zie de aanvraag');
	});
});
