import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './rich-text-editor.js';

/* syntax="hidden": marks are hidden where the caret is not, and come back for
 * the construct the caret or the selection touches. */

type El = HTMLElement & { value: string; syntax: string; readonly: boolean; updateComplete: Promise<unknown>; view: EditorView; runCommand(name: string): void };

const DOC = [
	'# Titel',
	'',
	'Het **burgerportaal** met `WCAG` en *nadruk*, ~~weg~~ en de [richtlijn](https://example.com) voor [@Anouk](user:1).',
	'',
	'- Eerste punt',
	'* Tweede punt',
	'1. Genummerd',
	'',
	'---',
	'',
	'```bash',
	'npm ci',
	'```',
	'',
	'Slot.',
].join('\n');

async function make(attrs = 'syntax="hidden"'): Promise<El> {
	const el = await fixture<El>(`<nldd-rich-text-editor accessible-label="t" ${attrs}></nldd-rich-text-editor>`);
	el.value = DOC;
	await el.updateComplete;
	await waitForUpdate(el);
	await focus(el);
	return el;
}

/** Marks show only in a focused editor. CodeMirror reports a change of focus
 *  a moment after the event. */
async function focus(el: El): Promise<void> {
	el.view.focus();
	await new Promise((resolve) => setTimeout(resolve, 30));
}

async function blur(el: El): Promise<void> {
	el.view.contentDOM.blur();
	await new Promise((resolve) => setTimeout(resolve, 30));
}

function caret(el: El, pos: number, head = pos): void {
	el.view.dispatch({ selection: { anchor: pos, head } });
}

function line(el: El, n: number): Element {
	return el.view.contentDOM.querySelectorAll('.cm-line')[n];
}

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** The text of a line without the copy button on the head of a code block. */
function lineText(line: Element): string {
	const copy = line.cloneNode(true) as Element;
	copy.querySelector('.cm-md-code-copy-wrap')?.remove();
	return copy.textContent ?? '';
}

