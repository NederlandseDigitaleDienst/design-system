import { describe, it, expect } from 'vitest';
import { marked } from 'marked';
import { toMarkdown } from './html-to-markdown.js';

const convert = (html: string): string => {
	const template = document.createElement('template');
	template.innerHTML = html;
	return toMarkdown(template.content);
};

describe('toMarkdown', () => {
	it.each([
		['headings and paragraphs', '<h2>Stukken  van\n de aanvraag</h2><p>Een</p><p>Twee</p>', '## Stukken van de aanvraag\n\nEen\n\nTwee'],
		['bold, italic and struck', '<p>Dit is <strong>vet</strong>, <em>schuin</em> en <s>weg</s>.</p>', 'Dit is **vet**, *schuin* en ~~weg~~.'],
		['a highlight', '<p>Dit is <mark>gemarkeerd</mark>.</p>', 'Dit is ==gemarkeerd==.'],
		['a backslash at the end', '<p><strong>Map</strong> C:\\</p><p>Twee</p>', '**Map** C:\\\\\n\nTwee'],
		['spaces outside the marks', '<p>Dit is<strong> vet </strong>hier</p>', 'Dit is **vet** hier'],
		['an empty mark', '<p>Niets <strong></strong><code></code>hier</p>', 'Niets hier'],
		['a link', '<p>Zie <a href="https://voorbeeld.nl/a">het dossier</a>.</p>', 'Zie [het dossier](https://voorbeeld.nl/a).'],
		['an address as its own link', '<p><a href="https://voorbeeld.nl/">https://voorbeeld.nl/</a></p>', 'https://voorbeeld.nl/'],
		['an address with brackets', '<p><a href="https://voorbeeld.nl/a_(b)">b</a></p>', '[b](<https://voorbeeld.nl/a_(b)>)'],
		['a list', '<ul><li>Een</li><li>Twee</li></ul>', '- Een\n- Twee'],
		['a numbered list from its start', '<ol start="9"><li>Een</li><li>Twee<ul><li>Dieper</li></ul></li></ol>', '9. Een\n10. Twee\n    - Dieper'],
		['items with paragraphs', '<ul><li><p>Een</p><p>Nog een</p></li><li><p>Twee</p></li></ul>', '- Een\n\n  Nog een\n\n- Twee'],
		['a quote', '<blockquote><p>Een</p><p>Twee</p></blockquote>', '> Een\n>\n> Twee'],
		['code in a line', '<p>Draai <code>npm test</code> of <code>a`b</code></p>', 'Draai `npm test` of ``a`b``'],
		['a block of code', '<pre><code class="language-js">const a = 1;\n  // twee  spaties\n</code></pre>', '```js\nconst a = 1;\n  // twee  spaties\n```'],
		['code with a fence in it', '<pre><code>```\na\n```</code></pre>', '````\n```\na\n```\n````'],
		['a table', '<table><thead><tr><th>Stuk</th><th>Stand</th></tr></thead><tbody><tr><td>A|B</td><td><strong>Mist</strong></td></tr><tr><td>C</td></tr></tbody></table>', '| Stuk | Stand |\n| --- | --- |\n| A\\|B | **Mist** |\n| C |  |'],
		['a definition list', '<dl><dt>Status</dt><dd>Open</dd><dt>Team</dt><dd>Beleid</dd><dd>Uitvoering</dd></dl>', '- **Status**: Open\n- **Team**: Beleid Uitvoering'],
		['a list straight in a list', '<ul><li>Stukken</li><ul><li>Offerte</li></ul><li>Foto</li></ul>', '- Stukken\n  - Offerte\n- Foto'],
		['a list that starts with a list', '<ul><ul><li>Offerte</li></ul></ul>', '- - Offerte'],
		['a text and a paragraph in an item', '<ul><li><b>Titel</b><p>Uitleg</p></li></ul>', '- **Titel**\n\n  Uitleg'],
		['a rule in an item', '<ul><li>Een<hr>Twee</li></ul>', '- Een\n\n  ---\n\n  Twee'],
		['a line break in code', '<pre><code>npm ci<br>npm test</code></pre>', '```\nnpm ci\nnpm test\n```'],
		['a line break at the end of a link', '<p>Zie <a href="https://voorbeeld.nl/a">het dossier<br></a></p>', 'Zie [het dossier](https://voorbeeld.nl/a)'],
		['a definition list after a list', '<ul><li>Een</li></ul><dl><dt>Status</dt><dd>Open</dd></dl>', '- Een\n\n* **Status**: Open'],
		['bold that ends in a sign against a word', '<p><b>Let op:</b>de termijn</p>', '**Let op**:de termijn'],
		['bold twice in a row', '<p><b>Een</b><b>Twee</b></p>', '**EenTwee**'],
		['a struck text with a ~', '<p><s>~300 euro</s></p><p>Vrijdag</p>', '~~\\~300 euro~~\n\nVrijdag'],
		['a line of only dashes before a line break', '<p><b>Kop</b><br>---<br></p>', '**Kop**\\\n\\---'],
		['details', '<details><summary>Meer</summary><p>Uitleg</p></details>', '**Meer**\n\nUitleg'],
		['a line break', '<p><b>Een</b><br>Twee</p>', '**Een**\\\nTwee'],
		['an image and a line', '<p><img src="a.png" alt="Dak"></p><hr>', '![Dak](a.png)\n\n---'],
		['a bracket in the text of a link', '<p><a href="https://voorbeeld.nl/a">stuk [1] en ]</a></p>', '[stuk \\[1\\] en \\]](https://voorbeeld.nl/a)'],
		['code in the text of a link', '<p><a href="https://voorbeeld.nl/a"><code>a]b</code></a></p>', '[`a]b`](https://voorbeeld.nl/a)'],
		['an image with a bracket in its alt', '<p><img src="a.png" alt="Dak ]en[ *muur*"></p>', '![Dak \\]en\\[ \\*muur\\*](a.png)'],
		['an image with a space and brackets in its address', '<p><img src="foto (1) dak.png" alt="Dak"></p>', '![Dak](<foto (1) dak.png>)'],
		['a numbered list from a start that is no number', '<ol start="abc"><li>Een</li><li>Twee</li></ol>', '1. Een\n2. Twee'],
		['a numbered list from a negative start', '<ol start="-2"><li>Een</li><li>Twee</li></ol>', '0. Een\n1. Twee'],
		['blocks in other elements', '<div><section><p>Een</p>los</section></div><em>Twee</em>', 'Een\n\nlos\n\n*Twee*'],
	])('writes %s', (_name, html, markdown) => {
		expect(convert(html)).toBe(markdown);
	});

	it('gives text without markup as it is', () => {
		expect(convert('<p>2 * 3 * 4, aantal_dagen en *sterren*</p><p>1. Eerst<br>- Dan</p>')).toBe('2 * 3 * 4, aantal_dagen en *sterren*\n\n1. Eerst\n- Dan');
		expect(convert('')).toBe('');
		expect(convert('<p>pad C:\\</p>')).toBe('pad C:\\');
	});

	it('escapes only what would read as markup', () => {
		const escaped = (text: string) => convert(`<p>${text}</p><hr>`).replace(/\n\n---$/, '');
		expect(escaped('2 * 3, aantal_dagen, 1.5, - en C#')).toBe('2 * 3, aantal_dagen, 1.5, - en C#');
		expect(escaped('*ster* _streep_ `code` ~~weg~~')).toBe('\\*ster\\* \\_streep\\_ \\`code\\` \\~\\~weg\\~\\~');
		expect(escaped('[a](b) [los] &lt;b&gt; a &lt; b')).toBe('\\[a](b) [los] \\<b> a < b');
		expect(escaped('# Kop')).toBe('\\# Kop');
		expect(escaped('- Punt')).toBe('\\- Punt');
		expect(escaped('3. Punt')).toBe('3\\. Punt');
		expect(escaped('&gt; Citaat')).toBe('\\> Citaat');
		expect(escaped('==licht== a == b, a==b en ===')).toBe('\\==licht\\== a == b, a==b en ===');
		expect(escaped('[los] en ]')).toBe('[los] en ]');
	});

	it('escapes a tilde only when two of them could strike the text between them', () => {
		const escaped = (text: string) => convert(`<p>${text}</p><hr>`).replace(/\n\n---$/, '');
		expect(escaped('~een~')).toBe('\\~een\\~');
		expect(escaped('ongeveer ~5 euro')).toBe('ongeveer ~5 euro');
		expect(escaped('a ~ b ~ c')).toBe('a ~ b ~ c');
		expect(escaped('~~~')).toBe('\\~\\~\\~');
	});

	it('keeps an entity someone typed as text, and leaves any other ampersand', () => {
		for (const text of ['Typ &nbsp; of &#160; of &#xA0;', 'Jansen & Zn; R&D']) {
			const paragraph = document.createElement('p');
			paragraph.textContent = text;
			const whole = document.createDocumentFragment();
			whole.append(paragraph);
			const template = document.createElement('template');
			template.innerHTML = marked.parse(toMarkdown(whole, { escape: true }), { async: false });
			expect(template.content.textContent!.trim()).toBe(text);
		}
		expect(convert('<p>Jansen & Zn; <b>R&D</b></p>')).toBe('Jansen & Zn; **R&D**');
	});

	it('keeps a backslash at the end of a text from taking what comes after it', () => {
		const escaped = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			return toMarkdown(template.content, { escape: true });
		};
		// A mark after it.
		const bold = convert('<p>Map C:\\<strong>x</strong> klaar</p>');
		expect(bold).toBe('Map C:\\\\**x** klaar');
		expect(marked.parse(bold, { async: false })).toBe('<p>Map C:\\<strong>x</strong> klaar</p>\n');
		// A line break after it, in the editor and as Markdown.
		const editor = escaped('<p>Map C:\\<br>volgende</p>');
		expect(editor).toBe('Map C:\\\\\nvolgende');
		expect(marked.parse(editor, { async: false })).toBe('<p>Map C:\\\nvolgende</p>\n');
		const markup = convert('<p>Map C:\\<br><strong>volgende</strong></p>');
		expect(markup).toBe('Map C:\\\\\\\n**volgende**');
		expect(marked.parse(markup, { async: false })).toBe('<p>Map C:\\<br><strong>volgende</strong></p>\n');
	});

	it('keeps a line of only dashes or equals signs from becoming a heading or a rule', () => {
		expect(convert('<p><strong>Kop</strong><br>---</p>')).toBe('**Kop**\\\n\\---');
		expect(convert('<p><em>Kop</em><br>===</p>')).toBe('*Kop*\\\n\\===');
		expect(convert('<p><em>Kop</em><br>=</p>')).toBe('*Kop*\\\n\\=');
		expect(convert('<p><em>Kop</em><br>--</p>')).toBe('*Kop*\\\n\\--');
		expect(convert('<p>-----</p><hr>')).toBe('\\-----\n\n---');
		expect(convert('<p>Tekst --- meer</p><hr>')).toBe('Tekst --- meer\n\n---');
	});

	it('keeps a line that reads as a link reference definition as text', () => {
		const markdown = convert('<p>[1]: https://voorbeeld.nl</p><hr>');
		expect(markdown).toBe('\\[1]: https://voorbeeld.nl\n\n---');
		expect(marked.parse(markdown)).toMatch(/^<p>\[1\]: <a href="https:\/\/voorbeeld.nl">/);
		expect(convert('<p><a href="https://voorbeeld.nl/">[a]: b</a></p>')).toBe('[\\[a\\]: b](https://voorbeeld.nl/)');
	});

	it('gives a line of only dashes as it is when there is no markup', () => {
		expect(convert('<p>Kop<br>---</p>')).toBe('Kop\n---');
	});

	it('escapes text without markup too with escape, so it reads back as the same text', () => {
		const escaped = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			return toMarkdown(template.content, { escape: true });
		};
		const text = (markdown: string) => {
			const template = document.createElement('template');
			template.innerHTML = marked.parse(markdown, { async: false });
			return template.content.textContent!.trim();
		};
		for (const line of ['1. Ja', '- Ja', '# 3 punten', '**niet vet**', '&gt; geen citaat', '[1]: https://voorbeeld.nl']) {
			const markdown = escaped(`<p>${line}</p>`);
			expect(marked.parse(markdown, { async: false }), line).toMatch(/^<p>/);
			expect(text(markdown), line).toBe(line.replace('&gt;', '>'));
		}
		expect(escaped('<p>2 * 3 en aantal_dagen</p>')).toBe('2 * 3 en aantal_dagen');
	});

	it('keeps a line break a plain one with escape, as the editor writes it, and escapes the line after it', () => {
		const escaped = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			return toMarkdown(template.content, { escape: true });
		};
		expect(escaped('<p>Een<br>Twee</p>')).toBe('Een\nTwee');
		expect(escaped('<p><b>Een</b><br>- Twee<br>---</p>')).toBe('**Een**\n\\- Twee\n\\---');
		// Without escape, markup keeps its hard break.
		expect(convert('<p><b>Een</b><br>Twee</p>')).toBe('**Een**\\\nTwee');
	});

	it('escapes what a renderer would take out of the text or read as a mark', () => {
		const back = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			const markdown = toMarkdown(template.content, { escape: true });
			template.innerHTML = marked.parse(markdown, { async: false });
			return template.innerHTML.trim();
		};
		for (const html of [
			'<p>&lt;?php echo 1; ?&gt;</p>',
			'<h2>Taal C #</h2>',
			'<h2>#</h2>',
			'<p>_ _ _</p>',
			'<p>~5 <strong>en</strong> 6~</p>',
		]) expect(back(html), html).toBe(html);
		expect(back('<ul><li>[x] letterlijk</li></ul>')).not.toContain('<input');
		expect(convert('<p>~5 <strong>km</strong></p>')).toBe('~5 **km**');
	});

	it('keeps lists apart that follow each other, and a nested list that does not start at 1', () => {
		const back = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = marked.parse(convert(html), { async: false });
			return template.content;
		};
		expect(convert('<ul><li>a</li></ul><ul><li>b</li></ul><ul><li>c</li></ul>')).toBe('- a\n\n* b\n\n- c');
		expect(back('<ul><li>a</li></ul><ul><li>b</li></ul>').querySelectorAll('ul').length).toBe(2);
		expect(back('<ol><li>a</li></ol><ol><li>b</li></ol>').querySelectorAll('ol').length).toBe(2);
		expect(convert('<ul><li>a</li></ul><p>tussen</p><ul><li>b</li></ul>')).toBe('- a\n\ntussen\n\n- b');
		const nested = back('<ul><li>Stap<ol start="3"><li>Drie</li></ol></li></ul>').querySelector('li ol')!;
		expect([nested.getAttribute('start'), nested.textContent!.trim()]).toEqual(['3', 'Drie']);
	});

	it('keeps lists apart that stand in elements of their own, or with an empty one between them', () => {
		expect(convert('<ol><li>a</li></ol><p></p><ol><li>b</li></ol>')).toBe('1. a\n\n1) b');
		expect(convert('<div><ol><li>a</li></ol></div><div><ol><li>b</li></ol></div>')).toBe('1. a\n\n1) b');
		expect(convert('<div><ul><li>a</li></ul></div><div>tussen</div><div><ul><li>b</li></ul></div>')).toBe('- a\n\ntussen\n\n- b');
	});

	it('keeps text after a nested list, quote or table out of that block', () => {
		const items = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = marked.parse(convert(html), { async: false });
			return template.content;
		};
		for (const inner of ['<ul><li>Offerte</li></ul>', '<blockquote>Offerte</blockquote>', '<table><tr><th>Offerte</th></tr></table>']) {
			const content = items(`<ul><li>Stukken${inner}Graag voor vrijdag</li><li>Foto</li></ul>`);
			expect(content.querySelector('li li, blockquote, table')!.textContent!.trim(), inner).toBe('Offerte');
			expect(content.querySelectorAll('ul:not(ul ul) > li').length, inner).toBe(2);
		}
		expect(convert('<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>')).toBe('- a\n  - b\n- c');
	});

	it('puts a mark around the words, and not around a line break at their edge', () => {
		expect(convert('<p><b>Kop<br></b>tekst</p>')).toBe('**Kop**\\\ntekst');
		expect(convert('<p>tekst<i><br>nadruk</i></p>')).toBe('tekst\\\n*nadruk*');
	});

	it('keeps a web address whole', () => {
		const hrefs = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = marked.parse(convert(html), { async: false });
			return [...template.content.querySelectorAll('a')].map((link) => link.getAttribute('href'));
		};
		for (const address of ['https://x.nl/a', 'https://nl.wikipedia.org/wiki/Foo_(bar)', 'https://x.nl/~jan', 'https://x.nl/*a*/b']) {
			expect(hrefs(`<p>Zie ${address}<br>Groet, <b>Anouk</b></p>`), address).toEqual([address]);
			expect(hrefs(`<p>Zie <a href="${address}">${address}</a><br>Groet</p>`), address).toEqual([address]);
		}
		expect(hrefs('<p><b>Zie</b> *https://x.nl* en _https://x.nl_</p>')).toEqual(['https://x.nl', 'https://x.nl']);
		expect(convert('<p><b>Zie</b> *https://x.nl*</p>')).toBe('**Zie** \\*https://x.nl*');
		expect(convert('<p><a href="https://x.nl/a">Zaak</a><br>Groet</p>')).toBe('[Zaak](https://x.nl/a)\\\nGroet');
	});

	it('keeps a tag right after a web address text', () => {
		const template = document.createElement('template');
		template.innerHTML = marked.parse(convert('<p><b>Zie</b> https://x.nl/a&lt;img src=x&gt;</p>'), { async: false });
		expect(template.content.querySelector('img')).toBeNull();
		expect(template.content.querySelector('a')!.getAttribute('href')).toBe('https://x.nl/a');
	});

	it('writes a checkbox in an item as a task', () => {
		expect(convert('<ul><li><input type="checkbox" checked>Klaar</li><li><input type="checkbox">Open</li></ul>')).toBe('- [x] Klaar\n- [ ] Open');
	});
});
