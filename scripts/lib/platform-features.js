/**
 * Which web platform features the components use that are not yet Baseline
 * "widely available", read from the source and the web-features data
 * (https://github.com/web-platform-dx/web-features), the data behind Baseline.
 *
 * The page /handleidingen/browserondersteuning/ (src/docs/browser-support.md)
 * says per feature what you get in a browser without it, and its test fails on
 * a feature that is used but not on the page. That keeps the page true: the
 * list here is computed, the page is written.
 *
 * It reads what ships: the stylesheets and the scripts of the components, the
 * utilities and the global styles, not the stories, the tests or the website.
 * A feature counts by its compat keys (the BCD keys web-features groups), each
 * with its own status: `display: grid` is widely available while
 * `grid-template-rows: subgrid` is not. A key is found with a pattern for its
 * kind (a property, a value, a selector, an at-rule, a media feature, a CSS
 * function or unit, a DOM member, an HTML attribute); a kind it has no pattern
 * for is not looked for. That makes it a net, not a proof: what it finds is
 * there, and the page's own reading decides what it means.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { features } from 'web-features';

/** What ships: the folders under src that dist is built from. */
const SOURCE_DIRS = ['src/components', 'src/utilities', 'src/assets/styles'];

/** Files that do not ship. */
const SKIP_FILE = /\.(test|stories|fixtures)\.ts$|\.generated\.ts$|test-utils|\.d\.ts$/;

/**
 * The interfaces whose members a component reaches. A DOM member is looked for
 * by its name alone, so one of an interface no component touches (the
 * `duration` of a WebCodecs chunk, the `transform` of an XR pose) would match
 * every `.duration` and `.transform` in the source.
 */
const DOM_INTERFACES = new Set([
	'Element', 'HTMLElement', 'ElementInternals', 'Document', 'ShadowRoot', 'Window', 'Navigator',
	'HTMLInputElement', 'HTMLImageElement', 'HTMLDialogElement', 'File', 'CustomStateSet',
]);

/** How the source names the one instance of a global interface. */
const GLOBALS = { Window: 'window|globalThis|self', Navigator: 'navigator', Document: 'document' };

/** All files under the given folders, relative to `root`. */
function listFiles(root, dirs) {
	const files = [];
	const walk = (dir) => {
		for (const name of readdirSync(dir)) {
			const path = join(dir, name);
			if (statSync(path).isDirectory()) walk(path);
			else files.push(path);
		}
	};
	for (const dir of dirs) walk(join(root, dir));
	return files.map((path) => relative(root, path)).filter((path) => !SKIP_FILE.test(path)).sort();
}

/** Comments out, so a feature named in a comment does not count as used. */
function stripComments(text) {
	return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:\\'"`])\/\/[^\n]*/g, '$1');
}

/** The CSS of a file: a stylesheet whole, or the css`` templates of a script. */
function cssOf(path, text) {
	if (path.endsWith('.css')) return text;
	return [...text.matchAll(/\bcss`([^`]*)`/g)].map((m) => m[1]).join('\n');
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A name that is not part of a longer one. */
const word = (name) => `(?<![\\w-])${escape(name)}(?![\\w-])`;

/**
 * The pattern that finds a compat key, and in which text: `css` for the
 * stylesheets, `script` for the scripts and their templates. Null for a key
 * this scan does not look for. `featureName` is the name web-features gives
 * the feature the key belongs to.
 */
export function matcherFor(key, featureName) {
	const parts = key.split('.');
	// Descriptive subkeys (`multiple_backgrounds`) name no syntax.
	if (parts.slice(2).some((part) => part.includes('_'))) return null;
	const [area, group, a, b, c] = parts;
	if (area === 'css') {
		if (group === 'properties' && a && !b) return { in: 'css', re: new RegExp(`(?:^|[{;\\s(])${escape(a)}\\s*:`, 'm') };
		if (group === 'properties' && a && b && !c) return { in: 'css', re: new RegExp(`(?:^|[{;\\s(])${escape(a)}\\s*:[^;{}]*${word(b)}`, 'm') };
		if (group === 'selectors' && a && !b && a !== 'nesting') return { in: 'css', re: new RegExp(`(?<![\\w-]):{1,2}${escape(a)}(?![\\w-])`) };
		if (group === 'at-rules' && a && !b) return { in: 'css', re: new RegExp(`@${escape(a)}(?![\\w-])`) };
		if (group === 'at-rules' && a === 'media' && b && !c) return { in: 'css', re: new RegExp(`\\(\\s*${escape(b)}\\s*[:)]`) };
		if (group === 'types' && a === 'length' && b && !c) return { in: 'css', re: new RegExp(`\\d${escape(b)}(?![\\w-])`) };
		// A type is looked for as a function, and only when the feature is that
		// function: `contrast-color()` is, the `round` keyword of `corner-shape` is
		// not, and would match every `round()`.
		const fn = c ?? b ?? a;
		if (group === 'types' && fn && featureName?.includes(`${fn}()`)) {
			return { in: 'css', re: new RegExp(`(?<![\\w-])${escape(fn)}\\(`) };
		}
		return null;
	}
	if (area === 'api' && DOM_INTERFACES.has(group) && a && !b && a !== group) {
		// A global is reached by its name; `.open` alone is any object's `open`.
		const owner = GLOBALS[group] ? `(?<![\\w$.])(?:${GLOBALS[group]})` : '';
		return { in: 'script', re: new RegExp(`${owner}\\.${escape(a)}(?![\\w$-])`) };
	}
	if (area === 'html' && group === 'global_attributes' && a && !b) {
		return { in: 'script', re: new RegExp(`(?<![\\w.-])[?.]?${escape(a)}(?==|\\s*>)`) };
	}
	return null;
}

/**
 * Every feature with a key the source uses that is not "widely available":
 * its id, its name, the weakest status of those keys (`'low'` for newly
 * available, `false` for not yet in every major browser), the keys and the
 * files that use them.
 *
 * @param {{ root: string, files?: string[] }} options `files` limits the scan, for tests.
 * @returns {Map<string, { id: string, name: string, baseline: 'low' | false, keys: Set<string>, files: Set<string> }>}
 */
export function scanPlatformFeatures({ root, files = listFiles(root, SOURCE_DIRS) }) {
	const texts = files.map((path) => {
		const text = stripComments(readFileSync(join(root, path), 'utf8'));
		// Quoted strings out of the script: `'components.popover.close'` is a key, not the `popover` property.
		const script = path.endsWith('.css') ? '' : text.replace(/\bcss`[^`]*`/g, '').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
		return { path, css: cssOf(path, text), script };
	});
	const found = new Map();
	for (const [id, feature] of Object.entries(features)) {
		if (feature.kind !== 'feature') continue;
		for (const [key, status] of Object.entries(feature.status?.by_compat_key ?? {})) {
			if (status.baseline === 'high') continue;
			const matcher = matcherFor(key, feature.name);
			if (!matcher) continue;
			for (const text of texts) {
				if (!matcher.re.test(text[matcher.in])) continue;
				if (!found.has(id)) found.set(id, { id, name: feature.name, baseline: 'low', keys: new Set(), files: new Set() });
				const entry = found.get(id);
				entry.keys.add(key);
				entry.files.add(text.path);
				// The weakest key it uses: `forced-colors` is widely available, but
				// `forced-color-adjust`, which is part of it, is not in Safari.
				if (status.baseline === false) entry.baseline = false;
			}
		}
	}
	return found;
}
