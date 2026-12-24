import { describe, it, expect, afterEach, vi } from 'vitest';
import { EditorState } from '@codemirror/state';
import { ensureSyntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import './rich-text-editor.js';
import type { NLDDRichTextEditor } from './rich-text-editor.js';
import { markdownEditing, markdownLanguage } from './rich-text-editor.markdown.js';
import { renumberOrderedLists } from './rich-text-editor.ordered-list.js';

type El = NLDDRichTextEditor & { view: EditorView };

/** The block nodes markdown finds in `doc`. */
function blocks(doc: string): string[] {
	const state = EditorState.create({ doc, extensions: [markdownLanguage(true), markdownEditing] });
	const out: string[] = [];
	ensureSyntaxTree(state, doc.length, 5000)!.iterate({
		enter: (node) => { if (['BulletList', 'OrderedList', 'Blockquote', 'FencedCode', 'ATXHeading1', 'Paragraph'].includes(node.name)) out.push(node.name); },
	});
	return out;
}

describe('a line indented four spaces or more (#435)', () => {
	it('is text, whatever it starts with', () => {
		expect(blocks('Agenda:\n\n    - punt 1\n    - punt 2')).toEqual(['Paragraph', 'Paragraph', 'Paragraph']);
		expect(blocks('    # kop')).toEqual(['Paragraph']);
		expect(blocks('    > citaat')).toEqual(['Paragraph']);
		expect(blocks('    ```\n    x')).toEqual(['Paragraph', 'Paragraph']);
	});

	it('counts from the text of the list item it is in', () => {
		expect(blocks('- a\n  - b')).toEqual(['BulletList', 'Paragraph', 'BulletList', 'Paragraph']);
		expect(blocks('- a\n\n      - b')).toEqual(['BulletList', 'Paragraph', 'Paragraph']);
	});

	it('is not renumbered as an item', () => {
		expect(renumberOrderedLists('    1. a\n    3. b')).toEqual([]);
		expect(renumberOrderedLists('1. a\n\n       3. b')).toEqual([]);
	});
});

describe('nldd-rich-text-editor paste', () => {
	let el: El;
	afterEach(() => cleanup(el));

	async function editor(value: string, caret = value.length): Promise<El> {
		el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
		el.value = value;
		await el.updateComplete; await waitForUpdate(el);
		el.view.dispatch({ selection: { anchor: caret } });
		return el;
	}

	function paste(text: string, plain = false): void {
		const content = el.view.contentDOM;
		if (plain) content.dispatchEvent(new KeyboardEvent('keydown', { key: 'V', code: 'KeyV', metaKey: true, shiftKey: true, bubbles: true, cancelable: true }));
		else content.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
		const data = new DataTransfer();
		data.setData('text/plain', text);
		content.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
	}

	const doc = (): string => el.view.state.doc.toString();

	it('takes the shared indent away, so an indented list is a list', async () => {
		await editor('Agenda:\n\n');
		paste('    - punt 1\n    - punt 2');
		expect(doc()).toBe('Agenda:\n\n- punt 1\n- punt 2');
	});

	it('keeps a nested list nested', async () => {
		await editor('');
		paste('    - punt\n      - sub');
		expect(doc()).toBe('- punt\n  - sub');
	});

	it('makes a list from Word or Outlook bullets', async () => {
		await editor('');
		paste('•\tpunt 1\n•\tpunt 2\n\to\tsub');
		expect(doc()).toBe('- punt 1\n- punt 2\n  - sub');
	});

	it('makes a number with a tab a markdown number', async () => {
		await editor('');
		paste('1.\teen\n2.\ttwee');
		expect(doc()).toBe('1. een\n2. twee');
	});

	it('takes the level of the empty item it lands on', async () => {
		await editor('- a\n- ');
		paste('- b\n- c');
		expect(doc()).toBe('- a\n- b\n- c');
	});

	it('nests one level when the pasted list is indented', async () => {
		await editor('- a\n- ');
		paste('    - b\n    - c');
		expect(doc()).toBe('- a\n  - b\n  - c');
	});

	it('nests under a numbered item at the column of its text', async () => {
		await editor('1. a\n2. ');
		paste('  - b');
		expect(doc()).toBe('1. a\n   - b');
	});

	it('takes the level of the item above on an empty line', async () => {
		await editor('- a\n  - b\n');
		paste('- c');
		expect(doc()).toBe('- a\n  - b\n  - c');
	});

	it('starts a list of its own without a list above', async () => {
		await editor('Tekst\n\n');
		paste('  - a\n  - b');
		expect(doc()).toBe('Tekst\n\n- a\n- b');
	});

	it('keeps the indent of code in a block in a list item, and after the list', async () => {
		await editor('');
		const steps = '- Zet dit in config.json:\n\n  ```\n  {\n    "naam": "x"\n  }\n  ```\n- Start de app.\n\n```\ndef f():\n    return 1\n```';
		paste(steps);
		expect(doc()).toBe(steps);
		cleanup(el);
		await editor('- a\n- ');
		paste('    - b\n\n      ```\n      x\n        y\n      ```');
		expect(doc()).toBe('- a\n  - b\n\n    ```\n    x\n      y\n    ```');
	});

	it('leaves a dash or star in a code block in a list item as code', async () => {
		await editor('');
		const steps = '1. Voeg de workflow toe:\n\n   ```yaml\n   steps:\n     - uses: checkout\n       with:\n         depth: 0\n   ```\n\n   ```js\n   /**\n    * Telt op.\n    */\n   ```';
		paste(steps);
		expect(doc()).toBe(steps);
	});

	it('takes the shared indent off text that is no list', async () => {
		await editor('');
		paste('    tekst\n      meer');
		expect(doc()).toBe('tekst\n  meer');
	});

	it('applies over a selection of several lines, as after select all', async () => {
		await editor('regel een\nregel twee');
		el.view.dispatch({ selection: { anchor: 0, head: el.view.state.doc.length } });
		paste('    - a\n    - b');
		expect(doc()).toBe('- a\n- b');
	});

	it('leaves a paste in the middle of a line', async () => {
		await editor('zie ');
		paste('  - x');
		expect(doc()).toBe('zie   - x');
	});

	it('starts a list of several lines on the next line, after the text of an item', async () => {
		await editor('- Eerste punt\n- Tweede punt');
		paste('  - Aanvraag A-1042\n      - Dakisolatie\n      - In behandeling\n  - Aanvraag A-1043');
		expect(doc()).toBe('- Eerste punt\n- Tweede punt\n  - Aanvraag A-1042\n    - Dakisolatie\n    - In behandeling\n  - Aanvraag A-1043');
		expect(el.view.state.selection.main.head).toBe(doc().length);
	});

	it('takes the level of the item for a list without indent', async () => {
		await editor('- Tweede punt');
		paste('- a\n- b');
		expect(doc()).toBe('- Tweede punt\n- a\n- b');
	});

	it('starts a list after a paragraph on the next line', async () => {
		await editor('Agenda:');
		paste('- a\n- b');
		expect(doc()).toBe('Agenda:\n- a\n- b');
	});

	it('leaves text of several lines after text as it is', async () => {
		await editor('- Tweede punt');
		paste(' en meer\nregels');
		expect(doc()).toBe('- Tweede punt en meer\nregels');
	});

	it('leaves a paste in a code block', async () => {
		await editor('```\n\n```', 4);
		paste('    - x');
		expect(doc()).toBe('```\n    - x\n```');
	});

	it('applies over a selected code block, which the paste replaces', async () => {
		await editor('```\ncode\n```');
		el.view.dispatch({ selection: { anchor: 0, head: el.view.state.doc.length } });
		paste('•\tpunt');
		expect(doc()).toBe('- punt');
	});

	it('brings back the text as pasted with one undo', async () => {
		await editor('');
		paste('    - a');
		expect(doc()).toBe('- a');
		el.undo();
		expect(doc()).toBe('    - a');
	});

	it('pastes as it is with Option+Shift+Cmd+V, where Option changes the key', async () => {
		await editor('');
		el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key: '◊', code: 'KeyV', metaKey: true, altKey: true, shiftKey: true, bubbles: true }));
		const data = new DataTransfer();
		data.setData('text/plain', '•\tpunt');
		el.view.contentDOM.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
		expect(doc()).toBe('•\tpunt');
	});

	it('pastes the text as it is with Cmd/Ctrl+Shift+V', async () => {
		await editor('');
		paste('•\tpunt', true);
		expect(doc()).toBe('•\tpunt');
	});

	it('reads the clipboard itself where Cmd+Shift+V brings no paste event, and pastes once', async () => {
		await editor('');
		vi.spyOn(navigator.clipboard, 'readText').mockResolvedValue('•\tpunt');
		const content = el.view.contentDOM;
		content.dispatchEvent(new KeyboardEvent('keydown', { key: 'V', code: 'KeyV', metaKey: true, shiftKey: true, bubbles: true, cancelable: true }));
		await vi.waitFor(() => expect(doc()).toBe('•\tpunt'));
		// A paste event that comes after all: the text is there already.
		const data = new DataTransfer();
		data.setData('text/plain', '•\tpunt');
		content.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
		expect(doc()).toBe('•\tpunt');
		vi.restoreAllMocks();
	});

	it('leaves the clipboard it read alone when the paste event comes while reading', async () => {
		await editor('');
		let resolve!: (text: string) => void;
		vi.spyOn(navigator.clipboard, 'readText').mockReturnValue(new Promise((r) => { resolve = r; }));
		const content = el.view.contentDOM;
		content.dispatchEvent(new KeyboardEvent('keydown', { key: 'V', code: 'KeyV', metaKey: true, shiftKey: true, bubbles: true, cancelable: true }));
		await new Promise((r) => setTimeout(r, 150));
		const data = new DataTransfer();
		data.setData('text/plain', '•\tpunt');
		content.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
		resolve('•\tpunt');
		await new Promise((r) => setTimeout(r));
		expect(doc()).toBe('•\tpunt');
		vi.restoreAllMocks();
	});
});

