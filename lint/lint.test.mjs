import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { cssRules, isDesignSystemCss } from './css.js';
import { createEngine } from './engine.js';
import { applyFixes } from './fix.js';
import { parseAstro, parseHtml, parseMarkdown, parseStylesheet, parseVue, readerOf } from './frontends.js';
import { parseJsx } from './jsx.js';
import { createCanonical, createLinter, loadData } from './linter.js';
import { listenerFunctions, splitTop } from './listeners.js';
import { resolveSeverities } from './rule-data.js';
import { readBaseline, UNREAD_EXTENSIONS } from './project.js';
import { BOUND, walk } from './tree.js';

const first = (roots, name) => {
	let found;
	for (const root of roots) {
		walk(root, (node) => {
			if (node.name === name) found ??= node;
		});
	}
	return found;
};

describe('frontends', () => {
	it('keeps the name of a bound attribute and loses its value', () => {
		const node = first(parseVue('<template><nldd-tab :selected="a" text="b" /></template>'), 'nldd-tab');
		assert.equal(node.attrs.get('selected'), BOUND);
		assert.equal(node.attrs.get('text'), 'b');
	});

	it('lets a Vue template wrapper disappear and passes on its flags', () => {
		const source = '<template><nldd-list><template v-for="a in b"><nldd-list-item /></template></nldd-list></template>';
		const item = first(parseVue(source), 'nldd-list-item');
		assert.equal(item.parent.name, 'nldd-list');
		assert.equal(item.repeated, true);
	});

	it('does not let a self-closing tag swallow its siblings in Vue', () => {
		const list = first(parseVue('<template><nldd-a><nldd-b /><nldd-c /></nldd-a></template>'), 'nldd-a');
		assert.deepEqual(list.children.map((node) => node.name), ['nldd-b', 'nldd-c']);
	});

	it('marks a spread and an unknown component', () => {
		const spread = first(parseVue('<template><nldd-a v-bind="o" /></template>'), 'nldd-a');
		assert.equal(spread.spread, true);
		assert.equal(first(parseVue('<template><Foo /></template>'), 'Foo').opaque, true);
	});

	it('closes only a full document', () => {
		assert.equal(parseHtml('<html><body></body></html>')[0].opaque, false);
		assert.equal(parseHtml('<nldd-a></nldd-a>')[0].opaque, true);
	});

	it('reads Astro: frontmatter gone, elements in an expression kept with what is around them', () => {
		const source = [
			'---',
			"const html = '<nldd-in-frontmatter>';",
			'---',
			'<nldd-list {...rest} {id}>',
			'\t{items.map((item) => <nldd-a text={item.title} size={`${a}`}/>)}',
			'\t{show && <nldd-b text="a" />}',
			'\t{a < b ? <nldd-c /> : <><nldd-d></nldd-d><br></>}',
			"\t{/* it's a comment with a } and <nldd-e> */}",
			'\t{children}',
			'\t<nldd-f set:html={body} class:list={[a]} client:load />',
			'</nldd-list>',
			"<script>const t = '<nldd-in-script>{';</script>",
		].join('\n');
		const roots = parseAstro(source);
		const list = first(roots, 'nldd-list');
		assert.equal(list.spread, true);
		assert.equal(list.templated, false);
		assert.deepEqual(list.children.map((node) => node.name), ['nldd-a', 'nldd-b', 'nldd-c', 'nldd-d', 'br', '#unknown', 'nldd-f']);
		const [a, b, c, d] = list.children;
		assert.deepEqual([a.repeated, a.conditional], [true, false]);
		assert.deepEqual([...a.attrs], [['text', BOUND], ['size', BOUND]]);
		assert.deepEqual([b.repeated, b.conditional, b.attrs.get('text')], [false, true, 'a']);
		assert.equal(c.conditional && d.conditional, true);
		const filled = first(roots, 'nldd-f');
		assert.deepEqual([...filled.attrs], [['class', BOUND]]);
		assert.deepEqual(filled.children.map((node) => node.name), ['#unknown']);
		assert.equal(source.slice(a.offset, a.offset + 7), '<nldd-a');
		assert.equal(roots[0].opaque, true);
	});

	it('tells an element from a comparison in Astro, and what an expression can render besides its elements', () => {
		const shape = (node) => {
			const flags = `${node.conditional ? 'c' : ''}${node.repeated ? 'r' : ''}${node.spread ? 's' : ''}`;
			const children = node.children.length > 0 ? `(${node.children.map(shape).join(' ')})` : '';
			return `${node.name}${flags ? `[${flags}]` : ''}${children}`;
		};
		const read = (source) => parseAstro(source)[0].children.map(shape).join(' ');
		assert.equal(read('{a < b && <nldd-a/>}'), 'nldd-a[c]');
		assert.equal(read('{a.b<T>(c) && <nldd-a/>}'), 'nldd-a[c]');
		assert.equal(read('{a.map((b) => {\n// Geen <nldd-no>, en don\'t stop.\nreturn <nldd-a/>; })}'), 'nldd-a[r]');
		assert.equal(read('{a.map((b) => (\n// De rij is de link.\n<nldd-a/>))}'), 'nldd-a[r]');
		assert.equal(read('<ul>{a.map((b) => <li>{b.c ? b.c.map((d) => <i>{d}</i>) : null}</li>)}</ul>'), 'ul(li[r](i[cr](#unknown)))');
		assert.equal(read('{a ? <nldd-a/> : <nldd-b/>}{c ? <nldd-c/> : null}'), 'nldd-a[c] nldd-b[c] nldd-c[c]');
		assert.equal(read("{a ? 'tekst' : <nldd-a/>}{b || <nldd-b/>}"), '#unknown nldd-a[c] #unknown nldd-b[c]');
		assert.equal(read('{a.map((b: B, i: number) => <nldd-a key={i}/>)}'), 'nldd-a[r]');
		assert.equal(read('{a.map((b: B) => (b.c ? <nldd-a/> : null))}{d ? e.map((f: F) => <nldd-b/>) : null}'), 'nldd-a[cr] nldd-b[cr]');
		assert.equal(read("{a.map((b: B) => (b.c ? 'tekst' : <nldd-a/>))}"), '#unknown nldd-a[cr]');
		assert.equal(read('{(a as Array<string>).length > 0 && <nldd-a/>}{`<nldd-no>${b}` && <nldd-b/>}'), 'nldd-a[c] nldd-b[c]');
		assert.equal(read('{a ? <nldd-a/> : b ? <nldd-b/> : null}'), 'nldd-a[c] nldd-b[c]');
		assert.equal(read("{a.map((b) => 'https://x' && <nldd-a/>)}{c ? '' : <nldd-b/>}"), 'nldd-a[cr] nldd-b[c]');
		assert.equal(read('<p>\uE001</p><nldd-a/>\uE004<nldd-b/>'), 'p nldd-a nldd-b');
		assert.equal(read("<p>{/it's/.test(a) && <nldd-a/>}{a / 2 > b && <nldd-b/>}</p><nldd-c/>"), 'p(nldd-a[c] nldd-b[c]) nldd-c');
		assert.equal(read('{<nldd-a/>}{(<nldd-b/>)}'), 'nldd-a nldd-b');
		assert.equal(read('<nldd-a {/* waarom */} text="a" /><nldd-b {...c} />'), 'nldd-a nldd-b[s]');
		assert.equal(read('{a && <img src={b}>}<Fragment slot="c"><nldd-a/></Fragment>'), 'img[c] nldd-a');
	});

	it('reads JSX with conditions, lists, fragments and spreads', async () => {
		const { roots } = await parseJsx(
			'const a = <nldd-list {...p}><>{x && <nldd-a />}{y.map((i) => <nldd-b key={i} />)}{children}</></nldd-list>;',
			'a.tsx',
		);
		const list = first(roots, 'nldd-list');
		assert.equal(list.spread, true);
		assert.equal(first(roots, 'nldd-a').conditional, true);
		assert.equal(first(roots, 'nldd-b').repeated, true);
		assert.ok(list.children.some((node) => node.opaque));
	});

	it('reads an element passed as a prop as a tree of its own', async () => {
		const { roots } = await parseJsx('const a = <Foo icon={<nldd-icon icon="plus" />} />;', 'a.tsx');
		assert.ok(first(roots, 'nldd-icon'));
	});

	it('reads fenced blocks from Markdown at their real position', () => {
		const source = '# Kop\n\n```html\n<nldd-a></nldd-a>\n```\n';
		assert.equal(first(parseMarkdown(source), 'nldd-a').offset, source.indexOf('<nldd-a'));
	});

	it('reads inline tags from Markdown', () => {
		assert.ok(first(parseMarkdown('Gebruik `<nldd-a text="b">` hier.'), 'nldd-a'));
	});
});

describe('two worlds', () => {
	const engine = createEngine({ classes: { 'form-input': ['nldd-text-field'] } });
	const outcome = (rule, markup) =>
		engine.evaluate(rule, parseVue(`<template>${markup}</template>`)[0])[0]?.outcome;

	const named = { context: 'nldd-icon-button', assert: '[text], [accessible-label]' };
	const sticky = { context: 'nldd-page[sticky-header]:has(nldd-bar)' };
	const overflow = { context: 'nldd-item', assert: ':has(> [slot=overflow])' };
	const input = { context: 'nldd-field', assert: ':has(:form-input)' };

	it('fails what is wrong for certain', () => {
		assert.equal(outcome(named, '<nldd-icon-button />'), 'failed');
		assert.equal(outcome(overflow, '<nldd-item><nldd-button /></nldd-item>'), 'failed');
	});

	it('passes what is right', () => {
		assert.equal(outcome(named, '<nldd-icon-button text="a" />'), 'passed');
	});

	it('cannot tell when a value only exists at runtime', () => {
		assert.equal(outcome(named, '<nldd-icon-button :text="a" />'), 'cantTell');
		assert.equal(outcome(named, '<nldd-icon-button v-bind="o" />'), 'cantTell');
		assert.equal(outcome(sticky, '<nldd-page :sticky-header="s"><nldd-bar /></nldd-page>'), 'cantTell');
	});

	it('cannot tell when a child component might bring the element', () => {
		assert.equal(outcome(overflow, '<nldd-item><MyItem /></nldd-item>'), 'cantTell');
		assert.equal(outcome(input, '<nldd-field><MyInput /></nldd-field>'), 'cantTell');
	});

	it('still fails on what renders behind a condition', () => {
		assert.equal(outcome(sticky, '<nldd-page sticky-header><nldd-bar v-if="a" /></nldd-page>'), 'failed');
	});

	it('resolves a class of tags', () => {
		assert.equal(outcome(input, '<nldd-field><nldd-text-field /></nldd-field>'), 'passed');
		assert.equal(outcome(input, '<nldd-field><nldd-button /></nldd-field>'), 'failed');
	});

	it('cannot tell a minimum from what repeats', () => {
		const count = { context: 'nldd-dialog', count: { of: '[slot=actions]', min: 2 } };
		assert.equal(outcome(count, '<nldd-dialog><nldd-b slot="actions" v-for="a in b" /></nldd-dialog>'), 'cantTell');
		assert.equal(outcome(count, '<nldd-dialog><nldd-b slot="actions" /></nldd-dialog>'), 'failed');
	});

	it('follows a reference within a whole document, and not across files', () => {
		const rule = { context: 'nldd-bar', ref: { attr: 'anchor', target: 'nldd-title', equal: 'text' } };
		const check = (html) => engine.evaluate(rule, parseHtml(html)[0])[0].outcome;
		const whole = (body) => `<html><body>${body}</body></html>`;
		assert.equal(check(whole('<nldd-bar anchor="t" text="a"></nldd-bar><nldd-title id="t" text="a"></nldd-title>')), 'passed');
		assert.equal(check(whole('<nldd-bar anchor="t" text="a"></nldd-bar><nldd-title id="t" text="b"></nldd-title>')), 'failed');
		assert.equal(check(whole('<nldd-bar anchor="t" text="a"></nldd-bar>')), 'failed');
		assert.equal(check('<nldd-bar anchor="t" text="a"></nldd-bar>'), 'cantTell');
	});
});

const DATA = {
	tags: {
		'nldd-button': { attrs: { appearance: { values: ['primary'] }, icon: {}, old: { deprecated: 'Use new.' }, text: {} }, childAttrs: {}, props: ['items', 'rowData'], slots: ['popup'], anySlot: false },
		'nldd-pane': { attrs: {}, childAttrs: {}, props: [], slots: [], anySlot: false },
		'nldd-view': { attrs: { own: {} }, childAttrs: { only: { values: ['sm', 'md'] } }, props: [], slots: ['main'], anySlot: false },
	},
	classes: {},
	icons: ['plus'],
	rules: [],
};

