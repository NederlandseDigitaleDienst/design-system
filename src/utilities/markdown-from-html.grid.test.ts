import { describe, it, expect } from 'vitest';
import { toMarkdown } from './markdown-from-html.js';
import { fromMarkdown } from '../patterns/message-text.js';

// Every piece, in every element around it, between every pair of neighbors:
// what the message shows of the Markdown has the text, the links and no more
// formatting than the HTML. Spaces may differ: one can go between a sign and a
// letter, and formatting may go where a renderer cannot show it. So may the
// `http://` before a `www.` address, and a mark against a letter goes on to
// the end of the word.
const PIECES = [
	'vraag', 'Let op:', '(1)', 'x.', '"Goed"', 'a*b', 'a_b', '~5', '==x==', 'C:\\', '[1](bijlage)', '&lt;id&gt;',
	'www.x.nl/~jan', 'https://x.nl/a_b_', 'zie https://x.nl.', '“www.x.nl/~jan”', '-www.x.nl/~a',
	'<a href="https://x.nl/r">de regels</a>', '<a href="https://x.nl/r">de regels</a>.', '<a href="https://x.nl/">https://x.nl</a>',
	'<code>git</code>', '<code>git</code><code>status</code>', '<code>a</code><kbd>b</kbd>', '<img src="https://x.nl/a.png" alt="logo">',
	'<i>vraag</i>', '<s>vraag</s>', '<b>vraag</b>', '<i>Let op</i>:', '<mark>y</mark>', '<i><s><b>x</b> y</s></i>',
	'a<br>b', '附件', '😀', '😀(1)', 'https://x.nl/a&lt;<span>b</span>', '<span><b>Aan</b></span><span><b>vraag</b></span>',
	'<i><em>x</em></i>', '<s><del>weg</del></s>', '<b>a<b>b</b>c</b>', '<b><i>vraag</i></b>', '<i><b>vraag</b></i>', '<b><s>vraag</s></b>',
	'<s><b>vraag</b></s>', '<s><i>vraag</i></s>', '<i><s>vraag</s></i>', '<b><i>Let op</i>:</b>', '<b>"www.x.nl/*a*"</b>',
	'<b>a</b><i>b</i>', '<i>a</i><b>b</b>', '<b>(a)</b><i>(b)</i>', '<i>:</i><s>Aan</s>', '<s>a:</s><b>(b)</b>', '<b>Let op:</b><s>oud</s>',
	'<s>x</s><b>]y</b>', '<b>a</b><i>b</i><b>c</b>', '<mark>a</mark><b>(b)</b>', '<b>(b)</b><mark>a</mark>', '<i>"</i><b>1.</b>',
	'<mark><b>x</b></mark>', '<b><mark>x</mark></b>', '<b><code>c</code></b>', '<b><a href="https://x.nl/l">x</a></b>',
];
const AROUND = ['', 'b', 'i', 's', 'mark', 'b>i', 'span>b'];
const LEFT = ['', ' ', 'Aan', '请看', '😀', '(', '"'];
const RIGHT = ['', ' ', 'nu', '了解', '.', ')'];

const wrap = (around: string, inner: string) => around.split('>').filter(Boolean).reverse().reduce((html, tag) => `<${tag}>${html}</${tag}>`, inner);

const FORMATS: Record<string, string> = { b: 'B', strong: 'B', i: 'I', em: 'I', s: 'S', del: 'S', mark: 'M' };

type Character = [string, Set<string>, number];

/** Each character that is no space, with the formatting it has and the word it
 *  is in. Code is text alone, and a quotation its quotation marks. */
function characters(root: Node): Character[] {
	const out: Character[] = [];
	let word = 0;
	const add = (character: string, formats: Set<string>) => {
		if (!/[\p{L}\p{N}]/u.test(character)) word += 1;
		if (!/\s/.test(character)) out.push([character, formats, word]);
		if (!/[\p{L}\p{N}]/u.test(character)) word += 1;
	};
	const walk = (node: Node, formats: Set<string>, code: boolean) => {
		if (node.nodeType === Node.TEXT_NODE) {
			for (const character of node.textContent!) add(character, formats);
			return;
		}
		const element = node as Element;
		// An address between angle brackets shows a `www.` address with `http://`.
		const same = (href: string, text: string) => URL.canParse(text) && new URL(text).href === new URL(href, document.baseURI).href;
		const typed = element.localName === 'a' && same(element.getAttribute('href') ?? '', element.textContent!) ? /^http:\/\/(?=www\.)/.exec(element.textContent!) : null;
		if (typed) {
			for (const character of element.textContent!.slice(typed[0].length)) add(character, formats);
			return;
		}
		const format = code ? undefined : FORMATS[element.localName];
		const inner = format ? new Set([...formats, format]) : formats;
		const inCode = code || ['code', 'kbd'].includes(element.localName);
		if (element.localName === 'br') word += 1;
		if (element.localName === 'q' && !code) add('“', formats);
		for (const child of node.childNodes) walk(child, inCode ? new Set() : inner, inCode);
		if (element.localName === 'q' && !code) add('”', formats);
	};
	for (const child of root.childNodes) walk(child, new Set(), false);
	return out;
}

/** The links a reader can follow, without those a renderer makes of an address. */
function links(root: ParentNode): string[] {
	return [...root.querySelectorAll('a[href], img')].flatMap((link) => {
		const href = link.getAttribute('href') ?? link.getAttribute('src')!;
		const text = link.localName === 'img' ? `img:${link.getAttribute('alt')}` : link.textContent!.replace(/\s+/g, '');
		if (!text || link.closest('code')) return [];
		const typed = text.startsWith('www.') ? `http://${text}` : text.includes('@') ? `mailto:${text}` : text;
		try {
			if (new URL(typed).href === new URL(href).href) return [];
		} catch {
			// Not an address: a link of its own.
		}
		return [`${text} ${href}`];
	});
}

describe('toMarkdown, read back as a message', () => {
	it('keeps the text and the links, and adds no formatting', () => {
		const wrong: string[] = [];
		const cases = PIECES.flatMap((piece) => AROUND.flatMap((around) => LEFT.flatMap((left) => RIGHT.map((right) => `<p>${left}${wrap(around, piece)}${right}</p>`))));
		for (const html of cases) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const markdown = toMarkdown(template.content, { escape: true });
			const shown = fromMarkdown(markdown);
			const before = characters(template.content);
			const after = characters(shown);
			const text = (list: Character[]) => list.map(([character]) => character).join('');
			const marked = (word: number) => after.some(([, , other], at) => other === word && before[at]?.[1].has('M'));
			const added = after.some(([, formats, word], at) => [...formats].some((format) => !before[at]?.[1].has(format) && !(format === 'M' && marked(word))));
			if (text(before) !== text(after) || added || links(template.content).join() !== links(shown).join()) wrong.push(`${html} → ${JSON.stringify(markdown)}`);
		}
		expect(wrong.slice(0, 10)).toEqual([]);
	});
});
