/**
 * `nldd compare`: two versions of the same site, side by side.
 *
 * An upgrade breaks without an error. An attribute that is gone renders
 * nothing, and a value that was renamed falls back to a default. The linter
 * finds what it can read; this shows the rest. It opens every page in both
 * versions and writes one image per page that differs, before and after next
 * to each other, with an outline around each design system element that
 * changed. What counts as a change is in compare-core.js.
 *
 * A version is a directory with a built site, or the address of a running
 * one: two dev servers of an app with a backend compare the same way as two
 * builds of a static site.
 *
 * A page counts as the same only when both versions were there to look at: what
 * did not load, or was not photographed to the end, is named with the result.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isUrl, launchBrowser, openSettled, pagesOf, reasonOf, serveDirectory } from './browser.js';

/** Wide enough for the layout of a desk, and the width of a phone. */
export const VIEWPORTS = { desktop: { width: 1280, height: 900 }, mobile: { width: 390, height: 844 } };

/** The most a photograph shows, from the top. Chromium draws nothing below 16384 pixels. */
const MAX_HEIGHT = 15000;

/** compare-core.js as the page gets it: the same text, without the exports. */
const coreForPage = () => readFileSync(new URL('./compare-core.js', import.meta.url), 'utf8').replace(/^export /gm, '');

/**
 * Runs in the page that is photographed: every design system element in document order, with its box on the page
 * and what lies over it. An element of the app that lies over one of them is in the list too, with `app`.
 */