describe('built-in rules', () => {
	const rulesIn = async (markup, options) => {
		const { findings } = await createLinter(DATA, options).lintSource(`<template>${markup}</template>`, 'a.vue');
		return findings.map((finding) => finding.rule);
	};

	it('flags an element that does not exist', async () => {
		assert.deepEqual(await rulesIn('<nldd-gone />'), ['unknown-element']);
	});

	it('flags an unknown attribute, also when bound', async () => {
		assert.deepEqual(await rulesIn('<nldd-button nope="1" />'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn('<nldd-button :nope="a" />'), ['unknown-attribute']);
	});

	it('accepts a binding to a property without an attribute, and only a binding', async () => {
		assert.deepEqual(await rulesIn('<nldd-button :items="a" :row-data="b" />'), []);
		assert.deepEqual(await rulesIn('<nldd-button items="a" />'), ['unknown-attribute']);
	});

	it('leaves global, data and aria attributes alone', async () => {
		assert.deepEqual(await rulesIn('<nldd-button id="a" data-x="1" aria-label="b" autoFocus />'), []);
	});

	it('flags a value outside the type, and not a bound one', async () => {
		assert.deepEqual(await rulesIn('<nldd-button appearance="nope" />'), ['invalid-value']);
		assert.deepEqual(await rulesIn('<nldd-button :appearance="a" />'), []);
	});

	it('lets a rule about a value or a name that is gone speak for the generic finding', async () => {
		const linter = createLinter(loadData());
		const rules = async (source) => (await linter.lintSource(`<template>${source}</template>`, 'a.vue')).findings.map(({ rule }) => rule);
		assert.deepEqual(await rules('<nldd-text text="a" color="inherit" />'), ['text-color-inherit-no-effect']);
		assert.deepEqual(await rules('<nldd-text text="a" color="blue" />'), ['invalid-value']);
		assert.deepEqual(await rules('<nldd-text text="a" :color="b" />'), []);
		assert.deepEqual(await rules('<nldd-password-field accessible-label="a" show-button-text="b" :hide-button-text="c" />'), [
			'password-field-hide-button-text-no-effect',
			'password-field-show-button-text-no-effect',
		]);
	});

	it('flags an unknown icon', async () => {
		assert.deepEqual(await rulesIn('<nldd-button icon="plus" />'), []);
		assert.deepEqual(await rulesIn('<nldd-button icon="nope" />'), ['unknown-icon']);
	});

	it('flags a deprecated attribute', async () => {
		assert.deepEqual(await rulesIn('<nldd-button old="1" />'), ['deprecated']);
	});

	it('flags a slot the parent does not have', async () => {
		assert.deepEqual(await rulesIn('<nldd-view><nldd-pane slot="main" /></nldd-view>'), []);
		assert.deepEqual(await rulesIn('<nldd-view><nldd-pane slot="nope" /></nldd-view>'), ['unknown-slot']);
	});

	it('accepts on a child only what the parent documents for its children', async () => {
		assert.deepEqual(await rulesIn('<nldd-view><nldd-pane only="md" /></nldd-view>'), []);
		assert.deepEqual(await rulesIn('<nldd-view><nldd-pane only="xl" /></nldd-view>'), ['invalid-value']);
		assert.deepEqual(await rulesIn('<nldd-view><nldd-pane own="1" /></nldd-view>'), ['unknown-attribute']);
	});

	it('does not accept a child attribute under a parent that does not read it', async () => {
		assert.deepEqual(await rulesIn('<nldd-pane><nldd-pane only="md" /></nldd-pane>'), ['unknown-attribute']);
	});

	it('leaves a child attribute alone when the parent is in another file', async () => {
		assert.deepEqual(await rulesIn('<nldd-pane only="md" />'), []);
	});

	it('honours severities from the config', async () => {
		assert.deepEqual(await rulesIn('<nldd-gone />', { severities: { 'unknown-element': 'off' } }), []);
	});

	it('resolves a wrapper to its tag', async () => {
		const linter = createLinter(DATA, { wrappers: { MyButton: 'nldd-button' } });
		const { findings } = await linter.lintSource('<template><MyButton icon="nope" onClick="a" /></template>', 'a.vue');
		assert.deepEqual(findings.map((finding) => finding.rule), ['unknown-icon']);
	});
});

describe('found in review', () => {
	const real = createLinter();
	const rulesIn = async (source, filename = 'a.vue') =>
		(await real.lintSource(source, filename)).findings.map((finding) => finding.rule);
	const vue = (markup) => `<template>${markup}</template>`;

	it('does not report on a bound value that decides the context', async () => {
		const tabs = '<nldd-tab-bar-item href="/a" text="A"></nldd-tab-bar-item>';
		assert.ok(!(await rulesIn(vue(`<nldd-tab-bar accessible-label="a" :navigation="n">${tabs}</nldd-tab-bar>`))).includes('tab-bar-href-needs-navigation'));
		assert.ok(!(await rulesIn(vue(`<nldd-tab-bar accessible-label="a" v-bind="o">${tabs}</nldd-tab-bar>`))).includes('tab-bar-href-needs-navigation'));
		assert.ok((await rulesIn(vue(`<nldd-tab-bar accessible-label="a">${tabs}</nldd-tab-bar>`))).includes('tab-bar-href-needs-navigation'));
	});

	it('maps a camelCase binding to its attribute', async () => {
		for (const markup of [
			'<nldd-icon-button icon="plus" [accessibleLabel]="l"></nldd-icon-button>',
			'<nldd-icon-button icon="plus" :accessibleLabel="l"></nldd-icon-button>',
			'<nldd-icon-button icon="plus" .accessibleLabel="l"></nldd-icon-button>',
		]) {
			assert.deepEqual(await rulesIn(vue(markup)), [], markup);
		}
		assert.deepEqual(await rulesIn('const a = <nldd-icon-button icon="plus" accessibleLabel={l} />;', 'a.tsx'), []);
	});

	it('counts a native control as a form input', async () => {
		assert.deepEqual(await rulesIn(vue('<nldd-form-field label="a"><input></nldd-form-field>')), []);
	});

	it('reads Angular bindings', async () => {
		const markup = '<nldd-text-field [(value)]="v" [(ngModel)]="m" [ngClass]="c" [class.a]="b" [style.width]="w" formControlName="x"></nldd-text-field>';
		assert.deepEqual((await rulesIn(markup, 'a.html')).filter((rule) => rule === 'unknown-attribute'), []);
	});

	it('does not add up branches of v-if and v-else', async () => {
		const buttons = '<nldd-button text="a"></nldd-button><nldd-button text="b"></nldd-button>';
		const branches = '<nldd-button v-if="x" text="c"></nldd-button><nldd-button v-else text="d"></nldd-button>';
		assert.deepEqual(await rulesIn(vue(`<nldd-button-group>${buttons}${branches}</nldd-button-group>`)), []);
	});

	it('still counts what certainly renders next to a v-for', async () => {
		const four = '<nldd-button text="a"></nldd-button>'.repeat(4);
		const repeated = '<nldd-button v-for="x in y" text="b"></nldd-button>';
		assert.ok((await rulesIn(vue(`<nldd-button-group>${four}${repeated}</nldd-button-group>`))).includes('button-group-max-three-buttons'));
	});

	it('allows a toggle button group in a button bar', async () => {
		const group = '<nldd-toggle-button-group accessible-label="a"><nldd-toggle-button text="b"></nldd-toggle-button></nldd-toggle-button-group>';
		assert.deepEqual(await rulesIn(vue(`<nldd-button-bar>${group}</nldd-button-bar>`)), []);
	});

	it('names only the input a form field hands its label to', async () => {
		const named = await rulesIn('<html><body><nldd-form-field label="a"><nldd-text-field></nldd-text-field><nldd-number-field></nldd-number-field></nldd-form-field></body></html>', 'a.html');
		assert.ok(named.includes('number-field-needs-name'));
		const nested = await rulesIn('<html><body><nldd-form-field label="a"><nldd-toggle-button-group accessible-label="b"><nldd-toggle-button icon="plus"></nldd-toggle-button></nldd-toggle-button-group></nldd-form-field></body></html>', 'a.html');
		assert.ok(nested.includes('toggle-button-needs-name'));
	});

	it('finds the input of a form field at any depth, as the field does', async () => {
		const markup = '<nldd-form-field label="a"><div><nldd-number-field></nldd-number-field></div></nldd-form-field>';
		assert.deepEqual(await rulesIn(`<html><body>${markup}</body></html>`, 'a.html'), []);
	});

	it('names the input exactly as nldd-form-field finds it', async () => {
		const page = (body) => `<html><body>${body}</body></html>`;
		const field = (body) => `<nldd-form-field label="a">${body}</nldd-form-field>`;
		const number = '<nldd-number-field></nldd-number-field>';
		const text = '<nldd-text-field></nldd-text-field>';
		const isNamed = async (body) => !(await rulesIn(page(body), 'a.html')).includes('number-field-needs-name');
		assert.equal(await isNamed(field(`<div>${number}</div>`)), true);
		assert.equal(await isNamed(field(`<div>${text}</div>${number}`)), false);
		assert.equal(await isNamed(field(`${text}<div>${number}</div>`)), false);
		assert.equal(await isNamed(field(`<div>${text}</div><div>${number}</div>`)), false);
		const inGroup = `<nldd-radio-button-group accessible-label="b">${field(number)}</nldd-radio-button-group>`;
		assert.equal(await isNamed(inGroup), true);
	});

	it('does not fail a control that is itself conditional in a labeled field', async () => {
		const field = (body) => vue(`<nldd-form-field label="a">${body}</nldd-form-field>`);
		for (const body of [
			'<nldd-number-field v-if="x"></nldd-number-field>',
			'<nldd-number-field v-for="x in y"></nldd-number-field>',
			'<nldd-text-field v-if="x" accessible-label="b"></nldd-text-field><nldd-number-field v-else></nldd-number-field>',
			'<div v-if="x"><nldd-text-field></nldd-text-field></div><nldd-number-field></nldd-number-field>',
		]) {
			assert.deepEqual(await rulesIn(field(body)), [], body);
		}
	});

	it('does not take an empty label for a name', async () => {
		const page = '<html><body><nldd-form-field label=""><nldd-number-field></nldd-number-field></nldd-form-field></body></html>';
		assert.ok((await rulesIn(page, 'a.html')).includes('number-field-needs-name'));
	});

	it('still fails what follows a certain input, whatever comes after', async () => {
		const page = '<html><body><nldd-form-field label="a"><nldd-text-field></nldd-text-field><nldd-number-field></nldd-number-field><slot></slot></nldd-form-field></body></html>';
		assert.ok((await rulesIn(page, 'a.html')).includes('number-field-needs-name'));
	});

	it('lets a group field name none of its controls', async () => {
		const field = (attributes) => `<html><body><nldd-form-field label="a"${attributes}><nldd-number-field></nldd-number-field></nldd-form-field></body></html>`;
		assert.ok(!(await rulesIn(field(''), 'a.html')).includes('number-field-needs-name'));
		assert.ok((await rulesIn(field(' group'), 'a.html')).includes('number-field-needs-name'));
		// A boolean attribute: written out as "false" it is still there.
		assert.ok((await rulesIn(field(' group="false"'), 'a.html')).includes('number-field-needs-name'));
	});

	it('skips help text when looking for the input, as the field does', async () => {
		const page = '<html><body><nldd-form-field label="a"><nldd-text slot="help-text"><p><input></p></nldd-text><nldd-number-field></nldd-number-field></nldd-form-field></body></html>';
		assert.deepEqual(await rulesIn(page, 'a.html'), []);
	});

	it('reports a section right in an nldd-shell in JSX, also under a provider of the app', async () => {
		const page = (inside) => `export const Page = () => (<Provider><nldd-shell>${inside}</nldd-shell></Provider>);`;
		const section = '<nldd-simple-section><nldd-text><p>Inhoud</p></nldd-text></nldd-simple-section>';
		assert.ok((await rulesIn(page(section), 'a.tsx')).includes('section-goes-in-page'));
		for (const inside of [`<nldd-page>${section}</nldd-page>`, `<Layout>${section}</Layout>`]) {
			assert.ok(!(await rulesIn(page(inside), 'a.tsx')).includes('section-goes-in-page'), inside);
		}
	});

	it('takes a camelCase attribute that the browser lowercases', async () => {
		assert.deepEqual(await rulesIn('const a = <nldd-text-field readOnly maxLength={3} />;', 'a.tsx'), []);
	});

	it('leaves the props of React itself alone', async () => {
		assert.deepEqual(await rulesIn('const a = <nldd-button text="a" suppressHydrationWarning />;', 'a.tsx'), []);
	});

	it('does not count both sides of a v-show as certain', async () => {
		const buttons = '<nldd-button v-show="a" text="b"></nldd-button>'.repeat(2) + '<nldd-button v-show="!a" text="c"></nldd-button>'.repeat(2);
		assert.deepEqual(await rulesIn(vue(`<nldd-button-group>${buttons}</nldd-button-group>`)), []);
	});

	it('takes no suppression from the end of a comment', async () => {
		const source = '<template>\n<!-- nldd-lint-disable-next-line unknown-element --->\n<nldd-gone />\n</template>';
		assert.ok((await rulesIn(source)).includes('unknown-element'));
	});

	it('takes text control flow in .html for what it is', async () => {
		const two = '<nldd-button text="a"></nldd-button><nldd-button text="b"></nldd-button>';
		assert.deepEqual(await rulesIn(`<nldd-button-group>@if (a) {${two}} @else {${two}}</nldd-button-group>`, 'a.html'), []);
		assert.deepEqual(await rulesIn('<nldd-form-actions>{{ form_actions|safe }}</nldd-form-actions>', 'a.html'), []);
		assert.deepEqual(await rulesIn('<nldd-toolbar-item>{% include "overflow.html" %}</nldd-toolbar-item>', 'a.html'), []);
	});

	it('does not count the condition of a JSX expression as a child', async () => {
		const parts = '{a && <nldd-button text="a" />}'.repeat(4);
		assert.deepEqual(await rulesIn(`const x = <nldd-button-group>${parts}</nldd-button-group>;`, 'a.tsx'), []);
	});

	it('reads self-closing components in an Angular template', async () => {
		const markup = '<nldd-modal-dialog *ngIf="a"><nldd-button slot="actions" text="a" /><nldd-button slot="actions" text="b" /></nldd-modal-dialog>';
		assert.deepEqual(await rulesIn(markup, 'a.html'), []);
	});

	it('takes the lowercase wrappers of Vue for wrappers', async () => {
		assert.deepEqual(await rulesIn(vue('<nldd-list accessible-label="a"><nldd-list-item><transition><nldd-text-cell text="b" /></transition></nldd-list-item></nldd-list>')), []);
	});

	it('knows every event handler and other global attribute', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text="a" onpointerdown="b" itemscope i18n="@@c" i18n-text="@@d"></nldd-button>', 'a.html'), []);
	});

	it('still reports a field with only requirements in it', async () => {
		const page = '<html><body><nldd-form-field label="a"><nldd-validation-list></nldd-validation-list></nldd-form-field></body></html>';
		assert.ok((await rulesIn(page, 'a.html')).includes('form-field-needs-input'));
	});

	it('takes v-show for rendered, and a v-for for maybe nothing', async () => {
		const page = (body) => vue(`<nldd-form-field label="a">${body}<nldd-number-field></nldd-number-field></nldd-form-field>`);
		assert.ok((await rulesIn(page('<nldd-text-field v-show="x"></nldd-text-field>'))).includes('number-field-needs-name'));
		assert.deepEqual(await rulesIn(page('<nldd-text-field v-for="x in y"></nldd-text-field>')), []);
	});

	it('takes a static camelCase attribute in HTML for what the browser does with it', async () => {
		const found = await rulesIn('<html><body><nldd-icon-button icon="plus" accessibleLabel="Sluit"></nldd-icon-button></body></html>', 'a.html');
		assert.ok(found.includes('icon-button-needs-name'));
	});

	it('reports a typo in a camelCase name outside plain HTML', async () => {
		assert.ok((await rulesIn('const a = <nldd-button text="a" startIcom="plus" />;', 'a.tsx')).includes('unknown-attribute'));
	});

	it('treats a template inside a component as unknown content, not as absent', async () => {
		const found = await rulesIn('<nldd-modal-dialog><nldd-button slot="actions" text="a"></nldd-button><template x-if="b"><nldd-button slot="actions" text="b"></nldd-button></template></nldd-modal-dialog>', 'a.html');
		assert.deepEqual(found, []);
	});

	it('reads more template languages in a value', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text="a" start-icon="${icon}"></nldd-button>', 'a.html'), []);
		assert.deepEqual(await rulesIn('<nldd-button text="a" start-icon="<%= icon %>"></nldd-button>', 'a.html'), []);
	});

	it('takes a reason without a space after the dashes', async () => {
		const source = '<template>\n<!-- nldd-lint-disable-next-line unknown-element --later -->\n<nldd-gone />\n</template>';
		assert.deepEqual(await rulesIn(source), []);
	});

	it('honors the config for the rule about suppressions', async () => {
		const linter = createLinter(undefined, { severities: { 'suppression-needs-reason': 'off' } });
		const source = '<template>\n<!-- nldd-lint-disable-next-line unknown-element -->\n<nldd-gone />\n</template>';
		assert.deepEqual((await linter.lintSource(source, 'a.vue')).findings, []);
	});

	it('does not take a v-else branch for a second control', async () => {
		const markup = '<nldd-text-field v-if="a"></nldd-text-field><nldd-number-field v-else></nldd-number-field>';
		assert.deepEqual(await rulesIn(vue(markup)), []);
	});

	it('treats a child component the same in :not as anywhere else', async () => {
		assert.deepEqual(await rulesIn(vue('<nldd-avatar-group><MyAvatar /></nldd-avatar-group>')), []);
		assert.ok((await rulesIn(vue('<nldd-avatar-group><nldd-image></nldd-image></nldd-avatar-group>'))).includes('avatar-group-no-other-children'));
	});

	it('takes false and null in JSX as off', async () => {
		assert.deepEqual(await rulesIn('const a = <nldd-page sticky-header={false}><nldd-top-navigation-bar /></nldd-page>;', 'a.tsx'), []);
		assert.deepEqual(await rulesIn('const a = <nldd-button text="a" appearance={null} />;', 'a.tsx'), []);
	});

	it('leaves a tag alone that a template language writes into', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text="a" {% if x %}disabled{% endif %}></nldd-button>', 'a.html'), []);
		assert.deepEqual(await rulesIn('<nldd-button text="a" start-icon={name}></nldd-button>', 'a.html'), []);
	});

	it('skips the inert content of a template in a document', async () => {
		assert.deepEqual(await rulesIn('<html><body><template><nldd-list-item></nldd-list-item></template></body></html>', 'a.html'), []);
	});

	it('does not hide a bad slot behind an unrelated rule', async () => {
		const found = await rulesIn(vue('<nldd-page><nldd-modal-dialog slot="nope"><nldd-button slot="actions" text="a"></nldd-button></nldd-modal-dialog></nldd-page>'));
		assert.ok(found.includes('unknown-slot'));
	});

	it('honors a suppression in a line comment', async () => {
		const source = 'const a = (\n// nldd-lint-disable-next-line unknown-element -- komt nog\n<nldd-gone />\n);';
		assert.deepEqual(await rulesIn(source, 'a.tsx'), []);
	});

	it('explains its own rule about suppressions', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		assert.equal(spawnSync(process.execPath, [cli, 'explain', 'suppression-needs-reason']).status, 0);
	});
});

describe('a renamed rule', () => {
	const data = { ...DATA, rules: [{ id: 'new-id', aliases: ['old-id'], severity: 'warn', context: 'nldd-pane', message: 'm', examples: {} }] };

	it('keeps a suppression with the former id working', async () => {
		const { findings } = await createLinter(data).lintSource('<template>\n<!-- nldd-lint-disable-next-line old-id -- reden -->\n<nldd-pane />\n</template>', 'a.vue');
		assert.deepEqual(findings, []);
	});

	it('keeps a config with the former id working', async () => {
		const { findings } = await createLinter(data, { severities: { 'old-id': 'off' } }).lintSource('<template><nldd-pane /></template>', 'a.vue');
		assert.deepEqual(findings, []);
	});

	it('keeps a baseline with the former id working', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint-baseline.json'), '{ "a.vue": { "old-id|nldd-pane": 1 } }');
		assert.deepEqual(readBaseline(root, createCanonical(data))['a.vue'], { 'new-id|nldd-pane': 1 });
	});
});

describe('a rule about a removed name', () => {
	const rule = {
		id: 'old-name',
		severity: 'warn',
		context: 'nldd-button[old-name]',
		removed: ['old-name'],
		message: 'Use the new name.',
		examples: { passed: [], failed: [] },
	};

	it('replaces the generic finding about that attribute', async () => {
		const linter = createLinter({ ...DATA, rules: [rule] });
		const { findings } = await linter.lintSource('<template><nldd-button old-name="a" nope="b" /></template>', 'a.vue');
		assert.deepEqual(findings.map((finding) => finding.rule).sort(), ['old-name', 'unknown-attribute']);
		assert.ok(findings.some((finding) => finding.message.includes('nope')));
	});
});

describe('suppressions', () => {
	const lint = (source) => createLinter(DATA).lintSource(source, 'a.vue');

	it('turns a rule off on the next line, with a reason', async () => {
		const { findings } = await lint('<template>\n<!-- nldd-lint-disable-next-line unknown-element -- komt in 0.14 -->\n<nldd-gone />\n</template>');
		assert.deepEqual(findings, []);
	});

	it('asks for a reason', async () => {
		const { findings } = await lint('<template>\n<!-- nldd-lint-disable-next-line unknown-element -->\n<nldd-gone />\n</template>');
		assert.deepEqual(findings.map((finding) => finding.rule), ['suppression-needs-reason']);
	});

	it('says when a suppression does nothing', async () => {
		const { findings } = await lint('<template>\n<!-- nldd-lint-disable-next-line unknown-element -- komt in 0.14 -->\n<nldd-button text="a" />\n</template>');
		assert.deepEqual(findings.map(({ rule, line }) => [rule, line]), [['suppression-not-needed', 2]]);
	});

	it('names the one rule of two that does nothing', async () => {
		const { findings } = await lint('<template>\n<!-- nldd-lint-disable-next-line unknown-element, unknown-slot -- komt in 0.14 -->\n<nldd-gone />\n</template>');
		assert.equal(findings.length, 1);
		assert.match(findings[0].message, /unknown-slot/);
	});

	it('keeps quiet about a rule that did not run', async () => {
		const source = '<template>\n<!-- nldd-lint-disable-next-line tab-bar-needs-name -- x -->\n<nldd-button text="a" />\n</template>';
		const real = loadData();
		const { findings } = await createLinter(real, { severities: { 'tab-bar-needs-name': 'off' } }).lintSource(source, 'a.vue');
		assert.deepEqual(findings, []);
		const runtime = real.rules.find((rule) => rule.runtime).id;
		const onlyInBrowser = await createLinter(real).lintSource(`<template>\n<!-- nldd-lint-disable-next-line ${runtime} -- x -->\n<nldd-button text="a" />\n</template>`, 'a.vue');
		assert.deepEqual(onlyInBrowser.findings, []);
	});

	it('does not count an example in Markdown', async () => {
		const { findings } = await createLinter(DATA).lintSource('```html\n<!-- nldd-lint-disable-next-line unknown-element -- x -->\n```', 'a.md');
		assert.deepEqual(findings, []);
	});
});

