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

/** An address to compare: `/over` and `/over/` are one page. */
const withoutSlash = (url) => url.replace(/#.*$/, '').replace(/\/$/, '');

/**
 * Opens a page and waits until it has stopped loading and rendering: the
 * network is quiet, the fonts are in, and a framework has had its turn.
 *
 * A page that is not there throws, as an address where nothing runs does: an
 * error page has nothing wrong with it, and would count as a page that is fine.
 * @returns {Promise<{ page: import('playwright').Page, missing: string[], messages: string[], landed?: string }>}
 *   `missing` holds the scripts and stylesheets of the site that did not load, so what is on the page is not what
 *   the site shows; `landed` the page this one led to, such as that of a login
 */
export async function openSettled(context, url) {
	const page = await context.newPage();
	const { origin } = new URL(url);
	const missing = new Set();
	const messages = [];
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
		const response = await page.goto(url, { waitUntil: 'networkidle' });
		if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()}`);
		if (!/html/.test(response?.headers()['content-type'] ?? 'text/html')) throw new NoPage('not an HTML page');
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(400);
		const landed = page.url();
		if (new URL(landed).origin !== origin) throw new Error(`leads to another site, ${new URL(landed).origin}`);
		return { page, missing: [...missing], messages, ...(withoutSlash(landed) !== withoutSlash(url) && { landed }) };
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
