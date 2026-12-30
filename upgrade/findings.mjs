/**
 * What the agents found the design system cannot do: their drafts, and what became of them.
 *
 * An agent writes a draft per finding in $WORK/issues/: a first line `# title`, a line
 * `blocking: true` or `false`, then the text of the issue. Blocking means that after the upgrade
 * people can no longer do, find or read something, or a page looks broken, and the app cannot mend
 * that without a workaround. What is a bit worse and still works does not hold an upgrade back.
 *
 * A finding is known by a fingerprint of its title. The issue that is filed for it, or the
 * comment on an issue that already said it, carries that fingerprint in a hidden marker. So a
 * later run of any repository finds the issue by searching for the fingerprint, without the run
 * that filed it telling anyone.
 *
 * A finding stays with its pull request, text and all, until an issue stands for it, and one that
 * blocks until that issue is solved. So none is lost where the job of the fleet did not get to it.
 *
 *   node findings.mjs drafts <issues dir> <repository> <tracked files>
 *       the drafts as JSON: title, text, blocking, fingerprint, and whether they name the app
 *   node findings.mjs text <file>
 *       a text of the agent, a part of the report or the comparison as it goes in the pull request
 *   node findings.mjs weigh <tools dir> <fleet|link> <when the version was released>
 *       reads drafts.json and state.json there; writes findings.json, and in the fleet findings/,
 *       a file for each finding the job of the fleet files
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DESIGN, graphql } from './github.mjs';

/** The same finding in two apps has the same title, written the same way give or take case and spaces. */
export const fingerprintOf = (title) => createHash('sha256').update(title.toLowerCase().replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12);

/** The marker an issue or a comment carries for each finding it stands for. */
export const marker = (fingerprint) => `<!-- nldd-finding ${fingerprint} -->`;
export const markersIn = (text) => [...text.matchAll(/<!-- nldd-finding ([0-9a-f]{12}) -->/g)].map((match) => match[1]);

/**
 * Whether a text names the app: its repository, its owner, or a file it tracks. The design system
 * has the same owner as some apps, so its own addresses do not count.
 */
export function namesApp(text, repository, tracked) {
	const plain = text.replace(/NederlandseDigitaleDienst\/design-system/gi, '').replace(/design\.digitaledienst\.overheid\.nl/gi, '').toLowerCase();
	const [owner, name] = repository.toLowerCase().split('/');
	return plain.includes(name) || plain.includes(owner) || tracked.some((file) => file.includes('/') && plain.includes(file.toLowerCase()));
}

/** What starts HTML that holds on past an empty line. */
const OPENS = /<(?=(?:pre|script|style|textarea|!|\?))/i;

/**
 * The text in pieces, each with whether it is code on GitHub. Only what is certain counts: a fence at the margin
 * or in a list, and a span between two backticks on one line. HTML around it, a table, a backslash or an odd
 * backtick can make GitHub read it in another way, up to the end of the paragraph, and then it is no code here.
 */
function readPieces(text) {
	const pieces = [];
	const add = (part, isCode) => pieces.push({ part, isCode });
	let fence;
	let inHtml = false;
	let isUnsure = false;
	for (const line of text.split(/(?<=\n)/)) {
		// To Markdown a line with another kind of space on it is not empty.
		const isEmpty = !/[^ \t\r\n]/.test(line);
		const [, indent, mark, rest] = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line.trimEnd()) ?? [];
		if (fence) {
			// The end of its list item ends a fence too, and what is a fence after that is not to say.
			if (!isEmpty && /^ */.exec(line)[0].length < fence.indent) return [{ part: text, isCode: false }];
			// In a list the mark that ends it can stand further in.
			if (fence.indent > 0 && /^ {4,}(`{3,}|~{3,})\s*$/.test(line)) return [{ part: text, isCode: false }];
			add(line, true);
			if (mark?.startsWith(fence.mark) && !rest) fence = undefined;
			continue;
		}
		// A fence behind the mark of a list or a quote: where it ends depends on the indent of what is in it.
		if (/^\s*(?:(?:[-*+]|\d+[.)])\s+|>\s*)+(?:`{3}|~{3})/.test(line)) return [{ part: text, isCode: false }];
		inHtml = !isEmpty && (inHtml || /^\s*(?:>\s*)*</.test(line));
		if (mark && !inHtml && !(mark[0] === '`' && rest.includes('`'))) {
			fence = { mark, indent: indent.length };
			add(line, true);
			continue;
		}
		const outside = line.replace(/`[^`]*`/g, '');
		// An odd backtick pairs with one on a line below it, so the rest of the paragraph is not to say either. The next item of a list is not in it.
		if (/^ {0,3}[-*+] +\S/.test(line)) isUnsure = false;
		isUnsure = !isEmpty && (isUnsure || inHtml || /[`\\|<]/.test(outside) || line.includes('``') || line.includes('\\'));
		if (isUnsure) add(line, false);
		else for (const part of line.split(/(`[^`]*`)/)) add(part, part.startsWith('`'));
	}
	// An open fence may not be one.
	return fence ? [{ part: text, isCode: false }] : pieces;
}

