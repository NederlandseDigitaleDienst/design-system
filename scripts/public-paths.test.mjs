import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { builtStylesheets, standalone } from './build-styles.js';
import { missingPublicPaths, onlyOne } from './lib/public-paths.js';

const sheets = builtStylesheets();
const fontsIn = (text) => [...text.matchAll(/url\(['\"]?([^'\")]+)/g)].map(([, path]) => path).filter((path) => !path.startsWith('data:'));

describe('the stylesheets in dist/css', () => {
	it('stand on their own, so a site can read or join them one by one', () => {
		for (const [name, text] of Object.entries(sheets)) assert.doesNotMatch(text, /^\s*@import/m, name);
	});

	it('name fonts that are in dist/fonts, each from its own place', () => {
		for (const [name, text] of Object.entries(sheets)) {
			for (const path of fontsIn(text)) {
				const [, font] = /^dist\/fonts\/(.+)$/.exec(posix.join('dist/css', posix.dirname(name), path)) ?? [];
				assert.ok(font && existsSync(resolve(import.meta.dirname, '../src/assets/fonts', font)), `${name}: ${path}`);
			}
		}
		assert.equal(fontsIn(sheets['global.css']).length, 4);
	});

	it('are still there under the names from before 0.35.0', () => {
		const now = { 'variables.css': 'theme-base.css', 'themes.css': 'themes/all.css', 'colors.generated.css': 'colors/accent.generated.css', 'document-reset.css': 'document/reset.css', 'fouc.css': 'document/fouc.css' };
		for (const [former, name] of Object.entries(now)) assert.equal(sheets[former], sheets[name], former);
		for (const [former, font] of [['rijksoverheid-fonts.css', 'RijksSans'], ['inter-font.css', 'Inter'], ['jetbrains-mono-font.css', 'JetBrains'], ['tokens.css', 'RijksSans']]) assert.match(fontsIn(sheets[former]).join(), new RegExp(`^\\.\\./fonts/${font}`), former);
		assert.ok(sheets['tokens.css'].includes(sheets['theme-base.css']));
	});

	it('stop the build on a source that moved, or a file the package does not ship', () => {
		assert.throws(() => standalone('/gone/title.css', 'title.css'), /title\.css is not there.*SHIPPED/);
		const source = join(mkdtempSync(join(tmpdir(), 'nldd-styles-')), 'a.css');
		writeFileSync(source, 'a { background: url("./logo.png"); }');
		assert.throws(() => standalone(source, 'a.css'), /logo\.png, which is no \.woff2/);
	});
});

describe('missingPublicPaths', () => {
	const released = { version: '0.1.0', files: ['dist/css/a.css', 'dist/nldd.min.js', 'dist/components/x/x.js', 'dist/index.d.ts'], exports: { '.': '', './styles/a': '' } };
	const nothing = { files: [], exports: { '.': '' } };
	const missing = (changelog) => missingPublicPaths(released, nothing, changelog);

	it('names what a team can read or import, and not the inside of the package', () => {
		assert.deepEqual(missing('# Changelog\n'), ['dist/css/a.css', 'dist/nldd.min.js', '@nldd/design-system/styles/a']);
		assert.deepEqual(missingPublicPaths(released, released, ''), []);
	});

	it('lets one go that a breaking change since that release names', () => {
		const breaking = '### Breaking\n\n- `dist/css/a.css` and `@nldd/design-system/styles/a` are gone.\n';
		assert.deepEqual(missing(`${breaking}\n## [0.1.0]\n`), ['dist/nldd.min.js']);
		assert.deepEqual(missing(`## [0.2.0]\n\n${breaking}\n## [0.1.0]\n`), ['dist/nldd.min.js'], 'the commit of a release that is not on npm yet');
	});

	it('does not let one go that is named elsewhere, or by that release or an older one', () => {
		assert.equal(missing('### Added\n\n- `dist/css/a.css` holds everything.\n\n## [0.1.0]\n').length, 3);
		assert.equal(missing('# Changelog\n\n## [0.1.0]\n\n### Breaking\n\n- `dist/css/a.css` is gone.\n').length, 3);
		assert.equal(missing('# Changelog\n\n## [0.0.9]\n\n### Breaking\n\n- `dist/css/a.css` is gone.\n').length, 3, 'a release without a heading');
	});

	it('reads what npm says of a package, in the shape of every version of npm', () => {
		const exports = { '.': './a.js', './b': './b.js' };
		for (const output of [exports, [exports], { '@nldd/design-system': exports }]) assert.equal(onlyOne(output, '.'), exports);
		assert.throws(() => onlyOne({ error: 'none' }, '.'), /no `\.`/);
	});
});
