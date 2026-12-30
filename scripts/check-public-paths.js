/**
 * Holds the built package against the last release: a stylesheet, font, favicon, translation,
 * bundle or import a team uses has to be there still. A file that went would break a site without
 * an error: the build passes, and the page misses its fonts.
 *
 * Run after `npm run build`. Usage: node scripts/check-public-paths.js [<version>]
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { missingPublicPaths, onlyOne } from './lib/public-paths.js';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const npm = (...args) => JSON.parse(execFileSync('npm', [...args, '--json'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: 'pipe' }));

/** What npm publishes, or published, for a spec. */
function packed(spec) {
	const { version, files } = onlyOne(npm('pack', spec, '--dry-run', '--ignore-scripts'), 'files');
	return { version, files: files.map(({ path }) => path) };
}

/** The version asked for. Otherwise the one in package.json, or the latest: a release is on npm some minutes after its commit. */
function lastRelease() {
	let problem;
	for (const tag of process.argv[2] ? [process.argv[2]] : [manifest.version, 'latest']) {
		try {
			const release = packed(`${manifest.name}@${tag}`);
			return { ...release, exports: onlyOne(npm('view', `${manifest.name}@${release.version}`, 'exports'), '.') };
		} catch (error) {
			problem = error.stderr || error.message;
		}
	}
	console.error(`npm did not give the release to compare with. Is it on npm? Otherwise run this again later.\n\n${problem}`);
	process.exit(1);
}

const released = lastRelease();
const missing = missingPublicPaths(released, { ...packed('.'), exports: manifest.exports }, readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8'));

if (missing.length > 0) {
	console.error(`${released.version} has these, and this build does not:\n\n${missing.map((path) => `  ${path}`).join('\n')}\n`);
	console.error('Teams use them by this name, and often get no error when one is gone. Keep the name:');
	console.error('  a stylesheet: SHIPPED in scripts/build-styles.js, or FORMER for an old name');
	console.error('  an import: scripts/generate-exports.js');
	console.error('  a font: its file name in src/assets/fonts');
	console.error('Does it have to go? Name it as it stands above, in backticks, under ### Breaking at the top of CHANGELOG.md, with `package-path-not-found`: the rule that finds it for a team.');
	process.exit(1);
}
console.log(`Everything a team can read or import from ${released.version} is in this build.`);