/** The same, and nothing is code where HTML outside it holds on past an empty line. */
function piecesOf(text) {
	const pieces = readPieces(text);
	return OPENS.test(pieces.filter(({ isCode }) => !isCode).map(({ part }) => part).join('')) ? [{ part: text, isCode: false }] : pieces;
}

/** Such HTML as the text it reads as, so one tag in a note takes nothing below it along. A comment is taken out whole. */
const withoutOpeners = (text) => readPieces(text).map(({ part, isCode }) => (isCode ? part : part.replace(/<(?=(?:pre|script|style|textarea|!(?!--)|\?))/gi, '<\u200b'))).join('');

/** Without the comments that start outside code. */
function withoutComments(text) {
	const code = [];
	let at = 0;
	for (const { part, isCode } of piecesOf(text)) {
		if (isCode) code.push([at, at + part.length]);
		at += part.length;
	}
	return text.replace(/<!--[^]*?-->/g, (comment, start) => (code.some(([from, to]) => start >= from && start < to) ? comment : ''));
}

const changePieces = (text, inText, inCode) => piecesOf(text).map(({ part, isCode }) => (isCode ? inCode : inText)(part)).join('');

/**
 * A character written as an entity: each can be part of a name or of a word that closes an issue. In HTML a number
 * needs no semicolon after it. What only escapes, and a letter with an accent, stays.
 */