function boxesInPage() {
	const parentOf = (element) => element.assignedSlot ?? element.parentElement ?? element.getRootNode().host;
	const boxOf = (element) => {
		const rect = element.getBoundingClientRect();
		return { x: Math.round(rect.x + scrollX), y: Math.round(rect.y + scrollY), w: Math.round(rect.width), h: Math.round(rect.height) };
	};
	const topAt = (x, y) => {
		let top = document.elementFromPoint(x, y);
		for (let inner = top?.shadowRoot?.elementFromPoint(x, y); inner && inner !== top; inner = top.shadowRoot?.elementFromPoint(x, y)) top = inner;
		return top;
	};
	const looks = new Map();
	const lookOf = (element) => {
		if (!looks.has(element)) {
			const { backgroundColor, opacity, mixBlendMode, clipPath, maskImage, borderTopLeftRadius, borderTopRightRadius, borderBottomLeftRadius, borderBottomRightRadius, overflow, position } = getComputedStyle(element);
			const { width, height } = element.getBoundingClientRect();
			/** `16px`, `50%` or `16px 8px`, as the widest corner of the four. */
			const radius = (axis, size) => Math.min(size / 2, Math.max(...[borderTopLeftRadius, borderTopRightRadius, borderBottomLeftRadius, borderBottomRightRadius].map((corner) => {
				const part = corner.split(' ')[axis] ?? corner;
				return part.endsWith('%') ? parseFloat(part) / 100 * size : parseFloat(part) || 0;
			})));
			looks.set(element, {
				// A picture or a gradient is not looked at: then the frames stay, as they do beyond the height of the window.
				// A color with an alpha ends on it: `rgba(0, 0, 0, 0.5)`, `color(srgb 0 0 0 / 0.5)`.
				filled: !/^rgba\(|\/|^transparent$/.test(backgroundColor),
				// What is behind it can show through, or next to its shape.
				faded: Number(opacity) < 1 || mixBlendMode !== 'normal' || clipPath !== 'none' || maskImage !== 'none',
				clips: overflow !== 'visible',
				fixed: position === 'fixed',
				rx: radius(0, width),
				ry: radius(1, height),
			});
		}
		return looks.get(element);
	};
	/** The part of an element that can lie over another: not what a scrolling parent cuts off. */
	const coverOf = (element) => {
		let { left, top, right, bottom } = element.getBoundingClientRect();
		// What is fixed, or in the top layer, is cut off by nothing around it.
		const isFree = (one) => lookOf(one).fixed || one.matches(':modal, :popover-open');
		for (let inner = element, parent; !isFree(inner) && (parent = parentOf(inner)) && parent !== document.body && parent !== document.documentElement; inner = parent) {
			if (!lookOf(parent).clips) continue;
			const edge = parent.getBoundingClientRect();
			[left, top, right, bottom] = [Math.max(left, edge.left), Math.max(top, edge.top), Math.min(right, edge.right), Math.min(bottom, edge.bottom)];
		}
		const { rx, ry } = lookOf(element);
		return { x: Math.round(left + scrollX), y: Math.round(top + scrollY), w: Math.round(right - left), h: Math.round(bottom - top), rx, ry };
	};
	/** The outermost filled element that lies over this one here. A backdrop one can see through hides nothing. */
	const overAt = (target, own, x, y) => {
		let over = null;
		let element = topAt(x, y);
		for (; element && !own.has(element); element = parentOf(element)) {
			const { filled, faded } = lookOf(element);
			if (faded) over = null;
			else if (filled) {
				const rect = element.getBoundingClientRect();
				if (x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom) over = element;
			}
		}
		// What is inside the element is a part of it.
		return element === target ? null : over;
	};
	const isInModal = (element) => Boolean(element) && (element.matches(':modal') || isInModal(parentOf(element)));
	const underOf = (element) => {
		const rect = element.getBoundingClientRect();
		if (rect.width < 1 || rect.height < 1) return {};
		const own = new Set();
		for (let parent = element; parent; parent = parentOf(parent)) own.add(parent);
		// The browser does not find what takes no clicks, so what it finds there can be behind the element.
		if (getComputedStyle(element).pointerEvents === 'none' || [...own].some((one) => one.inert)) return {};
		// Nor does it find a popover next to an open modal window, and that can be the one on top.
		const isPopover = [...own].some((one) => one.matches(':popover-open'));
		const found = new Set();
		let isHidden = true;
		for (const across of [0.02, 0.25, 0.5, 0.75, 0.98]) {
			for (const down of [0.05, 0.5, 0.95]) {
				const over = overAt(element, own, rect.left + rect.width * across, rect.top + rect.height * down);
				if (over && !(isPopover && isInModal(over))) found.add(over);
				else isHidden = false;
			}
		}
		return found.size === 0 ? {} : { under: [...found], hidden: isHidden };
	};
	const places = new Map([...document.querySelectorAll('*')].map((element, index) => [element, index]));
	/** Where an element is in the document. One in a shadow root comes right after its host. */
	const placeOf = (element) => places.get(element) ?? placeOf(element.getRootNode().host) + 0.5;
	const own = [...places.keys()].filter((element) => element.localName.startsWith('nldd-'));
	const unders = new Map(own.map((element) => [element, underOf(element)]));
	const covers = new Set([...unders.values()].flatMap(({ under = [] }) => under));
	const listed = [...new Set([...own, ...covers])].sort((a, b) => placeOf(a) - placeOf(b));
	const numbers = new Map(listed.map((element, index) => [element, index]));
	return listed.map((element) => {
		// Counted in elements of this list: what comes after this one and is deeper, is then inside it.
		let depth = 0;
		for (let parent = parentOf(element); parent; parent = parentOf(parent)) if (numbers.has(parent)) depth++;
		const { under, hidden } = unders.get(element) ?? {};
		return {
			tag: element.localName,
			depth,
			...boxOf(element),
			...(!unders.has(element) && { app: true }),
			...(under && { hidden, under: under.map((over) => ({ ...coverOf(over), of: numbers.get(over) })) }),
		};
	});
}

/**
 * Runs in a page of its own, which has compare-core.js: reads the pixels of
 * both screenshots, asks the core what changed, and draws the image.
 */
async function drawInPage({ before, after, labels }) {
	/* global comparePages, isDrawn */
	const load = (data) => new Promise((done) => {
		const image = new Image();
		image.onload = () => done(image);
		image.src = `data:image/png;base64,${data}`;
	});
	const [a, b] = await Promise.all([load(before.png), load(after.png)]);
	const pixels = (image) => {
		const context = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true });
		context.drawImage(image, 0, 0);
		return context.getImageData(0, 0, image.width, image.height);
	};
	const { identical, marks, replaced } = comparePages(pixels(a), before.boxes, pixels(b), after.boxes);

	const SCALE = 0.6;
	const GAP = 20;
	const TOP = 76;
	const width = Math.round(Math.max(a.width, b.width) * SCALE);
	const height = Math.round(Math.max(a.height, b.height) * SCALE);
	const canvas = new OffscreenCanvas(width * 2 + GAP * 3, height + TOP + GAP);
	const context = canvas.getContext('2d');
	context.fillStyle = '#f3f4f6';
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.font = '600 18px system-ui, sans-serif';
	context.fillStyle = '#111';
	context.fillText(labels.before, GAP, 30);
	context.fillText(labels.after, GAP * 2 + width, 30);
	const COLORS = { size: '#d6006e', look: '#0b6bcb', gone: '#b42318', new: '#157f3b', pixels: '#6b7280' };
	context.font = '14px system-ui, sans-serif';
	let legendX = GAP;
	for (const kind of Object.keys(COLORS)) {
		const number = marks.filter((mark) => mark.kind === kind).length;
		if (number === 0) continue;
		context.fillStyle = COLORS[kind];
		context.fillRect(legendX, 46, 12, 12);
		context.fillStyle = '#111';
		const text = `${labels.kinds[kind]} (${number})`;
		context.fillText(text, legendX + 18, 57);
		legendX += context.measureText(text).width + 44;
	}
	context.drawImage(a, GAP, TOP, Math.round(a.width * SCALE), Math.round(a.height * SCALE));
	context.drawImage(b, GAP * 2 + width, TOP, Math.round(b.width * SCALE), Math.round(b.height * SCALE));
	context.lineWidth = 2;
	for (const mark of marks) {
		context.strokeStyle = COLORS[mark.kind];
		context.fillStyle = `${COLORS[mark.kind]}1f`;
		for (const [box, left] of [[mark.before, GAP], [mark.after, GAP * 2 + width]]) {
			if (!isDrawn(box)) continue;
			const rect = [left + box.x * SCALE, TOP + box.y * SCALE, box.w * SCALE, box.h * SCALE];
			context.save();
			// Not over what lies on top of the element, such as a window.
			for (const { x, y, w, h } of box.under ?? []) {
				const clip = new Path2D();
				clip.rect(0, 0, canvas.width, canvas.height);
				clip.rect(left + x * SCALE, TOP + y * SCALE, w * SCALE, h * SCALE);
				context.clip(clip, 'evenodd');
			}
			// A block of pixels can span a whole page: a tint over that hides more than it says.
			if (mark.kind !== 'pixels') context.fillRect(...rect);
			context.strokeRect(...rect);
			context.restore();
		}
	}
	const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
	let binary = '';
	for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return { png: btoa(binary), identical, replaced, heightBefore: a.height, heightAfter: b.height, marks: marks.map(({ tag, kind }) => ({ tag, kind })) };
}

