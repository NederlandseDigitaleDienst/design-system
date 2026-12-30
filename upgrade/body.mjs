/**
 * The text of the pull request: the report as it stands, what merging the default branch
 * gave, what waits for the design system, what the bots do from now on, and the state
 * the next run continues from.
 *
 *   node body.mjs <tools dir>    reads what the steps left there, and prints the text
 *
 * With `same` after it, it prints whether an earlier run wrote this already.
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findingsSection, isWaiting, pullText } from './findings.mjs';
import { MAX_ADDED, perRule, placesBefore, placesOf, readState, stateBlock } from './state.mjs';

/** What GitHub takes as the text of a pull request. */
export const MAX_LENGTH = 65536;

/** What the state may take of a text that is too long. */
const MAX_STATE_BLOCK = 24000;

/** The lines of a text that fit, and a line that says there is more. What was folded is closed again. */
function cutTo(text, length) {
	if (text.length <= length) return text;
	const lines = [];
	let used = 100;
	for (const line of text.split('\n')) {
		used += line.length + 1;
		if (used > length) break;
		lines.push(line);
	}
	const open = lines.filter((line) => line.startsWith('<details>')).length - lines.filter((line) => line.startsWith('</details>')).length;
	return [...lines, '', 'De lijst gaat verder, maar past hier niet. `npx nldd lint` noemt alles.', ...Array(open).fill('\n</details>')].join('\n');
}

/** A name from the project as code, so nothing in it does anything. */
const code = (text) => `\`${text.replace(/[`\p{Cc}]/gu, '')}\``;

/** The first lines of a list, and how many more there are. */
const atMost = (lines, count = 20) => (lines.length > count ? [...lines.slice(0, count), `- en nog ${lines.length - count}`] : lines);

/** What merging the default branch gave. `merge` is empty, `resolved`, or the files of a conflict that kept it out. */
function mergeNote({ base, merge, lost = [], removed = [], relocked = false, stale = [] }) {
	const gaveWay = lost.length > 0 ? [`In \`package.json\` was hier aan beide kanten iets anders veranderd. Nu staat er wat \`${base}\` heeft:`, ...atMost(lost.map(({ file, path }) => `- ${code(file)}${path.length > 0 ? `: ${code(path.join('.'))}` : ''}`))] : [];
	const behind = stale.length > 0 ? ['**Deze lockfile kon niet opnieuw geschreven worden na een conflict, doe dat zelf:**', ...atMost(stale.map(({ file, error }) => `- ${code(file)}${error ? `. De fout: ${code(error)}` : ''}`))] : [];
	if (!merge) return [...gaveWay, ...behind].map((line) => `> ${line}`).join('\n');
	const lines =
		merge === 'resolved'
			? [
					`\`${base}\` gaf een conflict in \`package.json\` of een lockfile. Wat maar aan één kant veranderde, staat erin.${relocked && stale.length === 0 ? ` De lockfile is die van \`${base}\`, opnieuw geschreven met wat er op deze branch bij kwam.` : ''}`,
					...(removed.length > 0 ? ['Een van beide kanten had dit bestand weggehaald, en dat blijft zo:', ...atMost(removed.map((file) => `- ${code(file)}`))] : []),
					...gaveWay,
					...behind,
				]
			: [
					`**Deze branch loopt achter op \`${base}\`.** Die erin mergen gaf een conflict buiten de lockfiles, en dat is aan jullie. Merge \`${base}\` in deze branch en los het daar op, dan gaat de volgende run verder. Sluiten helpt niet: dan komt er pas bij de volgende minor weer een pull request. Het conflict zit in:`,
					...atMost(merge.trim().split('\n').map((file) => `- ${code(file)}`)),
					...gaveWay,
					...behind,
				];
	return lines.map((line) => `> ${line}`).join('\n');
}

/** The versions in a workflow that the token of the action may not raise: they stand as they were. */
function heldNote({ held = [] }) {
	if (held.length === 0) return '';
	return [
		'## Zelf ophogen in een workflow',
		'',
		'Het token van de action mag geen workflow wijzigen. Deze regels staan dus nog op de oude versie. Zet ze op de branch van deze pull request zo:',
		'',
		...atMost(held.map(({ file, line, text }) => `- [ ] ${code(`${file}:${line}`)}: ${code(text)}`), 50),
		'',
		'Met een GitHub App of een token met het recht Workflows doet de action dit zelf.',
	].join('\n');
}

/** The same at the top, where the reader sees what to do. */
const heldLine = ({ length }) => (length === 0 ? '' : `- **${length === 1 ? 'Eén regel' : `${length} regels`} in een workflow moeten jullie zelf ophogen.** ${length === 1 ? 'Hij staat' : 'Ze staan'} onder "Zelf ophogen in een workflow".`);

/** Where an agent did not start or stopped halfway, until one gets through the list. */
const unfinishedLine = '- **De agent heeft de lijst niet afgewerkt.** Loop na wat hij deed en wat er nog ligt. De volgende run met een agent probeert het opnieuw.';

/** The files the agent added: easy to miss in a long diff, so they are named. */
function addedNote({ added = [] }) {
	if (added.length === 0) return '';
	return ['## Nieuwe bestanden', '', 'Deze bestanden stonden niet in het project. Kijk na of ze erin horen.', '', ...atMost(added.map((file) => `- ${code(file)}`))].join('\n');
}

