#!/usr/bin/env node
/**
 * Draws the icons a web app manifest names, from the favicon of the default
 * and of every theme, into src/assets/favicon/[<theme>/]:
 * - app-icon-192.png and app-icon-512.png, the favicon as it is;
 * - app-icon-maskable-512.png, for Android, which may cut 10% off every side.
 *   The mark is drawn at 80%, so a circle of what is left shows what a circle
 *   over the whole favicon would. The ribbon still runs off the top.
 *
 * Run it after a favicon changed: `npm run generate:app-icons`. Not part of
 * generate:all, since the bytes of a PNG differ between versions of Chromium.
 * PLAYWRIGHT_EXECUTABLE points at another Chromium than the one Playwright
 * installed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { withPalette } from './lib/png-palette.js';
import { themeColors } from './lib/themes.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FAVICON_DIR = join(ROOT, 'src/assets/favicon');
const ICONS = [
	{ name: 'app-icon-192', size: 192 },
	{ name: 'app-icon-512', size: 512 },
	{ name: 'app-icon-maskable-512', size: 512, draw: maskable },
];
const VIEW_BOX = 'viewBox="0 0 1024 1024"';
/** The field behind the ribbon, which fills the canvas of the favicon and no more. */
const FIELD = 'd="M0 0h1024v1024H0z"';

/** The favicon on a canvas a quarter larger, with the field drawn out to its edges. */
function maskable(svg) {
	if (!svg.includes(VIEW_BOX) || !svg.includes(FIELD)) throw new Error('the favicon has another canvas or field than this script knows');
	return svg.replace(VIEW_BOX, 'viewBox="-128 -128 1280 1280"').replace(FIELD, 'd="M-128-128h1280v1280H-128z"');
}

const references = JSON.parse(readFileSync(join(ROOT, 'scripts/reference-colors.json'), 'utf8'));
const directories = [FAVICON_DIR, ...themeColors(references).map(({ name }) => join(FAVICON_DIR, name))];

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined });
try {
	const page = await browser.newPage();
	for (const { name, size, draw } of ICONS) {
		await page.setViewportSize({ width: size, height: size });
		for (const directory of directories) {
			const svg = readFileSync(join(directory, 'favicon.svg'), 'utf8');
			await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${draw ? draw(svg) : svg}`);
			writeFileSync(join(directory, `${name}.png`), withPalette(await page.screenshot()));
		}
	}
} finally {
	await browser.close();
}
console.log(`Drew ${directories.length * ICONS.length} icons → ${relative(ROOT, FAVICON_DIR)}/`);
