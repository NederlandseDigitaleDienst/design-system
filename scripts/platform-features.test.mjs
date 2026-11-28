import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matcherFor, scanPlatformFeatures } from './lib/platform-features.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(root, 'src/docs/browser-support.md'), 'utf8');

/** The feature ids in the table under a heading of the page. */
function listedUnder(heading) {
	const section = page.split(/^## /m).find((part) => part.startsWith(`${heading}\n`));
	assert.ok(section, `the page has a section "${heading}"`);
	return new Set([...section.matchAll(/^\| `([\w-]+)` \|/gm)].map((m) => m[1]));
}

const SECTIONS = { low: 'Nieuw beschikbaar', false: 'Nog niet overal' };
const found = scanPlatformFeatures({ root });

test('every feature the components use that is not widely available is on the page, under its status', () => {
	const missing = [];
	for (const feature of found.values()) {
		const heading = SECTIONS[String(feature.baseline)];
		if (!listedUnder(heading).has(feature.id)) {
			missing.push(`${feature.id} (${feature.name}) under "${heading}", used in ${[...feature.files].join(', ')}`);
		}
	}
	assert.deepEqual(missing, [], 'Add these to src/docs/browser-support.md, with what a browser without them shows');
});

test('every feature on the page is still used, and still not widely available', () => {
	const stale = [];
	for (const [status, heading] of Object.entries(SECTIONS)) {
		for (const id of listedUnder(heading)) {
			const feature = found.get(id);
			if (!feature) stale.push(`${id}: no longer used, or widely available now`);
			else if (String(feature.baseline) !== status) stale.push(`${id}: belongs under "${SECTIONS[String(feature.baseline)]}"`);
		}
	}
	assert.deepEqual(stale, [], 'Move or remove these in src/docs/browser-support.md');
});

test('a property, a value, a selector, an at-rule and a media feature are found in CSS', () => {
	const finds = (key, css, name) => matcherFor(key, name)?.re.test(css) ?? false;
	assert.equal(finds('css.properties.field-sizing', 'a { field-sizing: content; }'), true);
	assert.equal(finds('css.properties.field-sizing', 'a { --field-sizing: content; }'), false);
	assert.equal(finds('css.properties.text-wrap.pretty', 'a { text-wrap: pretty; }'), true);
	assert.equal(finds('css.properties.text-wrap.pretty', 'a { text-wrap: balance; }'), false);
	assert.equal(finds('css.selectors.details-content', 'a::details-content { }'), true);
	assert.equal(finds('css.at-rules.starting-style', '@starting-style { a { opacity: 0; } }'), true);
	assert.equal(finds('css.at-rules.media.prefers-reduced-transparency', '@media (prefers-reduced-transparency: reduce) { }'), true);
});

test('a CSS type counts as a function only when the feature is that function', () => {
	assert.equal(matcherFor('css.types.color.contrast-color', 'contrast-color()')?.re.test('color: contrast-color(red)'), true);
	// The `round` keyword of corner-shape would otherwise match every round().
	assert.equal(matcherFor('css.types.corner-shape-value.round', 'corner-shape'), null);
});

test('a member of a global needs the global in front of it, and keys in strings do not count', () => {
	const matcher = matcherFor('api.Window.navigation');
	assert.equal(matcher.re.test('window.navigation.addEventListener'), true);
	assert.equal(matcher.re.test('this.navigation = true'), false);
	assert.equal(matcherFor('api.WebGLRenderingContext.drawArrays'), null);
	const scan = scanPlatformFeatures({ root, files: ['src/components/layout/popover/popover.i18n.ts'] });
	assert.equal(scan.has('popover'), false);
});
