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

	it('stays while the caret is in its address, and keeps the address typed there', async () => {
		el = await withValue('Zie ');
		el.view.contentDOM.focus();
		select(el, 4);
		el.toggleLink();
		select(el, 7);
		await settled(el);
		expect(el.value).toBe('Zie []()');
		el.view.dispatch({ changes: { from: 7, insert: 'voorbeeld.nl' }, selection: { anchor: 19 }, userEvent: 'input.type' });
		select(el, 0);
		await settled(el);
		expect(el.value).toBe('Zie [](https://voorbeeld.nl)');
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
		['a bullet typed on its own is text', '-', '\\-'],
		['a number typed on its own is text', 'Kies\n\n1.', 'Kies\n\n1\\.'],
		['empty lines at the end go, with the empty bullet before them', 'Zie [de notitie]() en\n\n- ', 'Zie de notitie en'],
		['white space at the end goes', 'Dakisolatie  \n\n', 'Dakisolatie'],
		['a bullet whose text is on the indented line under it gets that text', '- \n  vervolg', '- vervolg'],
		['a task whose text is on the indented line under it keeps its box', '- [ ] \n  vervolg', '- [ ] vervolg'],
		['a task or bullet whose text comes after an empty line, as the editor shows it', '- [ ] \n\n  vervolg\n- \n\n  ook', '- [ ] vervolg\n- ook'],
		['a numbered item whose text comes after an empty line', '1. \n\n   vervolg', '1. vervolg'],
		['empty lines at the start go', '\n  \nHallo', 'Hallo'],
		['a box without a space after it as the text it is, as the editor shows it', '- [ ]\n  vervolg\n- [x]', '- [ ]\n  vervolg\n- [x]'],
		['an empty item before the next item goes', '- \n\n- b', '- b'],
		['a ticked one too', '- [x] \n  vervolg', '- [x] vervolg'],
		['an empty bullet under text with its text under it gets that text, and makes no heading', 'Dakisolatie\n- \n  vervolg', 'Dakisolatie\n- vervolg'],
		['an empty bullet under text with an item under it goes, and makes no heading', 'Dakisolatie\n- \n  - vervolg', 'Dakisolatie\n  - vervolg'],
		['an empty bullet with only an empty bullet under it goes, with that one', '- \n  - ', ''],
		['a quote with only an empty bullet in it goes, with that bullet', '> \n> - ', ''],
		['a link without text is its address', 'Zie [](https://voorbeeld.nl)', 'Zie <https://voorbeeld.nl>'],
		['a link without text and without a scheme gets its address as text', 'Zie [](/pad)', 'Zie [/pad](/pad)'],
		['with a backslash before what would format it', 'Zie [](foo*bar*_x)', 'Zie [foo\\*bar\\*\\_x](foo*bar*_x)'],
		['a link without text keeps its address in angle brackets', 'Zie [](<mijn bestand.pdf>) en [](<a)b>)', 'Zie [mijn bestand.pdf](<mijn bestand.pdf>) en [a)b](<a)b>)'],
		['a link without text with a space in its address, or a title', 'Zie [](<https://x.nl/a b>) en [](/a "Titel")', 'Zie [https://x.nl/a b](<https://x.nl/a b>) en [/a](/a "Titel")'],
		['a link without text keeps a bracket that is not a pair', 'Zie [](a>)', 'Zie [a\\>](a>)'],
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
		['an empty line at the end of code', '```\nx\n\n'],
	])('keeps %s', async (_name, value) => {
		el = await withValue(value);
		expect(el._sendable()).toBe(value);
	});

	it('counts the scheme of the address the caret is still in, as the send writes it', async () => {
		el = await withValue('Zie [x]()');
		el.view.contentDOM.focus();
		el.view.dispatch({ changes: { from: 8, insert: 'voorbeeld.nl' }, selection: { anchor: 20 }, userEvent: 'input.type' });
		await settled(el);
		expect(el.value).toBe('Zie [x](voorbeeld.nl)');
		expect(el._sendable()).toBe('Zie [x](https://voorbeeld.nl)');
		el._settle(true);
		expect(el.value).toBe('Zie [x](https://voorbeeld.nl)');
	});

	it('sends a link without text with the scheme of the address the caret is still in', async () => {
		el = await withValue('Zie []()');
		el.view.contentDOM.focus();
		el.view.dispatch({ changes: { from: 7, insert: 'voorbeeld.nl' }, selection: { anchor: 19 }, userEvent: 'input.type' });
		await settled(el);
		expect(el._sendable()).toBe('Zie <https://voorbeeld.nl>');
		el._settle(true);
		expect(el.value).toBe('Zie <https://voorbeeld.nl>');
	});

	it('tidies nothing in a readonly editor, neither what it counts nor what it sends', async () => {
		el = await withValue('Dakisolatie\n- ', 'readonly');
		expect(el._sendable()).toBe('Dakisolatie\n- ');
		el._settle(true);
		expect(el.value).toBe('Dakisolatie\n- ');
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