describe('nldd-rich-text-editor paste of formatted text', () => {
	let el: El;
	afterEach(() => cleanup(el));

	async function editor(value: string, caret = value.length): Promise<El> {
		el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
		el.value = value;
		await el.updateComplete; await waitForUpdate(el);
		el.view.dispatch({ selection: { anchor: caret } });
		return el;
	}

	function paste(html: string, text: string, plain = false): void {
		const content = el.view.contentDOM;
		if (plain) content.dispatchEvent(new KeyboardEvent('keydown', { key: 'V', code: 'KeyV', metaKey: true, shiftKey: true, bubbles: true, cancelable: true }));
		else content.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
		const data = new DataTransfer();
		data.setData('text/plain', text);
		data.setData('text/html', html);
		content.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
	}

	const doc = (): string => el.view.state.doc.toString();

	it('keeps inline code from a page, with the styles a browser copies along', async () => {
		await editor('');
		paste('<meta charset="utf-8"><p style="margin: 0px; font-family: RijksSans;">Met een <code style="font-family: monospace;">nldd-rich-text-editor</code><span style="color: rgb(230, 230, 230);"> erin</span></p>', 'Met een nldd-rich-text-editor erin');
		expect(doc()).toBe('Met een `nldd-rich-text-editor` erin');
	});

	it('keeps bold, links and lists', async () => {
		await editor('');
		paste('<p>Zie <b>dit</b> en <a href="https://voorbeeld.nl/a">de aanvraag</a></p><ul><li>Dakisolatie</li><li>Warmtepomp</li></ul>', 'Zie dit en de aanvraag\nDakisolatie\nWarmtepomp');
		expect(doc()).toBe('Zie **dit** en [de aanvraag](https://voorbeeld.nl/a)\n\n- Dakisolatie\n- Warmtepomp');
	});

	it('pastes the text as it is when the formatting says nothing more, as code from an editor or Google Docs', async () => {
		await editor('');
		paste('<div style="color: #ccc;"><div><span>let x = a * b * c;</span></div></div>', 'let x = a * b * c;');
		expect(doc()).toBe('let x = a * b * c;');
		cleanup(el);
		await editor('');
		paste('<b style="font-weight: normal;" id="docs-internal-guid-1"><span>Dakisolatie</span></b>', 'Dakisolatie');
		expect(doc()).toBe('Dakisolatie');
	});

	it('pastes code from an editor as it is, also with bold or italic in its colors', async () => {
		await editor('');
		const code = 'def tel_op(a, b):\n    # som van *alles*\n    return a * b';
		paste('<meta charset="utf-8"><div style="color: #d4d4d4;background-color: #1e1e1e;font-family: Menlo;white-space: pre;"><div><span style="color: #569cd6;">def</span><span> tel_op(a, b):</span></div><div><span>    </span><span style="color: #6a9955;font-style: italic;"># som van *alles*</span></div><div><span>    </span><span style="color: #c586c0;font-weight: bold;">return</span><span> a * b</span></div></div>', code);
		expect(doc()).toBe(code);
	});

	it('keeps the formatting around text in white-space: pre, as a tab in a mail or a code block in an answer', async () => {
		await editor('');
		paste('<p><b>Let op</b>: zie <a href="https://voorbeeld.nl/a">de aanvraag</a></p><p>Aanvraag<span style="white-space:pre">\t</span>A-1042</p>', 'Let op: zie de aanvraag\nAanvraag\tA-1042');
		expect(doc()).toBe('**Let op**: zie [de aanvraag](https://voorbeeld.nl/a)\n\nAanvraag A-1042');
		cleanup(el);
		await editor('');
		paste('<p>Hier is <b>code</b>:</p><ul><li>een</li></ul><pre><code class="language-python" style="white-space: pre;"><span>def f():</span>\n<span>    return 1</span></code></pre><p>Klaar.</p>', 'Hier is code:\neen\ndef f():\n    return 1\nKlaar.');
		expect(doc()).toBe('Hier is **code**:\n\n- een\n\n```python\ndef f():\n    return 1\n```\n\nKlaar.');
	});

	it('makes a code block of lines in white-space: pre among other text, and a line of one', async () => {
		await editor('');
		paste('<h2>Wijziging</h2><div style="white-space: pre;"><div><span style="font-weight: bold;">- oud</span></div><div>+   nieuw</div></div><p>Zie <b>dit</b>.</p><div style="white-space: pre;">een regel</div>', 'Wijziging\n- oud\n+   nieuw\nZie dit.\neen regel');
		expect(doc()).toBe('## Wijziging\n\n```\n- oud\n+   nieuw\n```\n\nZie **dit**.\n\neen regel');
	});

	it('keeps the lines of text that keeps its line breaks, as a message in a chat', async () => {
		await editor('');
		paste('<meta charset="utf-8"><span style="color: rgb(0, 0, 0); white-space: pre-wrap;">Regel een\nRegel twee </span><a href="https://voorbeeld.nl/a" style="white-space: pre-wrap;">de aanvraag</a>', 'Regel een\nRegel twee de aanvraag');
		expect(doc()).toBe('Regel een\nRegel twee [de aanvraag](https://voorbeeld.nl/a)');
		cleanup(el);
		await editor('');
		paste('<meta charset="utf-8"><span style="font-size: 11pt; white-space: pre; white-space: pre-wrap;"><b>Dakisolatie</b></span>', 'Dakisolatie');
		expect(doc()).toBe('**Dakisolatie**');
	});

	it('pastes the text as it is in code, and with Cmd/Ctrl+Shift+V', async () => {
		await editor('```\n\n```', 4);
		paste('<b>Vet</b>', 'Vet');
		expect(doc()).toBe('```\nVet\n```');
		cleanup(el);
		await editor('');
		paste('<b>Vet</b>', 'Vet', true);
		expect(doc()).toBe('Vet');
	});

	it('puts a heading, quote or table on lines of its own when it lands in a line with text', async () => {
		await editor('Zie ');
		paste('<h2>Kop</h2>', 'Kop');
		expect(doc()).toBe('Zie \n## Kop');
		cleanup(el);
		await editor('tekst', 0);
		paste('<blockquote><p><b>Citaat</b></p></blockquote>', 'Citaat');
		expect(doc()).toBe('> **Citaat**\n\ntekst');
		cleanup(el);
		await editor('Zie  hier', 4);
		paste('<table><tr><th>A</th></tr><tr><td>1</td></tr></table>', 'A\n1');
		expect(doc()).toBe('Zie \n\n| A |\n| --- |\n| 1 |\n\n hier');
		cleanup(el);
		await editor('tekst', 0);
		paste('<ul><li>a</li><li>b</li></ul>', 'a\nb');
		expect(doc()).toBe('- a\n- b\n\ntekst');
	});

	it('keeps the text after a paste that ends in a block out of that block', async () => {
		await editor('Zie  hier', 4);
		paste('<p>Eerst</p><ul><li>a</li><li>b</li></ul>', 'Eerst\na\nb');
		expect(doc()).toBe('Zie Eerst\n\n- a\n- b\n\n hier');
		cleanup(el);
		await editor('Zie  hier', 4);
		paste('<p><b>Eerst</b></p><h2>Kop</h2>', 'Eerst\nKop');
		expect(doc()).toBe('Zie **Eerst**\n\n## Kop\n hier');
		cleanup(el);
		await editor('\ntekst', 0);
		paste('<p>Eerst</p><blockquote><p>Citaat</p></blockquote>', 'Eerst\nCitaat');
		expect(doc()).toBe('Eerst\n\n> Citaat\n\ntekst');
	});

	it('keeps the line under a list pasted at the end of a line out of that list', async () => {
		await editor('Zie:\nVolgende', 4);
		paste('<ul><li>a</li><li><b>b</b></li></ul>', 'a\nb');
		expect(doc()).toBe('Zie:\n- a\n- **b**\n\nVolgende');
	});

	it('keeps a list tight that a list pasted at the end of an item goes on in', async () => {
		await editor('- Zie:\n- Volgende', 6);
		paste('<ul><li>a</li><li><b>b</b></li></ul>', 'a\nb');
		expect(doc()).toBe('- Zie:\n- a\n- **b**\n- Volgende');
	});

	it('puts all rows of a table pasted on an empty item in that item', async () => {
		await editor('- x\n- \n- y', 6);
		paste('<table><tr><th>h</th><th>i</th></tr><tr><td>1</td><td>2</td></tr></table>', 'h\ti\n1\t2');
		expect(doc()).toBe('- x\n- | h | i |\n  | --- | --- |\n  | 1 | 2 |\n- y');
	});

	it('puts an empty line before a table under a line of text', async () => {
		await editor('Zie\n');
		paste('<table><tr><th>A</th></tr><tr><td>1</td></tr></table>', 'A\n1');
		expect(doc()).toBe('Zie\n\n| A |\n| --- |\n| 1 |');
	});

	it('pastes one cell of a spreadsheet as its text', async () => {
		await editor('Bedrag: ');
		paste('<google-sheets-html-origin><table><tbody><tr><td><b>42</b></td></tr></tbody></table></google-sheets-html-origin>', '42');
		expect(doc()).toBe('Bedrag: **42**');
	});

	it('makes a list of the paragraphs Word and Outlook write for one, nested and numbered', async () => {
		await editor('');
		paste(`<p class=MsoListParagraphCxSpFirst style='margin-left:.5in;mso-list:l0 level1 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>·<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp;&nbsp; </span></span><![endif]><b>Dakisolatie</b></p>
<p class=MsoListParagraphCxSpMiddle style='margin-left:1.0in;mso-list:l0 level2 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>o<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp; </span></span><![endif]>Offerte</p>
<p class=MsoListParagraphCxSpLast style='margin-left:.5in;mso-list:l0 level1 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>·<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp;&nbsp; </span></span><![endif]>Warmtepomp</p>
<p class=MsoListParagraph style='mso-list:l1 level1 lfo2'><![if !supportLists]><span style='mso-list:Ignore'>1.<span>&nbsp;&nbsp; </span></span><![endif]><i>Eerst</i></p>`, 'Dakisolatie\nOfferte\nWarmtepomp\nEerst');
		expect(doc()).toBe('- **Dakisolatie**\n  - Offerte\n- Warmtepomp\n\n1. *Eerst*');
	});

	it('nests a level Word skips one deeper, and numbers a list of 1.1.', async () => {
		await editor('');
		paste(`<p style='mso-list:l0 level1 lfo1'><span style='mso-list:Ignore'>1.<span>&nbsp; </span></span>Hoofdstuk</p><p style='mso-list:l0 level2 lfo1'><span style='mso-list:Ignore'>1.1.<span>&nbsp; </span></span>Paragraaf</p><p style='mso-list:l0 level4 lfo1'><span style='mso-list:Ignore'>§<span>&nbsp; </span></span>Diep</p><p style='mso-list:l0 level4 lfo1'><span style='mso-list:Ignore'>§<span>&nbsp; </span></span>Ook diep</p><p style='mso-list:l0 level2 lfo1'><span style='mso-list:Ignore'>1.2.<span>&nbsp; </span></span>Tweede</p><p style='mso-list:l0 level1 lfo1'><span style='mso-list:Ignore'>2.<span>&nbsp; </span></span>Slot</p>`, 'x');
		expect(doc()).toBe('1. Hoofdstuk\n   1. Paragraaf\n      - Diep\n      - Ook diep\n   2. Tweede\n2. Slot');
	});

	it('keeps bold, italic and struck text that Google Docs writes in the style of a span', async () => {
		await editor('');
		paste('<b style="font-weight:normal;" id="docs-internal-guid-1"><p><span style="font-weight:700">Vet</span> en <span style="font-style:italic">schuin</span> en <span style="text-decoration:line-through">weg</span></p></b>', 'Vet en schuin en weg');
		expect(doc()).toBe('**Vet** en *schuin* en ~~weg~~');
	});

	it('keeps the boxes of a task list and the text of a button, as the name in a chat', async () => {
		await editor('');
		paste('<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled checked> Klaar</li><li class="task-list-item"><input type="checkbox" disabled> Open</li></ul><p><button class="user-popover">anna</button></p><p>Hoi <b>allemaal</b></p>', 'Klaar\nOpen\nanna\nHoi allemaal');
		expect(doc()).toBe('- [x] Klaar\n- [ ] Open\n\nanna\n\nHoi **allemaal**');
	});

	it('writes the alt text of an image that is only in the clipboard, and no link that runs', async () => {
		await editor('');
		paste('<p>Zie <b>de grafiek</b>: <img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet per maand"> en <img src="file:///C:/Users/jan/AppData/Local/Temp/msohtmlclip1/clip_image001.png"> en <a href="javascript:alert(1)">Klik</a></p>', 'Zie de grafiek:');
		expect(doc()).toBe('Zie **de grafiek**: Omzet per maand en en Klik');
	});

	it('writes the alt text of an image that is only in the clipboard also without other formatting', async () => {
		await editor('');
		paste('<p>Zie <img src="data:image/png;base64,iVBORw0KGgo=" alt="Omzet per maand"></p>', 'Zie ');
		expect(doc()).toBe('Zie Omzet per maand');
	});

	it('runs nothing that comes along', async () => {
		const win = window as unknown as { pastedRan?: boolean };
		await editor('');
		paste('<img src="x" onerror="window.pastedRan = true"><b>Vet</b><script>window.pastedRan = true</script>', 'Vet');
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(win.pastedRan).toBeUndefined();
		expect(doc()).toContain('**Vet**');
	});
});
