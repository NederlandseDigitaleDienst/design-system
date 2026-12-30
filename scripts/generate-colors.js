#!/usr/bin/env node
/**
 * Generate the OKLCH color scales of every theme.
 *
 * Reads scripts/reference-colors.json, calls scripts/generate-palette.py per
 * scale, and writes two files to src/assets/styles/colors/:
 * - accent.generated.css: the scale of every reference color. theme-base.css
 *   imports it, because a tag, a status or a theme reads any of them by name.
 * - neutral.generated.css: the gray of every theme, as `<theme>-neutral`. No
 *   stylesheet imports it: in an app the gray is `--primitives-color-neutral-*`,
 *   which theme-base.css and each theme set to the values here.
 *
 * Run manually after changing the reference colors:
 *   npm run generate:colors
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_THEME, neutralReference } from './lib/themes.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = join(ROOT, 'scripts/reference-colors.json');
const SCRIPT = join(ROOT, 'scripts/generate-palette.py');
const OUTPUT_DIR = join(ROOT, 'src/assets/styles/colors');

const references = JSON.parse(readFileSync(CONFIG, 'utf8'));
const colors = references.filter((color) => !color.neutral);
const defaultNeutral = references.find((color) => color.neutral).hex;

const scale = (...args) => execFileSync('python3', [SCRIPT, ...args], { encoding: 'utf8' }).trimEnd();

const write = (file, what, scales) => {
	writeFileSync(join(OUTPUT_DIR, file), `/**
 * ${what}
 *
 * Generated from scripts/reference-colors.json using scripts/generate-palette.py.
 * DO NOT EDIT BY HAND — run \`npm run generate:colors\` to regenerate.
 */

:root {
${scales.join('\n\n')}
}
`);
	console.log(`Generated ${scales.length} scales → src/assets/styles/colors/${file}`);
};

mkdirSync(OUTPUT_DIR, { recursive: true });
write('accent.generated.css', 'The accent scale of every theme.', colors.map(({ name, hex }) => scale(hex, name)));
write('neutral.generated.css', 'The neutral scale of every theme. In an app, use --primitives-color-neutral-*: it follows the theme.', colors.map(({ name, hex, grayTint }) =>
	scale(name === DEFAULT_THEME ? defaultNeutral : neutralReference(defaultNeutral, hex, grayTint), `${name}-neutral`, '--neutral')));
