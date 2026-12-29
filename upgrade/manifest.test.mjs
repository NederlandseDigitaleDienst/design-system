import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mergeManifests, mergeValues } from './manifest.mjs';

const text = (value, indent = 2) => `${JSON.stringify(value, null, indent)}\n`;

describe('a package.json that changed on both sides', () => {
	const base = { name: 'app', scripts: { test: 'vitest' }, dependencies: { a: '1', b: '1', c: '1' } };

	it('takes what each side changed, and that of the default branch where both changed the same', () => {
		const ours = { ...base, scripts: { test: 'vitest run', extra: 'node x.js' }, dependencies: { a: '2', b: '1', nieuw: '1' } };
		const theirs = { ...base, scripts: { test: 'jest' }, dependencies: { a: '1', b: '3', c: '1', lit: '3' } };
		const lost = [];
		assert.deepEqual(JSON.parse(mergeManifests(text(base), text(ours), text(theirs), lost)), { name: 'app', scripts: { test: 'jest', extra: 'node x.js' }, dependencies: { a: '2', b: '3', nieuw: '1', lit: '3' } });
		assert.deepEqual(lost, [['scripts', 'test']]);
	});

	it('takes an item both sides added to a list, and one that either removed is gone', () => {
		assert.deepEqual(mergeValues(['a', 'b', 'c'], ['a', 'b', 'x'], ['b', 'c', 'y']), ['b', 'y', 'x']);
	});

	it('writes it the way the default branch does', () => {
		const ours = { ...base, scripts: { ...base.scripts, extra: 'x' } };
		const theirs = { ...base, dependencies: { ...base.dependencies, a: '2' } };
		const merged = { ...base, scripts: ours.scripts, dependencies: theirs.dependencies };
		assert.equal(mergeManifests(text(base), text(ours), text(theirs, '\t')), text(merged, '\t'));
		assert.equal(mergeManifests(text(base), text(ours), text(theirs).replaceAll('\n', '\r\n')), text(merged).replaceAll('\n', '\r\n'));
	});

	it('takes the one of the default branch whole where it cannot read them, and says so', () => {
		const lost = [];
		assert.equal(mergeManifests(text(base), '{ broken', text(base), lost), text(base));
		assert.deepEqual(lost, [[]]);
	});
});
