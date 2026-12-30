/**
 * The commands that open a browser, on small sites this test builds itself.
 * Not part of `test:scripts`: they need Chromium, which the job that runs the
 * component tests has. Run with `npm run test:lint-browser`.
 */

import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { crc32, deflateSync } from 'node:zlib';
import { mkdirSync, mkdtempSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serveDirectory } from '../browser.js';
import { compareSites } from '../compare.js';
import { lintRendered } from '../rendered.js';
import { loadData, resolveSeverities } from '../rule-data.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const data = loadData();
const severities = resolveSeverities(data);

/** Brings the elements of a page to life, as the bundle of the design system does. */
const REGISTER = "<script>for (const localName of ['nldd-box', 'nldd-button', ...[...document.querySelectorAll('*')].map((element) => element.localName)]) if (localName.includes('-') && !customElements.get(localName)) customElements.define(localName, class extends HTMLElement {});</script>";

/** A site in a temporary directory: a path and its HTML per page. */
function site(pages, { register = REGISTER } = {}) {
	const directory = mkdtempSync(join(tmpdir(), 'nldd-site-'));
	for (const [path, html] of Object.entries(pages)) {
		const target = join(directory, path);
		mkdirSync(target, { recursive: true });
		writeFileSync(join(target, 'index.html'), `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Test</title></head><body>${html}${register}</body></html>`);
	}
	return directory;
}

/** An element that stands in for a component: a box of a size and a color. */
const block = (tag, color, size = 'width:200px;height:60px') => `<${tag} style="display:block;${size};background:${color}"></${tag}>`;

