#!/usr/bin/env node
/**
 * Checks that every export in package.json leads to a file of the built package.
 * `check:server-import` loads the scripts; a stylesheet, a font or a type
 * declaration that moved would otherwise only fail in the app that imports it.
 *
 * Run after `npm run build`.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { missingExportTargets } from './lib/export-targets.js';

const root = resolve(import.meta.dirname, '..');
const { exports } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const missing = missingExportTargets(exports, root);

if (missing.length > 0) {
	console.error('These exports in package.json lead to no file:\n');
	for (const { subpath, path } of missing) console.error(`  ${subpath}: ${path}`);
	console.error('\nThe exports come from scripts/generate-exports.js, the files from npm run build.');
	process.exit(1);
}
console.log(`All ${Object.keys(exports).length} exports lead to a file.`);
