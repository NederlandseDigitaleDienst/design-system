import { describe, it, expect } from 'vitest';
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
		['a backslash at the end', '<p><strong>Map</strong> C:\\</p><p>Twee</p>', '**Map** C:\\\n\nTwee'],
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
		['details', '<details><summary>Meer</summary><p>Uitleg</p></details>', '**Meer**\n\nUitleg'],
		['a line break', '<p><b>Een</b><br>Twee</p>', '**Een**\\\nTwee'],
		['an image and a line', '<p><img src="a.png" alt="Dak"></p><hr>', '![Dak](a.png)\n\n---'],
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
		expect(escaped('*ster* _streep_ `code` ~~weg~~')).toBe('\\*ster\\* \\_streep\\_ \\`code\\` \\~~weg\\~~');
		expect(escaped('[a](b) [los] &lt;b&gt; a &lt; b')).toBe('\\[a](b) [los] \\<b> a < b');
		expect(escaped('# Kop')).toBe('\\# Kop');
		expect(escaped('- Punt')).toBe('\\- Punt');
		expect(escaped('3. Punt')).toBe('3\\. Punt');
		expect(escaped('&gt; Citaat')).toBe('\\> Citaat');
		expect(escaped('==licht== a == b, a==b en ===')).toBe('\\==licht\\== a == b, a==b en ===');
	});
});
