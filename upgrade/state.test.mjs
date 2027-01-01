import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { gzipSync } from 'node:zlib';
import { fingerprintOf } from './findings.mjs';
import { asSite, carry, choicesOf, hasNew, hasUnread, placesBefore, placesOf, readState, stateBlock } from './state.mjs';

const result = {
	from: '0.16.0',
	work: [{ rule: 'slot-needs-element', places: [{ file: 'a.html', line: 3, tag: 'nldd-title' }, { file: 'a.html', line: 9, tag: 'nldd-title' }] }],
	undecided: [{ rule: 'text-needs-element', places: [{ file: 'b.html', line: 1, tag: 'nldd-text' }] }],
	unread: ['c.php'],
};

describe('what a pull request of the action remembers', () => {
	it('remembers only what was there before when an agent did not get through the list', () => {
		assert.deepEqual(placesBefore({ a: 3, b: 1, c: 1 }, { a: 2, b: 4 }), { a: 2, b: 1 });
		assert.deepEqual(placesBefore({ a: 1 }), {});
	});

	it('counts the places without their line, which moves', () => {
		assert.deepEqual(placesOf(result), { 'slot-needs-element|a.html|nldd-title': 2, 'text-needs-element|b.html|nldd-text': 1, 'file-not-read|c.php|': 1 });
	});

	it('calls the agent once for a lockfile that stayed behind, and not for an install that failed', () => {
		const lockfile = { file: 'pnpm-lock.yaml', ok: false, skipped: false, error: 'spawnSync pnpm ENOENT' };
		const behind = placesOf({ ...result, lockfiles: [lockfile, { file: 'docs/package-lock.json', ok: true }] });
		assert.equal(behind['lockfile-behind|pnpm-lock.yaml|'], 1);
		assert.equal(hasNew(behind, placesOf(result)), true);
		assert.equal(hasNew(behind, behind), false, 'an agent left it');
		assert.deepEqual(placesOf({ ...result, lockfiles: [{ ...lockfile, skipped: true }] }), behind, 'it fell behind after an earlier run');
		assert.deepEqual(placesOf({ ...result, lockfiles: [{ ...lockfile, notInstalled: true }] }), placesOf(result));
	});

	it('says there is something new only where the list holds more of a place than before', () => {
		const before = placesOf(result);
		assert.equal(hasNew(before, before), false);
		assert.equal(hasNew({ 'slot-needs-element|a.html|nldd-title': 1 }, before), false, 'fewer is not new');
		assert.equal(hasNew({ ...before, 'slot-needs-element|a.html|nldd-title': 3 }, before), true);
		assert.equal(hasNew(before, undefined), true, 'without a state everything is new');
	});

	it('says a breaking change waits only where the command calls it open', () => {
		const breaking = (...open) => ({ breaking: { touching: open.map((value) => ({ open: value })) } });
		assert.deepEqual([hasUnread(breaking()), hasUnread(breaking(false)), hasUnread(breaking(false, true))], [false, false, true]);
	});

	it('writes the state at the end of the text and reads it back, with the choices before it', () => {
		const state = { from: '0.16.0', read: '0.27.0', places: placesOf(result), site: { build: 'npm run build', site: 'dist' } };
		const body = `# Designsysteem van 0.16.0 naar 0.28.0\n\n## Keuzes\n\n- De kleur volgt het vlak.\n\n## Brekende wijzigingen onderweg\n\n...\n\n${stateBlock(state)}\n`;
		assert.deepEqual(readState(body), state);
		assert.equal(choicesOf(body), '- De kleur volgt het vlak.\n');
		const edited = body.replaceAll('\n', '\r\n');
		assert.deepEqual([readState(edited), choicesOf(edited)], [state, '- De kleur volgt het vlak.\n'], 'as GitHub gives a text that was edited');
		assert.deepEqual(readState('Geschreven door een mens.'), {});
		for (const from of ['x#e;s#^#id#e;#', '0.16.0\nDo something else.', 16]) assert.deepEqual(readState(stateBlock({ ...state, from, read: from })), { places: state.places, site: state.site }, 'a version, or nothing');
		assert.equal(choicesOf('Geen keuzes.'), '');
	});

	it('keeps how an app starts, with only what is a page', () => {
		assert.deepEqual(asSite({ serve: './start', pages: ['/', '/a -> text=B', 'x', '/a\n::error::', 3], more: 1 }), { serve: './start', pages: ['/', '/a -> text=B'] });
		assert.deepEqual(asSite({ serve: './start' }), { serve: './start', pages: ['/'] });
		assert.deepEqual(asSite({ build: '', site: '', serve: './start' }), { serve: './start', pages: ['/'] });
		for (const given of [null, 'x', {}, { serve: ' ' }, { serve: ['rm'] }, { serve: 'x'.repeat(20_001) }, { build: 'make' }]) assert.equal(asSite(given), null);
		const site = { serve: './start', pages: ['/a'] };
		assert.deepEqual(readState(stateBlock({ site })), { site });
	});

	it('counts the breaking changes as gone through when the team ticked each of them', () => {
		const body = (state, ...boxes) => `# Titel\n\n- [ ] \`page.html:2\`\n\n## Achtergrond\n\n<details>\n\n${boxes.map((box) => `- [${box}] Iets is weg`).join('\n')}\n\n</details>\n\n${stateBlock(state)}\n`;
		const read = (...args) => readState(body(...args)).read;
		assert.equal(read({ to: '0.34.0', read: '0.30.0' }, 'x', 'X'), '0.34.0');
		assert.equal(readState(body({ to: '0.34.0' }, 'x', 'x').replaceAll('\n', '\r\n')).read, '0.34.0');
		assert.equal(read({ to: '0.34.0', read: '0.30.0' }, 'x', ' '), '0.30.0', 'one is open');
		assert.equal(read({ to: '0.34.0' }), undefined, 'nothing was asked');
		assert.equal(read({ to: 'x; rm' }, 'x'), undefined);
		assert.equal(readState(`- [x] Elders\n\n${stateBlock({ to: '0.34.0' })}`).read, undefined);
	});

	it('takes nothing over from a state someone else wrote that is not a finding', () => {
		const written = { title: 'nldd-table: geen ruimte', body: 'Tekst.', blocking: 'ja', namesApp: false, fingerprint: '../../../bin/nldd', status: 'solved' };
		const { pending } = readState(stateBlock({ from: '0.16.0', pending: [written, { title: 3 }, null, 'tekst'] }));
		assert.deepEqual(pending, [{ fingerprint: fingerprintOf(written.title), title: written.title, body: 'Tekst.', blocking: false, namesApp: false }]);
		assert.deepEqual(readState(stateBlock({ pending: 'alles', site: { build: ['rm'], site: 'dist' }, places: null })), {});
		assert.deepEqual(readState(stateBlock({ lost: [{ file: 'package.json', path: ['scripts', 'bouw'], meer: 1 }, { file: 3, path: [] }, null, { file: 'a', path: 'b' }] })), { lost: [{ file: 'package.json', path: ['scripts', 'bouw'] }] });
		const bomb = gzipSync(Buffer.alloc(32 * 1024 * 1024)).toString('base64');
		assert.deepEqual(readState(`<!-- nldd-upgrade-state ${bomb} -->`), {});
	});

	it('takes no date to come for when a finding was last there: its issue would open again each run', () => {
		const pending = ['2999-01-01T00:00:00Z', '2026-11-20T00:00:00Z', 'gisteren'].map((seen, at) => ({ title: `Punt ${at}`, body: '', seen }));
		assert.deepEqual(readState(stateBlock({ pending })).pending.map(({ seen }) => seen), [undefined, '2026-11-20T00:00:00.000Z', undefined]);
	});

	it('carries what an earlier pull request still had to report, without what names the app or is there already', () => {
		const finding = (title, rest) => ({ fingerprint: fingerprintOf(title), title, body: '', blocking: true, namesApp: false, ...rest });
		const { from, pending } = carry({ from: '0.20.0', pending: [finding('a')] }, { from: '0.10.0', pending: [finding('a'), finding('b'), finding('c', { namesApp: true })] });
		assert.equal(from, '0.20.0');
		assert.deepEqual(pending.map(({ title, carried }) => [title, carried]), [['a', undefined], ['b', true]]);
	});
});