describe('--fix', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
	const fixed = (name, text) => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, name), text);
		const result = run(root, 'lint', '--fix', name);
		return { text: readFileSync(join(root, name), 'utf8'), ...result };
	};

	it('renames an attribute and reports what is left', () => {
		const { text, stdout, stderr } = fixed('a.html', '<nldd-button text="a" variant="primary"></nldd-button>');
		assert.equal(text, '<nldd-button text="a" appearance="primary"></nldd-button>');
		assert.match(stderr, /Fixed 1 in 1 of 1 files/);
		assert.match(stdout, /0 errors, 0 warnings/);
	});

	it('keeps to the way a framework writes a name', () => {
		const rename = (name, attribute) => fixed(name, attribute).text;
		assert.equal(rename('a.vue', '<template><nldd-button text="a" :variant="b" /></template>'), '<template><nldd-button text="a" :appearance="b" /></template>');
		assert.equal(rename('a.html', '<nldd-toolbar [label]="a" (click)="b()" /><nldd-toolbar [attr.label]="c" />'), '<nldd-toolbar [accessibleLabel]="a" (click)="b()" /><nldd-toolbar [attr.accessible-label]="c" />');
		assert.equal(rename('a.tsx', 'const a = <nldd-toolbar label={b} />;'), 'const a = <nldd-toolbar accessible-label={b} />;');
		assert.equal(rename('a.html.j2', '<nldd-icon name="{{ a }}"{% if b %} size="16"{% endif %}></nldd-icon>'), '<nldd-icon icon="{{ a }}"{% if b %} size="16"{% endif %}></nldd-icon>');
	});

	it('finds the attribute after text with another width', () => {
		const { text } = fixed('a.tsx', 'const a = "é😀";\nconst b = <nldd-toolbar label="c" />;');
		assert.equal(text, 'const a = "é😀";\nconst b = <nldd-toolbar accessible-label="c" />;');
	});

	it('leaves the value and other elements alone', () => {
		const { text } = fixed('a.html', '<nldd-button text=" variant=x" variant="primary"></nldd-button><div variant="a"></div><nldd-progress-bar variant="b"></nldd-progress-bar>');
		assert.equal(text, '<nldd-button text=" variant=x" appearance="primary"></nldd-button><div variant="a"></div><nldd-progress-bar variant="b"></nldd-progress-bar>');
	});

	it('moves all four text attributes of one field into one translations', () => {
		const { text } = fixed('a.html', '<nldd-password-field accessible-label="W" show-button-text="A" hide-button-text="B" show-button-accessible-label="C" hide-button-accessible-label="D"></nldd-password-field>');
		const [, json] = /translations='([^']*)'/.exec(text);
		assert.equal(Object.keys(JSON.parse(json)).length, 4);
		assert.doesNotMatch(text, /button-(text|accessible-label)=/);
	});

	it('moves a text attribute that became a translation key into translations, one key at a time', () => {
		const field = (attributes) => `<nldd-password-field accessible-label="W"${attributes}></nldd-password-field>`;
		assert.equal(
			fixed('a.html', field(' show-button-text="Laat zien" hide-button-text="Verstop"')).text,
			field(` translations='{"components.password-field.hide-action": "Verstop", "components.password-field.show-action": "Laat zien"}'`),
		);
		assert.equal(
			fixed('a.html', field(` translations='{"components.password-field.hide-action": "Weg"}' show-button-text="Toon"`)).text,
			field(` translations='{"components.password-field.hide-action": "Weg", "components.password-field.show-action": "Toon"}'`),
		);
		assert.equal(
			fixed('a.html', field(` show-button-text="Toon" translations='{"components.password-field.hide-action": "Weg"}'`)).text,
			field(` translations='{"components.password-field.hide-action": "Weg", "components.password-field.show-action": "Toon"}'`),
		);
		assert.equal(
			fixed('a.html', field(' show-button-text="Toon &quot;x&quot;"')).text,
			field(' show-button-text="Toon &quot;x&quot;"'),
		);
		assert.equal(
			fixed('a.vue', '<template><nldd-password-field accessible-label="W" show-button-text=\'Toon "x"\' /></template>').text,
			`<template><nldd-password-field accessible-label="W" translations='{"components.password-field.show-action": "Toon \\"x\\""}' /></template>`,
		);
		assert.equal(
			fixed('a.html', field(' show-button-text="Toon >"')).text,
			field(` translations='{"components.password-field.show-action": "Toon >"}'`),
		);
		assert.equal(
			fixed('a.html', field(' show-button-text="a < b"')).text,
			field(` translations='{"components.password-field.show-action": "a < b"}'`),
		);
		assert.equal(
			fixed('a.html', field(` translations='{"components.password-field.show-accessible-label": "Laat het wachtwoord zien"}' show-button-text="Toon" hide-button-text="Verstop"`)).text,
			field(` translations='{"components.password-field.show-accessible-label": "Laat het wachtwoord zien", "components.password-field.hide-action": "Verstop", "components.password-field.show-action": "Toon"}'`),
		);
		assert.equal(
			fixed('a.vue', '<template><nldd-password-field accessible-label="W" :show-button-text="t(1)" hide-button-text="Verstop" /></template>').text,
			`<template><nldd-password-field accessible-label="W" :show-button-text="t(1)" translations='{"components.password-field.hide-action": "Verstop"}' /></template>`,
		);
	});

	it('leaves a translation in place in JSX, and where the text or translations is not certain', () => {
		for (const [name, source] of [
			['a.html', `<nldd-password-field accessible-label="W" show-button-text="It's"></nldd-password-field>`],
			['a.html', '<nldd-password-field accessible-label="W" show-button-text="Laat &amp; zien"></nldd-password-field>'],
			['a.html', `<nldd-password-field accessible-label="W" translations='{"components.password-field.show-action": "Toon"}' show-button-text="Laat zien"></nldd-password-field>`],
			['a.vue', '<template><nldd-password-field accessible-label="W" :translations="t" show-button-text="Laat zien" /></template>'],
			// React 18 writes an object as an attribute, React 19 sets a string as the property.
			['a.tsx', 'const a = <nldd-password-field accessible-label="W" show-button-text="Laat zien" hide-button-text={"Verstop"} />;'],
			['a.html.j2', '<nldd-password-field accessible-label="W" show-button-text="{{ toon }}"></nldd-password-field>'],
			// An empty text would win over the default and leave the button blank.
			['a.html', '<nldd-password-field accessible-label="W" show-button-text=""></nldd-password-field>'],
			['a.html', '<nldd-password-field accessible-label="W" hide-button-accessible-label="  "></nldd-password-field>'],
		]) {
			assert.equal(fixed(name, source).text, source, source);
		}
	});

	it('wraps text in a <p>, with inline elements or without, and leaves a block or a template alone', () => {
		assert.equal(fixed('a.html', '<nldd-text>Dakisolatie, in behandeling</nldd-text>').text, '<nldd-text><p>Dakisolatie, in behandeling</p></nldd-text>');
		assert.equal(fixed('a.tsx', 'export const A = () => <nldd-text>Dakisolatie</nldd-text>;').text, 'export const A = () => <nldd-text><p>Dakisolatie</p></nldd-text>;');
		assert.equal(fixed('a.html', '<nldd-text>Aanvraag <strong>A-1042</strong> is in behandeling.</nldd-text>').text, '<nldd-text><p>Aanvraag <strong>A-1042</strong> is in behandeling.</p></nldd-text>');
		assert.equal(fixed('a.html', '<nldd-text>\n\tAanvraag <strong>A-1042</strong>\n</nldd-text>').text, '<nldd-text>\n\t<p>Aanvraag <strong>A-1042</strong></p>\n</nldd-text>');
		for (const source of ['<nldd-text>a <div>b</div></nldd-text>', '<nldd-text>{{ a }}</nldd-text>', '<nldd-text><!-- x --> y</nldd-text>', '<nldd-text>\n\tAanvraag A-1042\n\n\tDossier D-318\n</nldd-text>']) {
			assert.equal(fixed('a.html', source).text, source);
		}
	});

	it('reads a folder with JSX in a .js file, and renames a tag there that closes itself', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.js'), 'export const A = () => <nldd-app-view />;\n');
		const { stderr } = run(root, 'lint', '--fix', '.');
		assert.equal(readFileSync(join(root, 'a.js'), 'utf8'), 'export const A = () => <nldd-shell />;\n');
		assert.match(stderr, /Fixed 1 in 1 of 1 files/);
	});

	it('leaves a bundle alone, which carries the styles of the components', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'index-a1b2c3d4.js'), `const s=\`:host{--_button-gap:0}\`;${'x'.repeat(2000)}\n`);
		writeFileSync(join(root, 'app.min.js'), 'const a = html`<nldd-button foo="b"></nldd-button>`;\n');
		const { stdout } = run(root, 'lint', '.');
		assert.match(stdout, /0 errors, 0 warnings in 0 files/);
		assert.match(run(root, 'lint', 'app.min.js', 'index-a1b2c3d4.js').stdout, /0 errors, 0 warnings in 0 files/, 'also when a hook on a commit names it');
	});

	it('reads a script of the app with one long line, such as an inline SVG', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		const lines = Array.from({ length: 20 }, (_, index) => `const a${index} = ${index};`).join('\n');
		writeFileSync(join(root, 'logo.js'), `${lines}\nconst d = '${'M0 0'.repeat(800)}';\nexport const Logo = () => <nldd-button foo="b"></nldd-button>;\n`);
		const { stdout } = run(root, 'lint', '.');
		assert.match(stdout, /foo/);
	});

	it('fixes Astro where the name or the value is written out, and leaves an expression alone', () => {
		const rename = (attribute) => fixed('a.astro', `---\nconst b = 1;\n---\n${attribute}`).text.split('\n').at(-1);
		assert.equal(rename('<nldd-button text="a" variant={b} />'), '<nldd-button text="a" appearance={b} />');
		assert.equal(rename('{list.map((b) => <nldd-title text={b} size="3" />)}'), '{list.map((b) => <nldd-title text={b} size="display-3" />)}');
		assert.equal(rename('<nldd-app-view>{b && <nldd-app-view></nldd-app-view>}</nldd-app-view>'), '<nldd-shell>{b && <nldd-shell></nldd-shell>}</nldd-shell>');
		assert.equal(rename('<nldd-button text="a" {variant} />'), '<nldd-button text="a" {variant} />');
	});

	it('renames a value that JSX writes as a literal in braces, and leaves an expression alone', () => {
		const rename = (attribute) => /<nldd-title [^/]*\/>/.exec(fixed('a.tsx', `export const A = ({ n }) => <nldd-title text="a" ${attribute} />;`).text)[0];
		assert.equal(rename('size={5}'), '<nldd-title text="a" size="display-5" />');
		assert.equal(rename('size={"3"}'), '<nldd-title text="a" size="display-3" />');
		assert.equal(rename("size={ '2' }"), '<nldd-title text="a" size="display-2" />');
		assert.equal(rename('size={`1`}'), '<nldd-title text="a" size="display-1" />');
		for (const attribute of ['size={n}', 'size={5 + n}', 'size={`${n}`}', 'size={n ? 5 : 4}', 'size={7}']) {
			assert.equal(rename(attribute), `<nldd-title text="a" ${attribute} />`);
		}
		// Astro reads any braces as an expression, so there the value stays as written.
		assert.equal(fixed('a.astro', '---\n---\n<nldd-title text="a" size={5} />').text, '---\n---\n<nldd-title text="a" size={5} />');
	});

	it('renames a token that got another name, wherever the file reads it', () => {
		const old = '--context-parent-background-color';
		assert.equal(fixed('a.css', `.a { background: var(${old}); color: var( ${old} ); }`).text, '.a { background: var(--context-background-color); color: var( --context-background-color ); }');
		assert.equal(fixed('a.tsx', `export const A = () => <div style={{ color: "var(${old})" }} />;`).text, 'export const A = () => <div style={{ color: "var(--context-background-color)" }} />;');
		assert.equal(fixed('a.html', `<nldd-text text="a" style="color: var(${old})"></nldd-text>`).text, '<nldd-text text="a" style="color: var(--context-background-color)"></nldd-text>');
	});

	it('leaves a token with a fallback alone, which is what the page shows now, and says so', () => {
		const source = '.a { color: var(--context-parent-background-color, #fff); gap: var(--context-parent-background-color , 0); }';
		const { text, stdout } = fixed('a.css', source);
		assert.equal(text, source);
		assert.match(stdout, /Use `--context-background-color`\. The fallback shows until you do, so `--fix` leaves this one\./);
		assert.doesNotMatch(stdout, /fixable with --fix/);
	});

	it('leaves a token alone that is gone without a successor, or that the file sets itself', () => {
		for (const source of ['.a { color: var(--components-avatar-background-color); }', '.a { --context-parent-background-color: red; color: var(--context-parent-background-color); }', '/* var(--context-parent-background-color) */ .a {}']) {
			assert.equal(fixed('a.css', source).text, source);
		}
	});

	it('reads MDX and Markdown only when named, and renames a tag in the prose and in a mention', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		const page = '# Kop\n\n<nldd-app-view>\n<nldd-text>los</nldd-text>\n</nldd-app-view>\n\nZie `<nldd-app-view>`.\n';
		writeFileSync(join(root, 'a.mdx'), page);
		writeFileSync(join(root, 'CHANGELOG.md'), 'Zie `<nldd-app-view>`.\n');
		run(root, 'lint', '--fix', '.');
		assert.equal(readFileSync(join(root, 'a.mdx'), 'utf8'), page);
		run(root, 'lint', '--fix', 'a.mdx');
		assert.equal(readFileSync(join(root, 'a.mdx'), 'utf8'), '# Kop\n\n<nldd-shell>\n<nldd-text><p>los</p></nldd-text>\n</nldd-shell>\n\nZie `<nldd-shell>`.\n');
		assert.equal(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), 'Zie `<nldd-app-view>`.\n');
	});

	it('does not choose between two attributes', () => {
		const source = '<nldd-button text="a" variant="primary" appearance="secondary"></nldd-button>';
		assert.equal(fixed('a.html', source).text, source);
	});

	it('fixes nothing on a suppressed line', () => {
		const source = '<!-- nldd-lint-disable-next-line variant-renamed -- nog niet -->\n<nldd-button text="a" variant="primary"></nldd-button>';
		assert.equal(fixed('a.html', source).text, source);
	});

	it('renames a tag with its closing tag', () => {
		const { text, stderr } = fixed('a.vue', '<template><nldd-app-view background="tinted"><nldd-app-view></nldd-app-view></nldd-app-view></template>');
		assert.equal(text, '<template><nldd-shell background="tinted"><nldd-shell></nldd-shell></nldd-shell></template>');
		assert.match(stderr, /Fixed 2 in 1 of 1 files/);
	});

	describe('what names a renamed tag outside its markup', () => {
		const project = (files) => {
			const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
			for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
			return root;
		};
		const read = (root, name) => readFileSync(join(root, name), 'utf8');

		it('follows along in imports, classes, selectors and strings', () => {
			const root = project({
				'a.vue': "<template><nldd-app-view></nldd-app-view></template>\n<script>import '@nldd/design-system/app-view';</script>",
				'main.ts': "import { NLDDAppView } from '@nldd/design-system/app-view';\nconst a = html`<nldd-app-view></nldd-app-view>`;",
				'style.css': 'nldd-app-view { color: red; }',
				'unrelated.ts': 'const a = 1;',
			});
			const { stderr } = run(root, 'lint', '--fix');
			assert.match(read(root, 'a.vue'), /import '@nldd\/design-system\/shell'/);
			assert.equal(read(root, 'main.ts'), "import { NLDDShell } from '@nldd/design-system/shell';\nconst a = html`<nldd-shell></nldd-shell>`;");
			assert.equal(read(root, 'style.css'), 'nldd-shell { color: red; }');
			assert.equal(read(root, 'unrelated.ts'), 'const a = 1;');
			assert.match(stderr, /Renamed 6 imports, classes and selectors with an old name in 3 files/);
		});

		it('leaves what only looks like the tag', () => {
			const css = "@import './nldd-app-view.css';\n.nldd-app-view { color: red; }\n#nldd-app-view { color: blue; }\na { background: url(nldd-app-view.png); }";
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.css': css });
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.css'), css);
		});

		it('changes a tag only where it is a selector', () => {
			const css = '[data-component="nldd-app-view"] { color: red; }\n@keyframes nldd-app-view { to { opacity: 0; } }\na { background: image-set("nldd-app-view.png"); }\n@forward \'nldd-app-view\';\na { animation: nldd-app-view 1s; }\nb {\n  animation: nldd-app-view 1s\n}\n$a: (nldd-app-view: 1,\n  nldd-app-view: 2);';
			const script = "a.querySelector('[data-component=nldd-app-view]');";
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.scss': css, 'c.ts': script });
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.scss'), css);
			assert.equal(read(root, 'c.ts'), script);
		});

		it('renames a selector before a brace and in a list', () => {
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.css': 'a,\nnldd-app-view,\n#c:has(> nldd-app-view) { color: red; }' });
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.css'), 'a,\nnldd-shell,\n#c:has(> nldd-shell) { color: red; }');
		});

		it('leaves a bundle of the design system and what is built', () => {
			const define = "customElements.define('nldd-app-view', A);";
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.js': define, 'c.min.js': "a('nldd-app-view');" });
			mkdirSync(join(root, 'dist'));
			writeFileSync(join(root, 'dist/d.js'), "a('nldd-app-view');");
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.js'), define);
			assert.equal(read(root, 'c.min.js'), "a('nldd-app-view');");
			assert.equal(read(root, 'dist/d.js'), "a('nldd-app-view');");
		});

		it('points at a translation key: its catalog may be anywhere', () => {
			const root = project({ 'a.html': '<nldd-step-indicator accessible-label="a"></nldd-step-indicator>', 'b.ts': "t('components.step-indicator.label');" });
			assert.match(run(root, 'lint', '--fix').stderr, /Still uses an old name: b\.ts:1/);
			assert.equal(read(root, 'b.ts'), "t('components.step-indicator.label');");
		});

		it('renames a selector or markup in a script, and points at any other string', () => {
			const script = "a.querySelector('body > nldd-app-view');\nb.innerHTML = '<nldd-app-view><\\/nldd-app-view>';\nc.classList.add('nldd-app-view');\nlocalStorage.setItem('nldd-app-view', 1);";
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.ts': script });
			const { stderr } = run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.ts'), "a.querySelector('body > nldd-shell');\nb.innerHTML = '<nldd-shell><\\/nldd-shell>';\nc.classList.add('nldd-app-view');\nlocalStorage.setItem('nldd-app-view', 1);");
			assert.match(stderr, /b\.ts:3/);
			assert.match(stderr, /b\.ts:4/);
		});

		it('leaves a file that defines another nldd- element to the rest of the fix', () => {
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.ts': "import { NLDDAppView } from '@nldd/design-system/app-view';\n@customElement('nldd-app-header') class A {}" });
			run(root, 'lint', '--fix');
			assert.match(read(root, 'b.ts'), /NLDDShell.*design-system\/shell/);
		});

		it('keeps a tag out of a file with a suppression, and points at what is left', () => {
			const lit = "// nldd-lint-disable-next-line shell-tag-renamed -- nog niet\nconst a = html`<nldd-app-view></nldd-app-view>`;";
			const root = project({ 'a.vue': '<template><nldd-app-view></nldd-app-view></template>\n<style>nldd-app-view { color: red; }</style>', 'b.ts': lit });
			const { stderr } = run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.ts'), lit);
			assert.match(stderr, /Still uses an old name: a\.vue:2/);
			assert.match(stderr, /Still uses an old name: b\.ts:2/);
		});

		it('points at the attributes named after the tag in scripts and stylesheets', () => {
			const script = "b.querySelectorAll('[text-editor-command]');\nb.dataset['data-text-editor-for'];";
			const styles = '[text-editor-command] { margin: 0; }';
			const markup = '<nldd-text-editor id="e" accessible-label="a"></nldd-text-editor>';
			for (const html of [markup, '<nldd-button text="Vet" text-editor-for="e" text-editor-command="bold"></nldd-button>']) {
				const root = project({ 'a.html': html, 'b.ts': script, 'c.css': styles });
				const { stderr } = run(root, 'lint', '--fix');
				assert.equal(read(root, 'b.ts'), script);
				assert.equal(read(root, 'c.css'), styles);
				assert.match(stderr, /Still uses an old name: b\.ts:1/);
				assert.match(stderr, /Still uses an old name: c\.css:1/);
				assert.doesNotMatch(stderr, /b\.ts:2/);
			}
		});

		it('keeps a longer name that starts the same', () => {
			const root = project({
				'a.html': '<nldd-step-indicator accessible-label="a"></nldd-step-indicator>',
				'b.css': 'nldd-step-indicator-item { color: red; }\nnldd-step-indicator { color: blue; }',
			});
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.css'), 'nldd-step-indicator-item { color: red; }\nnldd-step-bar { color: blue; }');
		});

		it('leaves everything alone when no tag was renamed', () => {
			const root = project({ 'a.html': '<nldd-button text="a" variant="primary"></nldd-button>', 'b.css': 'nldd-app-view { color: red; }' });
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'b.css'), 'nldd-app-view { color: red; }');
		});

		it('keeps a suppressed tag in markup', () => {
			const source = "<!-- nldd-lint-disable-next-line shell-tag-renamed -- nog niet -->\n<nldd-app-view></nldd-app-view>\n<nldd-app-view></nldd-app-view>";
			const root = project({ 'a.html': source });
			run(root, 'lint', '--fix');
			assert.equal(read(root, 'a.html'), "<!-- nldd-lint-disable-next-line shell-tag-renamed -- nog niet -->\n<nldd-app-view></nldd-app-view>\n<nldd-shell></nldd-shell>");
		});

		it('stays in the paths it was given, and says so', () => {
			const root = project({ 'a.html': '<nldd-app-view></nldd-app-view>', 'b.css': 'nldd-app-view { color: red; }' });
			assert.match(run(root, 'lint', '--fix', 'a.html').stderr, /Only in the paths you named/);
			assert.equal(read(root, 'b.css'), 'nldd-app-view { color: red; }');
		});
	});

	it('does not call a finding fixable when the fix would not apply', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-button text="a" variant="primary" appearance="secondary"></nldd-button>');
		assert.equal(JSON.parse(run(root, 'lint', '--format', 'json', 'a.html').stdout).findings[0].fixable, false);
		assert.doesNotMatch(run(root, 'lint', 'a.html').stdout, /fixable with --fix/);
	});

	it('renames a self-closed tag', () => {
		assert.equal(fixed('a.vue', '<template><nldd-timeline-track-cell status="past" /></template>').text, '<template><nldd-step-cell status="past" /></template>');
	});

	it('leaves a tag without a closing tag alone', () => {
		const source = '<template><nldd-app-view></template>';
		assert.equal(fixed('a.html', source).text, source);
	});

	it('finds the closing tag the parser found, not text that looks like it', () => {
		assert.equal(fixed('a.html', '<nldd-app-view><!-- </nldd-app-view> --></nldd-app-view>').text, '<nldd-shell><!-- </nldd-app-view> --></nldd-shell>');
		assert.equal(
			fixed('a.tsx', 'const a = <nldd-app-view>{/* </nldd-app-view> */}{"</nldd-app-view>"}</nldd-app-view>;').text,
			'const a = <nldd-shell>{/* </nldd-app-view> */}{"</nldd-app-view>"}</nldd-shell>;',
		);
	});

	it('does not read a slash at the end of a value as a closed tag', () => {
		assert.equal(fixed('a.html', '<nldd-app-view class=/a/>x</nldd-app-view>').text, '<nldd-shell class=/a/>x</nldd-shell>');
		assert.equal(fixed('a.html', '<nldd-app-view />x</nldd-app-view>').text, '<nldd-shell />x</nldd-shell>');
	});

	it('renames every tag of a name or none: half a rename breaks the template', () => {
		const jinja = '{% if a %}<nldd-app-view class="a">{% else %}<nldd-app-view class="b">{% endif %}x</nldd-app-view>';
		assert.equal(fixed('a.j2', jinja).text, jinja);
		const angular = '@if (a) { <nldd-app-view class="a"> } @else { <nldd-app-view class="b"> } x</nldd-app-view>';
		assert.equal(fixed('a.html', angular).text, angular);
	});

	it('renames no tag when control flow gives it a second closing tag', () => {
		const jinja = '<nldd-app-view>{% if a %}b</nldd-app-view>{% else %}c</nldd-app-view>{% endif %}';
		assert.equal(fixed('a.j2', jinja).text, jinja);
		const angular = '<nldd-app-view>@if (a) { b</nldd-app-view> } @else { c</nldd-app-view> }';
		assert.equal(fixed('a.html', angular).text, angular);
	});

	it('removes a value with quotes in its holes whole, or not at all', () => {
		const django = '<nldd-sheet full-height="{{ a|default:"b" }}" accessible-label="c"></nldd-sheet>';
		assert.equal(fixed('a.j2', django).text, '<nldd-sheet accessible-label="c"></nldd-sheet>');
		const lit = 'const a = html`<nldd-sheet full-height="${b ? "c" : "d"}" accessible-label="e"></nldd-sheet>`;';
		assert.equal(fixed('a.ts', lit).text, 'const a = html`<nldd-sheet accessible-label="e"></nldd-sheet>`;');
		const block = '<nldd-sheet full-height={% if a %}b c{% endif %} accessible-label="d"></nldd-sheet>';
		assert.equal(fixed('a.j2', block).text, block);
	});

	it('reads an escaped quote in code as part of the string', () => {
		const props = "const a = <nldd-toolbar title={'foto\\'s'} label=\"a\"><nldd-toolbar-item priority=\"2\" /></nldd-toolbar>;";
		assert.match(fixed('a.tsx', props).text, /<nldd-toolbar title=\{'foto\\'s'\} accessible-label="a"><nldd-toolbar-item priority="2" \/>/);
		const removed = "const a = <nldd-sheet full-height={'foto\\'s'} accessible-label=\"b\">c</nldd-sheet>;";
		assert.equal(fixed('a.tsx', removed).text, 'const a = <nldd-sheet accessible-label="b">c</nldd-sheet>;');
	});

	it('skips a comment in code, whatever it holds', () => {
		const source = "const a = () => { return <nldd-sheet full-height={/* it's */ b} accessible-label=\"c\">d</nldd-sheet>; };";
		assert.equal(fixed('a.tsx', source).text, 'const a = () => { return <nldd-sheet accessible-label="c">d</nldd-sheet>; };');
	});

	it('removes a Lit hole with spaces whole', () => {
		const lit = (attribute) => `const a = html\`<nldd-sheet ${attribute} accessible-label="b"></nldd-sheet>\`;`;
		assert.equal(fixed('a.ts', lit('?full-height=${a && b}')).text, lit('').replace('  ', ' '));
		assert.equal(fixed('a.ts', lit('.full-height=${a ? "}" : 2}')).text, lit('').replace('  ', ' '));
	});

	it('fixes past a comment in a tag, and leaves a tag it cannot parse alone', () => {
		// The parser says where the attribute is, so what the comment holds does not matter.
		const inside = 'const a = <nldd-button /* variant="old" */ variant="primary" text="b" />;';
		assert.equal(fixed('a.tsx', inside).text, 'const a = <nldd-button /* variant="old" */ appearance="primary" text="b" />;');
		const line = 'const a = <nldd-sheet // keep\n  full-height accessible-label="b" />;';
		assert.equal(fixed('a.tsx', line).text, line);
	});

	it('leaves a file in another encoding alone, and says so', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		const bytes = Buffer.from('<nldd-button text="caf\xe9" variant="primary"></nldd-button>', 'latin1');
		writeFileSync(join(root, 'a.html'), bytes);
		assert.match(run(root, 'lint', '--fix', 'a.html').stderr, /Skipped a\.html: it is not UTF-8/);
		assert.ok(readFileSync(join(root, 'a.html')).equals(bytes));
	});

	it('counts a path given twice once', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-button text="a" variant="primary"></nldd-button>');
		assert.match(run(root, 'lint', '--fix', 'a.html', 'a.html').stderr, /Fixed 1 in 1 of 1 files/);
	});

	it('leaves the props of a wrapper alone: that API is not ours', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		const source = '<template><MyButton text="a" variant="primary" /></template>';
		writeFileSync(join(root, 'a.vue'), source);
		writeFileSync(join(root, '.nldd-lint.json'), '{ "wrappers": { "MyButton": "nldd-button" } }');
		run(root, 'lint', '--fix', 'a.vue');
		assert.equal(readFileSync(join(root, 'a.vue'), 'utf8'), source);
	});

	it('leaves a wrapper its own name', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.vue'), '<template><NlddAppView /></template>');
		writeFileSync(join(root, '.nldd-lint.json'), '{ "wrappers": { "NlddAppView": "nldd-app-view" } }');
		run(root, 'lint', '--fix', 'a.vue');
		assert.equal(readFileSync(join(root, 'a.vue'), 'utf8'), '<template><NlddAppView /></template>');
		const [finding] = JSON.parse(run(root, 'lint', '--format', 'json', 'a.vue').stdout).findings;
		assert.equal(finding.rule, 'shell-tag-renamed');
		assert.equal(finding.fixable, false);
	});

	it('goes on until nothing is left: a new tag has rules of its own', () => {
		const { text } = fixed('a.vue', '<template><nldd-timeline-track-cell status="past" variant="major" /></template>');
		assert.equal(text, '<template><nldd-step-cell status="past" level="major" /></template>');
	});

	it('changes a value only when it is written out', () => {
		assert.equal(fixed('a.html', '<nldd-list appearance="box" accessible-label="a"></nldd-list>').text, '<nldd-list appearance="box-tinted" accessible-label="a"></nldd-list>');
		assert.equal(fixed('a.html', "<nldd-list appearance='box' accessible-label=\"a\"></nldd-list>").text, "<nldd-list appearance='box-tinted' accessible-label=\"a\"></nldd-list>");
		assert.equal(fixed('a.html', '<nldd-list appearance=box accessible-label="a"></nldd-list>').text, '<nldd-list appearance=box-tinted accessible-label="a"></nldd-list>');
		const bound = '<template><nldd-list :appearance="box" accessible-label="a"></nldd-list></template>';
		assert.equal(fixed('a.vue', bound).text, bound);
	});

	it('does not choose a fill for a list with a background', () => {
		const source = '<nldd-list appearance="box" background="base" accessible-label="a"></nldd-list>';
		const { text, stdout } = fixed('a.html', source);
		assert.equal(text, source);
		assert.match(stdout, /invalid-value/);
	});

	it('renames a slot on the child that fills it', () => {
		const { text } = fixed('a.html', '<nldd-title text="a"><span slot="subtitle">b</span></nldd-title><div slot="subtitle"></div>');
		assert.equal(text, '<nldd-title text="a"><span slot="supporting-text">b</span></nldd-title><div slot="subtitle"></div>');
	});

	it('removes an attribute with its value, in every spelling', () => {
		const remove = (name, source) => fixed(name, source).text;
		assert.equal(remove('a.html', '<nldd-sheet full-height accessible-label="a"></nldd-sheet>'), '<nldd-sheet accessible-label="a"></nldd-sheet>');
		assert.equal(remove('a.vue', '<template><nldd-sheet\n  accessible-label="a"\n  :full-height="b > c"\n  @close="d"\n/></template>'), '<template><nldd-sheet\n  accessible-label="a"\n  @close="d"\n/></template>');
		assert.equal(remove('a.tsx', 'const a = <nldd-sheet accessible-label="a" full-height={b ? { c: 1 } : 2} />;'), 'const a = <nldd-sheet accessible-label="a" />;');
		assert.equal(remove('a.html', '<nldd-sheet accessible-label="a" [full-height]="b"></nldd-sheet>'), '<nldd-sheet accessible-label="a"></nldd-sheet>');
	});

	it('turns a written value into a boolean attribute, and leaves a bound one', () => {
		const flag = (name, source) => fixed(name, source).text;
		assert.equal(flag('a.html', '<nldd-rich-text-editor appearance="simple" accessible-label="a"></nldd-rich-text-editor>'), '<nldd-rich-text-editor embedded accessible-label="a"></nldd-rich-text-editor>');
		assert.equal(flag('a.html', '<nldd-code-editor accessible-label="a" appearance=simple></nldd-code-editor>'), '<nldd-code-editor accessible-label="a" embedded></nldd-code-editor>');
		assert.equal(flag('a.vue', '<template><nldd-rich-text-editor\n  appearance="simple"\n  accessible-label="a"\n/></template>'), '<template><nldd-rich-text-editor\n  embedded\n  accessible-label="a"\n/></template>');
		assert.equal(flag('a.tsx', 'const a = <nldd-rich-text-editor accessible-label="a" appearance="simple" />;'), 'const a = <nldd-rich-text-editor accessible-label="a" embedded />;');
		const bound = '<template><nldd-rich-text-editor accessible-label="a" :appearance="b" /></template>';
		assert.equal(flag('a.vue', bound), bound);
	});

	it('turns a flag into an attribute with a value, and leaves it where that attribute is already there', () => {
		const flag = (name, source) => fixed(name, source).text;
		assert.equal(flag('a.html', '<nldd-number-field accessible-label="a" hide-spin-buttons></nldd-number-field>'), '<nldd-number-field accessible-label="a" spin-buttons="none"></nldd-number-field>');
		const both = '<nldd-number-field accessible-label="a" hide-spin-buttons spin-buttons="split"></nldd-number-field>';
		assert.equal(flag('a.html', both), both);
	});

	it('names the rules about the values of a bound attribute that is gone', async () => {
		const findings = (await createLinter(loadData()).lintSource("const a = <nldd-rich-text-editor accessible-label=\"a\" appearance={b ? 'simple' : 'input-field'} />;", 'a.tsx')).findings;
		const [finding] = findings.filter(({ rule }) => rule === 'unknown-attribute');
		assert.match(finding.message, /nldd explain editor-appearance-no-effect`.*nldd explain editor-appearance-renamed`/);
	});

	it('replaces a deprecated attribute, and the rule takes over its finding', () => {
		const { text, stdout } = fixed('a.html', '<nldd-navigation-split-view sidebar-accessible-label="a"></nldd-navigation-split-view>');
		assert.equal(text, '<nldd-navigation-split-view primary-sidebar-accessible-label="a"></nldd-navigation-split-view>');
		assert.doesNotMatch(stdout, /deprecated/);
	});

	it('reports a gone tag once, with what to use instead', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-app-view></nldd-app-view>');
		const { findings } = JSON.parse(run(root, 'lint', '--format', 'json', 'a.html').stdout);
		assert.deepEqual(findings.map(({ rule }) => rule), ['shell-tag-renamed']);
	});

	it('leaves a file without a fix untouched', () => {
		const source = '<nldd-tab-bar></nldd-tab-bar>\r\n';
		assert.equal(fixed('a.html', source).text, source);
	});

	it('refuses what it cannot write back', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		assert.equal(run(root, 'lint', '--fix', '--update-baseline').status, 2);
		assert.equal(run(root, 'lint', '--fix', '--stdin').status, 2);
	});

	it('says what it can fix', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-button text="a" variant="primary"></nldd-button>');
		assert.match(run(root, 'lint', 'a.html').stdout, /1 fixable with --fix/);
		assert.match(run(root, 'lint', '--statistics', 'a.html').stdout, /variant-renamed {2}\[--fix\]/);
		assert.equal(JSON.parse(run(root, 'lint', '--format', 'json', 'a.html').stdout).findings[0].fixable, true);
	});
});

