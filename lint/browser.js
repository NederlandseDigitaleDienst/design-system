/**
 * A browser for the commands that look at a page as it runs: `nldd lint --url`
 * and `nldd compare`.
 *
 * Playwright is not a dependency of the package. A project that wants these
 * commands has it already, or installs it for the occasion, so it is resolved
 * from the project and not from where this file is installed.
 */

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const MISSING = 'This needs Playwright with Chromium. Install it in this project (`npm install --no-save playwright && npx playwright install chromium`), or point at one with --playwright <module>.';

/**
 * @param {object} options
 * @param {string} options.root - the project, where `playwright` is looked up
 * @param {string} [options.module] - a path to a playwright module, instead of the project's
 * @returns {Promise<import('playwright').Browser>}
 */
export async function launchBrowser({ root, module }) {
	let chromium;
	try {
		// A module is a file or the directory of a package: require resolves both, an import only the first.
		const path = createRequire(join(root, 'package.json')).resolve(module ? resolve(root, module) : 'playwright');
		const loaded = await import(pathToFileURL(path).href);
		chromium = (loaded.default ?? loaded).chromium ?? loaded.chromium;
	} catch (error) {
		throw new Error(module ? `${MISSING}\n${String(error).split('\n')[0]}` : MISSING);
	}
	try {
		return await chromium.launch();
	} catch (error) {
		throw new Error(`${MISSING}\n${String(error).split('\n')[0]}`);
	}
}

/** How long a page gets in all to load what comes in late. */
const LONGEST_WAIT = 15_000;

/**
 * Runs in the page: how many elements it has, and how many images are not in yet. Every image is loaded now, also
 * one that waits for the reader to scroll to it.
 */
function progressInPage() {
	let elements = 0;
	let images = 0;
	const look = (root) => {
		for (const element of root.querySelectorAll('*')) {
			elements++;
			if (element.shadowRoot) look(element.shadowRoot);
			if (element.localName !== 'img') continue;
			if (element.loading === 'lazy') element.loading = 'eager';
			if (!element.complete) images++;
		}
	};
	look(document);
	return { elements, images };
}

/**
 * What a script asks for. A request that the server holds until there is news looks like one that is late, so a page
 * is not incomplete because one is open: that is told apart, for whoever knows the app.
 */
const ASKS = ['fetch', 'xhr'];

