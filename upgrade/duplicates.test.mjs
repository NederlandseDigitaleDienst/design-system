import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decisionsIn, issuesFor, question } from './duplicates.mjs';

const issue = (number, association, author = 'iemand', body = 'Tekst.') => ({ number, title: `Issue ${number}`, state: 'OPEN', body, author, association });
const issues = [issue(1, 'MEMBER'), issue(2, 'NONE'), issue(3, 'NONE', 'nldd-designsysteem[bot]'), issue(4, 'CONTRIBUTOR')];
const findings = [{ fingerprint: '0123456789ab', title: 'A', body: 'Over A.' }, { fingerprint: 'ba9876543210', title: 'B', body: 'Over B.' }];

describe('what a model decides about findings with another title', () => {
	it('reads only issues of people who work on the design system, and of the app', () => {
		assert.deepEqual(issuesFor(issues).map(({ number }) => number), [1, 3, 4]);
		assert.doesNotMatch(question(issues, findings), /Issue 2/);
		assert.match(question(issues, findings), /Over A\.[^]*Issue 1/);
	});

	it('stays within what the model reads at once', () => {
		const many = Array.from({ length: 1000 }, (_, at) => issue(at, 'MEMBER', 'iemand', 'x'.repeat(1500)));
		assert.ok(question(many, findings).length < 320_000);
	});

	it('counts for a finding and an issue that were in the question, and for nothing else', () => {
		assert.deepEqual(decisionsIn('```json\n{"0123456789ab": 3, "ba9876543210": 2, "ffffffffffff": 1}\n```', issues, findings), { '0123456789ab': 3 }, 'issue 2 was not in it');
		for (const answer of ['', 'Geen idee.', '{"0123456789ab": "3"}', '{oeps}', '{"0123456789ab": {"nummer": 3}}']) assert.deepEqual(decisionsIn(answer, issues, findings), {}, answer);
	});
});