describe('an Angular directive of the app', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const rulesOf = (source) => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), source);
		const { stdout } = spawnSync(process.execPath, [cli, 'lint', '--format', 'json', 'a.html'], { cwd: root, encoding: 'utf8' });
		return JSON.parse(stdout).findings.map(({ rule }) => rule);
	};
	const sheet = (attributes) => `<nldd-sheet accessible-label="a" ${attributes}></nldd-sheet>`;

	it('makes a bound name a hint: it is an input, or a typo', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), sheet('#mySheet appSheetSync [show]="a"'));
		const { stdout, status } = spawnSync(process.execPath, [cli, 'lint', '--format', 'json', 'a.html'], { cwd: root, encoding: 'utf8' });
		assert.deepEqual(JSON.parse(stdout).findings.map(({ rule, severity }) => [rule, severity]), [['unknown-attribute', 'hint']]);
		assert.equal(status, 0);
	});

	it('leaves an accepted warning of the same rule in the baseline', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), `${sheet('nope="a"')}${sheet('appSheetSync [show]="a"')}`);
		const lint = (...args) => spawnSync(process.execPath, [cli, 'lint', ...args, 'a.html'], { cwd: root, encoding: 'utf8' });
		lint('--update-baseline');
		const { findings } = JSON.parse(lint('--format', 'json').stdout);
		assert.deepEqual(findings.map(({ severity }) => severity), ['hint']);
	});

	it('takes no fix: a name that is gone can be its input', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		for (const source of ['<nldd-tab-bar-item appTabSync [selected]="a" text="b"></nldd-tab-bar-item>', '<nldd-tab-bar-item appTabSync selected text="b"></nldd-tab-bar-item>']) {
			writeFileSync(join(root, 'a.html'), source);
			spawnSync(process.execPath, [cli, 'lint', '--fix', 'a.html'], { cwd: root, encoding: 'utf8' });
			assert.equal(readFileSync(join(root, 'a.html'), 'utf8'), source);
		}
	});

	it('does not excuse a name written out', () => {
		assert.deepEqual(rulesOf(sheet('appSheetSync show="a"')), ['unknown-attribute']);
	});

	it('is not a template reference or an Angular directive of its own', () => {
		assert.deepEqual(rulesOf(sheet('#mySheet [show]="a"')), ['unknown-attribute']);
		assert.deepEqual(rulesOf(sheet('*ngIf="b" [show]="a"')), ['unknown-attribute']);
	});

	it('is not one of Angular itself: `routerLink` takes no `variant`', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-button [routerLink]="a" text="b" variant="primary" [txet]="c"></nldd-button>');
		const { stdout } = spawnSync(process.execPath, [cli, 'lint', '--fix', '--format', 'json', 'a.html'], { cwd: root, encoding: 'utf8' });
		assert.match(readFileSync(join(root, 'a.html'), 'utf8'), /appearance="primary"/);
		assert.deepEqual(JSON.parse(stdout).findings.map(({ severity }) => severity), ['warn']);
	});
});

describe('what a typo in the options does', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const lint = (source, ...args) => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), source);
		return spawnSync(process.execPath, [cli, 'lint', ...args, 'a.html'], { cwd: root, encoding: 'utf8' });
	};

	it('says when a suppression names no rule', () => {
		const { stdout } = lint('<!-- nldd-lint-disable-next-line buton-no-vague-text -- reden -->\n<nldd-button text="a"></nldd-button>');
		assert.match(stdout, /`buton-no-vague-text` is not a rule/);
	});

	it('takes a rule of the browser as a rule', () => {
		const { stdout } = lint('<!-- nldd-lint-disable-next-line icon-not-found -- reden -->\n<nldd-button text="a"></nldd-button>');
		assert.doesNotMatch(stdout, /is not a rule/);
	});

	it('refuses a limit that is no whole number', () => {
		for (const limit of ['', '-1', '1.5', 'many']) {
			assert.equal(lint('<p></p>', `--max-warnings=${limit}`).status, 2, limit);
		}
		assert.equal(lint('<p></p>', '--max-warnings=0').status, 0);
	});
});

describe('statistics', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));

	it('counts per rule, most first', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.html'), '<nldd-gone></nldd-gone><nldd-gone></nldd-gone><nldd-tab-bar></nldd-tab-bar>');
		const { stdout, status } = spawnSync(process.execPath, [cli, 'lint', '--statistics', 'a.html'], { cwd: root, encoding: 'utf8' });
		assert.deepEqual(stdout.trim().split('\n').slice(0, 2).map((line) => line.trim().split(/\s+/).slice(0, 3)), [
			['2', 'error', 'unknown-element'],
			['1', 'error', 'tab-bar-needs-name'],
		]);
		assert.equal(status, 1);
	});
});

describe('a rule points at its page', () => {
	it('gives a link the website of the design system opens', () => {
		const { rules } = loadData();
		const url = (id) => rules.find((rule) => rule.id === id).url;
		assert.equal(url('form-actions-needs-button-group'), 'https://design.digitaledienst.overheid.nl/patronen/form/');
		const guideline = rules.find((rule) => rule.see?.startsWith('ontwerprichtlijnen/'));
		assert.equal(guideline.url, `https://design.digitaledienst.overheid.nl/handleidingen/richtlijnen/#${guideline.see.split('/')[1]}`);
	});
});

describe('Lit in a .ts file', () => {
	const rulesIn = async (source) => {
		const { findings } = await createLinter(loadData()).lintSource(source, 'a.stories.ts');
		return findings.map(({ rule, line }) => [rule, line]);
	};

	it('finds a fault on its own line', async () => {
		const source = "const a = 1;\nexport const B = () => html`\n\t<nldd-tab-bar></nldd-tab-bar>\n`;";
		assert.deepEqual(await rulesIn(source), [['tab-bar-needs-name', 3]]);
	});

	it('reads a hole in a value as bound, also unquoted with spaces', async () => {
		assert.deepEqual(await rulesIn('html`<nldd-tab-bar accessible-label=${a ? "b" : "c"}></nldd-tab-bar>`'), []);
		assert.deepEqual(await rulesIn('html`<nldd-tab-bar accessible-label="${a}"></nldd-tab-bar>`'), []);
	});

	it('reads a hole between the tags as unknown', async () => {
		assert.deepEqual(await rulesIn('html`<nldd-form-actions>${buttons}</nldd-form-actions>`'), []);
	});

	it('lints a template inside a hole', async () => {
		const source = 'html`<div>${a.map(() => html`<nldd-tab-bar></nldd-tab-bar>`)}</div><nldd-pane></nldd-pane>`';
		assert.deepEqual((await rulesIn(source)).map(([rule]) => rule).includes('tab-bar-needs-name'), true);
	});

	it('leaves listeners, booleans and properties alone', async () => {
		const source = 'html`<nldd-button @click=${a} ?disabled=${b} .text=${c}></nldd-button><nldd-tab-bar .accessibleLabel=${c}></nldd-tab-bar>`';
		assert.deepEqual(await rulesIn(source), []);
	});

	it('is not fooled by strings, comments and plain templates, and says it did not read them', async () => {
		const source = "const a = 'html`<nldd-tab-bar>`'; // html`<nldd-tab-bar>`\nconst b = `<nldd-tab-bar></nldd-tab-bar>`;";
		assert.deepEqual(await rulesIn(source), [['file-not-read', 1]]);
	});
});