const ENTITIES = /&(?=#\d|#x[\da-f]|(?!(?:amp|lt|gt|quot|apos|nbsp|[a-z](?:acute|grave|circ|uml|cedil|tilde));)[a-z][a-z\d]{1,40};)/gi;

/**
 * A text of an agent as it may stand in public: no hidden comment, which could be the marker of another
 * finding, and no mention, which sends mail to whoever has that name. A character without a width breaks
 * both. An `@` behind a letter or a digit, as in a version, mentions no one, and a line of code has to work
 * when someone copies it: there only a marker of ours is broken.
 */
export const publicText = (text) =>
	changePieces(
		withoutComments(withoutOpeners(text)),
		(part) => part.replaceAll('<!--', '<\u200b!--').replace(ENTITIES, '&\u200b').replace(/(?<![A-Za-z0-9])@(?=[\w<-])(?!nldd\/design-system\b)/g, '@\u200b'),
		(part) => part.replace(/<!--(?=\s*nldd-(?!lint-))/g, '<\u200b!--'),
	);

/** Tags inside a word, which a reader does not see. */
const TAGS = '(?:<[^<>\\n]{0,100}>)*';
const spread = (word) => [...word].join(TAGS);

/** The words that make GitHub close an issue when a pull request is merged, before anything that names one, also on the next line. */
const CLOSES = new RegExp(
	`(?<![A-Za-z0-9])(?:${['clos', 'fix', 'resolv'].map(spread).join('|')})(?:${TAGS}(?:e(?:${TAGS}[sd])?))?` +
		String.raw`(?=(?:[*_~:]|<[^<>\n]{0,100}>){0,8}(?:(?:[ \t*_~:\\]|&nbsp;?|<[^<>\n]{0,100}>)*\r?\n|(?:\s|&nbsp;?|\\|<[^<>\n]{0,100}>)+(?:(?:[*_~[(<]|<[^<>\n]{0,100}>){0,8}(?:#\d|gh-\d|[\w.-]{1,100}\/[\w.-]{1,100}#\d|https?:)|\[[^\]\n]{0,300}\]\()))`,
	'gi',
);

/** A text of an agent as it goes in the pull request: also without a word that closes an issue of someone when it is merged. */
export const pullText = (text) => changePieces(publicText(text), (part) => part.replace(CLOSES, (word) => `${word[0]}\u200b${word.slice(1)}`), (part) => part);

/** What a title and a text may take: GitHub refuses a longer title, and all of them go in the text of one pull request. */
const MAX_TITLE = 200;
const MAX_BODY = 8000;
const MAX_DRAFTS = 20;

/** A finding from a place others can write in, or nothing. The fingerprint is made here, never taken over. */
export function asFinding(value) {
	if (typeof value?.title !== 'string' || !value.title.trim()) return undefined;
	const title = value.title.trim().replace(/\s+/g, ' ').slice(0, MAX_TITLE);
	// A date to come is none: it would call every issue that was closed one that came back.
	const seen = typeof value.seen === 'string' && Date.parse(value.seen) <= Date.now() ? new Date(value.seen).toISOString() : undefined;
	return { fingerprint: fingerprintOf(title), title, body: String(value.body ?? '').slice(0, MAX_BODY), blocking: value.blocking === true, namesApp: value.namesApp !== false, ...(seen && { seen }), ...(value.carried === true && { carried: true }) };
}

/** A draft as the agent wrote it. A draft without a title is no finding. */
export function readDraft(text) {
	const [first = '', second = '', ...rest] = text.split('\n');
	const title = first.replace(/^#\s*/, '').trim().slice(0, MAX_TITLE);
	const flag = /^blocking:\s*(true|false)\s*$/i.exec(second.trim());
	const body = (flag ? rest : [second, ...rest]).join('\n').trim().slice(0, MAX_BODY);
	return title ? { title, body, blocking: flag?.[1].toLowerCase() === 'true', fingerprint: fingerprintOf(title) } : undefined;
}

export function readDrafts(dir, repository, tracked) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir)
		.filter((file) => file.endsWith('.md'))
		.sort()
		.slice(0, MAX_DRAFTS)
		.map((file) => readDraft(readFileSync(join(dir, file), 'utf8')))
		.filter(Boolean)
		.map((draft) => ({ ...draft, namesApp: namesApp(`${draft.title}\n${draft.body}`, repository, tracked) }));
}

/**
 * The app of the fleet, as GitHub names the author of what it posts. The fleet is a repository of its own
 * (https://github.com/NederlandseDigitaleDienst/design-system-fleet) and imports this
 * file and github.mjs from the commit it runs the action from: what is exported here, it may use.
 */
export const APP_LOGIN = 'nldd-designsysteem';

/** Whether a comment on an issue may say what the issue stands for. Anyone can comment on a public repository, and a marker is public. */
export const isTrusted = ({ author, authorAssociation }) => author?.login === APP_LOGIN || ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(authorAssociation);

const hasLabel = ({ labels }) => Boolean(labels?.nodes.some(({ name }) => name === 'uit-upgrade'));

/**
 * Whether how an issue was closed says something about the finding. Anyone can open an issue with a
 * marker and close it again, so without the label it counts only when someone else closed it, or
 * when who opened it works on the design system.
 */
function isSettled(issue) {
	const closer = issue.timelineItems?.nodes[0]?.actor?.login;
	return hasLabel(issue) || isTrusted(issue) || Boolean(closer && closer !== issue.author?.login);
}

/**
 * Which of the issues that were found carries the marker: in its own text, or in a comment of someone
 * who may say so. One with the label goes first, which only a maintainer or the app can give; then the oldest.
 */
export function carrierOf(nodes, fingerprint) {
	const carries = ({ body, comments }) => [body ?? '', ...(comments?.nodes ?? []).filter(isTrusted).map((comment) => comment.body)].some((text) => markersIn(text).includes(fingerprint));
	return nodes.filter(carries).sort((a, b) => Number(hasLabel(b)) - Number(hasLabel(a)) || a.number - b.number)[0] ?? null;
}