describe('nldd-rich-text-editor syntax="hidden"', () => {
	let el: El;
	afterEach(() => cleanup(el));

	it('hides every mark when the editor loses focus, the last selection too', async () => {
		el = await make();
		caret(el, 'Het **bur'.length + '# Titel\n\n'.length);
		const marks = () => [...el.view.contentDOM.querySelectorAll('.cm-md-strong .cm-md-mark')].map((n) => n.textContent).join('');
		expect(marks()).toBe('****');
		await blur(el);
		expect(marks()).toBe('');
		await focus(el);
		expect(marks()).toBe('****');
	});

	it('shows the marks again after a toolbar button had focus during its command', async () => {
		el = await make();
		const marks = () => [...el.view.contentDOM.querySelectorAll('.cm-md-strong .cm-md-mark')].map((n) => n.textContent).join('');
		const button = document.createElement('button');
		el.after(button);
		// As a press does it: the button takes focus, the command runs, the text
		// gets focus back.
		button.focus();
		caret(el, 'Het **bur'.length + '# Titel\n\n'.length);
		el.view.focus();
		await new Promise((resolve) => setTimeout(resolve, 30));
		expect(marks()).toBe('****');
		button.remove();
	});

	it('draws no rule for bold with nothing in it while a toolbar button has focus', async () => {
		el = await make();
		el.value = '';
		await waitForUpdate(el);
		el.runCommand('bold');
		expect(el.value).toBe('****');
		await blur(el);
		expect(line(el, 0).querySelector('.cm-md-rule')).toBeNull();
		expect(line(el, 0).textContent).toBe('****');
		el.runCommand('italic');
		expect(el.value).toBe('******');
		await blur(el);
		expect(line(el, 0).querySelector('.cm-md-rule')).toBeNull();
	});

	it('hides the marks of inline constructs and headings where the caret is not', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		expect(line(el, 0).textContent).toBe('Titel');
		expect(line(el, 2).textContent).toContain('Het burgerportaal met WCAG en nadruk, weg en de richtlijn voor');
	});

	it('shows the marks of the construct the caret is in, and only those', async () => {
		el = await make();
		caret(el, DOC.indexOf('burgerportaal') + 3);
		const text = line(el, 2).textContent;
		expect(text).toContain('**burgerportaal**');
		expect(text).toContain(' WCAG ');
		expect(text).not.toContain('*nadruk*');
	});

	it('shows the marks of every construct a selection touches', async () => {
		el = await make();
		caret(el, DOC.indexOf('burgerportaal'), DOC.indexOf('nadruk') + 2);
		const text = line(el, 2).textContent;
		expect(text).toContain('**burgerportaal**');
		expect(text).toContain('`WCAG`');
		expect(text).toContain('*nadruk*');
	});

	it('shows the # of a heading while the caret is in it', async () => {
		el = await make();
		caret(el, 3);
		expect(line(el, 0).textContent).toBe('# Titel');
	});

	it('leaves the text of a link and its address while the caret is in it', async () => {
		el = await make();
		caret(el, DOC.indexOf('richtlijn') + 2);
		expect(line(el, 2).textContent).toContain('[richtlijn](https://example.com)');
	});

	it('leaves a mention to its own token', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		expect(line(el, 2).querySelector('.cm-md-mention-token')).not.toBeNull();
	});

	it('gives inline code room inside its tint while its backticks are hidden', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		expect(line(el, 2).querySelector('.cm-md-code .cm-md-code-bare')?.textContent).toBe('WCAG');
	});

	it('draws a --- line as a divider until the caret is on it', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		expect(line(el, 8).querySelector('.cm-md-rule')).not.toBeNull();
		caret(el, DOC.indexOf('---') + 1);
		expect(line(el, 8).textContent).toBe('---');
	});

	it('takes the fence lines of a code block out until the caret is in it', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		const lines = () => [...el.view.contentDOM.querySelectorAll('.cm-line')].map(lineText);
		expect(lines()).not.toContain('```bash');
		expect(lines()).toContain('npm ci');
		caret(el, DOC.indexOf('npm ci') + 2);
		expect(lines()).toContain('```bash');
		expect(lines()).toContain('```');
	});

	it('keeps the fences of a code block with no lines of its own', async () => {
		el = await make();
		el.value = 'Tekst\n\n```\n```\n\nSlot.';
		await el.updateComplete;
		await waitForUpdate(el);
		caret(el, el.view.state.doc.length);
		const lines = [...el.view.contentDOM.querySelectorAll('.cm-line')].map(lineText);
		expect(lines.filter((t) => t === '```')).toHaveLength(2);
	});

	it('draws a bullet as a dot and shows its character on the line the caret is on', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		const dash = line(el, 4);
		const star = line(el, 5);
		expect(dash.querySelector('.cm-md-bullet')?.textContent).toBe('-');
		expect(star.querySelector('.cm-md-bullet')?.textContent).toBe('*');
		expect(line(el, 6).querySelector('.cm-md-bullet')).toBeNull();
		caret(el, DOC.indexOf('Tweede') + 2);
		expect(line(el, 4).querySelector('.cm-md-bullet')).not.toBeNull();
		expect(line(el, 5).querySelector('.cm-md-bullet')).toBeNull();
	});

	it('draws no dot for a dash that is not a list item yet', async () => {
		el = await make();
		el.value = 'Tekst\n\n-';
		await el.updateComplete;
		await waitForUpdate(el);
		caret(el, 0);
		expect(el.view.contentDOM.querySelector('.cm-md-bullet')).toBeNull();
	});

	it('draws a quote as a line, and shows every > instead while the caret is in it, in the same place', async () => {
		el = await make();
		el.value = 'Tekst\n\n> Eerste regel\n> Tweede regel\n\nSlot.';
		await el.updateComplete;
		await waitForUpdate(el);
		const lines = () => [...el.view.contentDOM.querySelectorAll('.cm-line')].slice(2, 4);
		const hidden = (l: Element) => l.querySelector('.cm-md-quote-mark-hidden') !== null;
		const ruled = (l: Element) => l.classList.contains('cm-md-quote-line');
		const textLeft = (l: Element) => {
			const range = document.createRange();
			const node = [...l.querySelectorAll('*'), l].flatMap((e) => [...e.childNodes]).find((n) => n.nodeType === 3 && /[A-Z]/.test(n.textContent ?? ''))!;
			const at = node.textContent!.search(/[A-Z]/);
			range.setStart(node, at);
			range.setEnd(node, at + 1);
			return range.getBoundingClientRect().left;
		};
		caret(el, el.view.state.doc.length);
		expect(lines().map(ruled)).toEqual([true, true]);
		expect(lines().map(hidden)).toEqual([true, true]);
		const left = lines().map(textLeft);
		caret(el, el.value.indexOf('Tweede'));
		expect(lines().map(ruled)).toEqual([false, false]);
		expect(lines().map(hidden)).toEqual([false, false]);
		expect(lines().map(textLeft)).toEqual(left);
	});

	it('draws a line per level of a nested quote, where each > is, as nldd-rich-text does', async () => {
		const unloadTokens = loadTokens();
		el = await make('syntax="hidden" readonly');
		el.value = '> Niveau een\n> > Niveau twee\n> > > Niveau drie\n\n- > In een lijst\n\n- >   > Met spaties\n\n> Citaat\n>   - > met een lijst';
		await el.updateComplete;
		await waitForUpdate(el);
		const lines = [...el.view.contentDOM.querySelectorAll('.cm-line')];
		const rules = (l: Element) => getComputedStyle(l).backgroundPositionX.split(',').map((x) => parseFloat(x));
		// Where each > of the prefix is, from the left of its line.
		const marks = (l: Element) => {
			const left = l.getBoundingClientRect().left;
			const at: number[] = [];
			const walker = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
			for (let n = walker.nextNode(); n; n = walker.nextNode()) {
				const text = n.textContent!;
				for (let i = text.indexOf('>'); i !== -1; i = text.indexOf('>', i + 1)) {
					const range = document.createRange();
					range.setStart(n, i);
					range.setEnd(n, i + 1);
					at.push(range.getBoundingClientRect().left - left);
				}
			}
			return at;
		};
		expect([0, 1, 2, 4, 6, 9].map((i) => rules(lines[i]).length)).toEqual([1, 2, 3, 1, 2, 2]);
		for (const i of [0, 1, 2, 4, 6, 9]) {
			const at = marks(lines[i]);
			expect(at).toHaveLength(rules(lines[i]).length);
			rules(lines[i]).forEach((x, n) => expect(Math.abs(x - at[n])).toBeLessThanOrEqual(1));
		}
		unloadTokens();
	});

	it('hides the spare spaces after a >, which the result ignores, and keeps those of code', async () => {
		const unloadTokens = loadTokens();
		el = await make();
		el.value = '> > Zonder\n>   > Met\n\n>     code\n\nSlot.';
		await el.updateComplete;
		await waitForUpdate(el);
		caret(el, el.view.state.doc.length);
		const lines = () => [...el.view.contentDOM.querySelectorAll('.cm-line')];
		const textLeft = (l: Element) => {
			const walker = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
			for (let n = walker.nextNode(); n; n = walker.nextNode()) {
				const at = n.textContent!.search(/[A-Za-z]/);
				if (at === -1) continue;
				const range = document.createRange();
				range.setStart(n, at);
				range.setEnd(n, at + 1);
				return Math.round(range.getBoundingClientRect().left);
			}
			return NaN;
		};
		const rules = (l: Element) => getComputedStyle(l).backgroundPositionX;
		expect(textLeft(lines()[1])).toBe(textLeft(lines()[0]));
		expect(rules(lines()[1])).toBe(rules(lines()[0]));
		expect(lines()[1].textContent).toBe('> > Met');
		expect(lines()[3].textContent).toBe('>     code');
		caret(el, el.value.indexOf('Met'));
		expect(lines()[1].textContent).toBe('>   > Met');
		unloadTokens();
	});

	it('gives a > without a space after it the room of one, so every level is the same step', async () => {
		const unloadTokens = loadTokens();
		el = await make('syntax="hidden" readonly');
		el.value = '> > > Ruim\n\n>>> Krap\n\n> >>Half';
		await el.updateComplete;
		await waitForUpdate(el);
		const lines = [...el.view.contentDOM.querySelectorAll('.cm-line')];
		const textLeft = (l: Element) => {
			const walker = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
			for (let n = walker.nextNode(); n; n = walker.nextNode()) {
				const at = n.textContent!.search(/[A-Za-z]/);
				if (at === -1) continue;
				const range = document.createRange();
				range.setStart(n, at);
				range.setEnd(n, at + 1);
				return Math.round(range.getBoundingClientRect().left);
			}
			return NaN;
		};
		const rules = (l: Element) => getComputedStyle(l).backgroundPositionX;
		for (const i of [2, 4]) {
			expect(rules(lines[i])).toBe(rules(lines[0]));
			expect(textLeft(lines[i])).toBe(textLeft(lines[0]));
		}
		unloadTokens();
	});

	it('draws a lazy line at the level of the paragraph it goes on in, and no lines on empty lines at the end', async () => {
		const unloadTokens = loadTokens();
		el = await make('syntax="hidden" readonly');
		el.value = '> > > Drie\n> > lui\nook lui\n> >\n> > Twee\n> > >\n\nSlot.';
		await el.updateComplete;
		await waitForUpdate(el);
		const lines = [...el.view.contentDOM.querySelectorAll('.cm-line')];
		const levels = (l: Element) => (l.classList.contains('cm-md-quote-line') ? getComputedStyle(l).backgroundPositionX.split(',').length : 0);
		const textLeft = (l: Element) => {
			const walker = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
			for (let n = walker.nextNode(); n; n = walker.nextNode()) {
				const at = n.textContent!.search(/[A-Za-z]/);
				if (at === -1) continue;
				const range = document.createRange();
				range.setStart(n, at);
				range.setEnd(n, at + 1);
				return Math.round(range.getBoundingClientRect().left);
			}
			return NaN;
		};
		expect(lines.slice(0, 6).map(levels)).toEqual([3, 3, 3, 2, 2, 0]);
		expect(textLeft(lines[1])).toBe(textLeft(lines[0]));
		expect(textLeft(lines[2])).toBe(textLeft(lines[0]));
		unloadTokens();
	});

	it('keeps hiding the marks of bold inside a quote the caret is in', async () => {
		el = await make();
		el.value = '> Een **vet** woord\n> en meer\n\nSlot.';
		await el.updateComplete;
		await waitForUpdate(el);
		caret(el, el.value.indexOf('meer'));
		expect(el.view.contentDOM.querySelector('.cm-line')!.textContent).toBe('> Een vet woord');
	});

	it('hides every mark when read-only, the selection included', async () => {
		el = await make('syntax="hidden" readonly');
		caret(el, DOC.indexOf('burgerportaal') + 3);
		expect(line(el, 2).textContent).not.toContain('**');
		expect(line(el, 0).textContent).toBe('Titel');
	});

	it('hides the marks by default, and follows a change of the attribute', async () => {
		el = await make('');
		caret(el, DOC.indexOf('Slot'));
		expect(line(el, 0).textContent).toBe('Titel');
		expect(el.hasAttribute('syntax')).toBe(false);
		el.syntax = 'visible';
		await el.updateComplete;
		expect(line(el, 0).textContent).toBe('# Titel');
		expect(el.getAttribute('syntax')).toBe('visible');
		el.syntax = 'hidden';
		await el.updateComplete;
		expect(line(el, 0).textContent).toBe('Titel');
	});

	describe('a link that runs over a line break (#606)', () => {
		const text = () => [...el.view.contentDOM.querySelectorAll('.cm-line')].map(lineText).join('\n');

		it.each([
			['before the address', 'Zie [de wet](\nhttps://example.com) voor meer.'],
			['before the title', 'Zie [de wet](https://example.com\n"Titel") voor meer.'],
			['before the closing bracket', 'Zie [de wet](https://example.com\n) voor meer.'],
			['in a list item', '- Zie [de wet](\n  https://example.com) voor meer.'],
			['in a quote', '> Zie [de wet](\n> https://example.com) voor meer.'],
		])('reads as a link on one line until the caret is in it, with a break %s', async (_, markdown) => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
			el.value = markdown;
			await waitForUpdate(el);
			const shown = text();
			expect(shown).toMatch(/Zie de wet voor meer\.$/);
			expect(shown).not.toContain('\n');
			await focus(el);
			caret(el, markdown.indexOf('wet'));
			expect(text()).toContain('[de wet](');
			expect(text()).toContain('https://example.com');
			expect(text().split('\n')).toHaveLength(2);
			caret(el, markdown.length);
			expect(text()).toBe(shown);
			caret(el, markdown.indexOf('wet'));
			await blur(el);
			expect(text()).toBe(shown);
			expect(el.value).toBe(markdown);
		});

		it('opens with it, takes text, and follows a new value', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t" value="Zie [de wet](&#10;https://example.com) voor meer."></nldd-rich-text-editor>');
			await waitForUpdate(el);
			expect(text()).toBe('Zie de wet voor meer.');
			el.view.dispatch({ changes: { from: 0, insert: 'X' } });
			expect(text()).toBe('XZie de wet voor meer.');
			el.value = 'Zie [de wet](https://example.com) voor meer.';
			await waitForUpdate(el);
			expect(text()).toContain('Zie de wet');
			expect(text()).not.toContain('](');
		});

		it('takes it from the clipboard', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
			await waitForUpdate(el);
			await focus(el);
			let inputs = 0;
			el.addEventListener('input', () => { inputs++; });
			const data = new DataTransfer();
			data.setData('text/plain', 'Zie [de wet](\nhttps://example.com) voor meer.');
			el.view.contentDOM.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
			await waitForUpdate(el);
			expect(text()).toBe('Zie de wet voor meer.');
			expect(inputs).toBeGreaterThan(0);
		});

		it('puts one badge after it, in and out of the link', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
			const markdown = 'Zie [de wet](\nhttps://example.com) en [de regel](https://example.org) voor meer.';
			el.value = markdown;
			await waitForUpdate(el);
			const badges = () => el.view.contentDOM.querySelectorAll('.cm-link-badge').length;
			expect(badges()).toBe(2);
			await focus(el);
			caret(el, markdown.indexOf('wet'));
			expect(badges()).toBe(2);
			caret(el, markdown.length);
			expect(badges()).toBe(2);
		});

		it('hides its marks in a read-only editor, and shows them with syntax="visible"', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t" readonly></nldd-rich-text-editor>');
			el.value = '[de wet](\nhttps://example.com) voor meer.';
			await waitForUpdate(el);
			expect(text()).toBe('de wet voor meer.');
			el.syntax = 'visible';
			await waitForUpdate(el);
			expect(text()).toBe(el.value);
		});

		it('still hides the marks of a link whose text runs over a line break', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
			el.value = 'Zie [de\nwet](https://example.com) voor meer.';
			await waitForUpdate(el);
			expect(text()).toBe('Zie de\nwet voor meer.');
		});

		it('keeps a mention over a line break a token', async () => {
			el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
			el.value = 'Vraag [@Anouk](\nuser:1) dit.';
			await waitForUpdate(el);
			expect(el.view.contentDOM.querySelector('.cm-md-mention-token, [class*="mention-token"]')).not.toBeNull();
		});
	});

	it('keeps the value plain markdown', async () => {
		el = await make();
		caret(el, DOC.indexOf('Slot'));
		expect(el.value).toBe(DOC);
	});

	it('joins a selection on one line that is drawn as if it ran over three', async () => {
		el = await make();
		const from = DOC.indexOf('burgerportaal');
		el.view.focus();
		caret(el, from, from + 'burgerportaal'.length);
		await frame();
		const layer = el.view.dom.querySelector('.cm-selectionLayer')!;
		const piece = layer.querySelector<HTMLElement>('.cm-selectionBackground')!;
		const right = piece.offsetLeft + piece.offsetWidth;
		// What Safari drew: from the start to the line end, a full row, and from
		// the line start to the end.
		const wide = piece.cloneNode() as HTMLElement;
		const tail = piece.cloneNode() as HTMLElement;
		tail.style.left = '0px';
		tail.style.width = `${right}px`;
		piece.style.width = '600px';
		layer.append(wide, tail);
		await frame();
		const pieces = [...layer.querySelectorAll<HTMLElement>('.cm-selectionBackground')];
		expect(pieces).toHaveLength(1);
		expect(pieces[0].offsetLeft + pieces[0].offsetWidth).toBe(right);
	});
});