describe('Jinja and Django', () => {
	const rulesIn = async (source, file = 'a.html.j2') => {
		const { findings } = await createLinter(loadData()).lintSource(source, file);
		return findings.filter(({ severity }) => severity !== 'hint').map(({ rule, line }) => [rule, line]);
	};

	it('reads a tag with a block right behind its name', async () => {
		const source = '<nldd-form-field{% if a %} hidden{% endif %}><nldd-text-field></nldd-text-field></nldd-form-field>';
		const field = first(parseHtml(source), 'nldd-text-field');
		assert.equal(field.parent.name, 'nldd-form-field');
		assert.deepEqual(await rulesIn(source), []);
	});

	it('does not know what a block in a tag sets', async () => {
		assert.deepEqual(await rulesIn('<nldd-tab-bar {% if a %}accessible-label="b"{% endif %}></nldd-tab-bar>'), []);
	});

	it('reads a value with quotes of its own as bound', async () => {
		assert.deepEqual(await rulesIn(`<nldd-tab-bar accessible-label="{{ a["b"] }}"></nldd-tab-bar>`), []);
		assert.deepEqual(await rulesIn(`<nldd-tab-bar accessible-label="{% trans "Tabs" %}"></nldd-tab-bar>`), []);
	});

	it('reads an expression loose in a tag as a spread', async () => {
		assert.deepEqual(await rulesIn('<nldd-tab-bar {{ attrs.as_html }}></nldd-tab-bar>'), []);
	});

	it('skips a comment', async () => {
		assert.deepEqual(await rulesIn('{# <nldd-tab-bar></nldd-tab-bar> #}'), []);
	});

	it('is not fooled by a comparison between the tags', async () => {
		assert.deepEqual(await rulesIn('{% if a <b %}<nldd-tab-bar></nldd-tab-bar>{% endif %}'), [['tab-bar-needs-name', 1]]);
	});

	it('still finds a fault on its own line, also in .html', async () => {
		const source = '{% set a = 1 %}\n<nldd-tab-bar></nldd-tab-bar>';
		assert.deepEqual(await rulesIn(source), [['tab-bar-needs-name', 2]]);
		assert.deepEqual(await rulesIn(source, 'a.html'), [['tab-bar-needs-name', 2]]);
	});

	it('leaves htmx alone', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text="a" hx-get="/b" hx-swap="innerHTML"></nldd-button>', 'a.html'), []);
	});
});

describe('found in the sixth review', () => {
	const rulesIn = async (source, file) => {
		const { findings } = await createLinter(loadData()).lintSource(source, file);
		return findings.filter(({ severity }) => severity !== 'hint').map(({ rule }) => rule);
	};
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });

	it('cannot check a tag whose name a template fills in', async () => {
		assert.deepEqual(await rulesIn('<nldd-{{ kind }} text="x"></nldd-{{ kind }}>', 'a.j2'), []);
	});

	it('skips a Django comment block', async () => {
		assert.deepEqual(await rulesIn('{% comment %}<nldd-gone></nldd-gone>{% endcomment %}', 'a.html'), []);
	});

	it('closes a self-closing tag in Angular with only listeners', async () => {
		const source = '<nldd-notification><nldd-button slot="actions" text="a" (click)="a()" /><nldd-button slot="actions" text="b" (click)="b()" /></nldd-notification>';
		assert.deepEqual(await rulesIn(source, 'a.html'), []);
	});

	it('does not count a template outlet as no content', async () => {
		const source = '<nldd-button text="a"><nldd-menu slot="popup"><ng-container [ngTemplateOutlet]="items"></ng-container></nldd-menu></nldd-button>';
		const { findings } = await createLinter(loadData()).lintSource(source, 'a.html');
		assert.equal(findings.some(({ rule }) => rule === 'menu-needs-two-actions'), false);
	});

	it('says nothing about suppressions when no tree was read', async () => {
		const source = '<template lang="pug">\n<!-- nldd-lint-disable-next-line tab-bar-needs-name -- x -->\nnldd-tab-bar\n</template>';
		assert.deepEqual(await rulesIn('<!-- nldd-lint-disable-next-line tab-bar-needs-name -- x -->', 'a.svelte'), []);
		assert.equal((await rulesIn(source.replaceAll('template', 'script'), 'a.vue')).length, 0);
	});

	it('reports a file it cannot read', async () => {
		assert.deepEqual(await rulesIn('const a = <nldd-nope><<<', 'a.tsx'), ['syntax-error']);
	});

	it('refuses a baseline of part of the rules', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		assert.equal(run(root, 'lint', '--update-baseline', '--select', 'api').status, 2);
	});

	it('refuses a format it does not have, and statistics as json', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		assert.equal(run(root, 'lint', '--format', 'bogus').status, 2);
		assert.equal(run(root, 'lint', '--statistics', '--format', 'json').status, 2);
	});

	it('leaves properties of every element alone', async () => {
		assert.deepEqual(await rulesIn('<template><nldd-rich-text :innerHTML="a" /><nldd-title heading-level="1" :textContent="b" /></template>', 'a.vue'), []);
	});

	it('leaves Alpine alone and reads its binding', async () => {
		assert.deepEqual(await rulesIn('<nldd-tab-bar x-show="a" x-on:click="b" x-bind:accessible-label="c"></nldd-tab-bar>', 'a.html'), []);
	});

	it('honors a suppression in a trimmed Jinja comment', async () => {
		const source = '{#- nldd-lint-disable-next-line tab-bar-needs-name -- x -#}\n<nldd-tab-bar></nldd-tab-bar>';
		assert.deepEqual(await rulesIn(source, 'a.j2'), []);
	});

	it('reads a tag named in a sentence as a mention', async () => {
		assert.deepEqual(await rulesIn('De `<nldd-button>` staat hier.', 'a.md'), []);
		assert.deepEqual(await rulesIn('De `<nldd-gone>` staat hier.', 'a.md'), ['unknown-element']);
	});

	it('finds nothing in a mention of any tag', async () => {
		const tags = Object.keys(loadData().tags);
		const found = await Promise.all(tags.map((tag) => rulesIn(`\`<${tag}>\` en \`<${tag} />\``, 'a.md')));
		assert.deepEqual(found.flat(), []);
	});

	it('reads the markup in the prose of a Markdown file', async () => {
		assert.deepEqual(await rulesIn('Tekst met <nldd-gone></nldd-gone> erin.', 'a.md'), ['unknown-element']);
		assert.deepEqual(await rulesIn('Zie <https://example.com>.\n\n<nldd-button text="a" foo="b"></nldd-button>', 'a.md'), ['unknown-attribute']);
	});

	it('takes text after a blank line in Markdown for a paragraph, and text before it for raw HTML', async () => {
		assert.deepEqual(await rulesIn('<nldd-text>\n\nAanvraag A-1042 is in behandeling.\n\n</nldd-text>', 'a.md'), []);
		assert.deepEqual(await rulesIn('<nldd-text>\nAanvraag A-1042 is in behandeling.\n</nldd-text>', 'a.md'), ['text-needs-element']);
	});

	it('reads a Docusaurus page in MDX', async () => {
		const source = [
			'---',
			'title: Mijn Dienst',
			'---',
			"import Tabs from '@theme/Tabs';",
			"export const status = { a: 'b' };",
			'',
			'# Aanvragen',
			'',
			'<nldd-text>',
			'Aanvraag {props.id} is in behandeling.',
			'</nldd-text>',
			'',
			'<Tabs>',
			'<nldd-button text={t("Bewaar")} onClick={() => save(a > b)} className="x" key="1"></nldd-button>',
			'</Tabs>',
			'',
			'<nldd-text>{props.status}</nldd-text>',
			'',
			'```html',
			'<nldd-text>Een voorbeeld</nldd-text>',
			'```',
		].join('\n');
		assert.deepEqual(await rulesIn(source, 'a.mdx'), ['text-needs-element']);
	});

	it('takes text on the line of its tag in MDX for text, and on a line of its own for a paragraph', async () => {
		assert.deepEqual(await rulesIn('<nldd-text>Dossier D-318</nldd-text>', 'a.mdx'), ['text-needs-element']);
		assert.deepEqual(await rulesIn('<nldd-text>\nDossier D-318\n</nldd-text>', 'a.mdx'), []);
	});

	it('reads an empty expression in MDX, which a file being written can hold, without crashing', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text={} foo="b"></nldd-button>', 'a.mdx'), ['unknown-attribute', 'button-needs-name']);
	});

	it('still checks what MDX writes in a tag next to a spread, and honors a suppression in a comment', async () => {
		assert.deepEqual(await rulesIn('<nldd-button text="a" foo="b" {...rest}></nldd-button>', 'a.mdx'), ['unknown-attribute']);
		const suppressed = '{/* nldd-lint-disable-next-line unknown-element -- demo */}\n<nldd-gone></nldd-gone>';
		assert.deepEqual(await rulesIn(suppressed, 'a.mdx'), []);
	});

	it('closes a self-closing tag with a listener that has a dash', async () => {
		const source = '<nldd-notification><nldd-button slot="actions" text="a" (action-click)="a()" /><nldd-button slot="actions" text="b" (action-click)="b()" /></nldd-notification>';
		assert.deepEqual(await rulesIn(source, 'a.html'), []);
	});

	it('takes an arrow function in a script for no Angular', async () => {
		const source = '<nldd-notification><nldd-button slot="actions" text="a" /><nldd-button slot="actions" text="b" /></nldd-notification><script>const f = (e)=> e;</script>';
		assert.deepEqual(await rulesIn(source, 'a.html'), ['unknown-slot']);
	});

	it('wants a wrapper to name a tag', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint.json'), '{"wrappers":{"NlddX":1}}');
		assert.match(run(root, 'lint').stderr, /"wrappers" maps a component to a tag name/);
	});

	it('reads Jinja in a Markdown fence', async () => {
		assert.deepEqual(await rulesIn('```html\n<nldd-button{% if a %} text="b"{% endif %}></nldd-button>\n```', 'a.md'), []);
	});

	it('treats a capital in Jinja as in HTML', async () => {
		assert.deepEqual(await rulesIn('<nldd-button accessibleLabel="x"></nldd-button>', 'a.j2'), ['button-needs-name']);
	});

	it('says what is wrong with a config', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint.json'), '{"exclude":"a"}');
		assert.match(run(root, 'lint').stderr, /"exclude" takes a list/);
		writeFileSync(join(root, '.nldd-lint.json'), '{"rules":null}');
		assert.match(run(root, 'lint').stderr, /"rules" takes an object/);
		writeFileSync(join(root, '.nldd-lint.json'), '{nope');
		assert.match(run(root, 'lint').stderr, /\.nldd-lint\.json/);
	});

	it('sees a size the toolbar overwrites, also the default in a small toolbar', async () => {
		const source = '<nldd-toolbar size="sm"><nldd-toolbar-item><nldd-button text="a" size="md"></nldd-button><nldd-menu-item slot="overflow" text="a"></nldd-menu-item></nldd-toolbar-item></nldd-toolbar>';
		assert.deepEqual(await rulesIn(source, 'a.html'), ['toolbar-control-size-no-effect']);
	});

	it('gives a built-in rule a group in explain', () => {
		assert.match(execFileSync(process.execPath, [cli, 'explain', 'unknown-element'], { encoding: 'utf8' }), /\(api, error\)/);
	});
});

describe('sections on v-show', () => {
	it('does not count the tabs that are not showing', async () => {
		const section = '<nldd-simple-section v-show="a"><nldd-title heading-level="1" text="B"></nldd-title></nldd-simple-section>';
		const { findings } = await createLinter(loadData()).lintSource(`<template>${section}${section}</template>`, 'a.vue');
		assert.equal(findings.some(({ rule }) => rule === 'page-no-second-h1'), false);
	});
});

describe('groups', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
	const project = (config) => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		if (config) writeFileSync(join(root, '.nldd-lint.json'), JSON.stringify(config));
		writeFileSync(join(root, 'a.vue'), '<template><nldd-gone /><nldd-tab-bar /><nldd-title text="Klaar." /></template>');
		return root;
	};
	const rulesOf = (root, ...args) =>
		JSON.parse(run(root, 'lint', '--format', 'json', ...args, 'a.vue').stdout).findings.map(({ rule }) => rule).sort();

	it('selects a group', () => {
		assert.deepEqual(rulesOf(project(), '--select', 'a11y').includes('tab-bar-needs-name'), true);
		assert.deepEqual(rulesOf(project(), '--select', 'a11y').includes('unknown-element'), false);
	});

	it('ignores a group, built-in rules included', () => {
		assert.deepEqual(rulesOf(project(), '--ignore', 'api').includes('unknown-element'), false);
	});

	it('selects one rule', () => {
		assert.deepEqual(rulesOf(project(), '--select', 'title-no-full-stop'), ['title-no-full-stop']);
	});

	it('turns a group off in the config, and a rule beats its group', () => {
		const root = project({ rules: { a11y: 'off', 'tab-bar-needs-name': 'warn' } });
		assert.deepEqual(rulesOf(root).includes('tab-bar-needs-name'), true);
		assert.deepEqual(rulesOf(project({ rules: { a11y: 'off' } })).includes('tab-bar-needs-name'), false);
	});

	it('refuses what does not exist', () => {
		assert.equal(run(project(), 'lint', '--select', 'nope', 'a.vue').status, 2);
	});

	it('lists a group', () => {
		const { stdout } = run(project(), 'rules', '--group', 'copy');
		assert.match(stdout, /title-no-full-stop {2}\(copy, hint\)/);
		assert.doesNotMatch(stdout, /\(a11y, /);
	});
});