/** The issue that carries a fingerprint: nothing without one, `undefined` where GitHub does not answer. */
function issueFor(fingerprint) {
	try {
		const { data } = graphql(
			`query($q: String!) { search(type: ISSUE, first: 20, query: $q) { nodes { ... on Issue {
				number body state closedAt authorAssociation author { login } timelineItems(last: 1, itemTypes: CLOSED_EVENT) { nodes { ... on ClosedEvent { actor { login } } } } stateReason(enableDuplicate: true) duplicateOf { number state closedAt stateReason }
				labels(first: 20) { nodes { name } } comments(last: 100) { nodes { body authorAssociation author { login } } }
			} } } }`,
			{ q: `repo:${DESIGN} is:issue ${fingerprint}` },
		);
		return carrierOf(data.search.nodes, fingerprint);
	} catch {
		return undefined;
	}
}

/**
 * Whether an issue was closed as done and the finding is there all the same: `seen` is when the version
 * came out it was last found in. For the fleet too, which opens such an issue again.
 */
export const isBack = ({ state, stateReason, closedAt }, seen) => state === 'CLOSED' && !['NOT_PLANNED', 'DUPLICATE'].includes(stateReason) && Boolean(seen) && Date.parse(closedAt) <= Date.parse(seen);

/**
 * Where a finding stands: `unfiled`, `open`, `solved` in the release the project goes to,
 * `not-planned`, or `unknown`. A duplicate says nothing itself: the issue it repeats does.
 * @param {object | null | undefined} found - from issueFor()
 * @param {string} [released] - when the version was published
 * @param {string} [seen] - when the version was published it was last found in: an issue closed before that did not solve it
 * @returns {{ status: string, issue?: number, isBack?: boolean }}
 */
export function standingOf(found, released, seen) {
	if (found === undefined) return { status: 'unknown' };
	if (found === null) return { status: 'unfiled' };
	if (found.state === 'CLOSED' && !isSettled(found)) return { status: 'open', issue: found.number };
	const issue = found.stateReason === 'DUPLICATE' ? (found.duplicateOf ?? { ...found, state: 'OPEN' }) : found;
	const { number, state, stateReason, closedAt } = issue;
	if (state === 'CLOSED' && stateReason === 'NOT_PLANNED') return { status: 'not-planned', issue: number };
	if (isBack(issue, seen)) return { status: 'open', issue: number, isBack: true };
	return { status: state === 'CLOSED' && stateReason !== 'DUPLICATE' && (!released || closedAt <= released) ? 'solved' : 'open', issue: number };
}

/**
 * The drafts of this run and what earlier runs left open, each with where it stands.
 * @param {(fingerprint: string) => object | null | undefined} lookUp - issueFor, or a stand-in
 * @returns {{ judged: object[], pending: object[], toFile: object[] }} `pending` is what the pull
 *   request remembers, `toFile` what the job of the fleet files or adds to an issue. One that is
 *   carried over from an earlier pull request is filed, and says nothing in this one
 */
export function weigh(drafts, pending, lookUp, released) {
	const known = new Map(pending.map((finding) => [finding.fingerprint, finding]));
	// Without a date, as for a version that is not out yet, it was found now.
	const seen = released || new Date().toISOString();
	for (const draft of drafts) known.set(draft.fingerprint, { ...draft, seen, blocking: draft.blocking || Boolean(known.get(draft.fingerprint)?.blocking), isNew: true });
	const judged = [...known.values()].map((finding) => ({ ...finding, ...standingOf(lookUp(finding.fingerprint), released, finding.seen) }));
	return {
		judged: judged.filter(({ carried }) => !carried),
		pending: judged
			.filter(({ status, blocking, carried }) => ['unfiled', 'unknown'].includes(status) || (status === 'open' && blocking && !carried))
			.map(({ fingerprint, title, body, blocking, seen: last, namesApp: names, carried }) => ({ fingerprint, title, body, blocking, namesApp: names, ...(last && { seen: last }), ...(carried && { carried }) })),
		toFile: judged
			.filter(({ status, isNew, isBack: back, namesApp: names }) => !names && (status === 'unfiled' || back || (isNew && status !== 'unknown')))
			.map(({ fingerprint, title, body, blocking, seen: last }) => ({ fingerprint, title, body, blocking, ...(last && { seen: last }) })),
	};
}

/** An address longer than this is refused, so a longer text stops short in the form of the issue. */
const MAX_BODY_IN_LINK = 6000;

/** A bracket ends a link in Markdown, and encodeURIComponent leaves it as it is. */
const inLink = (text) => encodeURIComponent(text).replace(/[()]/g, (bracket) => (bracket === '(' ? '%28' : '%29'));

