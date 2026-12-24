import { describe, it, expect } from 'vitest';
import { marked } from 'marked';
import { toMarkdown } from './markdown-from-html.js';
import { fromMarkdown } from '../patterns/message-text.js';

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
		['quotes right after each other as one', '<blockquote><p>Een</p></blockquote>\n<blockquote><p>...</p></blockquote><blockquote>Twee</blockquote>', '> Een\n>\n> ...\n>\n> Twee'],
		['quotes with text between them apart', '<blockquote>Een</blockquote><p>tussen</p><blockquote>Twee</blockquote>', '> Een\n\ntussen\n\n> Twee'],
		['a heading with blocks in it, a space between them', '<h2><div>Een</div><div>Twee</div></h2>', '## Een Twee'],
		['a table in a cell as its text', '<table><tr><td>Buiten<table><caption>Binnen</caption><tr><td>een</td><td><b>twee</b></td></tr></table></td></tr></table>', '| Buiten Binnen een **twee** |\n| --- |'],
		['a list of terms in a description once, indented under it', '<dl><dt>A</dt><dd>x<dl><dt>B</dt><dd>y</dd><dt>C</dt><dd>z</dd></dl></dd></dl>', '- **A**: x\n  - **B**: y\n  - **C**: z'],
		['a list in a description on the lines under its term', '<dl><dt>T</dt><dd><ul><li>a</li><li>b</li></ul></dd></dl>', '- **T**:\n  - a\n  - b'],
		['the spaces of code in a heading', '<h2>Draai <code>a  b</code></h2>', '## Draai `a  b`'],
		['the spaces of code in a cell', '<table><tr><th>Code</th></tr><tr><td><code> x </code></td></tr></table>', '| Code |\n| --- |\n| `  x  ` |'],
		['an address of only spaces as none', '<p><a href=" ">tekst</a> en <img src=" " alt="y"></p>', 'tekst en ![y]()'],
		['an address of only a # as none', '<p><a href="#">Lees meer</a> of <a href="https://x.nl/pagina#">hier</a></p>', 'Lees meer of hier'],
		['an address with a fragment', '<p><a href="https://x.nl/a#b">b</a></p>', '[b](https://x.nl/a#b)'],
		['an address that is a script as none', '<p><a href="javascript:void(0)">Toon meer</a> en <a href=" JavaScript:x()">ook</a></p>', 'Toon meer en ook'],
		['a heading and a header cell without bold', '<h2><b>Kop</b> met <strong>meer</strong></h2><table><tr><th><b>A</b></th></tr><tr><td><b>1</b></td></tr></table>', '## Kop met meer\n\n| A |\n| --- |\n| **1** |'],
		['each description of a term as an item under it, a list with its own items', '<dl><dt>Dakisolatie</dt><dd><ul><li>Offerte</li></ul></dd><dd>In behandeling</dd><dt>Warmtepomp</dt><dd>Afgerond</dd></dl>', '- **Dakisolatie**:\n  - Offerte\n  - In behandeling\n- **Warmtepomp**: Afgerond'],
		['text after a list in a description apart from that list', '<dl><dt>Stukken</dt><dd><ul><li>Offerte</li></ul><p>Volgt later</p></dd><dd>Foto\'s</dd></dl>', '- **Stukken**:\n  - Offerte\n\n  Volgt later\n  - Foto\'s'],
		['no description of one without text', '<dl><dt>T</dt><dd></dd><dt>U</dt><dd>  </dd><dd>u</dd></dl>', '- **T**:\n- **U**: u'],
		['a list in an element in a description, and a list of terms, under the term', '<dl><dt>Stukken</dt><dd><div><ul><li>Offerte</li><li>Foto\'s</li></ul></div></dd><dt>Dossier</dt><dd><dl><dt>Status</dt><dd>Open</dd></dl></dd></dl>', '- **Stukken**:\n  - Offerte\n  - Foto\'s\n- **Dossier**:\n  - **Status**: Open'],
		['a paragraph that starts with a number in a description on the line of its term', '<dl><dt>Stap</dt><dd><p>3. Offerte opvragen</p></dd></dl>', '- **Stap**: 3. Offerte opvragen'],
		['two paragraphs in a description apart', '<dl><dt>T</dt><dd><p>Een</p><p>Twee</p></dd></dl>', '- **T**: Een\n\n  Twee'],
		['a description that starts with a number as an item of its own', '<dl><dt>Stappen</dt><dd>3. Offerte opvragen</dd><dd>1. Plannen</dd></dl>', '- **Stappen**:\n  - 3. Offerte opvragen\n  - 1. Plannen'],
		['a code block or quote in a description on the lines under its term', '<dl><dt>T</dt><dd><pre><code>een\ntwee</code></pre></dd><dt>Q</dt><dd><blockquote><p>q</p></blockquote></dd></dl>', '- **T**:\n  ```\n  een\n  twee\n  ```\n- **Q**:\n  > q'],
		['code in a line', '<p>Draai <code>npm test</code> of <code>a`b</code></p>', 'Draai `npm test` of ``a`b``'],
		['a block of code', '<pre><code class="language-js">const a = 1;\n  // twee  spaties\n</code></pre>', '```js\nconst a = 1;\n  // twee  spaties\n```'],
		['code with a fence in it', '<pre><code>```\na\n```</code></pre>', '````\n```\na\n```\n````'],
		['a table', '<table><thead><tr><th>Stuk</th><th>Stand</th></tr></thead><tbody><tr><td>A|B</td><td><strong>Mist</strong></td></tr><tr><td>C</td></tr></tbody></table>', '| Stuk | Stand |\n| --- | --- |\n| A\\|B | **Mist** |\n| C |  |'],
		['a line of spaced underscores, which is a rule then', '<p>_ _ _</p><p><strong>a</strong></p>', '_ _ _\n\n**a**'],
		['a heading that ends in a hash', '<h2>Issue #</h2>', '## Issue \\#'],
		['a tilde at the edge of a strikethrough', '<p><s>~5 km</s> verder</p><p>Tweede</p>', '~~\\~5 km~~ verder\n\nTweede'],
		['a tilde inside text, which marks nothing', '<p><b>Op</b> 5 ~ 10 km</p>', '**Op** 5 ~ 10 km'],
		['an asterisk at the edge of italic', '<p>Zie <i>* x</i> hier</p>', 'Zie *\\* x* hier'],
		['an underscore against bold', '<p>zie _<b>belangrijk</b>_ nu</p>', 'zie \\_**belangrijk**\\_ nu'],
		['a typed table, which is a table then', '<p><b>Stand</b><br>Stuk | Stand<br>--- | ---<br>Offerte | Mist</p>', '**Stand**\nStuk | Stand\n--- | ---\nOfferte | Mist'],
		['a break in inline code', '<p><b>Doe</b> <code>npm ci<br>npm test</code></p>', '**Doe** `npm ci npm test`'],
		['spaces at the edges of inline code', '<p><b>Zie</b> <code> a </code></p>', '**Zie** `  a  `'],
		['an underscore against a link', '<p>zie _<a href="https://x.nl/a">hier</a>_ nu</p>', 'zie \\_[hier](https://x.nl/a)\\_ nu'],
		['an asterisk against code', '<p>*<code>npm</code>* en</p>', '\\*`npm`\\* en'],
		['the signs of a highlight against a link', '<p>zie ==<a href="https://x.nl/a">hier</a>== nu</p>', 'zie \\==[hier](https://x.nl/a)\\== nu'],
		['a bracket before bold, which would make a link', '<p>[<strong>a</strong>](https://x.nl)</p>', '\\[**a**](<https://x.nl>)'],
		['a lone tilde, which strikes through as well', '<p><b>Ongeveer</b> ~5 km~</p>', '**Ongeveer** \\~5 km\\~'],
		['an equals sign against the sign of a highlight', '<p><mark>a=</mark> b</p>', '==a\\=== b'],
		['a run of three equals signs', '<p><b>x</b> ===y=== z</p>', '**x** \\=\\=\\=y\\=\\=\\= z'],
		['a sign in an element without one, against text', '<p><b>x</b> a<u>*</u>b<u>*</u> c</p>', '**x** a\\*b\\* c'],
		['underscores in an element without one, against a word', '<p><b>x</b> <sub>_</sub>a<sub>_</sub></p>', '**x** \\_a\\_'],
		['an equals sign against code, which makes no mark', '<p><b>x</b> a=<code>1</code></p>', '**x** a=`1`'],
		['an equals sign against a highlight in an element', '<p><b>x</b> =<u><mark>y</mark></u></p>', '**x** \\===y=='],
		['a bracket before bold that no link closes', '<p>[<b>concept</b>] Aanvraag</p>', '[**concept**] Aanvraag'],
		['two tildes between spaces', '<p><b>a</b> ~~ b</p>', '**a** ~~ b'],
		['a highlight with two equals signs in it', '<p><mark>a == b</mark> c</p>', '==a == b== c'],
		['a typed table of one column', '<p><b>x</b><br>a<br>:-</p>', '**x**\na\n:-'],
		['a definition list', '<dl><dt>Status</dt><dd>Open</dd><dt>Team</dt><dd>Beleid</dd><dd>Uitvoering</dd></dl>', '- **Status**: Open\n- **Team**:\n  - Beleid\n  - Uitvoering'],
		['a list straight in a list', '<ul><li>Stukken</li><ul><li>Offerte</li></ul><li>Foto</li></ul>', '- Stukken\n  - Offerte\n- Foto'],
		['a list that starts with a list', '<ul><ul><li>Offerte</li></ul></ul>', '- - Offerte'],
		['a text and a paragraph in an item', '<ul><li><b>Titel</b><p>Uitleg</p></li></ul>', '- **Titel**\n\n  Uitleg'],
		['a rule in an item', '<ul><li>Een<hr>Twee</li></ul>', '- Een\n\n  ---\n\n  Twee'],
		['a line break in code', '<pre><code>npm ci<br>npm test</code></pre>', '```\nnpm ci\nnpm test\n```'],
		['code with a block for each line, as Expressive Code writes it', '<pre><code><div class="ec-line"><div class="code">---</div></div><div class="ec-line"><div class="code">// x</div></div><div class="ec-line"><div class="code"></div></div><div class="ec-line"><div class="code">y</div></div></code></pre>', '```\n---\n// x\n\ny\n```'],
		['code with lines that say what they are, without a line break between them', '<pre><code data-language="json"><span data-line="">{</span><span data-line="">  "a": 1</span><span data-line="">}</span></code></pre>', '```\n{\n  "a": 1\n}\n```'],
		['code with lines and a line break after each, as shiki writes it', '<pre class="shiki"><code><span class="line"><span>a</span></span>\n<span class="line"></span>\n<span class="line"><span>  b</span></span></code></pre>', '```\na\n\n  b\n```'],
		['code with lines and a space between them', '<pre><code><span class="token-line">a</span> <span class="token-line">b</span></code></pre>', '```\na\nb\n```'],
		['code next to a label and a copy button, through its code', '<pre><div>python</div><button>Copy code</button><code class="language-python">def f():\n    return 1</code></pre>', '```python\ndef f():\n    return 1\n```'],
		['code with lines that end with a break of their own, as Docusaurus and Hugo write them', '<pre><code><span class="token-line">npm ci<br></span><span class="token-line">npm test<br></span><span class="token-line"><br></span><span class="line"><span class="cl">npm run build\n</span></span></code></pre>', '```\nnpm ci\nnpm test\n\nnpm run build\n```'],
		['code with an empty line as a block with a break', '<pre><code><div>a</div><div><br></div><div>b</div></code></pre>', '```\na\n\nb\n```'],
		['a class with line in it that is no line', '<pre><code><span class="underline">a</span><span class="line-number">1</span><span class="inline">b</span></code></pre>', '```\na1b\n```'],
		['a line break at the end of a link', '<p>Zie <a href="https://voorbeeld.nl/a">het dossier<br></a></p>', 'Zie [het dossier](https://voorbeeld.nl/a)'],
		['bold twice in a row', '<p><b>Een</b><b>Twee</b></p>', '**EenTwee**'],
		['a line of only dashes before a line break', '<p><b>Kop</b><br>---<br></p>', '**Kop**\n---'],
		['details', '<details><summary>Meer</summary><p>Uitleg</p></details>', '**Meer**\n\nUitleg'],
		['a line break', '<p><b>Een</b><br>Twee</p>', '**Een**\nTwee'],
		['an image and a line', '<p><img src="a.png" alt="Dak"></p><hr>', '![Dak](a.png)\n\n---'],
		['a link right after a sign', '<p>Let op!<a href="https://voorbeeld.nl/a">Zaak</a></p>', 'Let op\\![Zaak](https://voorbeeld.nl/a)'],
		['bold over an empty line', '<p><b>Een<br><br>Twee</b></p>', '**Een**\n\n**Twee**'],
		['a list with an empty item', '<ul><li>Een</li><li></li><li>Twee</li></ul>', '- Een\n- Twee'],
		['two lists as one', '<ul><li>Een</li></ul><ul><li>Twee</li></ul>', '- Een\n\n- Twee'],
		['a bracket in the text of a link', '<p><a href="https://voorbeeld.nl/a">stuk [1] en ]</a></p>', '[stuk \\[1\\] en \\]](https://voorbeeld.nl/a)'],
		['code in the text of a link', '<p><a href="https://voorbeeld.nl/a"><code>a]b</code></a></p>', '[`a]b`](https://voorbeeld.nl/a)'],
		['an image with a bracket in its alt', '<p><img src="a.png" alt="Dak ]en[ *muur*"></p>', '![Dak \\]en\\[ \\*muur\\*](a.png)'],
		['an image with a space and brackets in its address', '<p><img src="foto (1) dak.png" alt="Dak"></p>', '![Dak](<foto (1) dak.png>)'],
		['a numbered list from a start that is no number', '<ol start="abc"><li>Een</li><li>Twee</li></ol>', '1. Een\n2. Twee'],
		['blocks in other elements', '<div><section><p>Een</p>los</section></div><em>Twee</em>', 'Een\n\nlos\n\n*Twee*'],
	])('writes %s', (_name, html, markdown) => {
		expect(convert(html)).toBe(markdown);
	});

	it('puts a heading on one line at once, also with many runs of backticks in a link address', () => {
		const address = `https://x.nl/\`\`\`${'a``'.repeat(26)}`;
		const start = performance.now();
		expect(convert(`<h2><a href="${address}">t</a><br>b</h2>`)).toBe(`## [t](${address}) b`);
		expect(performance.now() - start).toBeLessThan(200);
	});

	// Twice the lines may take about twice as long, not four times: the time is
	// compared with itself, so a slow machine slows both.
	it('takes twice as long for twice the lines, not four times, as a pasted log or chat', () => {
		const lines = (count: number) => `<p>${Array.from({ length: count }, (_, at) => `regel *${at}* met <b>vet</b>`).join('<br>')}</p>`;
		const time = (html: string, escape: boolean) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			const runs = [0, 1, 2, 3, 4].map(() => {
				const start = performance.now();
				toMarkdown(template.content, { escape });
				return performance.now() - start;
			});
			return runs.sort((a, b) => a - b)[2];
		};
		for (const escape of [false, true]) {
			const once = time(lines(2000), escape);
			const twice = time(lines(4000), escape);
			expect(twice / once, `escape: ${escape}`).toBeLessThan(3);
		}
	});

	it('keeps the spaces of code in a heading after a backtick in its text', () => {
		expect(convert('<h2>tick ` dan <code>x  y</code><br>en ``` los</h2>')).toBe('## tick \\` dan `x  y` en \\`\\`\\` los');
	});

	it('gives text without markup as it is', () => {
		expect(convert('<p>2 * 3 * 4, aantal_dagen en *sterren*</p><p>1. Eerst<br>- Dan</p>')).toBe('2 * 3 * 4, aantal_dagen en *sterren*\n\n1. Eerst\n- Dan');
		expect(convert('')).toBe('');
		expect(convert('<p>pad C:\\</p>')).toBe('pad C:\\');
	});

	it('escapes only what would read as markup', () => {
		const escaped = (text: string) => convert(`<p>${text}</p><hr>`).replace(/\n\n---$/, '');
		expect(escaped('2 * 3, aantal_dagen, 1.5, - en C#, 5 ~ 10')).toBe('2 * 3, aantal_dagen, 1.5, - en C#, 5 ~ 10');
		expect(escaped('*ster* _streep_ `code` ~~weg~~')).toBe('\\*ster\\* \\_streep\\_ \\`code\\` \\~\\~weg\\~\\~');
		expect(escaped('[a](b) [los] &lt;b&gt; a &lt; b')).toBe('\\[a](b) [los] \\<b> a < b');
		// What Markdown does with the start of a line, a renderer may do.
		expect(escaped('# Kop')).toBe('# Kop');
		expect(escaped('- Punt')).toBe('- Punt');
		expect(escaped('3. Punt')).toBe('3. Punt');
		expect(escaped('&gt; Citaat')).toBe('> Citaat');
		expect(escaped('==licht== a == b, a==b en ===')).toBe('\\==licht\\== a == b, a==b en ===');
		expect(escaped('[los] en ]')).toBe('[los] en ]');
		// Angle brackets make a link only of a whole address.
		expect(escaped('&lt;http:&gt; &lt;https:/x&gt; &lt;mailto:&gt;')).toBe('\\<http:> \\<https:/x> \\<mailto:>');
		expect(escaped('&lt;https://x.nl&gt; &lt;mailto:a@x.nl&gt;')).toBe('<https://x.nl> <mailto:a@x.nl>');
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
	});

	it('keeps bold, italic and struck text with punctuation at its edge against a letter, with a space between them', () => {
		for (const [html, markdown, shownHtml] of [
			['<p><b>Let op:</b>morgen</p>', '**Let op:** morgen', '<strong>Let op:</strong> morgen'],
			['<p>Bijlage<b>(1)</b> en a<i>(x)</i>b</p>', 'Bijlage **(1)** en a *(x)* b', 'Bijlage <strong>(1)</strong> en a <em>(x)</em> b'],
			['<p>Zo<s>.</s>en</p>', 'Zo ~~.~~ en', 'Zo <del>.</del> en'],
			['<p>Zie<b><a href="https://x.nl/">hier</a></b>nu</p>', 'Zie **[hier](https://x.nl/)** nu', 'Zie <strong><a href="https://x.nl/">hier</a></strong> nu'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
		// A link, an image or a sign of a mark inside stays whole.
		for (const html of [
			'<p>Lees <b><a href="https://x.nl/regels">de regels</a>.</b>Daarna en <i><a href="https://x.nl/regels">de regels</a></i>s</p>',
			'<p><b>Zie </b><b><a href="https://x.nl/a">hier</a></b>voor en <b><a href="https://x.nl/">链接</a></b>和更多</p>',
			'<p>Zie <b>www.x.nl.</b>Daarna en <b><img src="https://x.nl/a.png" alt="logo"></b>tekst</p>',
			'<p><b><s>Let op:</s></b>morgen en <b><i>Let op:</i></b>morgen en <s><b>Let op:</b></s>morgen</p>',
			'<p>a<b><mark>x.</mark></b>b en a<b>x.<mark>y</mark></b>b en a<b><i>(x)</i></b>b</p>',
			'<p>zie [a](x*y)<span>www.x.nl/*a*</span> en a<b>(x)</b>www.x.nl/*a* en</p>',
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const text = template.content.textContent;
			const links = [...template.content.querySelectorAll('a[href], img')].map((link) => link.getAttribute('href') ?? link.getAttribute('src'));
			const shown = fromMarkdown(toMarkdown(template.content, { escape: true }));
			// A space can go between a sign and a letter, and `http://` before a
			// `www.` address.
			expect(shown.textContent!.replace(/\s+|http:\/\/(?=www\.)/g, ''), html).toBe(text!.replace(/\s+/g, ''));
			expect([...shown.querySelectorAll('a[href]:not([href^="http://www"]), img')].map((link) => link.getAttribute('href') ?? link.getAttribute('src')), html).toEqual(links);
		}
	});

	it('reads a highlight back as the message shows it, and keeps the text of one against a word', () => {
		for (const [html, markdown] of [
			['<p><mark>y</mark>=www.x.nl/*a* en</p>', '==y==&#61;www.x.nl/\\*a\\* en'],
			// Against a letter it goes on to the end of the word.
			['<p><mark>Aan</mark>vraag en Aan<mark>vraag</mark> en <mark>3</mark>e keer</p>', '==Aanvraag== en ==Aanvraag== en ==3e== keer'],
			// Over bold, italic or a strike in the word, split at a space in it.
			['<p><mark>Aan</mark>v<b>raag</b> en <mark>Aan</mark>v<b>raag nu</b> en <mark>Aan</mark>v<s>raag, nu</s> en <mark>Aan</mark>v<b>raag.</b></p>', '==Aanv**raag**== en ==Aanv**raag**== **nu** en ==Aanv~~raag,~~== ~~nu~~ en ==Aanv**raag.**=='],
			['<p><b>nu Aan</b>v<mark>raag</mark> en <i>nu,Aan</i>v<mark>raag</mark></p>', '**nu** ==**Aan**vraag== en ==*nu,Aan*vraag=='],
			// Not where a word has no end to find, nor where it would run into a sign.
			['<p>请看<mark>附件</mark>了解 en a=b<mark>c</mark></p>', '请看附件了解 en a=bc'],
			// Against an address it stays: the address goes between angle brackets.
			['<p><mark>Zie</mark>https://x.nl/_a_ en Aan<mark>vraag</mark>www.x.nl/*a* en</p>', '==Zie==<https://x.nl/_a>\\_ en ==Aanvraag==<http://www.x.nl/*a>\\* en'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).textContent!.replace(/\s+|http:\/\/(?=www\.)/g, ''), html).toBe(template.content.textContent!.replace(/\s+/g, ''));
		}
	});

	it('lets a mark at the edge of bold run on past it to the end of the word, and italic in bold in a word take `*`', () => {
		for (const [html, markdown, shownHtml] of [
			['<p><b><mark>c</mark>d</b>e en e<b>d<mark>c</mark></b></p>', '==**cd**e== en ==e**dc**==', '<mark><strong>cd</strong>e</mark> en <mark>e<strong>dc</strong></mark>'],
			['<p><mark>a</mark>b<b><i>c</i></b> en a<b><i>b</i></b>c</p>', '==ab***c***== en a***b***c', '<mark>ab<em><strong>c</strong></em></mark> en a<em><strong>b</strong></em>c'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('keeps a mark and the formatting around and in it in a word, with the mark outside', () => {
		for (const [html, markdown, shownHtml] of [
			['<p><b><i>on<mark>belang</mark></i></b></p>', '**_==onbelang==_**', '<strong><em><mark>onbelang</mark></em></strong>'],
			['<p>Dit is on<mark><s>be</s></mark>langrijk</p>', 'Dit is ==on~~be~~langrijk==', 'Dit is <mark>on<del>be</del>langrijk</mark>'],
			['<p>Dit is <b>be<mark>lang</mark></b>rijk</p>', 'Dit is ==**belang**rijk==', 'Dit is <mark><strong>belang</strong>rijk</mark>'],
			['<p>on<b>be<mark>lang</mark>rijk</b></p>', '==on**belangrijk**==', '<mark>on<strong>belangrijk</strong></mark>'],
			['<p>Dit is on<s>be<mark><b>lang</b></mark>rijk</s> nu</p>', 'Dit is ==on~~be**lang**rijk~~== nu', 'Dit is <mark>on<del>be<strong>lang</strong>rijk</del></mark> nu'],
			// Where the bold goes on past the word, the mark stops at its sign.
			['<p>x<b>on<mark>be</mark> nu</b></p>', 'x **==onbe== nu**', 'x <strong><mark>onbe</mark> nu</strong>'],
			// Bold right inside italic at a word, or italic inside bold, is one run of `*`.
			['<p>x <i><b>cd</b>e</i> f en <i>e<b>cd</b></i> en <b><i>cd</i>e</b></p>', 'x ***cd**e* f en *e**cd*** en ***cd*e**', 'x <em><strong>cd</strong>e</em> f en <em>e<strong>cd</strong></em> en <strong><em>cd</em>e</strong>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('writes no sign against a mark that moved, and keeps bold and italic a renderer reads', () => {
		for (const [html, markdown, shownHtml] of [
			// The `==` of a mark that moved next to bold or italic counts as what is next to it.
			['<p><b><mark>Zie aan</mark>vraag</b>s<mark>nummer</mark> nu</p>', '**==Zie aanvraag==**==snummer== nu', '<strong><mark>Zie aanvraag</mark></strong><mark>snummer</mark> nu'],
			['<p><mark>a</mark>n<b>v<mark>r</mark>aag n</b>u.</p>', '==an==**==vraag== n**u.', '<mark>an</mark><strong><mark>vraag</mark> n</strong>u.'],
			['<p><i><mark>Zie <s>de</s></mark>aan<s>vraag</s></i>s nu</p>', '*==Zie ~~de~~aan~~vraag~~==* s nu', '<em><mark>Zie <del>de</del>aan<del>vraag</del></mark></em> s nu'],
			['<p>Zie aa<b><i>nv</i>r<mark>a</mark>ag nu.</b></p>', 'Zie aa **==nvraag== nu.**', 'Zie aa <strong><mark>nvraag</mark> nu.</strong>'],
			// A mark next to another one stays in the bold or italic it is in.
			['<p><b>Dit is <i>be<mark>lang</mark></i><mark>rijk</mark></b></p>', '**Dit is _==belang==_==rijk==**', '<strong>Dit is <em><mark>belang</mark></em><mark>rijk</mark></strong>'],
			['<p><i>Dit is <mark>be</mark><b><mark>lang</mark>rijk</b></i></p>', '*Dit is ==be==__==langrijk==__*', '<em>Dit is <mark>be</mark><strong><mark>langrijk</mark></strong></em>'],
			// Bold punctuation after a word is no part of it.
			['<p>x <mark>Aan</mark>vraag<b>.</b> nu</p>', 'x ==Aanvraag==**.** nu', 'x <mark>Aanvraag</mark><strong>.</strong> nu'],
			// Two bolds that end up against each other are one between letters, and apart else.
			['<p><b>Zie aa</b><i><b>nv</b>raag n</i>u.</p>', '**Zie aanv**raag nu.', '<strong>Zie aanv</strong>raag nu.'],
			['<p><b>Zie a<mark>anv</mark></b><i><b>r</b>aag n</i>u.</p>', '**Zie ==aanv==** **r**aag nu.', '<strong>Zie <mark>aanv</mark></strong> <strong>r</strong>aag nu.'],
			// In a `*` around it, `marked` miscounts italic or bold with `*`: it goes.
			['<p><b>Zie (<i>bijlage</i>n)</b></p>', '**Zie (bijlagen)**', '<strong>Zie (bijlagen)</strong>'],
			['<p><i>Lees aan<b>vraag</b>.</i></p>', '*Lees aanvraag.*', '<em>Lees aanvraag.</em>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('makes marks that touch or are inside each other one, and keeps italic where its going would join two signs', () => {
		for (const [html, markdown, shownHtml] of [
			// A mark over a word takes a mark in that word into it.
			['<p><mark>Aan</mark>vraag<b>nu<mark>.</mark></b></p>', '==Aanvraag**nu.**==', '<mark>Aanvraag<strong>nu.</strong></mark>'],
			['<p><mark>a</mark>b<s>c<mark>.</mark></s></p>', '==ab~~c.~~==', '<mark>ab<del>c.</del></mark>'],
			['<p><mark>Aan</mark><mark>vraag</mark></p>', '==Aanvraag==', '<mark>Aanvraag</mark>'],
			// Without its `*`, what is on both sides of it would run into one.
			['<p><i><mark>Aan</mark><b><mark>vraag</mark> nu</b>snel</i></p>', '*==Aan==**==vraag== nu**snel*', '<em><mark>Aan</mark><strong><mark>vraag</mark> nu</strong>snel</em>'],
			['<p><b>Typ<i>nu <code>git</code></i><code>status</code>.</b></p>', '**Typ*nu `git`*`status`.**', '<strong>Typ<em>nu <code>git</code></em><code>status</code>.</strong>'],
			['<p><b>a<i>b!</i><a href="https://x.nl/">l</a>c</b></p>', '**a*b!*[l](https://x.nl/)c**', '<strong>a<em>b!</em><a href="https://x.nl/">l</a>c</strong>'],
			['<p><b><mark>x</mark><i>=<i>bc</i></i>a</b></p>', '**==x==*=bc*a**', '<strong><mark>x</mark><em>=bc</em>a</strong>'],
			// A bracket before italic that goes gets its backslash, and reads as text.
			['<p><b>Typ &lt;<i>naam</i>bestand&gt; in</b></p>', '**Typ \\<naambestand> in**', '<strong>Typ &lt;naambestand&gt; in</strong>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('writes what shows as an address between angle brackets as the link it is when typed', () => {
		for (const [html, markdown, shownHtml] of [
			['<p>Mail &lt;jan_de@x.nl&gt; of &lt;123.456@mail.x.nl&gt;</p>', 'Mail <jan_de@x.nl> of <123.456@mail.x.nl>', 'Mail <a href="mailto:jan_de@x.nl">jan_de@x.nl</a> of <a href="mailto:123.456@mail.x.nl">123.456@mail.x.nl</a>'],
			['<p>Zie &lt;https://x.nl/a_b*c&gt; nu</p>', 'Zie <https://x.nl/a_b*c> nu', 'Zie <a href="https://x.nl/a_b*c">https://x.nl/a_b*c</a> nu'],
			// A tag shown as text stays text.
			['<p>Een &lt;b&gt; tag</p>', 'Een \\<b> tag', 'Een &lt;b&gt; tag'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('leaves a closing quote, backtick or bracket after an address out of its link', () => {
		for (const [html, markdown, shownHtml] of [
			['<p>Zie ‘https://x.nl/aanvraag’.</p>', 'Zie ‘<https://x.nl/aanvraag>’.', 'Zie ‘<a href="https://x.nl/aanvraag">https://x.nl/aanvraag</a>’.'],
			['<p>Open `http://localhost:5173/`</p>', 'Open \\`<http://localhost:5173/>\\`', 'Open `<a href="http://localhost:5173/">http://localhost:5173/</a>`'],
			['<p>Zie [www.x.nl]</p>', 'Zie [<http://www.x.nl>]', 'Zie [<a href="http://www.x.nl/">http://www.x.nl</a>]'],
			// One that closes is part of it.
			['<p>Zie https://x.nl/[c]</p>', 'Zie <https://x.nl/[c]>', 'Zie <a href="https://x.nl/%5Bc%5D">https://x.nl/[c]</a>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('writes bold right after italic that ends in a backslash with underscores', () => {
		const template = document.createElement('template');
		template.innerHTML = '<p><i>map\\</i><b>bestand</b></p>';
		const written = toMarkdown(template.content, { escape: true });
		expect(written).toBe('*map\\\\*__bestand__');
		expect(fromMarkdown(written).querySelector('p')!.innerHTML).toBe('<em>map\\</em><strong>bestand</strong>');
	});

	it('keeps the text around an address in angle brackets as it shows, a bracket before it too', () => {
		for (const [html, markdown] of [
			['<p>[&lt;jan@x.nl&gt;](mailto:a)</p>', '\\[<jan@x.nl>](mailto:a)'],
			['<p>[zie &lt;https://x.nl&gt;](c)</p>', '\\[zie <https://x.nl>](c)'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			expect(toMarkdown(template.content, { escape: true }), html).toBe(markdown);
		}
	});

	it('links an address up to a bracket that opens in it, and only web and mail addresses in angle brackets', () => {
		for (const [html, markdown] of [
			['<p>https://x.nl/search?q={naam</p>', '<https://x.nl/search?q={naam>'],
			['<p>https://x.nl/a[b</p>', '<https://x.nl/a[b>'],
			['<p>&lt;javascript:alert(1)&gt; &lt;Tab:1&gt; &lt;mailto:jan@x.nl&gt;</p>', '\\<javascript:alert(1)> \\<Tab:1> <mailto:jan@x.nl>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			expect(toMarkdown(template.content, { escape: true }), html).toBe(markdown);
		}
	});

	it('puts bold, italic or the like around blocks into each of them', () => {
		expect(convert('<b><p>Belangrijk</p></b>')).toBe('**Belangrijk**');
		expect(convert('<b><p>Een</p><ul><li>Twee</li><li><b>Drie</b></li></ul></b>')).toBe('**Een**\n\n- **Twee**\n- **Drie**');
		expect(convert('<em><p>Een <em>twee</em></p><p>drie</p></em>')).toBe('*Een twee*\n\n*drie*');
		expect(convert('<b><pre><code>a</code></pre></b>')).toBe('```\na\n```');
	});

	it('keeps the words of blocks in a link or a quote apart', () => {
		expect(convert('<a href="https://x.nl/"><p>Titel</p><p>Omschrijving</p></a>')).toBe('[Titel Omschrijving](https://x.nl/)');
		expect(convert('<p><b>Zie</b></p><q><div>Een</div><div>Twee</div></q>')).toMatch(/Een Twee/);
	});

	it('writes a summary and a term as bold, with bold in them part of it and italic kept', () => {
		for (const [html, markdown] of [
			['<details><summary><b>a</b>b</summary></details>', '**ab**'],
			['<details><summary>Meer <i>info</i></summary></details>', '**Meer _info_**'],
			['<details><summary>*</summary></details>', '**\\***'],
			// A term without text is none.
			['<dl><dt><b>a</b>b</dt><dd>x</dd><dt></dt><dd>y</dd></dl>', '- **ab**: x\n- y'],
			// Blocks in it are lines of one line.
			['<dl><dt><p>Naam</p><p>Twee</p></dt><dd>Jan</dd></dl>', '- **Naam Twee**: Jan'],
			['<details><summary><div>Meer</div><div>info</div></summary></details>', '**Meer info**'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			expect(toMarkdown(template.content, { escape: true }), html).toBe(markdown);
		}
	});

	it('reads an element of only spaces at the edge of bold or strikethrough as spaces', () => {
		for (const [html, markdown, shownHtml] of [
			['<p><s><b> </b>~ 5</s></p>', '~~\\~ 5~~', '<del>~ 5</del>'],
			['<p><b><i> </i>* a</b></p>', '**\\* a**', '<strong>* a</strong>'],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const written = toMarkdown(template.content, { escape: true });
			expect(written, html).toBe(markdown);
			expect(fromMarkdown(written).querySelector('p')!.innerHTML, html).toBe(shownHtml);
		}
	});

	it('keeps an address with `==` in it whole in a mark', () => {
		const template = document.createElement('template');
		template.innerHTML = '<p><mark>zie https://x.nl/?s=ab==&amp;x=1 nu</mark></p>';
		const written = toMarkdown(template.content, { escape: true });
		expect(written).toBe('==zie <https://x.nl/?s=ab==&x=1> nu==');
		const shown = fromMarkdown(written);
		expect([shown.querySelector('mark')?.textContent, shown.querySelector('mark a')?.getAttribute('href')]).toEqual(['zie https://x.nl/?s=ab==&x=1 nu', 'https://x.nl/?s=ab==&x=1']);
	});

	it('reads past a comment, as the text on either side of it is one', () => {
		const template = document.createElement('template');
		template.innerHTML = '<p>Zie https://x.nl<!--x-->www.y.nl/a_b_ nu en <b>Let<!--StartFragment--></b> op</p>';
		expect(toMarkdown(template.content, { escape: true })).toBe('Zie <https://x.nlwww.y.nl/a_b>\\_ nu en **Let** op');
	});

	it('gives a line of only dashes or equals signs as it is, which a renderer makes a heading or a rule', () => {
		expect(convert('<p><strong>Kop</strong><br>---</p>')).toBe('**Kop**\n---');
		expect(convert('<p><em>Kop</em><br>===</p>')).toBe('*Kop*\n===');
		expect(convert('<p><em>Kop</em><br>=</p>')).toBe('*Kop*\n=');
		expect(convert('<p><em>Kop</em><br>--</p>')).toBe('*Kop*\n--');
		expect(convert('<p>-----</p><hr>')).toBe('-----\n\n---');
		expect(convert('<p>Tekst --- meer</p><hr>')).toBe('Tekst --- meer\n\n---');
	});

	it('keeps a line that reads as a link reference definition as text', () => {
		const markdown = convert('<p>[1]: https://voorbeeld.nl</p><hr>');
		expect(markdown).toBe('\\[1]: <https://voorbeeld.nl>\n\n---');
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
		for (const line of ['**niet vet**', '[1]: https://voorbeeld.nl', 'een_twee_ en ~~weg~~']) {
			const markdown = escaped(`<p>${line}</p>`);
			expect(marked.parse(markdown, { async: false }), line).toMatch(/^<p>/);
			expect(text(markdown), line).toBe(line);
		}
		// A list, a heading or a quote a renderer may make of the start of a line.
		for (const line of ['1. Ja', '- Ja', '# 3 punten', '> een citaat']) expect(escaped(`<p>${line.replace('>', '&gt;')}</p>`)).toBe(line);
		expect(escaped('<p>2 * 3 en aantal_dagen</p>')).toBe('2 * 3 en aantal_dagen');
	});

	it('keeps a line break a plain one with escape, as the editor writes it', () => {
		const escaped = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			return toMarkdown(template.content, { escape: true });
		};
		expect(escaped('<p>Een<br>Twee</p>')).toBe('Een\nTwee');
		expect(escaped('<p><b>Een</b><br>- Twee<br>---</p>')).toBe('**Een**\n- Twee\n---');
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
		]) expect(back(html), html).toBe(html);
		expect(back('<ul><li>[x] letterlijk</li></ul>')).not.toContain('<input');
		expect(convert('<p>~5 <strong>km</strong></p>')).toBe('\\~5 **km**');
	});

	it('reads back as the same text and links', () => {
		const back = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = html;
			const markdown = toMarkdown(template.content, { escape: true });
			template.innerHTML = marked.parse(markdown, { async: false });
			return [markdown, template.innerHTML.trim()];
		};
		for (const [html, markdown] of [
			// A sign has a partner in the mark around it, or in a block on the same line.
			['<p>Zie <em>a *b</em> en <strong>c **d</strong></p>', 'Zie *a \\*b* en **c \\*\\*d**'],
			['<p>Zie <em>a* b</em> c</p>', 'Zie *a\\* b* c'],
			['<p>Open <a href="/dossiers/D-318">/dossiers/D-318</a> of <a href="#stukken">#stukken</a> of <a href="tel:0612345678">tel:0612345678</a></p>', 'Open [/dossiers/D-318](/dossiers/D-318) of [#stukken](#stukken) of [tel:0612345678](tel:0612345678)'],
			['<p>Zie <a href="https://x.nl/a">https://x.nl/a</a><strong>vet</strong> en <a href="https://x.nl/b">https://x.nl/b</a>.</p>', 'Zie <https://x.nl/a>**vet** en <https://x.nl/b>.'],
			// What a renderer would take along after an address, or leave out at its end.
			...['.nl en', '?a=1', "'s", ':8080', '!b', ')b'].map((after) => [`<p>Zie <a href="https://x.nl/">https://x.nl</a>${after}</p>`, `Zie <https://x.nl>${after}`]),
			// Between angle brackets it ends where they do, against anything.
			['<p>Zie <a href="https://x.nl">https://x.nl</a>. Daarna <a href="https://x.nl">https://x.nl</a>), en (<a href="https://x.nl">https://x.nl</a>) of <a href="https://x.nl">https://x.nl</a> nu</p>', 'Zie <https://x.nl>. Daarna <https://x.nl>), en (<https://x.nl>) of <https://x.nl> nu'],
			['<p>“<a href="https://x.nl/">https://x.nl/</a>”</p>', '“<https://x.nl/>”'],
			['<p>Zie <a href="https://x.nl/">https://x.nl</a><img src="a.png" alt="Dak"> en <a href="https://x.nl/">https://x.nl</a><code>.</code> en</p>', 'Zie <https://x.nl>![Dak](a.png) en <https://x.nl>`.` en'],
			['<p><strong>Zie <a href="https://x.nl/">https://x.nl</a></strong>.nl en</p>', '**Zie <https://x.nl>**.nl en'],
			// What a renderer would end it before: a bracket that does not close, an entity.
			['<p><a href="https://x.nl/a(b">https://x.nl/a(b</a> en <a href="https://x.nl/a&amp;lt">https://x.nl/a&amp;lt</a>; en</p>', '[https://x.nl/a(b](<https://x.nl/a(b>) en [https://x.nl/a&lt](https://x.nl/a&lt); en'],
			// No address to a renderer: an e-mail that starts with a sign, `WWW.` in capitals.
			['<p><a href="mailto:_jan@x.nl">_jan@x.nl</a> en <a href="http://www.x.nl/">WWW.X.NL</a> en</p>', '[\\_jan@x.nl](mailto:_jan@x.nl) en [WWW.X.NL](http://www.x.nl/) en'],
			['<p><a href="https://x.nl/a*">https://x.nl/a*</a> en <a href="https://x.nl/a.">https://x.nl/a.</a> en <a href="https://x.nl/%3Ca%3E">https://x.nl/&lt;a&gt;</a> nu</p>', '[https://x.nl/a\\*](https://x.nl/a*) en [https://x.nl/a.](https://x.nl/a.) en [https://x.nl/\\<a>](https://x.nl/%3Ca%3E) nu'],
			['<p><a href="mailto:jan@dossier">jan@dossier</a> en <a href="mailto:jos%C3%A9@x.nl">josé@x.nl</a> en <a href="mailto:info@x.nl">info@x.nl</a></p>', '[jan@dossier](mailto:jan@dossier) en [josé@x.nl](mailto:jos%C3%A9@x.nl) en info@x.nl'],
		]) {
			const [written, read] = back(html);
			expect(written, html).toBe(markdown);
			// An address between angle brackets has itself as its link: `https://x.nl`
			// for `https://x.nl/`.
			const normal = (markup: string) => markup.replace(/href="([^"]+)"/g, (_, href: string) => `href="${URL.canParse(href) ? new URL(href).href : href}"`);
			expect(normal(read), html).toBe(normal(html));
		}
		expect(back('<table><thead><tr><th>Stand</th></tr></thead><tbody><tr><td><p>a *b</p><p>c* d</p></td></tr></tbody></table>')[1]).not.toContain('<em>');
		// A `>` that more text follows goes along with the address; one at its end does not.
		const links = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = back(html)[1];
			return [...template.content.querySelectorAll('a')].map((link) => [link.textContent, link.getAttribute('href')]);
		};
		// An address in the text goes between angle brackets, with what a renderer
		// leaves out of its end after it; a sign before it stays a sign.
		for (const [html, markdown, read] of [
			['<p><strong>Zie https://x.nl.</strong> en</p>', '**Zie <https://x.nl>.** en', '<p><strong>Zie <a href="https://x.nl">https://x.nl</a>.</strong> en</p>'],
			['<p><strong>(zie https://x.nl)</strong></p>', '**(zie <https://x.nl>)**', '<p><strong>(zie <a href="https://x.nl">https://x.nl</a>)</strong></p>'],
			['<p>Kijk!https://x.nl<b>y</b></p>', 'Kijk!<https://x.nl>**y**', '<p>Kijk!<a href="https://x.nl">https://x.nl</a><strong>y</strong></p>'],
			['<p><q>zie https://x.nl/a</q> en <q><a href="https://x.nl/">https://x.nl/</a></q></p>', '“zie <https://x.nl/a>” en “<https://x.nl/>”', '<p>“zie <a href="https://x.nl/a">https://x.nl/a</a>” en “<a href="https://x.nl/">https://x.nl/</a>”</p>'],
			['<p><b>x</b> https://x.nl/a\\*b<b>y</b></p>', '**x** <https://x.nl/a\\*b>**y**', '<p><strong>x</strong> <a href="https://x.nl/a%5C*b">https://x.nl/a\\*b</a><strong>y</strong></p>'],
			// Where a renderer starts no address, it gets no link and its signs a backslash.
			['<p><b>a</b> zie “www.x.nl/*a*” nu</p>', '**a** zie “www.x.nl/\\*a\\*” nu', '<p><strong>a</strong> zie “www.x.nl/*a*” nu</p>'],
		]) expect(back(html), html).toEqual([markdown, read]);
		// The text stays as it was, where a renderer starts an address or not: after
		// a sign with a backslash, after a letter of the element before, in a quote,
		// or running on into an element.
		for (const html of [
			'<p><b>q</b> &lt;www.x.nl&gt; en a`www.x.nl/*a*` en a[www.x.nl/*a*](b) en a[www.x.nl/*a* en</p>',
			'<p><b>q</b> <span>x</span>https://x.nl/*a* en <span>x</span>www.x.nl/*a* en</p>',
			'<p><b>q</b> <q>www.x.nl/*a* b</q> en <q>a</q>www.x.nl/*a*</p>',
			'<p><b>q</b> https://x.nl/a<span>*b*</span> en</p>',
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const text = template.content.textContent!.replace(/www\.x\.nl\/\*a\* b/, '“$&”').replace(/(?<= en )a(?=www)/, '“a”');
			template.innerHTML = back(html)[1];
			expect([template.content.textContent!.replace(/http:\/\/(?=www\.)/g, ''), template.content.querySelector('em, code')], html).toEqual([text, null]);
			expect([...template.content.querySelectorAll('a')].every((link) => !link.textContent!.includes('\\')), html).toBe(true);
		}
		for (const html of [
			// Pasted markup that writes nothing between a word and an address.
			'<p><b>q</b> zie<a id="x"></a>https://x.nl/*a* en zie<!--StartFragment-->www.x.nl/*a* en a<span></span>www.x.nl/*a* en <a name="x">zie</a>www.x.nl/*a* en</p>',
			'<p><b>q</b> <span>[</span>www.x.nl/*a* en</p>',
			'<p><b>q</b> [<span>www.x.nl/*a*</span> en</p>',
			'<p>GET https://api.x.nl/&lt;id&gt;/items en https://x.nl/a&lt;b en x https://x.nl/a\\<i>c</i> en</p>',
			'<p><b>q</b> <span>C:\\</span>www.x.nl/*a* en</p>',
			'<p><a href="https://x.nl/">Zie [1](bijlage)</a> en x https://x.nl/a[b](c)<i>c</i> en</p>',
			// A `[` before an address in the next element, as Word pastes a bookmark.
			'<p><b>Zie</b> [<span>www.x.nl/~jan</span>] en [<span>www.x.nl/*a*</span> of elders] en [<a name="x"></a>www.x.nl/~jan]</p>',
			// An address with a link of its own right before another one.
			'<p><b>q</b> <a>zie https://x.nl/a</a>www.x.nl/~jan en zie https://x.nl/(a)<span>www.x.nl/~jan</span> en</p>',
			// The text of a link that reads as a link of its own.
			'<p><a href="https://x.nl/">Zie <span>[1]</span>(bijlage)</a> en <a href="https://x.nl/">[1]<span>(bijlage)</span></a></p>',
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			const text = template.content.textContent;
			template.innerHTML = back(html)[1];
			// A line break reads back as a new line, and a `www.` address with `http://`.
			expect(template.content.textContent!.replace(/\n|http:\/\/(?=www\.)/g, ''), html).toBe(text);
			expect([...template.content.querySelectorAll('a')].every((link) => !link.textContent!.includes('\\')), html).toBe(true);
		}
		// A `<span>` writes nothing, so the address goes on as typed text would.
		expect(back('<p><b>q</b> https://x.nl/a<span>*b*</span> en</p>')[0]).toBe('**q** <https://x.nl/a*b>\\* en');
		expect(links('<p><a href="https://x.nl/">Zie <span>[1]</span>(bijlage)</a> en <a href="https://x.nl/">[1]<span>(bijlage)</span></a></p>')).toEqual([['Zie [1](bijlage)', 'https://x.nl/'], ['[1](bijlage)', 'https://x.nl/']]);
		// An empty quote still writes its quotes, which end an address before it.
		expect(links('<p><b>q</b> zie www.x.nl/~jan<q></q> en</p>')).toEqual([['http://www.x.nl/~jan', 'http://www.x.nl/~jan']]);
		// An address as its own link, with markup in it, keeps that markup.
		expect(back('<p>x <a href="https://x.nl/"><strong>https://x.nl/</strong></a> y</p>')).toEqual(['x [**https://x.nl/**](https://x.nl/) y', '<p>x <a href="https://x.nl/"><strong>https://x.nl/</strong></a> y</p>']);
		// Plain text stays plain.
		const plain = document.createElement('template');
		plain.innerHTML = '<p>Zie <a href="https://x.nl/">https://x.nl</a>. En <a href="https://x.nl/">https://x.nl</a><span> en</span></p>';
		expect(toMarkdown(plain.content)).toBe('Zie https://x.nl. En https://x.nl en');
		// An address in the text that runs into an element ends there.
		const [ran, ranBack] = back('<p><b>x</b> https://x.nl/a<i>b</i> en www.x.nl<code>c</code> en https://x.nl/e&gt;<b>y</b></p>');
		expect(ran).toBe('**x** <https://x.nl/a>*b* en <http://www.x.nl>`c` en <https://x.nl/e>>**y**');
		expect(ranBack).toBe('<p><strong>x</strong> <a href="https://x.nl/a">https://x.nl/a</a><em>b</em> en <a href="http://www.x.nl">http://www.x.nl</a><code>c</code> en <a href="https://x.nl/e">https://x.nl/e</a>&gt;<strong>y</strong></p>');
		// It ends before a `>`, which angle brackets cannot hold.
		expect(links('<p><b>x</b> https://x.nl/a&gt;b en https://x.nl/c&gt;&gt; en https://x.nl/d&gt;.</p>')).toEqual([['https://x.nl/a', 'https://x.nl/a'], ['https://x.nl/c', 'https://x.nl/c'], ['https://x.nl/d', 'https://x.nl/d']]);
		expect(back('<p>&lt;https://x.nl&gt; en &lt;3</p>')).toEqual(['<https://x.nl> en <3', '<p><a href="https://x.nl">https://x.nl</a> en &lt;3</p>']);
		const [quoted, read] = back('<blockquote><pre><code>a  \nb\n</code></pre></blockquote>');
		expect([quoted, read]).toEqual(['> ```\n> a  \n> b\n> ```', '<blockquote>\n<pre><code>a  \nb\n</code></pre>\n</blockquote>']);
	});

	it('keeps a nested list that does not start at 1', () => {
		const template = document.createElement('template');
		template.innerHTML = marked.parse(convert('<ul><li>Stap<ol start="3"><li>Drie</li></ol></li></ul>'), { async: false });
		expect(template.content.querySelector('li ol')!.getAttribute('start')).toBe('3');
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
		expect(convert('<p><b>Kop<br></b>tekst</p>')).toBe('**Kop**\ntekst');
		expect(convert('<p>tekst<i><br>nadruk</i></p>')).toBe('tekst\n*nadruk*');
	});

	it('gives an address that is its own link as it was typed, also when its address is written out', () => {
		expect(convert('<p>Kijk op <a href="https://voorbeeld.nl/">https://voorbeeld.nl</a>, 5*3</p>')).toBe('Kijk op https://voorbeeld.nl, 5*3');
		expect(convert('<p><a href="http://www.voorbeeld.nl/">www.voorbeeld.nl</a></p>')).toBe('www.voorbeeld.nl');
		expect(convert('<p><a href="mailto:info@voorbeeld.nl">info@voorbeeld.nl</a></p>')).toBe('info@voorbeeld.nl');
		expect(convert('<p><a href="https://voorbeeld.nl/a">https://voorbeeld.nl</a></p>')).toBe('[https://voorbeeld.nl](https://voorbeeld.nl/a)');
	});

	it('keeps a web address whole', () => {
		const hrefs = (html: string) => {
			const template = document.createElement('template');
			template.innerHTML = marked.parse(convert(html), { async: false });
			// A renderer encodes a bracket in it.
			return [...template.content.querySelectorAll('a')].map((link) => decodeURI(link.getAttribute('href')!));
		};
		for (const address of ['https://x.nl/a', 'https://nl.wikipedia.org/wiki/Foo_(bar)', 'https://en.wikipedia.org/wiki/Foo_[bar]', 'https://x.nl/a.[b]', 'https://x.nl/~jan', 'https://x.nl/*a*/b']) {
			expect(hrefs(`<p>Zie ${address}<br>Groet, <b>Anouk</b></p>`), address).toEqual([address]);
			expect(hrefs(`<p>Zie <a href="${address}">${address}</a><br>Groet</p>`), address).toEqual([address]);
		}
		expect(hrefs('<p><b>Zie</b> *https://x.nl* en _https://x.nl_</p>')).toEqual(['https://x.nl', 'https://x.nl']);
		expect(convert('<p><b>Zie</b> *https://x.nl*</p>')).toBe('**Zie** \\*<https://x.nl>\\*');
		expect(convert('<p><a href="https://x.nl/a">Zaak</a><br>Groet</p>')).toBe('[Zaak](https://x.nl/a)\nGroet');
	});

	it('writes an address with a `*` or `~` in bold, italic, a strike or a mark between angle brackets', () => {
		for (const [html, markdown] of [
			['<p><b>Zie www.x.nl/~jan</b> nu</p>', '**Zie <http://www.x.nl/~jan>** nu'],
			['<p><s>https://x.nl/*a*/b</s></p>', '~~<https://x.nl/*a*/b>~~'],
			['<p><i>https://x.nl/a~b</i> en <mark>www.x.nl/*a*/b</mark></p>', '*<https://x.nl/a~b>* en ==<http://www.x.nl/*a*/b>=='],
		]) {
			const template = document.createElement('template');
			template.innerHTML = html;
			expect(convert(html), html).toBe(markdown);
			const link = fromMarkdown(markdown).querySelector('a')!;
			expect([link.textContent, link.getAttribute('href')], html).toEqual([/<(.+?)>/.exec(markdown)![1], /<(.+?)>/.exec(markdown)![1]]);
		}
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
