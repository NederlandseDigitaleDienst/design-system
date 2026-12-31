/**
 * Times what a user waits for, in one or more checkouts, with the CPU slowed
 * down four times. After github.com/denodell/design-system-performance-tests.
 *
 *   git worktree add --detach /tmp/main origin/main
 *   ln -s "$PWD/node_modules" /tmp/main/node_modules
 *   (cd /tmp/main && npm run build:icons)
 *   node .claude/skills/review/bench.mjs /tmp/main .
 *
 * Prints the median in ms per scenario, a column per checkout. A few ms is
 * noise. PLAYWRIGHT_CHROMIUM=<path> takes another Chromium.
 */

import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const require = createRequire(join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const { build } = await import(pathToFileURL(join(process.cwd(), 'node_modules/vite/dist/node/index.js')).href);

const ROUNDS = 7;
const options = (n) => Array.from({ length: n }, (_, i) => `<nldd-menu-item text="Land ${i} van de lijst" value="v${i}"></nldd-menu-item>`).join('');
const rows = (n) => Array.from({ length: n }, (_, i) => `<nldd-list-item><nldd-text-cell text="Rij ${i}"></nldd-text-cell></nldd-list-item>`).join('');

/** Each scenario: the markup, and what is timed, up to the next paint. */
const SCENARIOS = {
	'combo box, open with 125': { html: `<nldd-combo-box id="t"><nldd-menu>${options(125)}</nldd-menu></nldd-combo-box>`, run: 'open' },
	'combo box, open with 249': { html: `<nldd-combo-box id="t"><nldd-menu>${options(249)}</nldd-menu></nldd-combo-box>`, run: 'open' },
	'combo box, type 5 letters': { html: `<nldd-combo-box id="t"><nldd-menu>${options(249)}</nldd-menu></nldd-combo-box>`, run: 'type' },
	'token field, open with 249': { html: `<nldd-token-field id="t"><nldd-menu>${options(249)}</nldd-menu></nldd-token-field>`, run: 'open' },
	'token field, type 5 letters': { html: `<nldd-token-field id="t"><nldd-menu>${options(249)}</nldd-menu></nldd-token-field>`, run: 'type' },
	'list, build 500 rows': { html: '<div id="t"></div>', run: 'fill', fill: `<nldd-list>${rows(500)}</nldd-list>` },
	'100 checkboxes, check all': { html: `<div id="t">${'<nldd-checkbox accessible-label="Kies"></nldd-checkbox>'.repeat(100)}</div>`, run: 'check' },
};

const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

async function bundle(checkout) {
	const outDir = mkdtempSync(join(tmpdir(), 'nldd-bench-'));
	await build({
		root: resolve(checkout),
		configFile: false,
		logLevel: 'error',
		build: { outDir, emptyOutDir: false, lib: { entry: resolve(checkout, 'src/components/index.ts'), formats: ['es'], fileName: () => 'all.js' }, rollupOptions: { output: { inlineDynamicImports: true } } },
	});
	const code = readFileSync(join(outDir, 'all.js'));
	const css = readFileSync(resolve(checkout, 'src/assets/styles/theme-base.css'), 'utf8').replace(/@import[^;]+;/g, '');
	writeFileSync(join(outDir, 'index.html'), `<!doctype html><html lang="nl"><meta charset="utf-8"><style>${css}</style><body></body>`);
	return { outDir, size: gzipSync(code).length };
}

async function measure(browser, { outDir }, scenario) {
	const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
	await page.goto(pathToFileURL(join(outDir, 'index.html')).href);
	await page.addScriptTag({ path: join(outDir, 'all.js'), type: 'module' });
	const cdp = await page.context().newCDPSession(page);
	const times = [];
	for (let round = 0; round < ROUNDS; round++) {
		await page.evaluate(async (html) => {
			document.body.innerHTML = html;
			await new Promise((done) => setTimeout(done, 250));
		}, scenario.html);
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
		times.push(await page.evaluate(async ({ run, fill }) => {
			const target = document.getElementById('t');
			const painted = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
			const input = () => target.shadowRoot.querySelector('input');
			const key = (name) => input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }));
			if (run !== 'fill' && run !== 'check') input().focus();
			const start = performance.now();
			if (run === 'open') key('ArrowDown');
			if (run === 'fill') target.innerHTML = fill;
			if (run === 'check') for (const box of target.children) box.checked = true;
			if (run === 'type') {
				for (const letter of 'Land1') {
					input().value += letter;
					input().dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: letter }));
					await painted();
				}
			} else {
				await painted();
			}
			const time = performance.now() - start;
			if (run === 'open' && !target.querySelector('nldd-menu').matches(':state(open), [open], :popover-open')) {
				if (input().getAttribute('aria-expanded') !== 'true') throw new Error('The menu did not open');
			}
			return time;
		}, scenario));
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
	}
	await page.close();
	return median(times);
}

const checkouts = process.argv.slice(2);
if (!checkouts.length) checkouts.push('.');
const bundles = [];
for (const checkout of checkouts) bundles.push(await bundle(checkout));
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM });
const table = {};
for (const [name, scenario] of Object.entries(SCENARIOS)) {
	table[name] = {};
	for (const [index, made] of bundles.entries()) {
		table[name][checkouts[index]] = await measure(browser, made, scenario).then(Math.round, (error) => error.message.split('\n')[0]);
	}
}
table['all components, kB gzip'] = Object.fromEntries(bundles.map(({ size }, index) => [checkouts[index], Math.round(size / 1024)]));
await browser.close();
console.table(table);
