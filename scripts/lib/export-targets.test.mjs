import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { missingExportTargets } from './export-targets.js';

let root;

before(() => {
	root = mkdtempSync(join(tmpdir(), 'export-targets-'));
	mkdirSync(join(root, 'dist/themes'), { recursive: true });
	mkdirSync(join(root, 'dist/favicon/geel'), { recursive: true });
	mkdirSync(join(root, 'dist/empty'));
	for (const file of ['dist/a.css', 'dist/a.d.ts', 'dist/themes/geel.css', 'dist/favicon/geel/favicon.svg']) writeFileSync(join(root, file), '');
});

after(() => rmSync(root, { recursive: true, force: true }));

test('a target that exists is fine, as a path and per condition', () => {
	assert.deepEqual(missingExportTargets({ './a': './dist/a.css', './b': { types: './dist/a.d.ts', default: './dist/a.css' } }, root), []);
});

test('a missing file is named with its export', () => {
	assert.deepEqual(missingExportTargets({ './a': './dist/gone.css' }, root), [{ subpath: './a', path: './dist/gone.css' }]);
});

test('each condition counts, also a nested one', () => {
	const exports = { './a': { types: './dist/gone.d.ts', node: { default: './dist/gone.js' }, default: './dist/a.css' } };
	assert.deepEqual(missingExportTargets(exports, root).map(({ path }) => path), ['./dist/gone.d.ts', './dist/gone.js']);
});

test('a wildcard needs one file that fits it, at any depth', () => {
	assert.deepEqual(missingExportTargets({ './themes/*': './dist/themes/*.css', './favicon/*': './dist/favicon/*' }, root), []);
	assert.equal(missingExportTargets({ './themes/*': './dist/themes/*.js' }, root).length, 1);
	assert.equal(missingExportTargets({ './empty/*': './dist/empty/*' }, root).length, 1);
});

test('a directory is no file, and a null target closes a subpath', () => {
	assert.equal(missingExportTargets({ './themes': './dist/themes' }, root).length, 1);
	assert.deepEqual(missingExportTargets({ './internal/*': null }, root), []);
});