function botsSection(bots, duplicates) {
	if (bots.length === 0 && duplicates.length === 0) return '';
	return [
		'## Dependabot en Renovate',
		'',
		'Deze pull requests nemen `@nldd/design-system` over, met de fixes erbij. De andere afhankelijkheden houden Dependabot en Renovate gewoon bij. Stoppen jullie met deze pull requests, haal de uitzondering dan weer weg: anders hoogt niets het pakket nog op.',
		'',
		...bots.map(({ file, bot, written, removed }) =>
			removed
				? `- \`${file}\`: jullie haalden de uitzondering voor dit pakket weg, dus ${bot} hoogt het ook op, zonder de fixes.`
			: written
				? `- \`${file}\`: een uitzondering voor dit pakket, zodat ${bot} het niet meer ophoogt.`
				: `- \`${file}\` kon de action niet schrijven. Zet onder \`packageRules\`: \`{ "matchPackageNames": ["@nldd/design-system"], "enabled": false }\`.`,
		),
		...(duplicates.length > 0 ? [`- ${duplicates.map((number) => `#${number}`).join(' ')} hoogt alleen de versie op, zonder de fixes. Sluit die als je deze merget.`] : []),
		'',
	].join('\n');
}

/**
 * @param {object} given
 * @param {{ title: string, ready: string | null, attention: string, background: string }} given.text - the first
 *   part of the report in pieces, as the command gives them. The sections of the action go between them
 * @param {object} given.report - the result of `nldd upgrade` as the project stands now, after an agent worked the list
 * @param {{ base: string, merge: string, inFleet: boolean, duplicates: number[], added?: string[], held?: { file: string, line: number, text: string }[] }} given.run
 * @param {{ judged: object[], pending: object[] }} given.findings
 * @param {string} [given.read] - up to which version someone went through the breaking changes
 * @param {Record<string, number> | null} [given.seen] - the places the pull request remembered, when no agent got
 *   through the list in this run: only those still count as seen
 * @param {string[]} [given.parts] - the parts of the report that go in a comment
 * @param {object[]} given.bots
 * @param {{ build: string, site: string } | null} given.site
 */
export function bodyOf({ text, report, run, findings, read, seen, parts = [], bots, site }) {
	// The report holds names and values of the project, so it goes in as the text of an agent does.
	const [title, ready, attention] = [text.title, text.ready ?? '', text.attention].map(pullText);
	const held = run.held ?? [];
	// One that waits for the design system, that holds a conflict or that leaves a workflow behind is not ready, whatever the linter says.
	const isReady = ready && !isWaiting(findings.judged) && ['', 'resolved'].includes(run.merge) && held.length === 0 && !run.stale?.length && !run.unfinished;
	const first = isReady ? ready : [heldLine(held), ...(run.unfinished ? [unfinishedLine] : [])].filter(Boolean).join('\n');
	const asks = first ? `${first}${attention.startsWith('- ') ? '\n' : '\n\n'}${attention}` : attention;
	const places = seen ? placesBefore(placesOf(report), seen) : placesOf(report);
	// What was done says these lines were raised.
	const raised = held.map(({ file, line }) => `- ${code(`${file}:${line}`)}:`);
	const done = pullText(text.background.split('\n').filter((line) => !raised.some((start) => line.startsWith(start))).join('\n'));
	const given = bots.filter(({ written }) => written).map(({ file }) => file);
	const state = { from: report.from, to: report.to, ...(read && { read }), places, ...(site && { site }), ...(run.added?.length > 0 && { added: run.added.slice(0, MAX_ADDED) }), ...(run.lost?.length > 0 && { lost: run.lost }), ...(run.stale?.length > 0 && { stale: run.stale.map(({ file }) => file) }), ...(run.unfinished && { unfinished: true }), ...(given.length > 0 && { bots: given }), pending: findings.pending };
	const compose = ({ short = false, asks: shown = asks, done: background = done } = {}) => {
		const sections = [title, mergeNote(run), shown, heldNote(run), addedNote(run), findingsSection(findings.judged, { ...run, short }), botsSection(bots, run.duplicates), background].map((part) => part.trimEnd()).filter(Boolean);
		const hash = createHash('sha256').update(JSON.stringify([sections, state, parts])).digest('hex').slice(0, 16);
		return `${[...sections, stateBlock({ ...state, text: hash })].join('\n\n')}\n`;
	};
	const fits = (body) => body.length <= MAX_LENGTH;
	if (fits(compose())) return compose();
	if (fits(compose({ short: true }))) return compose({ short: true });
	// A state too long to remember in full: the places per rule, and of each finding the start of its text.
	if (stateBlock(state).length > MAX_STATE_BLOCK) state.places = perRule(state.places);
	for (const length of [2000, 200]) {
		if (stateBlock(state).length > MAX_STATE_BLOCK) state.pending = state.pending.map((finding) => ({ ...finding, body: finding.body.slice(0, length) }));
	}
	const room = MAX_LENGTH - compose({ short: true, asks: '', done: '' }).length - 500;
	const kept = cutTo(done, Math.max(room / 3, room - asks.length));
	return compose({ short: true, asks: cutTo(asks, room - kept.length), done: kept });
}

if (import.meta.main) {
	const tools = process.argv[2];
	const json = (name) => JSON.parse(readFileSync(join(tools, name), 'utf8'));
	const seen = existsSync(join(tools, 'worked')) ? null : (json('state.json').places ?? {});
	const parts = Array.from({ length: 19 }, (_, index) => join(tools, 'report', `upgrade.${index + 2}.md`)).filter(existsSync).map((file) => readFileSync(file, 'utf8'));
	const body = bodyOf({ seen, parts, text: json('report.json').text, report: json('report.json'), read: readFileSync(join(tools, 'read'), 'utf8').trim(), run: json('run.json'), findings: json('findings.json'), bots: json('bots.json'), site: json('site.json') });
	if (process.argv[3] === 'same') console.log(readState(body).text === json('state.json').text);
	else process.stdout.write(body);
}