/** An address to compare: `/over` and `/over/` are one page. */
const withoutSlash = (url) => url.replace(/#.*$/, '').replace(/\/$/, '');

/**
 * Opens a page and waits until it has stopped loading and rendering: the
 * network is quiet, the fonts are in, and a framework has had its turn.
 *
 * A page that is not there throws, as an address where nothing runs does: an
 * error page has nothing wrong with it, and would count as a page that is fine.
 * @returns {Promise<{ page: import('playwright').Page, missing: string[], waiting: string[], messages: string[], landed?: string, settle: (options?: { again?: boolean }) => Promise<string[]> }>}
 *   `missing` holds the scripts and stylesheets of the site that did not load, so what is on the page is not what
 *   the site shows; `waiting` what a script asked for and has no answer to yet; `landed` the page this one led to, such as that of a login. `settle` waits again, for
 *   what a taller window or a later script brings in, and gives `missing` as it is then, with what was still loading
 */
export async function openSettled(context, url) {
	const page = await context.newPage();
	const { origin } = new URL(url);
	const missing = new Set();
	const messages = [];
	// Playwright waits for a quiet network once per page, so what comes after that is counted here. A stream never ends.
	const loading = new Set();
	page.on('request', (request) => !['eventsource', 'ping'].includes(request.resourceType()) && loading.add(request));
	for (const event of ['requestfinished', 'requestfailed']) page.on(event, (request) => loading.delete(request));
	const pathOf = (request) => new URL(request.url()).pathname;
	const open = (isAsked) => [...new Set([...loading].filter((request) => ASKS.includes(request.resourceType()) === isAsked).map(pathOf))];
	// What was still open after the longest wait: a connection for live updates, which asks again after each answer.
	let live = [];
	const isLoading = () => open(false).length > 0 || open(true).some((path) => !live.includes(path));
	let deadline;
	const settle = async ({ again = false } = {}) => {
		if (again) deadline = undefined;
		deadline ??= Date.now() + LONGEST_WAIT;
		let before;
		let quiet = 0;
		let idle = 0;
		// Twice in a row nothing to load and nothing new on the page: what came in can take a while to render, and ask
		// for more. A clock or a carousel never stops, so where nothing loads two seconds are enough.
		while (quiet < 2 && idle < 10 && Date.now() < deadline) {
			if (before !== undefined) await page.waitForTimeout(200);
			const { elements, images } = await page.evaluate(progressInPage);
			idle = images === 0 && !isLoading() ? idle + 1 : 0;
			quiet = idle > 0 && elements === before ? quiet + 1 : 0;
			before = elements;
		}
		return [...new Set([...missing, ...open(false)])];
	};
	const miss = (request) => {
		const address = new URL(request.url());
		if (['script', 'stylesheet'].includes(request.resourceType()) && address.origin === origin) missing.add(address.pathname);
	};
	// A request that a script called off is not one that failed.
	page.on('requestfailed', (request) => request.failure()?.errorText !== 'net::ERR_ABORTED' && miss(request));
	// A server of a single page app answers a file it does not have with the page itself.
	page.on('response', (response) => (response.status() >= 400 || /^text\/html/.test(response.headers()['content-type'] ?? '')) && miss(response.request()));
	page.on('console', (message) => {
		if (['error', 'warning'].includes(message.type())) messages.push(`${message.type()}: ${message.text().slice(0, 200)}`);
	});
	try {
		const response = await page.goto(url, { waitUntil: 'load' });
		if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()}`);
		if (!/html/.test(response?.headers()['content-type'] ?? 'text/html')) throw new NoPage('not an HTML page');
		await page.waitForLoadState('networkidle', { timeout: LONGEST_WAIT }).catch((error) => {
			if (error.name !== 'TimeoutError') throw error;
			live = open(true);
		});
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(400);
		if (new URL(page.url()).origin !== origin) throw new Error(`leads to another site, ${new URL(page.url()).origin}`);
		return {
			page,
			missing: [...missing],
			messages,
			settle,
			get waiting() {
				return open(true);
			},
			// Read when it is asked for: a page can lead on while it settles.
			get landed() {
				return withoutSlash(page.url()) === withoutSlash(url) ? undefined : page.url();
			},
		};
	} catch (error) {
		await page.close();
		throw /Download is starting/.test(String(error)) ? new NoPage('a download, not a page') : error;
	}
}

/** What a link leads to that is no page: a document, an image, data. */
export class NoPage extends Error {}

/** An error in one line, without the word in front that every error has. */
export const reasonOf = (error) => String(error?.message ?? error).split('\n')[0].replace(/^page\.goto: /, '');

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.mjs': 'text/javascript',
	'.css': 'text/css',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.json': 'application/json',
	'.woff2': 'font/woff2',
	'.woff': 'font/woff',
	'.ico': 'image/x-icon',
	'.xml': 'application/xml',
	'.txt': 'text/plain',
};

/**
 * Serves a built site from a directory, on a free port of this machine only.
 * @returns {Promise<{ origin: string, close: () => void }>}
 */
export function serveDirectory(directory) {
	const root = resolve(directory);
	return new Promise((done) => {
		const server = createServer((request, response) => {
			let path;
			try {
				path = join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
			} catch {
				// A percent sign that starts no escape, such as in /100%.png: no file, and no crash.
				response.writeHead(400);
				response.end();
				return;
			}
			// Nothing above the directory, whatever the URL asks for.
			if (path !== root && !path.startsWith(root + sep)) {
				response.writeHead(403);
				response.end();
				return;
			}
			if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
			if (!existsSync(path)) {
				response.writeHead(404);
				response.end();
				return;
			}
			response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
			response.end(readFileSync(path));
		});
		server.listen(0, '127.0.0.1', () => done({ origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
	});
}

/** Every page of a built site, as the path a browser asks for: `/over/` for the index.html of a directory, and `/over.html`. */
export function pagesOf(directory, at = resolve(directory), found = []) {
	for (const name of readdirSync(at).sort()) {
		const path = join(at, name);
		if (statSync(path).isDirectory()) pagesOf(directory, path, found);
		else if (extname(name) === '.html') found.push(`${at.slice(resolve(directory).length).split(sep).join('/')}/${name === 'index.html' ? '' : name}`);
	}
	return found;
}

/** Whether a command line argument is a place on the web rather than on disk. */
export const isUrl = (value) => /^https?:\/\//.test(value);

/**
 * The pages a command opens: the paths that were named, and with `crawl` every
 * page of the same origin they link to, up to a maximum.
 * @param {(url: string, linked: boolean) => Promise<string[]>} visit - opens one page, returns the links on it.
 *   `linked` for a page that was not named and only linked to
 * @returns {Promise<{ visited: string[], left: number }>}
 */
export async function walkPages({ origin, paths, crawl = false, max = 40 }, visit) {
	const queue = (paths.length > 0 ? paths : ['/']).map((path) => new URL(path, origin).href);
	const named = new Set(queue);
	const visited = [];
	while (queue.length > 0 && visited.length < max) {
		const url = queue.shift();
		if (visited.includes(url)) continue;
		visited.push(url);
		const links = await visit(url, !named.has(url));
		if (!crawl) continue;
		for (const link of links) {
			// An href that is no address, such as `http://`, leads nowhere.
			if (!URL.canParse(link, url)) continue;
			const target = new URL(link, url);
			target.hash = '';
			if (target.origin === origin && !visited.includes(target.href) && !queue.includes(target.href)) queue.push(target.href);
		}
	}
	return { visited, left: queue.length };
}