/** What a kind of mark is called in the image. The people who look at it read Dutch. */
const KINDS = { size: 'andere maat', look: 'ziet er anders uit', gone: 'niet meer getekend', new: 'nieuw getekend', pixels: 'andere pixels, buiten een element' };

/** Runs in the page: whether design system elements are on it, also in a shadow root of the app, and whether one of them came to life. */
function componentsInPage() {
	const found = { some: false, alive: false };
	const look = (root) => {
		for (const element of root.querySelectorAll('*')) {
			if (element.localName.startsWith('nldd-')) {
				found.some = true;
				if (element.matches(':defined')) found.alive = true;
			}
			if (element.shadowRoot) look(element.shadowRoot);
		}
	};
	look(document);
	return found;
}

/**
 * Runs in the page that is photographed: how much taller the window has to be to show it all. A photograph of a
 * whole page follows the document, and an app in an `nldd-page` scrolls inside that, so there the rest would be
 * out of sight.
 */
function hiddenInPage() {
	let hidden = 0;
	const look = (root) => {
		for (const element of root.querySelectorAll('*')) {
			if (element.shadowRoot) look(element.shadowRoot);
			// A list or a text field with a scrollbar of its own is not what the page scrolls in.
			if (element === document.scrollingElement || element.clientHeight < innerHeight * 0.4) continue;
			const more = element.scrollHeight - element.clientHeight;
			if (more > hidden && ['auto', 'scroll'].includes(getComputedStyle(element).overflowY)) hidden = more;
		}
	};
	look(document);
	return hidden;
}

/**
 * Gives both pages the height at which neither has anything out of sight: the same one, so that alone makes no
 * difference. A page can load more as it gets taller, so each time it waits until that is in.
 * @returns {Promise<string[]>} what did not load, in either of the two
 */
async function showAll(opened, { width, height }) {
	const pages = opened.map(({ page }) => page);
	for (let round = 0; ; round++) {
		const missing = [...new Set((await Promise.all(opened.map(({ settle }) => settle()))).flat())];
		const hidden = Math.max(...await Promise.all(pages.map((page) => page.evaluate(hiddenInPage))));
		if (hidden === 0 || height >= MAX_HEIGHT || round === 5) return missing;
		height = Math.min(height + hidden, MAX_HEIGHT);
		await Promise.all(pages.map((page) => page.setViewportSize({ width, height })));
		await Promise.all(pages.map((page) => page.waitForTimeout(400)));
	}
}

