import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../test-utils.js';
import { toPlainHtml } from './plain-html-from-nodes.js';
import '../components/content/code-viewer/code-viewer.js';
import '../components/content/rich-text/rich-text.js';
import '../components/content/tag/tag.js';
import '../components/content/text/text.js';
import '../components/lists-and-tables/cells/text-cell/text-cell.js';
import '../components/lists-and-tables/table/table.js';
import '../components/navigation/link/link.js';

describe('toPlainHtml', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	async function convert(html: string): Promise<string> {
		el = await fixture<HTMLElement>(`<div>${html}</div>`);
		await waitForUpdate(el);
		const box = document.createElement('div');
		box.append(toPlainHtml(el.childNodes));
		return box.innerHTML.replace(/\s+/g, ' ').replace(/> (?=\S)|(?<=\S) (?=<\/)/g, (space) => space.trim());
	}

	it('keeps what means something elsewhere, and nothing of the page', async () => {
		expect(await convert('<p class="a" style="color: red" onclick="x()">Een <strong id="b">twee</strong></p><script>1</script><button>Open</button><p hidden>Weg</p><span aria-hidden="true">Weg</span>'))
			.toBe('<p>Een <strong>twee</strong></p>');
	});

	it('leaves out bold that is no heavier than the text around it, as Google Docs puts around what it copies', async () => {
		expect(await convert('<p>Een <b style="font-weight: normal">twee</b> <strong>drie</strong></p>')).toBe('<p>Een twee <strong>drie</strong></p>');
		expect(await convert('<b id="docs-internal-guid-1"><p>Een</p></b>')).toBe('<p>Een</p>');
	});

	it('leaves out what a style hides', async () => {
		expect(await convert('<p>Een</p><p style="display: none">Weg</p><p>Twee <span style="display: none">weg</span></p>')).toBe('<p>Een</p><p>Twee</p>');
	});

	it('gives a link its whole address, and drops a script', async () => {
		expect(await convert('<a href="/a" target="_blank">A</a><a href="javascript:x()">B</a>')).toBe(`<a href="${location.origin}/a">A</a><a>B</a>`);
	});

	it('drops a link address that runs or holds a page of its own', async () => {
		expect(await convert('<a href="vbscript:msgbox(1)">A</a><a href="data:text/html,<b>x</b>">B</a><a href=" JavaScript:x()">C</a>')).toBe('<a>A</a><a>B</a><a>C</a>');
		expect(await convert('<p><nldd-link href="vbscript:msgbox(1)" text="A"></nldd-link><nldd-link href="data:text/html,x" text="B"></nldd-link></p>')).toBe('<p><a>A</a><a>B</a></p>');
	});

	it('keeps the data: address of an image', async () => {
		expect(await convert('<img src="data:image/png;base64,AAAA" alt="Dak"><img src="javascript:x()" alt="Muur">')).toBe('<img src="data:image/png;base64,AAAA" alt="Dak"><img alt="Muur">');
	});

	it('takes the text of components', async () => {
		expect(await convert('<nldd-text text="Een\ntwee"></nldd-text><nldd-text><p>Met <nldd-link href="https://voorbeeld.nl/" text="link" target="_blank"></nldd-link></p></nldd-text><p><nldd-tag text="Nieuw"></nldd-tag></p>'))
			.toBe('<p>Een<br>twee</p><p>Met <a href="https://voorbeeld.nl/">link</a></p><p>Nieuw</p>');
	});

	it('gives a link without an address it can read without one', async () => {
		expect(await convert('<p><nldd-link href="http://[" text="kapot"></nldd-link></p><p><a href="http://[">ook</a></p>')).toBe('<p><a>kapot</a></p><p><a>ook</a></p>');
	});

	it('gives an image or a link without an address none, not the address of the page', async () => {
		expect(await convert('<p><img src="" alt="Foto"><a href="">tekst</a></p>')).toBe('<p><img alt="Foto"><a>tekst</a></p>');
	});

	it('gives the code of a code viewer with its language', async () => {
		expect(await convert('<nldd-code-viewer language="js">const a = 1;</nldd-code-viewer>')).toBe('<pre><code class="language-js">const a = 1;</code></pre>');
	});

	it('writes an nldd-table as a table', async () => {
		expect(await convert('<nldd-table><nldd-table-row slot="header"><nldd-text-cell text="Stuk"></nldd-text-cell></nldd-table-row><nldd-table-row><nldd-text-cell text="Offerte"></nldd-text-cell></nldd-table-row></nldd-table>'))
			.toMatch(/^<table><tr><th>.*Stuk.*<\/th><\/tr><tr><td>.*Offerte.*<\/td><\/tr><\/table>$/s);
	});

	it('writes the rows of an nldd-table in a cell once, as text in that cell', async () => {
		const html = await convert('<nldd-table><nldd-table-row><nldd-text-cell text="Buiten"></nldd-text-cell><div><nldd-table><nldd-table-row><nldd-text-cell text="Binnen"></nldd-text-cell></nldd-table-row></nldd-table></div></nldd-table-row></nldd-table>');
		expect(html.match(/Binnen/g)).toHaveLength(1);
		expect(html.match(/<tr>/g)).toHaveLength(2);
	});

	it('writes the @ of a mention and the box of a task', async () => {
		expect(await convert('<nldd-rich-text><p><span data-mention>Anouk</span></p><ul><li><input type="checkbox" checked>Klaar</li></ul></nldd-rich-text>')).toContain('<p>@Anouk</p><ul><li>☑ Klaar</li></ul>');
	});

	it('keeps the box of a task with tasks, for an editor', async () => {
		const list = await fixture<HTMLElement>('<ul><li><input type="checkbox" checked>Klaar</li></ul>');
		const box = document.createElement('div');
		box.append(toPlainHtml([list], { tasks: true }));
		expect(box.innerHTML).toBe('<ul><li><input type="checkbox" checked="">Klaar</li></ul>');
		cleanup(list);
	});
});
