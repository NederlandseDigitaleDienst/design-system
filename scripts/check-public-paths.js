/**
 * Holds the built package against the last release: a stylesheet, font, icon or export that a team
 * can read by path has to be there still. A file that went would break a site without an error: the
 * build passes, and the page misses its fonts.
 *
 * Run after `npm run build`. Usage: node scripts/check-public-paths.js [<version>]
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { missingPublicPaths } from './lib/public-paths.js';

const root = resolve(import.meta.dirname, '..');
const manifestOf = (directory) => JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
const contentsOf = (directory) => ({
	files: readdirSync(join(directory, 'dist'), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => relative(directory, join(entry.parentPath, entry.name)).replaceAll('\\', '/')),
	exports: manifestOf(directory).exports,
});

const { name, version: current } = manifestOf(root);
const version = process.argv[2] ?? current;
const directory = mkdtempSync(join(tmpdir(), 'nldd-released-'));
let missing;
try {
	execFileSync('npm', ['pack', `${name}@${version}`, '--silent', '--ignore-scripts'], { cwd: directory });
	const filename = readdirSync(directory).find((file) => file.endsWith('.tgz'));
	const released = join(directory, 'released');
	mkdirSync(released);
	execFileSync('tar', ['-xzf', join(directory, filename), '-C', released, '--strip-components=1']);
	missing = missingPublicPaths(contentsOf(released), contentsOf(root), readFileSync(join(root, 'CHANGELOG.md'), 'utf8'));
} finally {
	rmSync(directory, { recursive: true, force: true });
}

if (missing.length > 0) {
	console.error(`${version} has these, and this build does not:\n\n${missing.map((path) => `  ${path}`).join('\n')}\n`);
	console.error('Teams read them by path, and often get no error when one is gone. Keep the old name: for a stylesheet that is a line in FORMER in scripts/build-styles.js.');
	console.error('Does it have to go? Name the path in backticks at the top of CHANGELOG.md, under ### Breaking.');
	process.exit(1);
}
console.log(`Every path a team can read in ${version} is in this build.`);