/**
 * Runs in the page: ends every animation, and holds one that runs on at its first frame. Two moments of a spinner
 * are no change. Playwright takes such an animation away, and with it what only its keyframes draw.
 */
function holdStill() {
	const look = (root) => {
		for (const animation of root.getAnimations()) {
			// Paused, or driven by scrolling: it stands still already, and its end is not what a reader sees.
			if (animation.playState === 'paused' || animation.timeline?.source !== undefined) continue;
			try {
				animation.finish();
			} catch {
				animation.pause();
				animation.currentTime = animation.effect?.getTiming().delay ?? 0;
			}
		}
		for (const element of root.querySelectorAll('*')) {
			if (element.shadowRoot) look(element.shadowRoot);
			// A frame of the site itself: another one shows nothing of what is in it.
			if (element.contentDocument) look(element.contentDocument);
		}
	};
	look(document);
}

async function capture(page) {
	const rest = await page.evaluate(hiddenInPage);
	const height = await page.evaluate(() => document.documentElement.scrollHeight);
	const clip = height > MAX_HEIGHT ? { clip: { x: 0, y: 0, width: page.viewportSize().width, height: MAX_HEIGHT } } : {};
	await page.evaluate(holdStill);
	const png = (await page.screenshot({ fullPage: true, ...clip })).toString('base64');
	return { png, boxes: await page.evaluate(boxesInPage), cut: rest > 0 || height > MAX_HEIGHT };
}

/** `/over/ons/` on a phone as a file name: `over_ons-mobile.png`. */
const imageName = (path, viewport) => `${path.replace(/[^\w.-]+/g, '_').replace(/^[_-]+|_$/g, '') || 'home'}-${viewport}.png`;

/** The pages that show most come first: the most marks, and the desk before the phone. */
const byMarks = (a, b) => b.marks - a.marks || Number(b.viewport === 'desktop') - Number(a.viewport === 'desktop') || a.path.localeCompare(b.path);

/**
 * What a comparison found, as Markdown for under a pull request: the counts,
 * the images that show most, and the pages that differ without an image here.
 * In Dutch, as the report of `nldd upgrade`. The images are named relative to
 * the directory they are in.
 * @param {object[]} results - from compareSites()
 * @param {number} [max] - how many images the text shows
 */
export function formatComparison(results, max = 3) {
	const plural = (count, one, more) => `${count} ${count === 1 ? one : more}`;
	const widthOf = ({ viewport }) => (viewport === 'desktop' ? 'bureau' : 'telefoon');
	const failed = results.filter((result) => result.error);
	const compared = results.filter((result) => result.viewport && !result.error);
	const differing = compared.filter((result) => result.file).sort(byMarks);
	const pages = new Set(compared.map(({ path }) => path)).size;
	const isWhole = compared.length === results.length && !compared.some(({ missing, cut, landed }) => missing || cut || landed);
	const outcome = differing.length === 0
		? `Geen verschil gevonden${isWhole ? '' : ' op wat vergeleken is'}.`
		: `${differing.length} van de ${plural(compared.length, 'beeld verschilt', 'beelden verschillen')}${differing.length > max ? '; hier staan de pagina\'s waar het meeste verschilt' : ''}.`;
	const lines = ['## In beeld', '', compared.length === 0
		? '**Er is geen enkele pagina vergeleken.** Of er iets anders uitziet, is dus niet bekend.'
		: `${plural(pages, 'pagina', "pagina's")} voor en na de upgrade, op de breedte van een bureau en van een telefoon. ${outcome}`];
	// One image per page: the viewport that shows most. The other one is in the list below.
	const shown = [];
	for (const result of differing) if (shown.length < max && !shown.some(({ path }) => path === result.path)) shown.push(result);
	for (const { path, viewport, file, marks } of shown) lines.push('', `### \`${path}\` (${widthOf({ viewport })}, ${plural(marks, 'verschil', 'verschillen')})`, '', `![${path.replace(/[[\]]/g, ' ')}, voor en na](./${file})`);
	const rest = differing.filter((result) => !shown.includes(result));
	if (rest.length > 0) lines.push('', '<details>', `<summary>Verschilt ook (${rest.length})</summary>`, '', ...rest.map(({ path, viewport, marks }) => `- \`${path}\` (${widthOf({ viewport })}): ${plural(marks, 'verschil', 'verschillen')}`), '', '</details>');
	const list = (title, found, line) => found.length > 0 && lines.push('', title, '', ...found.map((result) => `- \`${result.path}\`${result.viewport ? ` (${widthOf(result)})` : ''}${line(result)}`));
	list('Niet helemaal geladen, dus hier kan een verschil gemist zijn:', compared.filter(({ missing }) => missing), ({ missing }) => `, zonder ${missing.map((file) => `\`${file}\``).join(', ')}`);
	list('Leidde naar een andere pagina, en die is vergeleken:', compared.filter(({ landed }) => landed), ({ landed }) => `: ${landed.map((path) => `\`${path}\``).join(' en ')}`);
	list('Langer dan een beeld kan zijn, dus het onderste deel is niet vergeleken:', compared.filter(({ cut }) => cut), () => '');
	list('Alleen in de versie van voor de upgrade:', results.filter(({ only }) => only === 'before'), () => '');
	list('Alleen in de versie van na de upgrade:', results.filter(({ only }) => only === 'after'), () => '');
	if (failed.length > 0) lines.push('', 'Niet vergeleken:', '', ...failed.map(({ path, viewport, error }) => `- \`${path}\` (${widthOf({ viewport })}): ${error}`));
	return `${lines.join('\n')}\n`;
}