describe('the group pure', () => {
	const real = loadData();
	const pure = createLinter(real, { severities: resolveSeverities(real, {}, { optIn: ['pure'] }) });
	const PURE = new Set(real.rules.filter((rule) => rule.group === 'pure').map((rule) => rule.id));
	const rulesIn = async (linter, source, file = 'a.tsx') =>
		(await linter.lintSource(source, file)).findings.map(({ rule }) => rule).filter((rule) => PURE.has(rule)).sort();

	it('stays off unless a project turns it on', async () => {
		assert.deepEqual(await rulesIn(createLinter(real), '<div className="a"><p>x</p></div>'), []);
		assert.deepEqual(await rulesIn(createLinter(real, { severities: { 'title-no-full-stop': 'off' } }), '<p className="a">x</p>'), []);
	});

	it('finds a class whose value is bound, not only a written one', async () => {
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-button text="a" className={cn(x)} />;'), ['class-no-own']);
	});

	it('leaves plain HTML alone where the component around it styles it', async () => {
		const source = '<nldd-container><nldd-rich-text><div><h2>a</h2><p>b</p></div></nldd-rich-text><nldd-text>c <a href="/d">d</a></nldd-text><nldd-dropdown><select><option>e</option></select></nldd-dropdown></nldd-container>';
		assert.deepEqual(await rulesIn(pure, source), []);
	});

	it('takes the file as the boundary, and is unsure inside a component of the app', async () => {
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <p>x</p>;'), ['html-no-text']);
		assert.deepEqual(await rulesIn(pure, '<nldd-container><Card><p>x</p></Card></nldd-container>'), []);
	});

	it('finds an element with only text in it, and a rule, which is always empty', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-container><span>Aanvraag</span><div>{naam}</div><hr /></nldd-container>'), ['html-no-container', 'html-no-container', 'html-no-container']);
	});

	it('lets a class or style be only where the component takes any HTML', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-text><span className="rood">x</span></nldd-text>'), ['class-no-own']);
		assert.deepEqual(await rulesIn(pure, '<nldd-rich-text><pre className="language-js">x</pre></nldd-rich-text>'), []);
	});

	it('takes a form of the app in nldd-form, and a hidden field in it', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-form><form onSubmit={save}><input type="hidden" name="csrf" /></form></nldd-form>'), []);
	});

	it('is unsure about JSX built to be placed elsewhere, as in a variable or a prop', async () => {
		assert.deepEqual(await rulesIn(pure, 'const A = () => { const b = <strong>x</strong>; return <nldd-text>{b}</nldd-text>; };'), []);
		assert.deepEqual(await rulesIn(pure, '<nldd-list renderItem={() => <p>x</p>} />'), []);
	});

	it('lets a bare carrier of a slot be', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-title text="a"><span slot="supporting-text">b <nldd-link href="/c" text="c" /></span></nldd-title>'), []);
	});

	it('turns the group on from the command line, over a config that has it off', () => {
		const data = loadData();
		const severities = resolveSeverities(data, { pure: 'off', 'html-no-image': 'off' }, { optIn: ['pure'] });
		assert.equal(severities['html-no-text'], 'error');
		assert.equal(severities['html-no-image'], 'off');
	});

	it('judges what an exported component returns, and is unsure about helpers and callbacks', async () => {
		assert.deepEqual(await rulesIn(pure, 'export function A({ xs }) { const items = xs.map((x) => <li>{x}</li>); return <nldd-rich-text><ul>{items}</ul></nldd-rich-text>; }'), []);
		assert.deepEqual(await rulesIn(pure, 'const Item = ({ t }) => <strong>{t}</strong>; export const A = () => <nldd-text><Item t="a" /></nldd-text>;'), []);
		assert.deepEqual(await rulesIn(pure, 'function A() { return <p>x</p>; } export default A;'), ['html-no-text']);
		assert.deepEqual(await rulesIn(pure, 'export default class A extends Component { render() { return <h2>x</h2>; } }'), ['html-no-heading']);
	});

	it('judges a helper component or a variable where the file uses it', async () => {
		assert.deepEqual(await rulesIn(pure, 'const Row = () => <div className="row"><nldd-text>a</nldd-text></div>; export const A = () => <nldd-container><Row /></nldd-container>;'), ['class-no-own', 'html-no-container']);
		assert.deepEqual(await rulesIn(pure, 'const Item = ({ t }) => <strong>{t}</strong>; export const A = () => <nldd-container><Item t="a" /></nldd-container>;'), ['html-no-text']);
		assert.deepEqual(await rulesIn(pure, 'export function A() { const el = <p>a</p>; return <nldd-container>{el}</nldd-container>; }'), ['html-no-text']);
		assert.deepEqual(await rulesIn(pure, 'const Item = () => <strong>x</strong>; export const A = () => <nldd-container><nldd-text><Item /></nldd-text><Item /></nldd-container>;'), []);
		assert.deepEqual(await rulesIn(pure, 'const Item = () => <strong>x</strong>; export const A = () => <nldd-list renderItem={Item} />;'), []);
	});

	it('stays fast and right on a component that places itself', async () => {
		const started = performance.now();
		const tree = 'const Tree = () => <ul><li><span>x</span><Tree /><Tree /><Tree /><Tree /><Tree /><Tree /></li></ul>; export const A = () => <nldd-container><Tree /><Tree /></nldd-container>;';
		assert.deepEqual(await rulesIn(pure, tree), ['html-no-container', 'html-no-text', 'html-no-text']);
		assert.ok(performance.now() - started < 2000);
	});

	it('leaves JSX assigned later, or bound under a name that is bound twice, unsure', async () => {
		assert.deepEqual(await rulesIn(pure, 'function Row({ x }) { let el = <p>a</p>; if (x) el = <h2>b</h2>; return <nldd-rich-text>{el}</nldd-rich-text>; } export const P = () => <nldd-container><Row x /></nldd-container>;'), []);
		assert.deepEqual(await rulesIn(pure, 'const title = <h2>Kop</h2>; function Card({ title }) { return <nldd-container>{title}</nldd-container>; } export const P = () => <Prose heading={title}><Card title="x" /></Prose>;'), []);
	});

	it('sees a component through a wrapper, a cast and a class property', async () => {
		assert.deepEqual(await rulesIn(pure, 'function Page() { return <h1>a</h1>; } export default withRouter(Page);'), ['html-no-heading']);
		assert.deepEqual(await rulesIn(pure, 'export const A = () => { return (<p>a</p>) as JSX.Element; };'), ['html-no-text']);
		assert.deepEqual(await rulesIn(pure, 'export class A extends Component { render = () => <h2>x</h2>; }'), ['html-no-heading']);
	});

	it('takes what a component accepts only through elements it accepts too', async () => {
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-title><h2><a href="/x">x</a></h2></nldd-title>;'), []);
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-title text="a"><span slot="supporting-text"><h2>x</h2></span></nldd-title>;'), ['html-no-heading']);
	});

	it('lets a hidden element be, and knows the inline text elements', async () => {
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-container><input type="file" hidden /><span hidden>x</span></nldd-container>;'), []);
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-container>H<sub>2</sub>O <kbd>Ctrl</kbd></nldd-container>;'), ['html-no-text', 'html-no-text']);
		assert.deepEqual(await rulesIn(pure, 'export const A = () => <nldd-rich-text><p>H<sub>2</sub>O <kbd>Ctrl</kbd></p></nldd-rich-text>;'), []);
		assert.deepEqual(await rulesIn(pure, '<nldd-text [className]="c">a</nldd-text>', 'a.html'), ['class-no-own']);
	});

	it('does not split a stylesheet on a brace in a string, and splits Sass by its margin', async () => {
		assert.deepEqual(await rulesIn(pure, '.a::before { content: "}"; }\n.b { background: url(a;b.png); }\n', 'a.css'), ['stylesheet-no-own', 'stylesheet-no-own']);
		assert.deepEqual(await rulesIn(pure, '.a\n  color: red\n.b\n  color: blue\n', 'a.sass'), ['stylesheet-no-own', 'stylesheet-no-own']);
	});

	it('lets nldd-rich-text take its text, not a layout or a control', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-rich-text><div className="grid"><button>a</button></div></nldd-rich-text>'), ['class-no-own', 'html-no-control']);
	});

	it('leaves the inside of a drawing to the drawing', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-image><svg role="img" aria-label="a"><style>{".p{fill:red}"}</style><path className="p" /></svg></nldd-image>'), []);
	});

	it('finds the class and style bindings of Angular', async () => {
		assert.deepEqual(await rulesIn(pure, '<nldd-text [ngClass]="c">a</nldd-text><nldd-text [style.color]="c">b</nldd-text>', 'a.html'), ['class-no-own', 'style-no-own']);
	});

	it('reports a stylesheet block by block, and leaves an empty one or one with only the system alone', async () => {
		assert.deepEqual(await rulesIn(pure, '.a {}\n.b {}\n', 'a.css'), ['stylesheet-no-own', 'stylesheet-no-own']);
		assert.deepEqual(await rulesIn(pure, '<template><nldd-text>a</nldd-text></template><style></style><style>@import "@nldd/design-system/dist/css/global.css";</style>', 'a.vue'), []);
		assert.deepEqual(await rulesIn(pure, '@use "@nldd/design-system/styles";\n', 'a.scss'), []);
		assert.deepEqual(await rulesIn(pure, '@import "/static/nldd/overrides.css";\n', 'a.css'), ['stylesheet-no-own']);
	});

	it('lets an empty mount point be', async () => {
		assert.deepEqual(await rulesIn(pure, '<html><body><div id="app"></div></body></html>', 'index.html'), []);
	});

	it('reads a stylesheet as a style element, unless it only imports the design system', async () => {
		assert.equal(parseStylesheet("@import '@nldd/design-system/dist/css/global.css';\n/* app */").length, 0);
		assert.deepEqual(await rulesIn(pure, '.app { padding: 4px }', 'app.css'), ['stylesheet-no-own']);
		assert.deepEqual(await rulesIn(pure, '<template><nldd-text>a</nldd-text></template><style scoped>.a {}</style>', 'a.vue'), ['stylesheet-no-own']);
		assert.deepEqual(await rulesIn(pure, '<html><head><style>body {}</style></head></html>', 'a.html'), ['stylesheet-no-own']);
	});

	it('tightens a baseline and never raises it', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		const write = (body) => writeFileSync(join(root, 'a.tsx'), body);
		write('export const A = () => <p>x</p>;\nexport const B = () => <p>y</p>;\n');
		run(root, 'lint', '--pure', '--update-baseline');
		write('export const A = () => <nldd-text>x</nldd-text>;\nexport const B = () => <p>y</p>;\n');
		assert.match(run(root, 'lint', '--pure').stdout, /1 accepted no longer found: run --tighten-baseline/);
		run(root, 'lint', '--pure', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['a.tsx'], { 'html-no-text|p': 1 });
		write('export const A = () => <p>x</p>;\nexport const B = () => <p>y</p>;\n');
		run(root, 'lint', '--pure', '--tighten-baseline');
		assert.equal(run(root, 'lint', '--pure').status, 1);
	});

	it('keeps a baseline entry with a file that moved, and of a rule that is off', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		assert.match(run(root, 'lint', '--tighten-baseline').stdout, /No baseline to tighten/);
		writeFileSync(join(root, 'a.tsx'), 'export const A = () => <p>x</p>;\n');
		run(root, 'lint', '--pure', '--update-baseline');
		execFileSync('mv', [join(root, 'a.tsx'), join(root, 'b.tsx')]);
		run(root, 'lint', '--pure', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['b.tsx'], { 'html-no-text|p': 1 });
		writeFileSync(join(root, '.nldd-lint.json'), JSON.stringify({ rules: { pure: 'error', 'html-no-text': 'off' } }));
		run(root, 'lint', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['b.tsx'], { 'html-no-text|p': 1 });
		writeFileSync(join(root, 'b.tsx'), 'export const A = () => <nldd-text>x</nldd-text>;\n');
		writeFileSync(join(root, '.nldd-lint.json'), JSON.stringify({ rules: { pure: 'error' } }));
		assert.deepEqual(JSON.parse(run(root, 'lint', '--format', 'json').stdout).baseline, { accepted: 0, noLongerFound: 1 });
	});

	it('moves a baseline entry along only when one file fits, and keeps one it cannot compare', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.tsx'), 'export const A = () => <p>x</p>;\n');
		run(root, 'lint', '--pure', '--update-baseline');
		execFileSync('mv', [join(root, 'a.tsx'), join(root, 'b.tsx')]);
		run(root, 'lint', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['a.tsx'], { 'html-no-text|p': 1 });
		writeFileSync(join(root, 'c.tsx'), 'export const C = () => <p>z</p>;\n');
		run(root, 'lint', '--pure', '--tighten-baseline');
		assert.equal(readBaseline(root)['a.tsx'], undefined);
		assert.equal(readBaseline(root)['b.tsx'], undefined);
		assert.equal(readBaseline(root)['c.tsx'], undefined);
	});

	it('moves a baseline entry along in a run without pure, and reads every file the baseline names', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.vue'), '<template><p>x</p><nldd-gone /></template>\n');
		run(root, 'lint', '--pure', '--update-baseline');
		execFileSync('mv', [join(root, 'a.vue'), join(root, 'c.vue')]);
		run(root, 'lint', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['c.vue'], { 'html-no-text|p': 1, 'unknown-element|nldd-gone': 1 });
		writeFileSync(join(root, 'c.vue'), '<template><p>x</p></template>\n');
		run(root, 'lint', '--tighten-baseline');
		assert.deepEqual(readBaseline(root)['c.vue'], { 'html-no-text|p': 1 });
	});

	it('is turned on with --pure, and a baseline without it keeps what pure accepted', () => {
		const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
		const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'a.tsx'), 'export const A = () => <p>x</p>;\n');
		writeFileSync(join(root, 'app.css'), '.a { color: red }\n');
		assert.equal(run(root, 'lint').status, 0);
		assert.equal(run(root, 'lint', '--pure').status, 1);
		run(root, 'lint', '--pure', '--update-baseline');
		run(root, 'lint', '--update-baseline');
		assert.equal(run(root, 'lint', '--pure').status, 0);
		writeFileSync(join(root, 'b.tsx'), 'export const B = () => <span className="b">x</span>;\n');
		assert.equal(run(root, 'lint', '--pure').status, 1);
	});
});

describe('a hint', () => {
	const hint = { id: 'try-this', severity: 'hint', context: 'nldd-pane', message: 'Have a look at the pattern.' };
	const data = { ...DATA, rules: [hint] };

	it('reaches the findings with its level', async () => {
		const { findings } = await createLinter(data).lintSource('<template><nldd-pane /></template>', 'a.vue');
		assert.deepEqual(findings.map(({ rule, severity }) => [rule, severity]), [['try-this', 'hint']]);
	});
});

describe('nldd command', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const project = () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'src'));
		writeFileSync(join(root, 'src/a.vue'), '<template><nldd-gone /></template>\n');
		return root;
	};
	const run = (root, ...args) =>
		spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });

	it('exits 1 on an error and says where', () => {
		const result = run(project(), 'lint');
		assert.equal(result.status, 1);
		assert.match(result.stdout, /src\/a\.vue:1:11 {2}error {2}unknown-element/);
	});

	it('reads Astro in a scan, and says which templates with our markup it cannot read', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'src'));
		writeFileSync(join(root, 'src/a.astro'), '---\n---\n<nldd-gone />\n');
		writeFileSync(join(root, 'src/b.svelte'), '<nldd-button text="a" />\n');
		writeFileSync(join(root, 'src/c.svelte'), '<p>geen component</p>\n');
		const result = run(root, 'lint');
		assert.match(result.stdout, /src\/a\.astro:3:1 {2}error {2}unknown-element/);
		assert.match(result.stdout, /src\/b\.svelte:1:1 {2}warn {2}file-not-read/);
		assert.doesNotMatch(result.stdout, /c\.svelte/);
		assert.match(result.stdout, /1 error, 1 warning in 1 file \(1 not read\)/);
		assert.match(run(root, 'lint', 'src/b.svelte', 'src/c.svelte').stdout, /0 errors, 1 warning in 0 files \(1 not read\)/);
		assert.match(run(root, 'lint', '--statistics').stdout, /2 findings in 1 file \(1 not read\)/);
		assert.match(run(root, 'lint', '--ignore', 'file-not-read').stdout, /1 error, 0 warnings in 1 file \(1 not read\)/);
	});

	it('skips the scripts of a build, whose chunks hold the styles of the components themselves', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'dist/_astro'), { recursive: true });
		mkdirSync(join(root, 'src'));
		const chunk = 'var b = r`\n:host {\n\t--_button-gap: 4px;\n}\n`;\nconst t = \'<nldd-icon name="info" foo="b"></nldd-icon>\';\n';
		writeFileSync(join(root, 'dist/_astro/button.pAKU2ucd.js'), chunk);
		writeFileSync(join(root, 'dist/index.html'), '<html><body><nldd-gone></nldd-gone></body></html>\n');
		writeFileSync(join(root, 'src/own.js'), chunk);
		const built = run(root, 'lint', 'dist');
		assert.match(built.stdout, /dist\/index\.html:1:13 {2}error {2}unknown-element/);
		assert.match(built.stdout, /1 error, 0 warnings in 1 file/);
		assert.match(run(root, 'lint', 'src').stdout, /local-variable-no-override[^]*unknown-attribute/);
		assert.match(run(root, 'lint', 'dist/_astro/button.pAKU2ucd.js').stdout, /local-variable-no-override[^]*unknown-attribute/);
	});

	it('takes a script that reads a component\'s own variable for that component, wherever a build put it', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'assets/nldd'), { recursive: true });
		// The styles of a component, as a bundler writes them outside a directory named dist.
		writeFileSync(join(root, 'assets/nldd/chunk-A1.js'), 'var b = r`\n:host {\n\t--_button-gap: 4px;\n}\n.button {\n\tgap: var(--_button-gap);\n}\n`;\n');
		// An app that sets the variable reads nothing.
		writeFileSync(join(root, 'assets/own.js'), 'var b = r`\nnldd-button {\n\t--_button-gap: 4px;\n}\n`;\n');
		const { stdout } = run(root, 'lint', '.');
		assert.match(stdout, /assets\/own\.js:3:\d+ {2}warn {2}local-variable-no-override/);
		assert.doesNotMatch(stdout, /chunk-A1/);
	});

	it('reports only what is new after accepting a baseline', () => {
		const root = project();
		assert.equal(run(root, 'lint', '--update-baseline').status, 0);
		assert.equal(run(root, 'lint').status, 0);
		writeFileSync(join(root, 'src/a.vue'), '<template><nldd-gone /><nldd-gone /></template>\n');
		assert.equal(run(root, 'lint').status, 1);
	});

	it('gives an agent what it needs as JSON', () => {
		const { stdout } = run(project(), 'lint', '--format', 'json');
		const [finding] = JSON.parse(stdout).findings;
		assert.equal(finding.rule, 'unknown-element');
		assert.equal(finding.file, 'src/a.vue');
	});

	it('annotates a pull request', () => {
		assert.match(run(project(), 'lint', '--format', 'github').stdout, /^::error file=src\/a\.vue,line=1,col=11,title=unknown-element::/);
	});

	it('checks a snippet on stdin', () => {
		const result = spawnSync(process.execPath, [cli, 'lint', '--stdin', '--filename', 'a.vue'], {
			input: '<template><nldd-gone /></template>',
			encoding: 'utf8',
		});
		assert.equal(result.status, 1);
	});

	it('does not exit 1 on hints alone', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint.json'), '{ "rules": { "unknown-element": "hint" } }');
		writeFileSync(join(root, 'a.vue'), '<template><nldd-gone /></template>');
		const result = run(root, 'lint', '--max-warnings', '0', 'a.vue');
		assert.equal(result.status, 0);
		assert.match(result.stdout, /✔ 0 errors, 0 warnings, 1 hint/);
		assert.match(run(root, 'lint', '--format', 'github', 'a.vue').stdout, /^::notice /);
	});

	it('summarizes a hint once, however often it applies', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint.json'), '{ "rules": { "unknown-element": "hint" } }');
		writeFileSync(join(root, 'a.vue'), '<template><nldd-gone /><nldd-gone /><nldd-gone /></template>');
		const { stdout } = run(root, 'lint', 'a.vue');
		assert.equal(stdout.match(/does not exist/g).length, 1);
		assert.match(stdout, /3× a\.vue:1, a\.vue:1, \+1/);
		assert.match(stdout, /3 hints/);
		assert.equal(JSON.parse(run(root, 'lint', '--format', 'json', 'a.vue').stdout).findings.length, 3);
	});

	it('does not write the baseline through a link', () => {
		const root = project();
		const outside = join(mkdtempSync(join(tmpdir(), 'nldd-outside-')), 'x.json');
		writeFileSync(outside, '{}');
		symlinkSync(outside, join(root, '.nldd-lint-baseline.json'));
		const { status, stderr } = run(root, 'lint', '--update-baseline');
		assert.notEqual(status, 0);
		assert.match(stderr, /is a symbolic link/);
		assert.equal(readFileSync(outside, 'utf8'), '{}');
	});

	it('keeps hints out of the baseline', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, '.nldd-lint.json'), '{ "rules": { "unknown-element": "hint" } }');
		writeFileSync(join(root, 'a.vue'), '<template><nldd-gone /></template>');
		run(root, 'lint', '--update-baseline', 'a.vue');
		assert.equal(readFileSync(join(root, '.nldd-lint-baseline.json'), 'utf8').trim(), '{}');
	});

	it('explains a rule', () => {
		const output = execFileSync(process.execPath, [cli, 'explain', 'toolbar-item-needs-overflow'], { encoding: 'utf8' });
		assert.match(output, /patronen\/toolbar-with-actions\//);
	});

	it('names the success criterion a rule guards', () => {
		const output = execFileSync(process.execPath, [cli, 'explain', 'toolbar-item-needs-overflow'], { encoding: 'utf8' });
		assert.match(output, /WCAG 1\.4\.10 Reflow \(AA\)/);
	});

	it('lists the rules about a component, also where it is only mentioned', () => {
		const output = execFileSync(process.execPath, [cli, 'rules', '--for', 'nldd-toggle-button'], { encoding: 'utf8' });
		assert.match(output, /button-bar-no-toggle-button/);
	});

	it('refuses a level that does not exist', () => {
		const root = project();
		writeFileSync(join(root, '.nldd-lint.json'), '{ "rules": { "unknown-element": "none" } }');
		assert.match(run(root, 'lint').stderr, /takes off, hint, warn or error/);
	});

	it('refuses a max-warnings that is no number', () => {
		assert.equal(run(project(), 'lint', '--max-warnings', 'abc').status, 2);
	});

	it('finds a file with a name git would otherwise quote', () => {
		const root = project();
		spawnSync('git', ['init', '-q'], { cwd: root });
		writeFileSync(join(root, 'src/café.vue'), '<template><nldd-gone /></template>\n');
		assert.match(run(root, 'lint').stdout, /café\.vue/);
	});

	it('refuses an unknown rule in the config', () => {
		const root = project();
		writeFileSync(join(root, '.nldd-lint.json'), '{ "rules": { "nope": "off" } }');
		const result = run(root, 'lint');
		assert.equal(result.status, 2);
		assert.match(result.stderr, /unknown rule "nope"/);
	});

	it('reads a built site as whole pages, when asked for the build directory', () => {
		const root = project();
		mkdirSync(join(root, 'dist'));
		writeFileSync(join(root, 'dist/index.html'), '<html><body><nldd-list-item></nldd-list-item></body></html>');
		assert.equal(run(root, 'lint').stdout.includes('dist/index.html'), false);
		assert.match(run(root, 'lint', 'dist').stdout, /dist\/index\.html:1:13 {2}warn {2}list-item-needs-list/);
	});

	it('says so when it checks against another version than the project has', () => {
		const root = project();
		const installed = join(root, 'node_modules/@nldd/design-system');
		mkdirSync(installed, { recursive: true });
		writeFileSync(join(installed, 'package.json'), '{ "version": "0.0.1" }');
		assert.match(run(root, 'lint').stderr, /this project has 0\.0\.1/);
	});

	it('ships a version', () => {
		const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
		assert.equal(run(project(), '--version').stdout.trim(), version);
	});
});

