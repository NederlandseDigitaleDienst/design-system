import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bodyOf, MAX_LENGTH } from './body.mjs';
import { findingsSection, fingerprintOf, marker, standingOf, weigh } from './findings.mjs';
import { readState } from './state.mjs';

const finding = (title, rest = {}) => ({ fingerprint: fingerprintOf(title), title, body: `Over ${title}.`, blocking: true, namesApp: false, ...rest });
const issue = (rest) => ({ number: 31, state: 'OPEN', stateReason: null, closedAt: null, duplicateOf: null, ...rest });
const released = '2026-11-20T00:00:00Z';

describe('where a finding stands', () => {
	it('is solved by an issue closed as done before the release, and by no other', () => {
		assert.deepEqual(standingOf(null, released), { status: 'unfiled' });
		assert.deepEqual(standingOf(undefined, released), { status: 'unknown' });
		assert.deepEqual(standingOf(issue(), released), { status: 'open', issue: 31 });
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z' }), released).status, 'solved');
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-21T00:00:00Z' }), released).status, 'open');
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'NOT_PLANNED', closedAt: '2026-11-19T00:00:00Z' }), released).status, 'not-planned');
	});

	it('follows a duplicate to the issue it repeats', () => {
		const duplicate = (duplicateOf) => issue({ state: 'CLOSED', stateReason: 'DUPLICATE', closedAt: '2026-11-01T00:00:00Z', duplicateOf });
		assert.deepEqual(standingOf(duplicate({ number: 12, state: 'OPEN' }), released), { status: 'open', issue: 12 });
		assert.deepEqual(standingOf(duplicate({ number: 12, state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-02T00:00:00Z' }), released), { status: 'solved', issue: 12 });
		assert.deepEqual(standingOf(duplicate(null), released), { status: 'open', issue: 31 }, 'closed as a duplicate of nothing solves nothing');
	});
});

describe('what a pull request remembers of its findings', () => {
	it('keeps each one with its text until an issue stands for it, and a blocking one until that is solved', () => {
		const known = { [fingerprintOf('open')]: issue(), [fingerprintOf('wens')]: issue({ number: 32 }) };
		const { pending, toFile } = weigh([finding('nieuw'), finding('van de app', { namesApp: true })], [finding('eerder', { blocking: false }), finding('open'), finding('wens', { blocking: false })], (fingerprint) => known[fingerprint] ?? null, released);
		assert.deepEqual(pending.map(({ title }) => title), ['eerder', 'open', 'nieuw', 'van de app']);
		assert.equal(pending[0].body, 'Over eerder.');
		assert.deepEqual(toFile.map(({ title }) => title), ['eerder', 'nieuw'], 'not one with an issue, and not one that names the app');
	});

	it('adds a finding of this run to the issue that is there, once', () => {
		const standing = () => issue();
		assert.equal(weigh([finding('a')], [], standing, released).toFile.length, 1);
		assert.equal(weigh([], [finding('a')], standing, released).toFile.length, 0);
	});

	it('keeps blocking where GitHub gives no answer, and files nothing then', () => {
		const { pending, toFile } = weigh([finding('a')], [], () => undefined, released);
		assert.deepEqual([pending.length, toFile.length], [1, 0]);
	});
});

describe('the text of the pull request', () => {
	it('links to an issue filled in, cut where an address has no room, with the marker whole', () => {
		const long = { ...finding('lang', { body: '😀é '.repeat(4000) }), status: 'unfiled' };
		const link = /\((https:[^)]*)\)/.exec(findingsSection([long], { inFleet: false }))[1];
		assert.ok(link.length < 7000);
		assert.ok(new URL(link).searchParams.get('body').endsWith(`${marker(long.fingerprint)}\n`));
	});

	it('stays under the limit of GitHub, with the state readable', () => {
		const judged = Array.from({ length: 12 }, (_, at) => ({ ...finding(`bevinding ${at}`, { body: `${at} é `.repeat(1500) }), status: 'unfiled' }));
		const run = { base: 'main', merge: 'src/a.vue\nsrc/b.vue', inFleet: false, duplicates: [] };
		const body = bodyOf({ report: `# Titel\n\n${'x'.repeat(44000)}\n`, upgrade: { from: '0.20.0', work: [], undecided: [], unread: [] }, run, findings: { judged, pending: judged }, bots: [], site: null });
		assert.ok(body.length < MAX_LENGTH, String(body.length));
		assert.match(body, /^# Titel\n\n> \*\*Deze branch loopt achter op `main`\.\*\*[^]*> - `src\/a\.vue`\n> - `src\/b\.vue`\n\nx/);
		assert.equal(readState(body).pending.length, 12);
	});

	it('puts the sections of the action above the background, and is not ready while it waits or holds a conflict', () => {
		const report = '# Titel\n\n- **Klaar om te mergen** als jullie checks slagen.\n- 2 brekende wijzigingen.\n\n## Keuzes\n\n- Een.\n\n## Achtergrond\n\n<details>\n</details>\n';
		const text = (judged, merge = '') => bodyOf({ report, upgrade: { from: '0.20.0', work: [], undecided: [], unread: [] }, run: { base: 'main', merge, inFleet: true, duplicates: [] }, findings: { judged, pending: [] }, bots: [], site: null });
		assert.match(text([{ ...finding('klein', { blocking: false }), status: 'unfiled' }]), /Klaar om te mergen[^]*## Keuzes[^]*## Voor het designsysteem[^]*## Achtergrond/);
		assert.match(text([{ ...finding('groot', { blocking: true }), status: 'unfiled' }]), /^# Titel\n\n- 2 brekende wijzigingen\.\n/);
		assert.doesNotMatch(text([], 'src/a.vue'), /Klaar om te mergen/);
		assert.match(text([], 'resolved'), /Klaar om te mergen/);
	});
});