/** A link that opens the issue filled in, marker and all. Without the text where there is no room for it. */
function issueLink({ title, body = '', fingerprint, blocking }, short) {
	let text = short ? '' : publicText(body);
	// Half of a character in two parts does not encode, so the cut takes the other half too.
	while (encodeURIComponent(text).length > MAX_BODY_IN_LINK) text = text.slice(0, Math.floor(text.length * 0.9)).replace(/[\uD800-\uDBFF]$/, '');
	return `https://github.com/${DESIGN}/issues/new?labels=${blocking ? 'uit-upgrade,blocking' : 'uit-upgrade'}&title=${inLink(publicText(title))}&body=${inLink(`${text}\n\n${marker(fingerprint)}\n`)}`;
}

/** Whether the pull request waits for the design system. */
export const isWaiting = (judged) => judged.some(({ status, blocking }) => blocking && ['open', 'unfiled', 'unknown'].includes(status));

/**
 * The section of the pull request about the design system.
 * @param {object[]} judged - from weigh()
 * @param {{ inFleet: boolean, short?: boolean }} options - whether the job of the fleet files the issues
 */
export function findingsSection(judged, { inFleet, short = false }) {
	if (judged.length === 0) return '';
	const waits = isWaiting(judged);
	const line = (finding) => {
		const { status, blocking } = finding;
		const title = pullText(finding.title);
		const issue = `${DESIGN}#${finding.issue}`;
		const file = inFleet && !finding.namesApp ? 'Het issue wordt na deze ronde aangemaakt' : `[Open het issue](${issueLink(finding, short)}) als het er nog niet is, en kijk na dat er niets van de app in staat`;
		const back = !finding.isBack ? '' : inFleet && !finding.namesApp ? ' Dat issue was gesloten en gaat na deze ronde weer open.' : ` Dat issue is gesloten, en het probleem is er nog. Heropen het, of vraag dat in een reactie eronder.${blocking ? ' Zolang het gesloten blijft, blijft deze pull request op concept.' : ''}`;
		if (!blocking) return finding.issue ? `- **Gemeld:** ${title}, in ${issue}.${back} Blokkeert deze pull request niet.` : `- **Te melden:** ${title}. ${file}. Blokkeert deze pull request niet.`;
		return {
			solved: `- **Opgelost:** ${title}, in ${issue}.`,
			'not-planned': `- **Niet gepland:** ${title}, in ${issue}. Het blokkeert niet meer; kies zelf hoe je het oplost.`,
			open: `- **Blokkeert:** ${title}, in ${issue}.${back}`,
			unknown: `- **Blokkeert:** ${title}. GitHub gaf geen antwoord op de vraag of er een issue voor is.`,
			unfiled: `- **Blokkeert:** ${title}. ${file}.`,
		}[status];
	};
	return [
		'## Voor het designsysteem',
		'',
		...(waits ? ['**Deze pull request wacht op het designsysteem.** De upgrade kan hier niet goed binnen wat het designsysteem biedt. Hij staat daarom op concept, tot een release het issue oplost; de eerste run daarna zet hem terug. Merge hem niet eerder.', ''] : []),
		...[...judged].sort((a, b) => Number(b.blocking) - Number(a.blocking)).map(line),
		'',
	].join('\n');
}

if (import.meta.main) {
	const [command, ...rest] = process.argv.slice(2);
	const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
	if (command === 'drafts') {
		const [dir, repository, trackedFile] = rest;
		console.log(JSON.stringify(readDrafts(dir, repository, readFileSync(trackedFile, 'utf8').split('\n').filter(Boolean))));
	} else if (command === 'text') {
		process.stdout.write(pullText(readFileSync(rest[0], 'utf8')));
	} else if (command === 'weigh') {
		const [tools, mode, released] = rest;
		const { judged, pending, toFile } = weigh(json(join(tools, 'drafts.json')), json(join(tools, 'state.json')).pending ?? [], issueFor, released);
		writeFileSync(join(tools, 'findings.json'), JSON.stringify({ judged, pending }));
		mkdirSync(join(tools, 'findings'), { recursive: true });
		if (mode === 'fleet') for (const finding of toFile) writeFileSync(join(tools, 'findings', `${finding.fingerprint}.json`), JSON.stringify(finding));
	}
}