describe('nldd lint --url', () => {
	let server;
	before(async () => {
		server = await serveDirectory(site({
			'': `
				<nldd-text id="filled"></nldd-text>
				<nldd-text><p>Dakisolatie</p></nldd-text>
				<nldd-text id="stateful" style="color: red"><p>Warmtepomp</p></nldd-text>
				<nldd-accordion><nldd-accordion-item id="named"></nldd-accordion-item></nldd-accordion>
				<a href="/tweede/">Tweede</a>
				<style>nldd-text { --_text-color: red; }</style>
				<script>
					// As an expression in a framework fills it in: not in the source.
					document.getElementById('filled').textContent = 'In behandeling';
					// As a framework may set it: a property, and no attribute in the document.
					document.getElementById('named').text = 'Hoe lang duurt het?';
					// As a component keeps its own state: a variable of its own in the style attribute,
					// and an attribute that is not in its API.
					document.getElementById('stateful').style.setProperty('--_text-color', 'blue');
					document.getElementById('stateful').setAttribute('measured', '');
					document.getElementById('stateful').setAttribute('slot', 'internal');
				</script>`,
			tweede: '<nldd-text><p>Goed</p></nldd-text>',
		}));
	});
	after(() => server.close());

	const lint = (options) => lintRendered(data, { root, url: server.origin, config: {}, severities, ...options });
	const rulesOf = (session) => session.results.flatMap(({ findings }) => findings.map(({ rule }) => rule));

	it('finds what a script put on the page, which the source does not show', async () => {
		const session = await lint({});
		assert.deepEqual(rulesOf(session), ['text-needs-element']);
		const [{ filename, source, findings }] = session.results;
		assert.match(filename, /rendered[/\\]index\.html$/);
		// The line is in what the browser built, so a reader sees the element as it is.
		assert.match(source.split('\n')[findings[0].line - 1], /<nldd-text id="filled">/);
		assert.equal(findings[0].fix, undefined);
	});

	it('counts a property a framework set where a rule asks for the attribute', async () => {
		const session = await lint({});
		assert.ok(!rulesOf(session).includes('accordion-item-needs-name'));
	});

	it('leaves the stylesheets of the page alone: those are read from the source', async () => {
		const session = await lint({});
		assert.ok(!rulesOf(session).includes('local-variable-no-override'));
	});

	it('leaves out the variables a component keeps in a style attribute, and keeps the rest of it', async () => {
		const [{ source }] = (await lint({})).results;
		assert.match(source, /<nldd-text id="stateful" style="color: red" measured slot="internal">/);
	});

	it('does not report an attribute or a slot it does not know: a component may have written it', async () => {
		const rules = rulesOf(await lint({}));
		assert.ok(!rules.includes('unknown-attribute'));
		assert.ok(!rules.includes('unknown-slot'));
	});

	it('opens the pages it is given, and with crawl the ones they link to', async () => {
		assert.equal((await lint({})).files, 1);
		assert.equal((await lint({ paths: ['/', '/tweede/'] })).files, 2);
		const crawled = await lint({ crawl: true });
		assert.equal(crawled.files, 2);
		assert.equal((await lint({ crawl: true, max: 1 })).left, 1);
	});

	it('counts pages, and not the shadow roots of the app that it reads as documents', async () => {
		const own = await serveDirectory(site({ '': '<nldd-text><p>Goed</p></nldd-text><app-card></app-card><script>document.querySelector("app-card").attachShadow({ mode: "open" }).innerHTML = "<nldd-text>Dakisolatie</nldd-text>";</script>' }));
		try {
			const session = await lint({ url: own.origin });
			assert.deepEqual([session.pages, session.results.length], [1, 2]);
		} finally {
			own.close();
		}
	});

	/** A server whose answers a test writes: `[status, body, type]` for a path. */
	const serve = (answer) => new Promise((done) => {
		const server = createServer((request, response) => {
			const [status, body, type = 'text/html'] = answer(request.url);
			response.writeHead(status, { 'content-type': type, ...(status === 302 && { location: body }) });
			response.end(body);
		});
		server.listen(0, '127.0.0.1', () => done({ origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
	});

	it('takes a page that is not there, or did not load, for one that was not read', async () => {
		const own = await serve((path) => ({
			'/': [200, '<a href="/weg/">Weg</a><a href="http://">Kapot</a><a href="/brief.pdf">Brief</a><a href="/half/">Half</a><a href="/door/">Door</a>'],
			'/brief.pdf': [200, '%PDF-1.4', 'application/pdf'],
			'/half/': [200, '<script type="module" src="/app.js"></script>'],
			// A server of a single page app sends the page for what it does not have.
			'/app.js': [200, '<!doctype html>'],
			'/door/': [302, '/inloggen'],
			'/inloggen': [200, '<p>Inloggen</p>'],
		})[path] ?? [404, 'Niet gevonden']);
		try {
			const session = await lint({ url: own.origin, crawl: true });
			assert.deepEqual(session.failed.map(({ url, error }) => [new URL(url).pathname, error]), [['/weg/', 'HTTP 404'], ['/half/', 'did not load completely, without /app.js']]);
			assert.deepEqual(session.landed.map(({ url, end }) => [new URL(url).pathname, new URL(end).pathname]), [['/door/', '/inloggen']]);
			assert.equal(session.pages, 3);
		} finally {
			own.close();
		}
	});

	it('fails a run in which a page was not read, in every format', async () => {
		const nldd = (...args) => promisify(execFile)(process.execPath, [join(root, 'lint/cli.js'), 'lint', '--url', 'http://127.0.0.1:9/', ...args], { cwd: root }).then(() => assert.fail('exit 0'), (error) => error);
		const [text, count, json, github, pure] = await Promise.all([nldd(), nldd('--statistics'), nldd('--format', 'json'), nldd('--format', 'github'), nldd('--pure')]);
		assert.deepEqual([text, count, json, github, pure].map(({ code }) => code), [1, 1, 1, 1, 2]);
		assert.match(text.stdout, /✖.*1 page not read/);
		assert.match(count.stdout, /1 page not read/);
		assert.equal(JSON.parse(json.stdout).notRead.length, 1);
		assert.match(github.stdout, /::error title=not read::/);
		assert.match(pure.stderr, /The group pure is about the markup you write/);
	});

	it('names a page without a component, and fails where no page had one', async () => {
		const own = await serveDirectory(site({ '': '<div id="root"></div>' }));
		try {
			assert.equal((await lint({ url: own.origin })).bare.length, 1);
			const error = await promisify(execFile)(process.execPath, [join(root, 'lint/cli.js'), 'lint', '--url', own.origin], { cwd: root }).catch((failure) => failure);
			assert.equal(error.code, 1);
			assert.match(error.stdout, /✖/);
		} finally {
			own.close();
		}
	});

	it('leaves the group pure out: a class or a style on a running page may be of a component', async () => {
		const strict = resolveSeverities(data, { pure: 'error' });
		assert.deepEqual(rulesOf(await lint({ severities: strict })), ['text-needs-element']);
	});

	it('says which page it could not open', async () => {
		const session = await lintRendered(data, { root, url: 'http://127.0.0.1:9/', config: {}, severities });
		assert.equal(session.failed.length, 1);
		assert.deepEqual(session.results, []);
	});
});

describe('nldd compare', () => {
	const out = mkdtempSync(join(tmpdir(), 'nldd-compare-'));
	const compare = (beforeSite, afterSite, name) => compareSites({ root, before: beforeSite, after: afterSite, out: join(out, name) });

	/** An app that scrolls inside the page, as one in an nldd-shell does. */
	const scroller = (inside) => `<app-shell></app-shell><script>
		document.body.style.margin = 0;
		document.querySelector('app-shell').attachShadow({ mode: 'open' }).innerHTML = \`<div style="height:100vh;overflow-y:auto">${inside}</div>\`;
	</script>`;

	it('sees what is below the fold of a page that scrolls inside itself', async () => {
		const page = (color) => scroller(`<div style="height:3000px"></div>${block('nldd-button', color)}`);
		const [desktop] = await compare(site({ '': page('#154273') }), site({ '': page('#b4b4b4') }), 'scroller');
		assert.equal(desktop.identical, false);
		assert.ok(desktop.heightBefore > 3000 && desktop.heightBefore === desktop.heightAfter);
		assert.equal(desktop.cut, undefined);
	});

	it('says so when a page is longer than a photograph can be', async () => {
		const pages = { '': scroller('<nldd-box></nldd-box><div style="height:40000px"></div>'), lang: '<nldd-box></nldd-box><div style="height:40000px"></div>' };
		const results = await compare(site(pages), site(pages), 'long');
		assert.deepEqual(results.map(({ identical, cut, heightAfter }) => [identical, cut, heightAfter]), Array(4).fill([true, true, 15000]));
	});

	it('sees a surface of the design system that lost its color', async () => {
		const [desktop] = await compare(site({ '': block('nldd-box', '#f3f6f9') }), site({ '': block('nldd-box', '#ffffff') }), 'surface');
		assert.deepEqual(desktop.counts, { 'nldd-box look': 1 });
	});

	it('does not call a page the same that was not there to look at', async () => {
		const broken = { '': `${block('nldd-box', '#154273')}<script src="/basis/app.js"></script>` };
		const [missing] = await compare(site(broken), site(broken), 'broken');
		assert.deepEqual(missing.missing, ['/basis/app.js']);
		const dead = { '': block('nldd-box', '#154273') };
		const [unregistered] = await compare(site(dead, { register: '' }), site(dead, { register: '' }), 'dead');
		assert.match(unregistered.error, /did not run/);
		const nothing = { '': '<div id="root"></div>' };
		const [blank] = await compare(site(nothing), site(nothing), 'blank');
		assert.match(blank.error, /no component of the design system/);
		const empty = await serveDirectory(site({ over: '' }));
		try {
			const results = await compareSites({ root, before: empty.origin, after: empty.origin, out: join(out, '404') });
			assert.equal(results.length, 2);
			for (const { error } of results) assert.match(error, /^HTTP 404 \((Voor|Na)\)$/);
		} finally {
			empty.close();
		}
	});

	it('takes the pages of both builds, and names the ones only one of them has', async () => {
		const page = block('nldd-box', '#154273');
		const results = await compare(site({ '': page, oud: page }), site({ '': page, nieuw: page }), 'union');
		assert.deepEqual(results.filter(({ only }) => only), [{ path: '/nieuw/', only: 'after' }, { path: '/oud/', only: 'before' }]);
		await assert.rejects(compare(mkdtempSync(join(tmpdir(), 'nldd-leeg-')), site({ '': page }), 'none'), /There is no page in/);
	});

	it('compares two versions next to each other on one host', async () => {
		const own = await serveDirectory(site({ oud: block('nldd-box', '#154273'), nieuw: block('nldd-box', '#b4b4b4'), 'oud/over': block('nldd-box', '#154273'), 'nieuw/over': block('nldd-box', '#b4b4b4') }));
		try {
			const between = (paths, name) => compareSites({ root, before: `${own.origin}/oud/`, after: `${own.origin}/nieuw/`, paths, out: join(out, name) });
			const [root1] = await between([], 'host');
			const [over] = await between(['/over/'], 'host-over');
			assert.deepEqual([root1.path, root1.counts, over.path, over.counts], ['/nieuw/', { 'nldd-box look': 1 }, '/over/', { 'nldd-box look': 1 }]);
		} finally {
			own.close();
		}
	});

	it('photographs what a click opens, and says so when there is nothing to click', async () => {
		const page = (color) => site({ '': `<nldd-box>Lijst</nldd-box><button onclick="document.querySelector('dialog').showModal()">Bericht</button><dialog>${block('nldd-button', color)}</dialog>` });
		const own = await Promise.all([page('#154273'), page('#b4b4b4')].map(serveDirectory));
		try {
			const [closed, , open, , gone] = await compareSites({ root, before: own[0].origin, after: own[1].origin, paths: ['/', '/ -> text=Bericht', '/ -> text=Weg'], out: join(out, 'click') });
			assert.equal(closed.identical, true);
			assert.deepEqual([open.path, open.file, open.counts], ['/ -> text=Bericht', '2-desktop.png', { 'nldd-button look': 1 }]);
			assert.match(gone.error, /Timeout/);
		} finally {
			for (const server of own) server.close();
		}
	});

	it('gives what each click opens as long to load as a page', async (t) => {
		const image = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="green"/></svg>';
		const add = (name) => `<button onclick="document.body.insertAdjacentHTML('beforeend', '<img src=/${name}.svg>')">${name}</button>`;
		// The clock jumps past what one page may take while the first click loads.
		const now = Date.now;
		let late = 0;
		t.mock.method(Date, 'now', () => now() + late);
		const server = createServer((request, response) => {
			const isPage = request.url === '/';
			response.setHeader('content-type', isPage ? 'text/html' : 'image/svg+xml');
			setTimeout(() => {
				if (request.url === '/een.svg') late = 20_000;
				response.end(isPage ? `<!doctype html><nldd-box>Lijst</nldd-box>${add('een')}${add('twee')}${REGISTER}` : image);
			}, { '/': 0, '/een.svg': 1000 }[request.url] ?? 4000);
		});
		await new Promise((done) => server.listen(0, '127.0.0.1', done));
		const address = `http://127.0.0.1:${server.address().port}/`;
		try {
			const results = await compareSites({ root, before: address, after: address, paths: ['/ -> text=een -> text=twee'], out: join(out, 'clicks') });
			assert.deepEqual(results.map(({ missing }) => missing), [undefined, undefined]);
		} finally {
			server.close();
			server.closeAllConnections();
		}
	});

	it('does not warn that a click led to another page, and gives every page an image of its own', async () => {
		const pages = (color) => ({ lijst: '<nldd-box>Lijst</nldd-box><a href="/dossier/">Dossier</a>', dossier: block('nldd-button', color), 'lijst-2': block('nldd-button', color) });
		const own = await Promise.all(['#154273', '#b4b4b4'].map((color) => serveDirectory(site(pages(color)))));
		try {
			const results = await compareSites({ root, before: own[0].origin, after: own[1].origin, paths: ['/lijst-2', '/lijst -> text=Dossier'], out: join(out, 'names') });
			assert.deepEqual(results.map(({ file }) => file), ['lijst-2-desktop.png', 'lijst-2-mobile.png', 'lijst-2-2-desktop.png', 'lijst-2-2-mobile.png']);
			assert.deepEqual(results.map(({ landed }) => landed), [undefined, undefined, undefined, undefined]);
		} finally {
			for (const server of own) server.close();
		}
	});

	it('writes no image for a page that is the same', async () => {
		const pages = { '': block('nldd-box', '#154273') };
		const results = await compare(site(pages), site(pages), 'same');
		assert.deepEqual(results.map(({ identical, file }) => [identical, file]), [[true, null], [true, null]]);
	});

	it('waits for what a page loads late: an image below the fold, and what comes as the page gets taller', async () => {
		const image = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="green"/></svg>';
		const slow = (delay) => new Promise((done) => {
			const server = createServer((request, response) => {
				const isPage = request.url.endsWith('/');
				const body = {
					'/beeld/': `${block('nldd-box', '#154273')}<div style="height:9000px"></div><img loading="lazy" width="300" height="200" src="/beeld.svg">`,
					'/lijst/': `<div id="scroller" style="height:100vh;overflow:auto">${block('nldd-box', '#154273')}<div style="height:2000px"></div><div id="end">Einde</div></div><script>
						new IntersectionObserver(async ([entry], observer) => {
							if (!entry.isIntersecting) return;
							observer.disconnect();
							document.getElementById('end').innerHTML = await (await fetch('/rij.txt')).text();
						}).observe(document.getElementById('end'));
					</script>`,
					'/rij.txt': block('nldd-button', '#b4b4b4'),
					// The answer of a single page app to a script it does not have, asked for once the page got taller.
					'/kapot/': `<div style="height:100vh;overflow:auto">${block('nldd-box', '#154273')}<div style="height:2000px"></div></div><script>addEventListener('resize', () => import('/weg/').catch(() => {}), { once: true });</script>`,
				}[request.url] ?? image;
				setTimeout(() => {
					response.writeHead(200, { 'content-type': isPage ? 'text/html' : request.url.endsWith('.svg') ? 'image/svg+xml' : 'text/plain' });
					response.end(isPage ? `<!doctype html><body style="margin:0">${body}${REGISTER}` : body);
				}, isPage ? 0 : delay);
			});
			server.listen(0, '127.0.0.1', () => done({ origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
		});
		const [fast, late] = await Promise.all([slow(0), slow(1200)]);
		try {
			const results = await compareSites({ root, before: fast.origin, after: late.origin, paths: ['/beeld/', '/lijst/'], out: join(out, 'late') });
			const [broken] = await compareSites({ root, before: fast.origin, after: late.origin, paths: ['/kapot/'], out: join(out, 'late-script') });
			assert.deepEqual(broken.missing, ['/weg/'], 'and names a script that fails late');
			assert.deepEqual(results.map(({ path, identical, missing, error }) => [path, identical, missing, error]), ['/beeld/', '/beeld/', '/lijst/', '/lijst/'].map((path) => [path, true, undefined, undefined]));
		} finally {
			fast.close();
			late.close();
		}
	});

	it('does not call a page incomplete for a request the server holds until there is news, and does for an image that stays out', async () => {
		const html = (more) => `<!doctype html><body style="margin:0">${block('nldd-box', '#154273')}${more}${REGISTER}`;
		const pages = { '/nieuws/': html(`<script>fetch('/wacht');</script>`), '/later/': html(`<script>setTimeout(() => fetch('/wacht'), 700);</script>`), '/beeld/': html(`<script>setTimeout(() => document.body.append(Object.assign(new Image(), { src: '/wacht' })), 700);</script>`) };
		const server = createServer((request, response) => {
			if (!pages[request.url]) return;
			response.writeHead(200, { 'content-type': 'text/html' });
			response.end(pages[request.url]);
		});
		await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
		const origin = `http://127.0.0.1:${server.address().port}`;
		try {
			// At the same time: each page waits until the limit.
			const results = (await Promise.all(Object.keys(pages).map((path) => compareSites({ root, before: origin, after: origin, paths: [path], out: join(out, 'held', path) })))).flat();
			assert.deepEqual(results.filter(({ viewport }) => viewport === 'desktop').map(({ path, missing, waiting, error }) => [path, missing, waiting, error]), [['/nieuws/', undefined, ['/wacht'], undefined], ['/later/', undefined, ['/wacht'], undefined], ['/beeld/', ['/wacht'], undefined, undefined]]);
		} finally {
			server.closeAllConnections();
			server.close();
		}
	});

	it('does not take an animation that runs on for a change', async () => {
		const pages = { '': `<style>@keyframes slide { to { margin-left: 900px } } nldd-box { animation: slide 7s linear infinite }</style>${block('nldd-box', '#154273')}<script>document.querySelector('nldd-box').style.animationDelay = '-' + Math.random() * 7 + 's';</script>` };
		assert.deepEqual((await compare(site(pages), site(pages), 'animation')).map(({ identical }) => identical), [true, true]);
		const framed = { '': `${block('nldd-box', '#154273')}<iframe src="/kader/" style="width:100%;height:200px"></iframe>`, kader: pages[''] };
		assert.deepEqual((await compare(site(framed), site(framed), 'animation-framed')).filter(({ path }) => path === '/').map(({ identical }) => identical), [true, true], 'nor one in a frame');
		// Also where something else changed: the box is measured where the photograph shows it.
		const changed = { '': pages[''] + block('nldd-button', '#b4b4b4') };
		for (const { counts } of await compare(site(pages), site(changed), 'animation-changed')) assert.deepEqual(counts, { 'nldd-button new': 1 });
	});

	it('sees a change in what only an animation that runs on draws', async () => {
		const page = (color) => ({ '': `<style>@keyframes pulse { from { background: ${color} } to { background: white } } nldd-box { display: block; height: 60px; animation: pulse 2s linear infinite }</style><nldd-box></nldd-box>` });
		for (const { counts } of await compare(site(page('#154273')), site(page('#39870c')), 'pulse')) assert.deepEqual(counts, { 'nldd-box look': 1 });
	});

	it('leaves an animation that stands still as a reader sees it', async () => {
		const page = (color, animation) => `<style>@keyframes fade { from { background: ${color} } to { background: white } } nldd-box { display: block; height: 60px; overflow: auto; ${animation} }</style><nldd-box><div style="height:300px"></div></nldd-box>`;
		const pages = (color) => ({ scroll: page(color, 'animation: fade linear both; animation-timeline: scroll(self)'), paused: page(color, 'animation: fade 10s linear -3s paused') });
		const results = await compare(site(pages('#154273')), site(pages('#39870c')), 'still');
		assert.equal(results.length, 4);
		for (const { path, counts } of results) assert.deepEqual(counts, { 'nldd-box look': 1 }, path);
	});

	it('names the page it was led to while it waited', async () => {
		const page = `${block('nldd-box', '#154273')}<img loading="lazy" width="10" height="10" style="margin-top:9000px" src="/traag.svg"><script>setTimeout(() => location.replace('/inloggen/'), 1100);</script>`;
		const own = await serveDirectory(site({ '': page, inloggen: block('nldd-box', '#154273') }));
		try {
			const [desktop] = await compareSites({ root, before: own.origin, after: own.origin, paths: ['/'], out: join(out, 'led') });
			assert.ok(desktop.landed?.includes('/inloggen/') || /navigation|context was destroyed/.test(desktop.error), JSON.stringify(desktop));
		} finally {
			own.close();
		}
	});

	it('does not wait long for a page that never stops changing', async () => {
		const pages = { '': `${block('nldd-box', '#154273')}<div id="clock"></div><script>setInterval(() => { const clock = document.getElementById('clock'); if (clock.children.length < 200) clock.append(document.createElement('i')); }, 100);</script>` };
		const start = Date.now();
		assert.deepEqual((await compare(site(pages), site(pages), 'clock')).map(({ identical, missing }) => [identical, missing]), [[true, undefined], [true, undefined]]);
		assert.ok(Date.now() - start < 15_000);
	});

	it('looks again at a page with a few differences, and leaves out what is not there the second time', async () => {
		const [dark, light] = ['#154273', '#b4b4b4'];
		const visits = {};
		const server = createServer((request, response) => {
			const visit = (visits[request.url] = (visits[request.url] ?? 0) + 1);
			// Per viewport the first look comes at an odd visit and the second at an even one.
			const isFirst = visit % 2 === 1;
			const [, version, page] = request.url.split('/');
			if (page === 'weg' && !isFirst) response.statusCode = 500;
			const isOther = version === 'na' && (page !== 'toeval' || isFirst);
			response.setHeader('content-type', 'text/html');
			if (page === 'veel') return response.end(`<!doctype html>${block('nldd-box', isOther ? light : dark).repeat(4)}${REGISTER}`);
			response.end(`<!doctype html>${block('nldd-box', isOther && page !== 'deels' ? light : dark)}${block('nldd-button', version === 'na' && page === 'deels' ? light : dark)}${block('nldd-card', version === 'na' && page === 'deels' && isFirst ? light : dark)}${REGISTER}`);
		});
		await new Promise((done) => server.listen(0, '127.0.0.1', done));
		const address = `http://127.0.0.1:${server.address().port}`;
		try {
			const results = (await Promise.all(['toeval', 'deels', 'echt', 'weg', 'veel'].map((page) => compareSites({ root, before: `${address}/voor/`, after: `${address}/na/`, paths: [`/${page}/`], out: join(out, 'again', page) })))).flat();
			const desktop = Object.fromEntries(results.filter(({ viewport }) => viewport === 'desktop').map(({ path, identical, counts, file }) => [path, [identical, counts, Boolean(file)]]));
			assert.deepEqual(desktop, {
				'/toeval/': [true, {}, false],
				'/deels/': [false, { 'nldd-button look': 1 }, true],
				'/echt/': [false, { 'nldd-box look': 1 }, true],
				// The second look failed, so the first one counts.
				'/weg/': [false, { 'nldd-box look': 1 }, true],
				'/veel/': [false, { 'nldd-box look': 4 }, true],
			});
			assert.deepEqual([visits['/na/echt/'], visits['/na/veel/']], [4, 2], 'on two viewports: twice with one difference, once with many');
		} finally {
			server.close();
			server.closeAllConnections();
		}
	});

	it('photographs an image that has loaded, also one that takes long to decode', async () => {
		// Gray with a noise no one sees, which makes it large: it is not decoded yet when the page is drawn. Below the window, where nothing drew it before the photograph.
		const side = 5000;
		const pixels = randomBytes((side * 3 + 1) * side).map((value, index) => (index % (side * 3 + 1) === 0 ? 0 : 128 + (value & 1)));
		const chunk = (type, content) => {
			const body = Buffer.concat([Buffer.from(type), content]);
			const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
			length.writeUInt32BE(content.length);
			sum.writeUInt32BE(crc32(body));
			return Buffer.concat([length, body, sum]);
		};
		const header = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0, 8, 2, 0, 0, 0]);
		header.writeUInt32BE(side, 0);
		header.writeUInt32BE(side, 4);
		const photo = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(pixels, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
		const server = createServer((request, response) => {
			response.setHeader('content-type', request.url === '/foto.png' ? 'image/png' : 'text/html');
			const size = 'display:block;width:300px;height:300px';
			const shown = request.url === '/na/' ? `<div style="${size};background:rgb(128,128,128)"></div>` : `<img alt="" loading="lazy" decoding="async" src="/foto.png" style="${size}">`;
			response.end(request.url === '/foto.png' ? photo : `<!doctype html><body style="margin:0"><div style="height:2500px"></div><nldd-image style="${size}">${shown}</nldd-image>${REGISTER}`);
		});
		await new Promise((done) => server.listen(0, '127.0.0.1', done));
		const address = `http://127.0.0.1:${server.address().port}`;
		try {
			// The same gray without an image: a gap would be a difference.
			const results = await compareSites({ root, before: `${address}/voor/`, after: `${address}/na/`, out: join(out, 'decode') });
			assert.deepEqual(results.map(({ identical, error }) => [identical, error]), [[true, undefined], [true, undefined]]);
		} finally {
			server.close();
			server.closeAllConnections();
		}
	});

	it('marks a component that kept its size and changed color, on each viewport', async () => {
		const results = await compare(site({ '': block('nldd-button', '#154273') }), site({ '': block('nldd-button', '#b4b4b4') }), 'look');
		assert.deepEqual(results.map(({ viewport, counts }) => [viewport, counts]), [['desktop', { 'nldd-button look': 1 }], ['mobile', { 'nldd-button look': 1 }]]);
		assert.ok(existsSync(join(out, 'look', 'home-desktop.png')));
		assert.equal(JSON.parse(readFileSync(join(out, 'look', 'results.json'), 'utf8')).length, 2);
	});

	it('leaves out what lies behind a window, and keeps what else is in sight', async () => {
		const at = (tag, style, content = '') => `<${tag} style="position:absolute;${style}">${content}</${tag}>`;
		const [blue, red] = ['#154273', '#d52b1e'];
		const box = (color, style = 'left:20px;top:20px;width:200px;height:60px') => at('nldd-box', `${style};background:${color}`);
		/** A window in a shadow root, as the one of a component is, with a button in it that changes. */
		const dialog = (color, { width = 400, background = '#fff', backdrop = '' } = {}) => `<app-window>${block('nldd-button', color, 'width:60px;height:40px')}</app-window>
			<script>{
				const root = document.querySelector('app-window').attachShadow({ mode: 'open' });
				root.innerHTML = '<style>dialog::backdrop { background: ${backdrop || 'transparent'} }</style><dialog style="width:${width}px;height:300px;margin:0;border:0;padding:0;background:${background}"><slot></slot></dialog>';
				root.querySelector('dialog').showModal();
			}</script>`;
		const toast = (color) => `<nldd-toast popover="manual" style="margin:0;inset:120px auto auto 20px;border:0;width:200px;height:60px;background:${color}"></nldd-toast><script>document.querySelector('nldd-toast').showPopover();</script>`;
		const foot = (index) => at('div', `top:1000px;width:1px;height:${20 + 40 * index}px`);
		const cards = [0, 200, 400].map((left) => at('div', `left:${left + 10}px;top:5px;width:180px;height:90px;background:#fff`)).join('');
		const colors = [blue, red];
		const versions = {
			behind: colors.map((color) => box(color) + dialog(color)),
			partly: colors.map((color) => box(blue) + dialog(color, { width: 100 })),
			'next-to': colors.map((color) => box(color) + dialog(color, { width: 100 })),
			through: colors.map((color) => box(color, 'left:100px;top:20px;width:200px;height:60px') + dialog(color, { background: 'rgb(0 0 0 / 0.3)', backdrop: 'rgb(0 0 0 / 0.3)' })),
			toast: colors.map((color) => dialog(blue) + toast(color)),
			// What the browser does not put on top itself, may hide less than its box says.
			rotated: colors.map((color, index) => box(color) + at('div', 'left:20px;top:20px;width:200px;height:60px;background:#fff;transform:rotate(45deg)') + foot(index)),
			gaps: colors.map((color, index) => box(color, 'left:0;top:0;width:600px;height:100px') + cards + foot(index)),
		};
		const results = (await Promise.all(Object.entries(versions).map(([name, pair]) => compare(...pair.map((html) => site({ [name]: html })), `window-${name}`)))).flat();
		assert.deepEqual(Object.fromEntries(results.filter(({ viewport }) => viewport === 'desktop').map(({ path, counts }) => [path, counts])), {
			'/behind/': { 'nldd-button look': 1 },
			'/gaps/': { 'nldd-box look': 1 },
			'/next-to/': { 'nldd-box look': 1, 'nldd-button look': 1 },
			'/partly/': { 'nldd-button look': 1 },
			'/rotated/': { 'nldd-box look': 1 },
			'/through/': { 'nldd-box look': 1, 'nldd-button look': 1 },
			'/toast/': { 'nldd-toast look': 1 },
		});
	});

	it('knows an open menu and tooltip of the design system as a window, whose background sits deeper', async () => {
		// The components themselves: a stand-in has its background where the test puts it.
		const { build } = await import('vite');
		const entry = join(mkdtempSync(join(tmpdir(), 'nldd-entry-')), 'entry.js');
		writeFileSync(entry, ['actions/menu/menu', 'actions/menu/menu-item', 'content/tooltip/tooltip'].map((path) => `import ${JSON.stringify(join(root, `src/components/${path}.ts`))};`).join('\n'));
		const [{ output }] = await build({ root, configFile: false, logLevel: 'error', build: { write: false, minify: false, lib: { entry, formats: ['iife'], name: 'nldd' } } });
		const register = `<script>customElements.define('nldd-box', class extends HTMLElement {});</script><style>${readFileSync(join(root, 'src/assets/styles/theme-base.css'), 'utf8').replace(/@import [^;]+;/g, '')}</style><script>${output[0].code.replaceAll('</script', '<\\/script')}</script>`;
		/** What is behind the window gets another color and size, and a button in sight changes too, or the pictures would be equal. */
		const behind = (color, width) => block('nldd-button', color, 'position:absolute;right:0;bottom:0;width:60px;height:40px') + block('nldd-box', color, `position:absolute;left:30px;top:44px;width:${width}px;height:12px`);
		const versions = {
			menu: (...change) => `${behind(...change)}<nldd-menu style="left:20px;top:20px"><nldd-menu-item text="Openen"></nldd-menu-item><nldd-menu-item text="Verwijderen"></nldd-menu-item></nldd-menu>`,
			tooltip: (...change) => `${behind(...change)}<nldd-tooltip timing="instant" text="Een uitleg die lang genoeg is om over het vlak heen te vallen"><button>Uitleg</button></nldd-tooltip>`,
		};
		const open = `<script>
			document.querySelector('nldd-menu')?.showPopover();
			document.querySelector('nldd-tooltip')?.updateComplete.then(() => document.querySelector('nldd-tooltip').shadowRoot.querySelector('slot').dispatchEvent(new MouseEvent('mouseenter')));
		</script>`;
		const sites = [['#154273', 60], ['#d52b1e', 40]].map((change) => site(Object.fromEntries(Object.entries(versions).map(([name, html]) => [name, html(...change)])), { register: register + open }));
		const results = await compare(...sites, 'menu');
		assert.deepEqual(results.map(({ path, viewport, counts, error }) => [path, viewport, counts ?? error]), ['/menu/', '/tooltip/'].flatMap((path) => ['desktop', 'mobile'].map((viewport) => [path, viewport, { 'nldd-button look': 1 }])));
	});

	it('marks what changed and not what only moved down because of it', async () => {
		const before = block('nldd-banner', '#154273') + block('nldd-box', '#39870c');
		const after = block('nldd-banner', '#154273', 'width:200px;height:120px') + block('nldd-box', '#39870c');
		const [desktop] = await compare(site({ '': before }), site({ '': after }), 'moved');
		assert.deepEqual(desktop.counts, { 'nldd-banner size': 1 });
	});

	it('keeps the cookies of one version from the other, which runs on the same host', async () => {
		const page = `<nldd-button></nldd-button><script>document.write(document.cookie.includes('seen') ? '${block('nldd-box', '#154273')}' : ''); document.cookie = 'seen=1; path=/';</script>`;
		assert.deepEqual((await compare(site({ '': page }), site({ '': page }), 'cookies')).map(({ identical }) => identical), [true, true]);
	});

	it('compares running sites by their address, as it does directories', async () => {
		const one = await serveDirectory(site({ '': block('nldd-box', '#154273') }));
		const two = await serveDirectory(site({ '': '' }));
		try {
			const [desktop] = await compareSites({ root, before: one.origin, after: two.origin, paths: ['/'], out: join(out, 'urls') });
			assert.deepEqual(desktop.counts, { 'nldd-box gone': 1 });
		} finally {
			one.close();
			two.close();
		}
	});
});
