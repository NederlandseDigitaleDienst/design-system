import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countReadmeProjects, cumulative, renderChart } from './generate-usage-chart.js';

const data = {
	asOf: '2027-01-15',
	projects: [{ name: 'a', first: '2026-11-30' }, { name: 'b', first: '2027-01-02' }, { name: 'c', first: null }],
};

test('counts per month, across a year, and carries a month without projects', () => {
	assert.deepEqual(cumulative(data).map((entry) => [entry.year, entry.month, entry.total]), [[2026, 11, 1], [2026, 12, 1], [2027, 1, 2]]);
});

test('refuses a project that started after the day of the count', () => {
	assert.throws(() => cumulative({ ...data, asOf: '2026-12-31' }), /after asOf/);
});

test('says how many projects have no date', () => {
	assert.match(renderChart(data), /Van 1 project is de startdatum onbekend/);
	assert.doesNotMatch(renderChart({ ...data, projects: data.projects.slice(0, 2) }), /onbekend/);
});

test('counts only the project rows of the list', () => {
	const readme = '| x | y |\n## Waar het designsysteem draait\n| Wat | Live |\n| --- | ---- |\n| A | b |\n### Kop\n| Wat | Live |\n| --- | ---- |\n| C | d |\n## Verder\n| E | f |\n';
	assert.equal(countReadmeProjects(readme), 2);
});