/**
 * Opens what a page only shows after a click, such as a window or a menu. A click may lead to another page: that was
 * asked for, so `landed` stays what it was before it.
 */
async function clickThrough(opened, clicks) {
	const { landed } = opened;
	for (const selector of clicks) {
		await opened.page.locator(selector).filter({ visible: true }).first().click({ timeout: 10_000 });
		// What opens has as long to load as a page.
		await opened.settle({ again: true });
	}
	return clicks.length > 0 ? Object.defineProperty(opened, 'landed', { value: landed }) : opened;
}

/**
 * @param {object} options
 * @param {string} options.root - the project
 * @param {string} options.before - a directory with a built site, or the address of a running one
 * @param {string} options.after - the same, for the new version
 * @param {string[]} [options.paths] - the pages, below the address of each version. Without: every page the two
 *   builds have, or for two running sites the two addresses themselves. What opens with a click follows the page
 *   as Playwright selectors, clicked in turn: `/berichten -> text=Bericht van Anna`
 * @param {string} options.out - where the images and results.json go
 * @param {{ before: string, after: string }} [options.labels] - the titles above the two halves
 * @param {string} [options.storageState] - a Playwright storage state, for a site behind a login
 * @param {string} [options.playwright] - a playwright module, instead of the project's
 * @param {(line: string) => void} [options.onPage] - called with one line per page as it is done
 * @returns {Promise<object[]>} one entry per page and viewport, and one per page that only one build has, with `only`
 */