describe('CSS', () => {
	const real = loadData();
	const plain = createLinter(real);
	const pure = createLinter(real, { severities: resolveSeverities(real, {}, { optIn: ['pure'] }) });
	const findingsIn = async (source, file, linter = plain) =>
		(await linter.lintSource(source, file)).findings.map(({ rule, message }) => [rule, message]);
	const rulesIn = async (source, file, linter = plain) => (await findingsIn(source, file, linter)).map(([rule]) => rule);
	const removed = Object.entries(real.removedTokens)[0];

	it('reports a token that does not exist, and one that was removed with its last version', async () => {
		assert.deepEqual(await findingsIn('.a { color: var(--semantics-made-up-color); }', 'a.css'), [
			['token-not-found', 'There is no token `--semantics-made-up-color` in this version.'],
		]);
		assert.deepEqual(await findingsIn(`.a { color: var(${removed[0]}); }`, 'a.css'), [
			['token-not-found', `\`${removed[0]}\` was removed after ${removed[1].last}.`],
		]);
	});

	it('names what to use instead when the history knows it', async () => {
		const data = { ...real, removedTokens: { '--semantics-old-color': { last: '0.1.0', use: '--semantics-content-color' } } };
		assert.deepEqual(await findingsIn('.a { color: var(--semantics-old-color); }', 'a.css', createLinter(data)), [
			['token-not-found', '`--semantics-old-color` was removed after 0.1.0. Use `--semantics-content-color`.'],
		]);
	});

	it('names a successor only while it exists, and every successor in the history does', async () => {
		const data = { ...real, removedTokens: { '--semantics-old-color': { last: '0.1.0', use: '--semantics-older-color' } } };
		const { findings } = await createLinter(data).lintSource('.a { color: var(--semantics-old-color); }', 'a.css');
		assert.deepEqual(findings.map(({ message, fix }) => [message, fix]), [['`--semantics-old-color` was removed after 0.1.0.', undefined]]);
		const stale = Object.entries(real.removedTokens).filter(([, { use }]) => use && !real.tokens.includes(use));
		assert.deepEqual(stale, []);
	});

	it('knows a token from before the history was kept, with the name it has now', async () => {
		assert.deepEqual(await findingsIn('.a { color: var(--semantics-surfaces-background-color); }', 'a.css'), [
			['token-not-found', '`--semantics-surfaces-background-color` was removed after 0.8.53. Use `--semantics-surfaces-base-background-color`.'],
		]);
	});

	it('names the endings of a token whose name stops short', async () => {
		assert.deepEqual(await findingsIn('.a { font: var(--primitives-font-body-sm-regular); }', 'a.css'), [
			['token-not-found', 'There is no token `--primitives-font-body-sm-regular` in this version. The tokens with this name end in `-flat`, `-loose`, `-snug` or `-tight`.'],
		]);
		assert.deepEqual(await findingsIn('.a { font-family: var(--primitives-font-family-mono); }', 'a.css'), [
			['token-not-found', 'There is no token `--primitives-font-family-mono` in this version. The closest is `--primitives-font-family-monospace`.'],
		]);
		assert.deepEqual(await findingsIn('.a { width: var(--primitives-area-16); }', 'a.css'), [
			['token-not-found', 'There is no token `--primitives-area-16` in this version.'],
		]);
		assert.deepEqual(await findingsIn('.a { color: var(--semantics); }', 'a.css'), []);
		assert.match((await findingsIn('.a { color: var(--semantics-buttons); }', 'a.css'))[0][1], /in this version\.$/);
	});

	it('accepts a real token, also with a fallback, and leaves a name built at runtime alone', async () => {
		assert.deepEqual(await rulesIn('.a { color: var(--semantics-content-color, red); gap: var( --primitives-space-8 ); }', 'a.css'), []);
		assert.deepEqual(await rulesIn('.a { color: var(--primitives-color-#{$name}); }', 'a.scss'), []);
		assert.deepEqual(await rulesIn('const a = { color: `var(--primitives-color-${name})` };', 'a.tsx'), []);
	});

	it('reads a token wherever the file names it, in a style element, attribute or object', async () => {
		assert.deepEqual(await rulesIn('<html><head><style>.a { color: var(--semantics-nope) }</style></head></html>', 'a.html'), ['token-not-found']);
		assert.deepEqual(await rulesIn('<nldd-text text="a" style="color: var(--semantics-nope)"></nldd-text>', 'a.html'), ['token-not-found']);
		assert.deepEqual(await rulesIn('export const A = () => <div style={{ color: "var(--semantics-nope)" }} />;', 'a.tsx'), ['token-not-found']);
	});

	it('takes a token the file or the project declares as its own', async () => {
		assert.deepEqual(await rulesIn(':root { --semantics-brand-color: red; }\n.a { color: var(--semantics-brand-color); }', 'a.css'), []);
		const linter = createLinter(real, { projectTokens: ['--semantics-brand-color'] });
		assert.deepEqual(await rulesIn('.a { color: var(--semantics-brand-color); }', 'a.css', linter), []);
	});

	it('skips a comment, also a line comment in Sass, but not a url in a page', async () => {
		assert.deepEqual(await rulesIn('/* var(--semantics-nope) */\n// var(--semantics-nope)\n.a {}', 'a.scss'), []);
		assert.deepEqual(await rulesIn('<a href=//example.com>a</a><nldd-text text="a" style="color: var(--semantics-nope)"></nldd-text>', 'a.html'), ['token-not-found']);
	});

	it('reports an internal variable of a component that the app sets, and not one of its own', async () => {
		assert.deepEqual(await findingsIn('nldd-button { --_button-gap: 0; }', 'a.css'), [
			['local-variable-no-override', '`--_button-gap` is internal to nldd-button, so setting it is not supported.'],
		]);
		assert.deepEqual(await rulesIn('.card { --_card-list-gap: 0; --_gap: 0; }', 'a.css'), ['local-variable-no-override']);
		assert.deepEqual(await rulesIn('.panel { --_panel-gap: 0; gap: var(--_panel-gap); }', 'a.css'), []);
	});

	it('knows a context variable a component documents, and calls the wiring between components internal', async () => {
		assert.deepEqual(await rulesIn('.a { position: sticky; top: var(--context-inset-top); max-height: var(--context-scroller-height, 100dvh); }', 'a.css'), []);
		assert.deepEqual(await rulesIn('nldd-shell { --context-scroll-mode: nested; }', 'a.css'), []);
		assert.deepEqual(await findingsIn('.a { display: var(--context-back-button-display); }', 'a.css'), [
			['internal-context-no-use', '`--context-back-button-display` is wiring between design system components, so reading it is not supported.'],
		]);
		assert.deepEqual(await findingsIn('.a { --context-back-button-display: none; display: var(--context-back-button-display); }', 'a.css'), [
			['internal-context-no-use', '`--context-back-button-display` is wiring between design system components, so setting it is not supported.'],
		]);
		assert.deepEqual(await rulesIn('.a { color: var(--context-nope); }', 'a.css'), ['token-not-found']);
	});

	it('knows the context variables an app sets on a component, as the tooltip and the image document them', async () => {
		assert.deepEqual(await rulesIn('.swatch { --context-tooltip-pointer-events: none; }', 'a.css'), []);
		assert.deepEqual(await rulesIn('.media nldd-image { --context-image-height: 100%; }', 'a.css'), []);
	});

	it('keeps naming a removed context variable as removed, with its successor, and never as wiring', async () => {
		assert.deepEqual(real.internalContext.filter((name) => real.removedTokens[name]), []);
		assert.deepEqual(await findingsIn('.a { color: var(--context-parent-background-color); }', 'a.css'), [
			['token-not-found', `\`--context-parent-background-color\` was removed after ${real.removedTokens['--context-parent-background-color'].last}. Use \`--context-background-color\`.`],
		]);
	});

	it('names no successor for a removed text color that only a surface color replaced', async () => {
		const { findings } = await createLinter(real).lintSource('.a { color: var(--semantics-buttons-inherit-filled-content-color); }', 'a.css');
		assert.deepEqual(findings.map(({ message, fix }) => [message, fix]), [['`--semantics-buttons-inherit-filled-content-color` was removed after 0.22.0.', undefined]]);
	});

	it('reports a surface that sets one link color without the other two', async () => {
		assert.deepEqual(await findingsIn('.panel { --context-link-color: white; }', 'a.css'), [
			['link-context-needs-states', 'Set `--context-link-is-hovered-color` and `--context-link-is-active-color` here too, or a link on this surface turns back to the default color.'],
		]);
		const all = '--context-link-color: white; --context-link-is-hovered-color: white; --context-link-is-active-color: white;';
		assert.deepEqual(await rulesIn(`.panel { ${all} }`, 'a.css'), []);
		assert.deepEqual(await rulesIn(`.a { ${all} }\n.b { --context-link-is-hovered-color: white; }`, 'a.css'), ['link-context-needs-states']);
		assert.deepEqual(await rulesIn('<div style="--context-link-color: white"><nldd-link href="/">a</nldd-link></div>', 'a.html'), ['link-context-needs-states']);
		assert.deepEqual(await rulesIn(`<div style="${all}"><nldd-link href="/">a</nldd-link></div>`, 'a.html'), []);
	});

	it('leaves the CSS of the system alone, in a bundle or a page', async () => {
		assert.deepEqual(await rulesIn('nldd-rich-text[spacing=flat]{--_rich-text-spacing:var(--primitives-space-0)}', 'index.css'), []);
	});

	it('honors a suppression', async () => {
		const source = '.a {\n\t/* nldd-lint-disable-next-line token-not-found -- set by our own script */\n\tcolor: var(--semantics-nope);\n}';
		assert.deepEqual(await rulesIn(source, 'a.css'), []);
	});

	it('flattens nesting the way a bundler does, and leaves out what a bundler adds', () => {
		const source = 'a { color: red; &:hover { color: blue } @media (min-width: 40rem) { gap: 0 } } @supports (x: y) { b { -webkit-x: 1; z: 2 } }';
		assert.deepEqual(
			Object.fromEntries([...cssRules(source)].map(([key, names]) => [key, [...names]])),
			{ '|a': ['color'], '|a:hover': ['color'], '@media(width>=40rem)|a': ['gap'], '|b': ['z'] },
		);
	});

	it('knows the system by what each rule selects and sets, not by its values', () => {
		const system = { '|nldd-x': ['color', 'gap'], '|@keyframes nldd-y': ['@keyframes'] };
		assert.equal(isDesignSystemCss('nldd-x{color:#000}', system), true);
		assert.equal(isDesignSystemCss('nldd-x { color: red; margin: 0 }', system), false);
		assert.equal(isDesignSystemCss('nldd-x {}', system), false);
		assert.equal(isDesignSystemCss('@keyframes nldd-y{to{opacity:1}}', system), true);
		assert.equal(isDesignSystemCss(':root{--lightningcss-light:initial}', system), true);
	});

	it('leaves a bundled system stylesheet alone in pure, and reports one with CSS of the app', async () => {
		const pureRules = async (source, file) => (await rulesIn(source, file, pure)).filter((rule) => rule === 'stylesheet-no-own');
		assert.deepEqual(await pureRules('nldd-rich-text[spacing=flat]{--_rich-text-spacing:var(--primitives-space-0)}@keyframes nldd-fouc-reveal{to{opacity:1}}', 'index.css'), []);
		assert.deepEqual(await pureRules('nldd-rich-text[spacing=flat]{--_rich-text-spacing:var(--primitives-space-0)}.app{padding:4px}', 'index.css'), ['stylesheet-no-own']);
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'assets'));
		writeFileSync(join(root, 'assets/system.css'), 'body:has(:not(:defined)){opacity:0}');
		writeFileSync(join(root, 'assets/app.css'), '.app{padding:4px}');
		mkdirSync(join(root, 'about'));
		const page = '<html><head><link rel="stylesheet" href="/assets/system.css"><link rel="stylesheet" href="../assets/app.css"></head></html>';
		const { findings } = await pure.lintSource(page, join(root, 'about/index.html'));
		assert.deepEqual(findings.filter(({ rule }) => rule === 'stylesheet-no-own').map(({ column }) => column), [62]);
	});
});

