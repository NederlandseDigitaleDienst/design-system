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
import { readState } from './state.mjs';
import { version, world } from './test/world.mjs';

const json = ({ tools }, name) => JSON.parse(readFileSync(join(tools, name), 'utf8'));

describe('the action with the command it gets', { skip: process.platform !== 'linux' && 'the scripts use GNU tools: run this on Linux' }, () => {
	it('opens a pull request from the pieces of the report, and remembers what it needs', () => {
		const { run, state } = world();
		const { text, format } = json(run(), 'report.json');
		assert.equal(format, 1);
		const [{ body }] = state().prs;
		for (const piece of [text.title, text.attention, text.background]) assert.ok(piece && body.includes(piece));
		const { from, places } = readState(body);
		assert.equal(from, '0.20.0');
		assert.ok(Object.keys(places).length > 0, 'the places of the list');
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