export async function compareSites({ root, before, after, paths = [], out, labels = { before: 'Voor', after: 'Na' }, storageState, playwright, onPage = () => {} }) {
	const places = { before, after };
	const built = {};
	for (const [version, place] of Object.entries(places)) {
		if (isUrl(place)) continue;
		built[version] = pagesOf(resolve(root, place));
		if (built[version].length === 0) throw new Error(`There is no page in ${place}: it takes the directory with a built site, with an .html file in it.`);
	}
	const isIn = (version, path) => paths.length > 0 || !built[version] || built[version].includes(path);
	const known = [...new Set([...(built.after ?? []), ...(built.before ?? [])])];
	// `undefined` is the page at the two addresses.
	const pages = paths.length > 0 ? paths : known.length > 0 ? known : [undefined];
	const outDir = resolve(root, out);
	mkdirSync(outDir, { recursive: true });
	const servers = [];
	/** Where a page of this version is: below the path of its address, as two versions can run next to each other on one host. */
	const addressIn = async (place) => {
		if (isUrl(place)) {
			const { origin, pathname } = new URL(place);
			return (path) => (path === undefined ? place : `${origin}${pathname.replace(/\/[^/]*\.html?$|\/$/, '')}/${path.replace(/^\//, '')}`);
		}
		const server = await serveDirectory(resolve(root, place));
		servers.push(server);
		return (path) => server.origin + path;
	};
	const browser = await launchBrowser({ root, module: playwright });
	const results = [];
	const taken = new Set();
	/** Two pages can come to the same name, as `/a/b/` and `/a_b/` do, and the second would replace the image of the first. */
	const freeName = (path, viewport) => {
		let name = imageName(path, viewport);
		for (let number = 2; taken.has(name); number++) name = imageName(`${path}-${number}`, viewport);
		taken.add(name);
		return name;
	};
	try {
		const address = { before: await addressIn(before), after: await addressIn(after) };
		const composer = await (await browser.newContext()).newPage();
		await composer.addScriptTag({ content: coreForPage() });
		for (const [index, page] of pages.entries()) {
			const path = page ?? (new URL(after).pathname + new URL(after).search);
			const only = !isIn('after', path) ? 'before' : !isIn('before', path) ? 'after' : undefined;
			if (only) {
				results.push({ path, only });
				onPage(`${path}: only in ${places[only]}, so not compared`);
				continue;
			}
			const [start, ...clicks] = page?.split(' -> ') ?? [page];
			for (const [viewport, size] of Object.entries(VIEWPORTS)) {
				// A context per side: two servers on one host would share their cookies.
				const contexts = await Promise.all(['before', 'after'].map(() => browser.newContext({
					viewport: size,
					reducedMotion: 'reduce',
					colorScheme: 'light',
					...(storageState ? { storageState: resolve(root, storageState) } : {}),
				})));
				let result;
				try {
					const opened = await Promise.all(['before', 'after'].map((version, index) => openSettled(contexts[index], address[version](start)).then((one) => clickThrough(one, clicks)).catch((error) => {
						throw new Error(`${reasonOf(error)} (${version === 'before' ? labels.before : labels.after})`);
					})));
					// Two pages on which the design system did not run look the same, whatever the upgrade changed.
					const components = await Promise.all(opened.map((one) => one.page.evaluate(componentsInPage)));
					if (components.some(({ some }) => some) && !components.some(({ alive }) => alive)) throw new Error('the design system did not run here: no nldd element is registered');
					const missing = await showAll(opened, size);
					const [old, current] = await Promise.all(opened.map((one) => capture(one.page)));
					const landed = [...new Set(opened.filter((one) => one.landed).map((one) => new URL(one.landed).pathname))];
					const drawn = await composer.evaluate(drawInPage, { before: old, after: current, labels: { ...labels, kinds: KINDS } });
					// An app without its backend can come up empty on both sides, and a page without a component says nothing about the upgrade.
					if (drawn.identical && !components.some(({ some }) => some)) throw new Error('no component of the design system on it, in either version');
					const file = drawn.identical ? null : freeName(clicks.length > 0 ? `${start}-${index + 1}` : path, viewport); // By number: a selector is no name for a file.
					if (file) writeFileSync(join(outDir, file), Buffer.from(drawn.png, 'base64'));
					const counts = {};
					for (const { tag, kind } of drawn.marks) {
						const key = kind === 'pixels' ? 'pixels' : `${tag} ${kind}`;
						counts[key] = (counts[key] ?? 0) + 1;
					}
					result = { path, viewport, identical: drawn.identical, file, marks: drawn.marks.length, counts, replaced: drawn.replaced, heightBefore: drawn.heightBefore, heightAfter: drawn.heightAfter, consoleBefore: opened[0].messages, consoleAfter: opened[1].messages, ...(missing.length > 0 && { missing }), ...(landed.length > 0 && { landed }), ...((old.cut || current.cut) && { cut: true }) };
					onPage(`${path} ${viewport}: ${drawn.identical ? 'identical' : `${drawn.marks.length} marked`}, height ${drawn.heightBefore} -> ${drawn.heightAfter}${drawn.marks.length > 0 ? ` ${JSON.stringify(counts)}` : ''}${missing.length > 0 ? `, did not load completely, without ${missing.join(', ')}` : ''}${landed.length > 0 ? `, led to ${landed.join(', ')}` : ''}${result.cut ? ', only the top was compared' : ''}`);
				} catch (error) {
					result = { path, viewport, error: reasonOf(error) };
					onPage(`${path} ${viewport}: could not be compared: ${result.error}`);
				} finally {
					await Promise.all(contexts.map((context) => context.close()));
				}
				results.push(result);
			}
		}
	} finally {
		await browser.close();
		for (const server of servers) server.close();
	}
	writeFileSync(join(outDir, 'results.json'), JSON.stringify(results, null, '\t'));
	return results;
}