describe('markup the linter cannot read', () => {
	const linter = createLinter(loadData());
	const rulesIn = async (source, file) => (await linter.lintSource(source, file)).findings.map(({ rule }) => rule);

	it('says so for a file type without a parser', async () => {
		assert.deepEqual(await rulesIn('<script>let a;</script>\n<nldd-button text="a" foo="b"></nldd-button>', 'a.svelte'), ['file-not-read']);
		assert.deepEqual(await rulesIn('// <nldd-button>\nexport const a = 1;', 'c.js'), []);
	});

	it('reads markup in the plain strings of a script, with a hole as a bound value', async () => {
		assert.deepEqual(await rulesIn('export const t = `<nldd-button text="a" foo="b"></nldd-button>`;', 'b.mjs'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn("const a = '<nldd-button text=\"a\" foo=\"b\"></nldd-button>';\nconst b = (c: number) => c;", 'b.js'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn('const t = (size) => `<nldd-title size="${size}" heading-level="2" text="a"></nldd-title>`;', 'c.js'), []);
		assert.deepEqual(await rulesIn("const open = '<nldd-list>';\nconst close = '</nldd-list>';", 'd.js'), []);
		assert.deepEqual(await rulesIn("expect(html).toMatch('<nldd-buton[^>]*>');", 'e.js'), []);
	});

	it('knows a regular expression from a string, so a quote or a backtick in one opens nothing', async () => {
		const title = (size) => `<nldd-title size="${size}" heading-level="2" text="Dossier D-318"></nldd-title>`;
		const real = createLinter(loadData());
		for (const before of ['const a = s.replace(/`/g, "");', "if (x) /[/'\"]/.test(a);", 'const half = a / b; // `', 'return /`/;']) {
			// Written with double quotes around it, a fix that took code for a string would break the file.
			const source = (size) => `${before}\nconst c = '${title(size)}';\nconst d = \`${title(size)}\`;\n`;
			const { findings } = await real.lintSource(source('2'), 'a.js');
			assert.equal(applyFixes(source('2'), findings).source, source('display-2'), before);
		}
	});

	it('says it did not read a script with JSX that does not parse', async () => {
		assert.deepEqual(await rulesIn('export const A = () => <nldd-card><b></nldd-card>;', 'a.js'), ['file-not-read']);
		assert.deepEqual(await rulesIn('// <nldd-card>\nconst r = /<nldd-card>/;\nconst n = 1;', 'a.js'), []);
	});

	it('gives what no release before reported as a warning, unless the project set the level itself', async () => {
		const real = loadData();
		const levels = async (source, name, severities) => (await createLinter(real, { severities }).lintSource(source, name)).findings.filter(({ rule }) => rule === 'unknown-element' || rule === 'class-no-own').map(({ severity }) => severity);
		const wrong = '<nldd-buton></nldd-buton>';
		assert.deepEqual(await levels(`export const A = () => <div>{items?.map((item) => ${wrong})}{(show && ${wrong}) as Node}{${wrong}}</div>;`, 'a.tsx'), ['warn', 'warn', 'error']);
		assert.deepEqual(await levels(`export const A = () => <div>{items.map((item) => ${wrong})}</div>;`, 'a.tsx'), ['error']);
		assert.deepEqual(await levels(`a = '${wrong}'\n`, 'a.py'), ['warn']);
		const own = resolveSeverities(real, { 'unknown-element': 'error' });
		assert.deepEqual(await levels(`export const A = () => <div>{items?.map((item) => ${wrong})}</div>;`, 'a.tsx', own), ['error']);
		assert.deepEqual(await levels(`a = '${wrong}'\n`, 'a.py', own), ['error']);
		const styled = '<nldd-button text="a" class="mt-4"></nldd-button>';
		assert.deepEqual(await levels(`a = '${styled}'\n`, 'a.py', resolveSeverities(real, {}, { optIn: ['pure'] })), ['warn']);
		assert.deepEqual(await levels(styled, 'a.html', resolveSeverities(real, {}, { optIn: ['pure'] })), ['error']);
		assert.deepEqual(await levels(`a = '${styled}'\n`, 'a.py', resolveSeverities(real, { pure: 'error' })), ['error']);
	});

	it('reads a quote behind a backslash in a string as the quote it is', async () => {
		assert.deepEqual(await rulesIn('const a = "<nldd-button text=\\"a\\" foo=\\"b\\"></nldd-button>";', 'a.js'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn('const a = "<nldd-button text=\\"a\\" size=\\"md\\"></nldd-button>";', 'a.js'), []);
	});

	it('has no parser for a type it lists as not read', () => {
		assert.deepEqual(UNREAD_EXTENSIONS.filter((extension) => readerOf(`a${extension}`) !== 'none'), []);
	});

	it('reads Astro, and reports only what is certain there', async () => {
		const page = (markup) => `---\nimport Layout from './Layout.astro';\n---\n<Layout>\n${markup}\n</Layout>`;
		assert.deepEqual(await rulesIn(page('<nldd-button text="a" foo="b"></nldd-button>'), 'a.astro'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn(page('{items.map((item) => <nldd-button foo={item} />)}'), 'a.astro'), ['unknown-attribute', 'button-needs-name']);
		assert.deepEqual(await rulesIn(page('<nldd-button {...rest} /><nldd-button {text} /><nldd-button text={a} />'), 'a.astro'), []);
		assert.deepEqual(await rulesIn(page('<nldd-text>{body}</nldd-text><nldd-text set:html={body} />'), 'a.astro'), []);
		assert.deepEqual(await rulesIn(page('<nldd-text>los</nldd-text>'), 'a.astro'), ['text-needs-element']);
		assert.deepEqual(await rulesIn(page("<nldd-text>{'los'}</nldd-text>"), 'a.astro'), ['text-needs-element']);
		const suppressed = "{/* nldd-lint-disable-next-line unknown-element -- it's a demo */}\n<nldd-gone></nldd-gone>";
		assert.deepEqual(await rulesIn(page(suppressed), 'a.astro'), []);
		assert.deepEqual(await rulesIn('---\nconst t = "<nldd-gone>";\n---\n<p is:raw><nldd-gone></nldd-gone></p>', 'a.astro'), []);
	});

	it('reads a Go template and Lit in a JavaScript file', async () => {
		assert.deepEqual(await rulesIn('{{define "x"}}<nldd-button text="a" foo="b"></nldd-button>{{end}}', 'a.tmpl'), ['unknown-attribute']);
		assert.deepEqual(await rulesIn('html`<nldd-button text="a" foo="b"></nldd-button>`;', 'a.js'), ['unknown-attribute']);
	});

	it('reads JSX in a JavaScript file', async () => {
		assert.deepEqual(await rulesIn('export const A = () => <nldd-button text="a" foo="b" />;', 'a.js'), ['unknown-attribute']);
	});

	it('does not count what a markup parser skips on purpose', async () => {
		assert.deepEqual(await rulesIn('<html><body><template><nldd-list-item></nldd-list-item></template></body></html>', 'a.html'), []);
		assert.deepEqual(await rulesIn('{# <nldd-tab-bar></nldd-tab-bar> #}', 'a.html.j2'), []);
	});
});

describe('nldd command, for CSS', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const run = (root, ...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });

	it('reads a stylesheet that names a token, and knows the tokens the project declares elsewhere', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		writeFileSync(join(root, 'theme.css'), ':root { --semantics-brand-color: red; }\n');
		writeFileSync(join(root, 'app.css'), '.a { color: var(--semantics-brand-color); background: var(--semantics-nope); }\n');
		writeFileSync(join(root, 'plain.css'), '.b { color: red; }\n');
		const result = run(root, 'lint');
		assert.match(result.stdout, /app\.css:1:59 {2}warn {2}token-not-found/);
		assert.doesNotMatch(result.stdout, /no token `--semantics-brand-color`/);
		// The stylesheets that name no token are not read, and not counted.
		assert.match(result.stdout, /in 1 file /);
	});
});

describe('translation keys', () => {
	const real = loadData();
	const linter = createLinter(real);
	const findingsIn = async (source, file) =>
		(await linter.lintSource(source, file)).findings.filter(({ rule }) => rule === 'translation-key-not-found').map(({ message }) => message);
	const button = (translations) => `<nldd-button text="Opslaan" translations='${JSON.stringify(translations)}'></nldd-button>`;

	it('accepts the keys the element reads', async () => {
		assert.deepEqual(await findingsIn(button({ 'components.button.link-hint-download-lowercase-label': 'downloads file' }), 'a.html'), []);
	});

	it('names a key the element does not have, and the component that has it', async () => {
		assert.deepEqual(await findingsIn(button({ 'components.button.nope': 'x' }), 'a.html'), ['nldd-button has no translation key `components.button.nope`.']);
		assert.deepEqual(await findingsIn(button({ 'components.split-button.show-options-action': 'x' }), 'a.html'), [
			'`components.split-button.show-options-action` belongs to nldd-split-button, so nldd-button does not read it.',
		]);
	});

	it('names the key that replaced a removed one', async () => {
		const html = `<nldd-split-button text="Opslaan" translations='{"components.split-button.menu-action":"More options"}'></nldd-split-button>`;
		assert.deepEqual(await findingsIn(html, 'a.html'), [
			'`components.split-button.menu-action` was removed after 0.15.0. Use `components.split-button.show-options-action`.',
		]);
	});

	it('reads an object literal in JSX, and leaves a filled-in object or key alone', async () => {
		const jsx = (value) => `export const A = () => <nldd-button text="Opslaan" translations={${value}} />;`;
		assert.deepEqual(await findingsIn(jsx("{ 'components.button.nope': label }"), 'a.tsx'), ['nldd-button has no translation key `components.button.nope`.']);
		assert.deepEqual(await findingsIn(jsx('{ [key]: "x" }'), 'a.tsx'), []);
		assert.deepEqual(await findingsIn(jsx('mine'), 'a.tsx'), []);
	});

	it('leaves a template value alone', async () => {
		assert.deepEqual(await findingsIn('<nldd-button text="Opslaan" translations="{{ t }}"></nldd-button>', 'a.html'), []);
		assert.deepEqual(await findingsIn('<nldd-button text="Opslaan" translations="{t}"></nldd-button>', 'a.svelte.html'), []);
	});
});

describe('attributes a component reads at any depth', () => {
	const linter = createLinter(loadData());
	const unknown = async (source) =>
		(await linter.lintSource(source, 'a.html')).findings.filter(({ rule }) => rule === 'unknown-attribute' || rule === 'invalid-value').map(({ rule, message }) => [rule, message]);
	const page = (body) => `<!doctype html><html><head><title>A</title></head><body>${body}</body></html>`;

	it('accepts sidebar-section-only anywhere inside the section', async () => {
		assert.deepEqual(await unknown(page('<nldd-sidebar-section><nldd-toolbar><nldd-toolbar-item slot="end" sidebar-section-only="collapsed"></nldd-toolbar-item></nldd-toolbar></nldd-sidebar-section>')), []);
	});

	it('reports it outside a section, and a value it does not know', async () => {
		assert.deepEqual(await unknown(page('<nldd-button text="Filters" sidebar-section-only="collapsed"></nldd-button>')), [
			['unknown-attribute', 'nldd-button has no attribute `sidebar-section-only`.'],
		]);
		assert.deepEqual(await unknown(page('<nldd-sidebar-section><nldd-button text="Filters" sidebar-section-only="open"></nldd-button></nldd-sidebar-section>')), [
			['invalid-value', '`sidebar-section-only="open"` is not valid on nldd-button: use collapsed, expanded.'],
		]);
	});

	it('accepts an attribute an editor reads on any element, and checks no value of it', async () => {
		assert.deepEqual(await unknown(page('<nldd-toolbar rich-text-editor-for="notities" accessible-label="Opmaak"><nldd-toolbar-item slot="start" label="Vet"><nldd-toggle-button rich-text-editor-command="bold" text="Vet"></nldd-toggle-button></nldd-toolbar-item></nldd-toolbar><nldd-rich-text-editor id="notities"></nldd-rich-text-editor>')), []);
	});

	it('cannot tell in a fragment, whose section may be in another file', async () => {
		assert.deepEqual(await linter.lintSource('<nldd-button text="Filters" sidebar-section-only="collapsed"></nldd-button>', 'a.html').then(({ findings }) => findings.filter(({ rule }) => rule === 'unknown-attribute')), []);
	});
});

describe('renamed events', () => {
	const real = loadData();
	const linter = createLinter(real);
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const messagesIn = async (source, file) =>
		(await linter.lintSource(source, file)).findings.filter(({ rule }) => rule === 'event-renamed').map(({ message }) => message);
	const renamed = '`tabchange` was renamed to `tab-change` after 0.21.1, so a listener on the old name is never called.';

	it('names the new event wherever an app listens to the old one', async () => {
		for (const [source, file] of [
			['bar.addEventListener("tabchange", show);', 'a.js'],
			["bar.removeEventListener('tabchange', show);", 'a.js'],
			['<nldd-tab-bar id="b"></nldd-tab-bar><script>b.addEventListener(`tabchange`, show);</script>', 'a.html'],
			['<template><nldd-tab-bar @tabchange="show" /></template>', 'a.vue'],
			['<template><nldd-tab-bar v-on:tabchange="show" /></template>', 'a.vue'],
			['<nldd-tab-bar (tabchange)="show($event)"></nldd-tab-bar>', 'a.component.html'],
			['<nldd-tab-bar hx-on::tabchange="show()"></nldd-tab-bar>', 'a.html'],
			['export const A = () => { useEffect(() => bar.addEventListener("tabchange", show)); return <nldd-tab-bar />; };', 'a.tsx'],
		]) {
			assert.deepEqual(await messagesIn(source, file), [renamed], `${file}: ${source}`);
		}
	});

	it('reports an emitter listener on an old name without a fix, since the name may be of another library', async () => {
		const [finding] = (await linter.lintSource('bus.on("tabchange", show);', 'a.js')).findings.filter(({ rule }) => rule === 'event-renamed');
		assert.equal(finding.message, renamed);
		assert.equal(finding.fix, undefined);
	});

	it('finds the old name in a function of the app that is about events, such as a hook', async () => {
		const find = async (source) => (await linter.lintSource(source, 'a.tsx')).findings.filter(({ rule }) => rule === 'event-renamed');
		const [plain] = await find("useNlddEvent(ref, 'tabchange', show);");
		assert.equal(plain.message, renamed);
		assert.equal((await find('useEventListener(board, "nldd-move", onMove);')).length, 1);
		assert.equal((await find("listen('nldd-close', hide);")).length, 1);
	});

	it('gives no fix for a name in a function of the app, also not one with nldd-', async () => {
		// The name of a function does not say which way the name goes: it may be sent
		// on a bus of the app's own, and a fix on one end would break the other.
		for (const source of ["useNlddEvent(ref, 'tabchange', show);", 'useEventListener(board, "nldd-move", onMove);', "onEvent('nldd-close', hide);"]) {
			const [finding] = (await linter.lintSource(source, 'a.ts')).findings.filter(({ rule }) => rule === 'event-renamed');
			assert.ok(finding, source);
			assert.equal(finding.fix, undefined, source);
		}
	});

	it('splits the parameters of a function at its commas, also after a default that is a function', () => {
		assert.deepEqual(splitTop('done = () => {}, type: Map<string, number>, [a, b] = []'), ['done = () => {}', 'type: Map<string, number>', '[a, b] = []']);
	});

	it('counts a function only where every use of the name is known', () => {
		const counts = (use, parameters = 'el, type') => listenerFunctions([{ source: `function useEvent(${parameters}) {\n  el.addEventListener(type, show);\n  ${use}\n}\n` }]).has('useEvent');
		for (const use of [
			'',
			'el?.removeEventListener(type as keyof HTMLElementEventMap, show);',
			'useEffect(() => {}, [el, type]);',
			'if (saved.type === type) return;',
			'if (type !== undefined && el) show();',
			"// type is the event, and this } isn't code",
		]) assert.equal(counts(use), true, use);
		for (const use of [
			'bus.emit(`list:${type}`);',
			'const payload = { type }; bus.emit(payload);',
			'const name = type; bus.emit(name);',
			"if (type === 'tabchange') prepare(el);",
			"if ('tabchange' === type) prepare(el);",
			'if (type === TAB_CHANGE) prepare(el);',
			'if (type === Events.TabChange) prepare(el);',
			"switch (type) { case 'tabchange': prepare(el); }",
			"if (['tabchange'].includes(type)) prepare(el);",
			'const label = labels[type];',
			'const items = useMemo(() => [type], []);',
			"el.addEventListener('click', type);",
			'el.addEventListener(`x-${type}`, show);',
			'return type;',
			'// }\n  bus.emit(type);',
			"/* it's } */ bus.emit(type);",
			'const end = /}/; bus.emit(type);',
			"const quote = /[/']/; bus.emit(type); // it's",
			'bus.emit(`a//${type}`);',
		]) assert.equal(counts(use), false, use);
		assert.equal(counts('', 'el, type, label = type'), false, 'a default of another parameter');
	});

	it('renames the name in a hook of the project that only listens with it', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-hook-'));
		mkdirSync(join(root, 'src'));
		const hook = [
			'export function useNlddEvent(ref: RefObject<HTMLElement>, type: string, handler: (event: Event) => void): void {',
			'  const saved = useRef(handler);',
			'  useEffect(() => {',
			'    const el = ref.current;',
			'    if (!el || saved.type === type) return;',
			'    el.addEventListener(type, handler);',
			'    return () => el.removeEventListener(type, handler);',
			'  }, [ref, type]);',
			'}',
			'',
		].join('\n');
		// A function that listens and also tracks the name: renaming one end could break the other.
		const bus = 'export function useBusEvent(name: string, payload: unknown) {\n  window.addEventListener(name, log);\n  track(name, payload);\n}\n'
			// The same, with the name in an object or an array the call gets.
			+ 'export function useObjectEvent(name: string) {\n  window.addEventListener(name, log);\n  analytics.track({ name });\n}\n'
			+ 'export function useArrayEvent(name: string) {\n  window.addEventListener(name, log);\n  bus.emit([name, 1]);\n}\n';
		writeFileSync(join(root, 'src/events.ts'), hook);
		writeFileSync(join(root, 'src/bus.ts'), bus);
		writeFileSync(join(root, 'src/method.tsx'), "bus.useNlddEvent(scope, 'tabchange', show);\nthis.bus?.useNlddEvent(scope, 'tabchange', show);\n");
		writeFileSync(join(root, 'src/Tabs.tsx'), "export const Tabs = () => {\n  useNlddEvent(ref, 'tabchange', show);\n  useBusEvent('tabchange', 1);\n  useObjectEvent('tabchange');\n  useArrayEvent('tabchange');\n  return <nldd-tab-bar ref={ref} />;\n};\n");
		spawnSync(process.execPath, [fileURLToPath(new URL('./cli.js', import.meta.url)), 'lint', '--fix', 'src'], { cwd: root, encoding: 'utf8' });
		const fixed = readFileSync(join(root, 'src/Tabs.tsx'), 'utf8');
		assert.match(fixed, /useNlddEvent\(ref, 'tab-change', show\)/);
		assert.doesNotMatch(readFileSync(join(root, 'src/method.tsx'), 'utf8'), /tab-change/, 'a method of something else is not that hook');
		assert.match(fixed, /useBusEvent\('tabchange', 1\)/, 'a function that also tracks the name keeps it');
		assert.match(fixed, /useObjectEvent\('tabchange'\);\n\s*useArrayEvent\('tabchange'\)/, 'also when it passes the name on in an object or an array');
	});

	it('leaves a function that sends, logs or builds the name, and one that is not about events, alone', async () => {
		const source = [
			"el.dispatchEvent(new CustomEvent('nldd-move'));",
			"fireEvent(el, new CustomEvent('tabchange'));",
			"trackEvent('nldd-move');",
			"emitEvent('nldd-move', detail);",
			"logEvent('tabchange');",
			"sendEvent(channel, 'nldd-close');",
			"const event = createEvent('nldd-move');",
			"track('tabchange');",
			"const label = t('nldd-close');",
		].join('\n');
		assert.deepEqual(await messagesIn(source, 'a.ts'), []);
	});

	it('takes an arrow function with a parameter of that name for no Angular binding', async () => {
		assert.deepEqual(await messagesIn('const c = (tabchange) => d;\nconst e = x && (tabchange) => f;', 'a.ts'), []);
	});

	it('finds the old name with nldd-, and leaves the plain name it became alone', async () => {
		const source = 'note.addEventListener("close", hide);\nfield.addEventListener("complete", send);\nnote.addEventListener("nldd-close", hide);';
		assert.deepEqual(await messagesIn(source, 'a.js'), ['`nldd-close` was renamed to `close` after 0.21.1, so a listener on the old name is never called.']);
	});

	it('leaves the new name, a longer name, a variable and a comment alone', async () => {
		const source = 'bar.addEventListener("tab-change", show);\nbar.addEventListener("tabchanged", show);\nconst tabchange = 1;\n// bar.addEventListener("tabchange", show);';
		assert.deepEqual(await messagesIn(source, 'a.js'), []);
	});

	it('renames the event with --fix, and reads a .ts file of a scan only for its events', () => {
		const root = mkdtempSync(join(tmpdir(), 'nldd-lint-'));
		mkdirSync(join(root, 'src'));
		writeFileSync(join(root, 'src/tabs.ts'), 'bar.addEventListener("nldd-text-editor-state", sync);\nconst el = html`<nldd-button></nldd-button>`;\n');
		writeFileSync(join(root, 'src/A.vue'), '<template><nldd-kanban @nldd-move-denied="deny" /></template>\n');
		const before = spawnSync(process.execPath, [cli, 'lint', '--format', 'json'], { cwd: root, encoding: 'utf8' });
		const rules = JSON.parse(before.stdout).findings.map((finding) => finding.rule);
		assert.ok(rules.includes('event-renamed'), before.stdout);
		// The Lit template in the .ts file is not read in a scan, so the button without a name says nothing.
		assert.ok(!rules.includes('button-needs-name'), before.stdout);
		spawnSync(process.execPath, [cli, 'lint', '--fix'], { cwd: root, encoding: 'utf8' });
		assert.equal(readFileSync(join(root, 'src/tabs.ts'), 'utf8'), 'bar.addEventListener("state-change", sync);\nconst el = html`<nldd-button></nldd-button>`;\n');
		assert.equal(readFileSync(join(root, 'src/A.vue'), 'utf8'), '<template><nldd-kanban @move-denied="deny" /></template>\n');
	});

	it('has a successor for each removed event that the components still fire', () => {
		for (const [name, { use }] of Object.entries(real.removedEvents)) {
			if (use) assert.ok(real.events.includes(use), `${name} → ${use}`);
		}
		assert.equal(real.removedEvents.tabchange?.use, 'tab-change');
	});
});

describe('the commands that open a browser, before they open one', () => {
	const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
	const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

	it('takes no flag with --url that writes a file or accepts a finding', () => {
		for (const flag of ['--fix', '--update-baseline', '--tighten-baseline', '--stdin']) {
			const result = run('lint', '--url', 'http://localhost:1', flag);
			assert.equal(result.status, 2, flag);
			assert.match(result.stderr, new RegExp(`--url reads a running page, so it takes no ${flag}\\.`), flag);
		}
	});

	it('asks for an address with --url, and a whole number with --max', () => {
		assert.match(run('lint', '--url', 'localhost:5173').stderr, /--url takes an address that starts with http:\/\/ or https:\/\//);
		assert.match(run('lint', '--url', 'http://localhost:1', '--max', '0').stderr, /--max takes a whole number above 0/);
	});

	it('asks compare for two versions and a place for the images', () => {
		assert.match(run('compare', 'dist').stderr, /nldd compare takes two versions/);
		assert.match(run('compare', 'old', 'new').stderr, /it takes --out <directory>/);
		assert.equal(run('compare', 'old', 'new').status, 2);
	});
});

describe('a color that content of the design system no longer takes', () => {
	const linter = createLinter(loadData());
	const rulesIn = async (source, file) => (await linter.lintSource(source, file)).findings.filter(({ severity }) => severity !== 'hint').map(({ rule }) => rule);
	const view = (inner) => `export const A = ({ rest, color }) => <>${inner}</>;`;

	it('is found where an element of the app sets `color` around an icon or a text', async () => {
		assert.deepEqual(await rulesIn(view('<div style={{ color: "white", background: "black" }}><nldd-icon icon="info" /></div>'), 'a.tsx'), ['style-color-needs-context']);
		assert.deepEqual(await rulesIn('<div style="color: white"><span><nldd-container><nldd-text text="Dakisolatie"></nldd-text></nldd-container></span></div>', 'a.html'), ['style-color-needs-context']);
		assert.deepEqual(await rulesIn('<div style="color: inherit !important"><nldd-icon icon="info"></nldd-icon></div>', 'a.html'), []);
	});

	it('is none where the context is set too, or nothing inside reads it', async () => {
		for (const inner of [
			'<div style={{ color: "white", "--context-content-color": "white" }}><nldd-icon icon="info" /></div>',
			'<span style={{ color: "red" }}>Dakisolatie</span>',
			'<div style={{ color: "red" }}><nldd-icon icon="info" color="critical" /></div>',
			'<div style={{ color: "red" }}><nldd-card><nldd-text text="Dakisolatie" /></nldd-card></div>',
			'<div style={{ backgroundColor: "red" }}><nldd-icon icon="info" /></div>',
			'<div style={{ color: "inherit" }}><nldd-icon icon="info" /></div>',
			'<div style={{ color: "var(--context-content-color)" }}><nldd-icon icon="info" /></div>',
			'<div style={{ color: "currentColor" }}><nldd-icon icon="info" /></div>',
		]) assert.deepEqual(await rulesIn(view(inner), 'a.tsx'), [], inner);
	});

	it('says nothing where a spread or a binding hides what the style sets', async () => {
		assert.deepEqual(await rulesIn(view('<div style={{ color: "red", ...rest }}><nldd-icon icon="info" /></div>'), 'a.tsx'), []);
		assert.deepEqual(await rulesIn('<template><div :style="{ color }"><nldd-icon icon="info" /></div></template>', 'a.vue'), []);
	});
});

describe('a link token set on an element', () => {
	const linter = createLinter(loadData());
	const lines = async (source, file) => (await linter.lintSource(source, file)).findings.filter(({ rule }) => rule === 'link-color-no-effect').map(({ line }) => line);

	it('colors no link, in a style and in a rule on a component', async () => {
		assert.deepEqual(await lines('export const A = ({ color }) => <nldd-link href="/x" text="Dossier D-318" style={{ "--semantics-links-color": color }} />;', 'a.tsx'), [1]);
		assert.deepEqual(await lines('.matrix nldd-link { --semantics-links-is-hovered-color: green; }\n', 'a.css'), [1]);
	});

	it('says nothing about a script that sets it: that can be on the root', async () => {
		assert.deepEqual(await lines("document.documentElement.style.setProperty('--semantics-links-color', '#154273');", 'a.js'), []);
		assert.deepEqual(await lines('export const A = () => <button onClick={() => root.style.setProperty("--semantics-links-color", "#154273")}>Thema</button>;', 'a.tsx'), []);
	});

	it('is fine on the root, and is left alone on a class, which may be a theme there', async () => {
		assert.deepEqual(await lines(':root { --semantics-links-color: #154273; }\n.theme-oranje { --semantics-links-color: #e17000; }\nhtml[data-theme] nldd-link { --semantics-links-color: red; }\n', 'a.css'), []);
		assert.deepEqual(await lines('<html lang="nl" style="--semantics-links-color: #154273"><body style="--semantics-links-color: red"></body></html>\n', 'a.html'), [1], 'only the one on the body');
	});
});

describe('the built-in rules', () => {
	it('each say what an upgrade brings: a rule about what exists, or the last release without it', async () => {
		const { BUILT_IN_RULES } = await import('./rule-data.js');
		const version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
		for (const [id, rule] of Object.entries(BUILT_IN_RULES)) {
			assert.ok(rule.group === 'api' || /^\d+\.\d+\.\d+$/.test(rule.after ?? ''), `${id} has group 'api' or an after`);
			if (rule.after) assert.ok(rule.after <= version || rule.after.split('.').map(Number) <= version.split('.').map(Number), `${id}: after ${rule.after} is no later than ${version}`);
		}
	});
});
