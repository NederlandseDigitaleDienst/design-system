#!/usr/bin/env node
/**
 * Writes the stylesheets and fonts the package ships to dist.
 *
 * Teams read these files by path: a site without a bundler, a Dockerfile, a
 * template. So a name in dist/css is public, and the place of a source is not.
 * - A source that moves gets its new place in SHIPPED. Its name stays. The website and the tests
 *   name some sources too: search for the old path.
 * - A stylesheet that gets another name leaves its old one in FORMER.
 * - Every stylesheet stands on its own: no import of another one, and its fonts
 *   in dist/fonts. How it is put together can change without anyone noticing.
 * `check:public-paths` holds the result against the last release.
 *
 * `generate-lint-data.js` reads `shippedStylesheets()` to know which CSS is the
 * design system's own.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, posix, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const styles = 'src/assets/styles';
const FONT_FILES = 'src/assets/fonts';
const THEMES = `${styles}/themes`;

/** The name in dist/css, and the source it comes from. */
const SHIPPED = {
	'theme-base.css': `${styles}/theme-base.css`,
	'fonts/rijksoverheid.css': `${styles}/fonts/rijksoverheid.css`,
	'fonts/inter.css': `${styles}/fonts/inter.css`,
	'fonts/jetbrains-mono.css': `${styles}/fonts/jetbrains-mono.css`,
	'colors/accent.generated.css': `${styles}/colors/accent.generated.css`,
	'colors/neutral.generated.css': `${styles}/colors/neutral.generated.css`,
	'document/reset.css': `${styles}/document/reset.css`,
	'document/fouc.css': `${styles}/document/fouc.css`,
	'rich-text.css': 'src/components/content/rich-text/rich-text.css',
	'title.css': 'src/components/content/title/title.css',
	'text.css': 'src/components/content/text/text.css',
	'link.css': 'src/components/navigation/link/link.css',
	'dropdown.css': 'src/components/inputs/dropdown/dropdown.css',
	'form.css': 'src/components/forms/form/form.css',
	...Object.fromEntries(readdirSync(resolve(root, THEMES)).filter((file) => file.endsWith('.css')).sort().map((file) => [`themes/${file}`, `${THEMES}/${file}`])),
};

/** Global stylesheets every page loads, in order, after its fonts and the tokens. A new one goes in SHIPPED and here. */
const GLOBAL = ['document/reset.css', 'rich-text.css', 'title.css', 'text.css', 'link.css', 'dropdown.css', 'form.css', 'document/fouc.css'];

/** Stylesheets made of others, in order. `tokens.css` is from before 0.35.0, for a site that still reads it. */
const ENTRIES = {
	'global.css': ['fonts/rijksoverheid.css', 'fonts/jetbrains-mono.css', 'theme-base.css', ...GLOBAL],
	'global-open-font.css': ['fonts/inter.css', 'fonts/jetbrains-mono.css', 'theme-base.css', ...GLOBAL],
	'tokens.css': ['fonts/rijksoverheid.css', 'fonts/jetbrains-mono.css', 'theme-base.css'],
};

/**
 * Old names that teams still read, and the stylesheet that has its content now. They stay, without an end date: a name
 * costs one line here and a copy in dist/css, and a site that reads one that went loses its styles without an error.
 */
const FORMER = {
	'variables.css': 'theme-base.css',
	'themes.css': 'themes/all.css',
	'colors.generated.css': 'colors/accent.generated.css',
	'document-reset.css': 'document/reset.css',
	'fouc.css': 'document/fouc.css',
	'rijksoverheid-fonts.css': 'fonts/rijksoverheid.css',
	'inter-font.css': 'fonts/inter.css',
	'jetbrains-mono-font.css': 'fonts/jetbrains-mono.css',
};

/** The source of every stylesheet the package ships, as absolute paths. */
export function shippedStylesheets() {
	return Object.values(SHIPPED).map((path) => resolve(root, path));
}

/** A source with its imports written out and its fonts where dist has them, for a stylesheet with this name. */
export function standalone(source, name) {
	const from = relative(root, source);
	if (!existsSync(source)) throw new Error(`${from} is not there. Did it move? Change its place in SHIPPED in scripts/build-styles.js, or in the @import that names it.`);
	return readFileSync(source, 'utf8')
		.replace(/^@import (["'])(\.[^"']+)\1;\n/gm, (_, quote, path) => standalone(resolve(dirname(source), path), name))
		.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (whole, quote, path) => {
			if (/^(data:|https?:|#)/.test(path)) return whole;
			const font = relative(resolve(root, FONT_FILES), resolve(dirname(source), path)).split(sep).join('/');
			if (font.startsWith('..') || !font.endsWith('.woff2')) throw new Error(`${from} reads ${path}, which is no .woff2 in ${FONT_FILES}. The package ships only those.`);
			return `url('${posix.relative(posix.dirname(`css/${name}`), `fonts/${font}`)}')`;
		});
}

/** Every stylesheet in dist/css by its name, with its text. */
export function builtStylesheets() {
	const textOf = (part, name) => {
		if (!SHIPPED[part]) throw new Error(`${name} is made of ${part}, which is not in SHIPPED in scripts/build-styles.js.`);
		return standalone(resolve(root, SHIPPED[part]), name);
	};
	const made = { ...Object.fromEntries(Object.keys(SHIPPED).map((name) => [name, [name]])), ...ENTRIES, ...Object.fromEntries(Object.entries(FORMER).map(([name, now]) => [name, [now]])) };
	return Object.fromEntries(Object.entries(made).map(([name, parts]) => [name, parts.map((part) => textOf(part, name)).join('\n')]));
}

function build() {
	const css = resolve(root, 'dist/css');
	const fonts = resolve(root, 'dist/fonts');
	rmSync(css, { recursive: true, force: true });
	rmSync(fonts, { recursive: true, force: true });
	mkdirSync(fonts, { recursive: true });

	for (const [name, text] of Object.entries(builtStylesheets())) {
		mkdirSync(dirname(resolve(css, name)), { recursive: true });
		writeFileSync(resolve(css, name), text);
	}

	// The type of every stylesheet export: an import for its side effect, without a value.
	writeFileSync(resolve(css, 'stylesheet.d.ts'), 'export {};\n');

	const fontFiles = resolve(root, FONT_FILES);
	for (const file of readdirSync(fontFiles).filter((name) => name.endsWith('.woff2'))) copyFileSync(resolve(fontFiles, file), resolve(fonts, file));
}

// Node gives this module by its real path, and argv by the path it was called with.
if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
	try {
		build();
	} catch (error) {
		console.error(error.message);
		process.exit(1);
	}
}
