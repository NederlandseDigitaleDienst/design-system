import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { builtStylesheets } from './build-styles.js';
import { missingPublicPaths } from './lib/public-paths.js';

const sheets = builtStylesheets();
const fontsIn = (text) => [...text.matchAll(/url\('(\.[^']+)'\)/g)].map(([, path]) => path);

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
		assert.equal(sheets['variables.css'], sheets['theme-base.css']);
		assert.equal(sheets['fouc.css'], sheets['document/fouc.css']);
		assert.deepEqual(fontsIn(sheets['rijksoverheid-fonts.css']), ['../fonts/RijksSansWeb-Regular.woff2', '../fonts/RijksSansWeb-Italic.woff2']);
	});
});

describe('missingPublicPaths', () => {
	const released = { files: ['dist/css/a.css', 'dist/nldd.min.js', 'dist/components/x/x.js', 'dist/index.d.ts'], exports: { './styles/a': '' } };
	const nothing = { files: [], exports: {} };

	it('names what a team can read by path, and not the inside of the package', () => {
		assert.deepEqual(missingPublicPaths(released, nothing, '# Changelog\n'), ['dist/css/a.css', 'dist/nldd.min.js', './styles/a']);
		assert.deepEqual(missingPublicPaths(released, released, ''), []);
	});

	it('lets one go that the coming release names, and not one an older release named', () => {
		const gone = (changelog) => missingPublicPaths(released, nothing, changelog);
		assert.deepEqual(gone('### Breaking\n\n- `dist/css/a.css` and `./styles/a` are gone.\n\n## [0.1.0]\n'), ['dist/nldd.min.js']);
		assert.equal(gone('# Changelog\n\n## [0.1.0]\n\n- `dist/css/a.css` is gone.\n').length, 3);
	});
});
