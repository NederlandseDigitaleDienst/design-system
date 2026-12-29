/**
 * What the action and `nldd upgrade` have to agree on, because they can be of two versions: the action is
 * pinned to a release and the command is the newest. scripts/check-released-action.js runs this file as it
 * was in the last release, with that action, against the command of this repository. So it looks at fields,
 * and never at a sentence of the report: those may change.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { hasNew, hasUnread, missingIn, placesOf, readState } from './state.mjs';
import { version, world } from './test/world.mjs';

const json = ({ tools }, name) => JSON.parse(readFileSync(join(tools, name), 'utf8'));

describe('the action with the command it gets', { skip: process.platform !== 'linux' && 'the scripts use GNU tools: run this on Linux' }, () => {
	it('opens a pull request from the pieces of the report, and remembers what it needs', () => {
		const { run, state } = world();
		const { text, format } = json(run(), 'report.json');
		assert.equal(format, 1);
		const [{ body }] = state().prs;
		for (const piece of [text.title, text.attention, text.background]) assert.ok(piece && body.includes(piece));
		assert.equal(readState(body).from, '0.20.0');
	});

	it('sees each kind of work, and that it is gone', () => {
		const { run, state, commit } = world();
		commit('main', 'kaart.tsx', () => 'export const Kaart = ({ children }) => <nldd-text>{children}</nldd-text>;\n', 'Een plek die de linter niet kan beslissen');
		commit('main', 'kaart.svelte', () => '<nldd-text>Tekst</nldd-text>\n', 'Een bestand dat de linter niet leest');
		const first = run();
		const result = json(first, 'upgrade.json');
		assert.deepEqual(missingIn(result), []);
		assert.equal(result.from, '0.20.0');
		assert.ok(result.pinned.length > 0, 'the version went up');
		assert.ok(result.work.some(({ places }) => places.some(({ file }) => file === 'page.html')));
		assert.ok(result.undecided.some(({ places }) => places.some(({ file }) => file === 'kaart.tsx')));
		assert.ok(result.unread.includes('kaart.svelte'));
		assert.ok(hasUnread(result), 'a breaking change no rule finds, and no one read');
		assert.equal(first.upgrade['new-places'], 'true');
		assert.ok(hasNew(placesOf(result), readState(state().prs[0].body).places), 'no agent went through it');

		// Nothing changed, and no agent went through the breaking changes.
		assert.equal(run().upgrade['new-places'], 'true');
		const worked = run({ drafts: {} });
		assert.equal(worked.agent.ran, 'true');
		assert.ok(!hasNew(placesOf(json(worked, 'report.json')), readState(state().prs[0].body).places), 'the pull request remembers all of it');
		assert.ok(!json(worked, 'report.json').breaking.touching.some(({ open }) => open), 'read, up to this version');
		assert.equal(run().upgrade['new-places'], 'false');
	});

	it('says it is ready where the command does, and not where a conflict holds it', () => {
		const { run, state, commit } = world();
		commit('main', 'page.html', (text) => text.replace(' color="inherit"', ''), 'Niets om te kiezen');
		const worked = run({ drafts: {} });
		const { ready } = json(worked, 'report.json').text;
		assert.ok(ready, 'nothing is left, and the agent went through the breaking changes');
		assert.ok(state().prs[0].body.includes(ready));
		assert.equal(readState(state().prs[0].body).read, version);

		commit('main', 'page.html', (text) => text.replace('Aanvraag A-1042', 'Aanvraag A-1043'), 'Een andere aanvraag');
		const held = run();
		assert.equal(held.upgrade['new-places'], 'false');
		assert.equal(json(held, 'report.json').text.ready, ready);
		assert.ok(!state().prs[0].body.includes(ready));
	});
});
