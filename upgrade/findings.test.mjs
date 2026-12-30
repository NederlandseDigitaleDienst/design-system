import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { bodyOf, MAX_LENGTH } from './body.mjs';
import { carrierOf, findingsSection, fingerprintOf, marker, markersIn, namesApp, publicText, pullText, readDraft, standingOf, weigh } from './findings.mjs';
import { hasNew, placesOf, readState } from './state.mjs';

const finding = (title, rest = {}) => ({ fingerprint: fingerprintOf(title), title, body: `Over ${title}.`, blocking: true, namesApp: false, ...rest });
const issue = (rest) => ({ number: 31, labels: { nodes: [{ name: 'uit-upgrade' }] }, state: 'OPEN', stateReason: null, closedAt: null, duplicateOf: null, ...rest });
const released = '2026-11-20T00:00:00Z';

describe('a finding of an agent', () => {
	it('reads the title, whether it blocks, and the text', () => {
		const draft = readDraft('# nldd-sheet sluit niet met Escape in een nldd-window\nblocking: true\n\nWat er gebeurt.\n');
		assert.deepEqual(draft, { title: 'nldd-sheet sluit niet met Escape in een nldd-window', body: 'Wat er gebeurt.', blocking: true, fingerprint: fingerprintOf('nldd-sheet sluit niet met Escape in een nldd-window') });
		assert.equal(readDraft('# Iets\n\nZonder regel over blokkeren.').blocking, false);
		assert.equal(readDraft('\nGeen titel.'), undefined);
	});

	it('has one fingerprint for one title, whatever the case or the spaces', () => {
		assert.equal(fingerprintOf('nldd-sheet  sluit niet'), fingerprintOf('NLDD-sheet sluit niet'));
		assert.notEqual(fingerprintOf('nldd-sheet sluit niet'), fingerprintOf('nldd-sheet opent niet'));
	});

	it('names the app by its repository, its owner or a file it tracks, and not by the design system', () => {
		assert.equal(namesApp('Zie src/components/Lijst.tsx', 'team/app', ['src/components/Lijst.tsx']), true);
		assert.equal(namesApp('In de app van Team zie je', 'team/app', []), true);
		assert.equal(namesApp('Zie NederlandseDigitaleDienst/design-system#12', 'NederlandseDigitaleDienst/bouwmeester', []), false);
		assert.equal(namesApp('Een tabel met een knop in een cel.', 'team/portaal', ['README.md']), false);
	});

	it('leaves no hidden marker and calls no one by name in the text of an agent', () => {
		assert.equal(publicText(`Tekst <!-- nldd-finding 0123456789ab --> voor @iemand.`), 'Tekst  voor @\u200biemand.');
		assert.deepEqual(markersIn(publicText('<!-<!-- -->- nldd-finding 0123456789ab -->')), [], 'nor one that comes about by taking out another');
		assert.doesNotMatch(publicText('Zie \\`@iemand\\` en `@iemand`.'), /@iemand/, 'what looks like code need not be it');
		assert.equal(publicText('Tekst.<!-- open\nMeer.'), 'Tekst.<\u200b!-- open\nMeer.', 'one that never closes takes nothing along');
	});

	it('leaves a line of code as it is, so it works when someone copies it', () => {
		for (const text of [
			'Draai npx @nldd/design-system@0.34.0 lint',
			'- Zet `@click="open"` op de `nldd-button`.',
			'1. Zo:\n   ```html\n   <!-- nldd-lint-disable-next-line x -- een reden -->\n   <nldd-button @click="open"></nldd-button>\n   ```\n',
			'```sh\nnpm i @types/node\ngit commit -m "fix #12"\n```\n',
		]) assert.equal(pullText(text), text);
	});

	it('leaves the code around a stray tag as it is, and breaks the tag', () => {
		for (const tag of ['<style>', '<pre>', '<!DOCTYPE html>', '<?xml']) {
			const text = pullText(`- [ ] \`app/@modal/page.tsx:3\`\n\nZet ${tag} erin.\n\n- \`<!-- een -->\` en \`@click\`, van @iemand.`);
			assert.equal(text, `- [ ] \`app/@modal/page.tsx:3\`\n\nZet <\u200b${tag.slice(1)} erin.\n\n- \`<!-- een -->\` en \`@click\`, van @\u200biemand.`);
		}
	});

	it('takes nothing for code that GitHub may read as text', () => {
		for (const text of ['Een ` en `@iemand`.', '| ` | `@iemand` |', '<b>\n`@iemand`', '<pre>\n\n</pre>\n`@iemand`', '- a\n\n  ```\n  x\nTekst @iemand\n  ```\n', '```\n@iemand', '    ```\n@iemand\n    ```']) assert.doesNotMatch(publicText(text), /@iemand/, text);
		// A span runs on over the lines of a paragraph, so the first backtick takes the next one with it.
		for (const text of ['Een losse ` hier\n`@iemand` en `Closes #12`', 'Een ` hier\nen verder\n`@iemand` en `Closes #12`', '- ~~~\n  ```\n  ~~~\n  @iemand Closes #12\n  ```', '> ```\n@iemand Closes #12\n> ```\n', '1. a\n   ```\n   x\n     ```\n   @iemand Closes #12\n   ```\n', 'Een ` hier\n\u00a0\n`@iemand` en `Closes #12`']) assert.doesNotMatch(pullText(text), /@iemand|Closes #12/, text);
		assert.equal(pullText('Een losse ` hier.\n\nDraai `npx @nldd/design-system@0.34.0 lint` en zet `@click`.'), 'Een losse ` hier.\n\nDraai `npx @nldd/design-system@0.34.0 lint` en zet `@click`.', 'the next paragraph is certain again');
		assert.equal(pullText('- Werkt vanaf breedte < 640.\n- Draai `npm i @types/node`.'), '- Werkt vanaf breedte < 640.\n- Draai `npm i @types/node`.', 'and so is the next item of a list');
		const start = Date.now();
		publicText('>'.repeat(50_000));
		for (const part of ['*', ' ', '[', 'a-', '<b>', '<', '&', '\\', '~', '<b>~ ']) pullText(`fix ${part.repeat(20_000)}`);
		for (const part of ['fix [', 'fix <', 'c<b>', 'fix<b> ', 'fix ~<b>']) pullText(part.repeat(10_000));
		assert.ok(Date.now() - start < 2000, 'and no line takes long to read');
		assert.deepEqual(markersIn(publicText('```\n<!-- nldd-finding 0123456789ab -->\n```\n')), []);
	});
});

describe('where a finding stands', () => {
	it('is solved by an issue closed as done before the release, and by no other', () => {
		assert.deepEqual(standingOf(null, released), { status: 'unfiled' });
		assert.deepEqual(standingOf(undefined, released), { status: 'unknown' });
		assert.deepEqual(standingOf(issue(), released), { status: 'open', issue: 31 });
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z' }), released).status, 'solved');
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-21T00:00:00Z' }), released).status, 'open');
		assert.equal(standingOf(issue({ state: 'CLOSED', stateReason: 'NOT_PLANNED', closedAt: '2026-11-19T00:00:00Z' }), released).status, 'not-planned');
	});

	it('is not settled by whoever opened an issue without the label and closed it again', () => {
		const closed = (rest) => standingOf(issue({ labels: { nodes: [] }, author: { login: 'iemand' }, authorAssociation: 'NONE', state: 'CLOSED', stateReason: 'NOT_PLANNED', closedAt: '2026-11-19T00:00:00Z', ...rest }), released).status;
		const by = (login) => ({ timelineItems: { nodes: [{ actor: { login } }] } });
		assert.equal(closed(), 'open');
		assert.equal(closed(by('iemand')), 'open');
		assert.equal(closed({ ...by('iemand'), stateReason: 'DUPLICATE', duplicateOf: { number: 1, state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-01T00:00:00Z' } }), 'open');
		assert.equal(closed(by('beheerder')), 'not-planned');
		assert.equal(closed({ authorAssociation: 'MEMBER' }), 'not-planned');
	});

	it('is open again when it is found in a version that came out after its issue was closed', () => {
		const done = { state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z' };
		assert.deepEqual(standingOf(issue(done), released, released), { status: 'open', issue: 31, isBack: true });
		assert.equal(standingOf(issue(done), released, '2026-11-18T00:00:00Z').status, 'solved', 'found before that, and solved since');
		assert.equal(standingOf(issue({ ...done, stateReason: 'NOT_PLANNED' }), released, released).status, 'not-planned', 'what the design system decided stands');
		assert.deepEqual(standingOf(issue({ state: 'CLOSED', stateReason: 'DUPLICATE', closedAt: done.closedAt, duplicateOf: { number: 12, ...done } }), released, released), { status: 'open', issue: 12, isBack: true });
	});

	it('asks to open the issue again, and says what waits for that', () => {
		const back = { ...finding('Een tabel'), status: 'open', issue: 31, isBack: true };
		assert.match(findingsSection([{ ...back, blocking: true }], { inFleet: false }), /Heropen het, of vraag dat in een reactie eronder\. Zolang het gesloten blijft, blijft deze pull request op concept\./);
		assert.doesNotMatch(findingsSection([{ ...back, blocking: false }], { inFleet: false }), /Zolang het gesloten/);
		assert.match(findingsSection([{ ...back, blocking: true, namesApp: false }], { inFleet: true }), /gaat na deze ronde weer open/);
	});

	it('follows a duplicate to the issue it repeats', () => {
		const duplicate = (duplicateOf) => issue({ state: 'CLOSED', stateReason: 'DUPLICATE', closedAt: '2026-11-01T00:00:00Z', duplicateOf });
		assert.deepEqual(standingOf(duplicate({ number: 12, state: 'OPEN' }), released), { status: 'open', issue: 12 });
		assert.deepEqual(standingOf(duplicate({ number: 12, state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-02T00:00:00Z' }), released), { status: 'solved', issue: 12 });
		assert.deepEqual(standingOf(duplicate(null), released), { status: 'open', issue: 31 }, 'closed as a duplicate of nothing solves nothing');
	});
});

describe('which issue stands for a finding', () => {
	const mark = marker(fingerprintOf('a'));
	const comment = (authorAssociation, login = 'iemand') => ({ comments: { nodes: [{ body: mark, authorAssociation, author: { login } }] } });
	const carrier = (...nodes) => carrierOf(nodes, fingerprintOf('a'))?.number;

	it('is the one of the label before one someone else opened, and then the oldest', () => {
		const labelled = { labels: { nodes: [{ name: 'uit-upgrade' }] } };
		assert.equal(carrier({ number: 3, body: mark }, { number: 9, body: mark, ...labelled }, { number: 12, body: mark, ...labelled }), 9);
		assert.equal(carrier({ number: 3, body: fingerprintOf('a') }), undefined, 'the fingerprint alone is no marker');
	});

	it('counts a comment of someone who works on the design system or of the app, and of no one else', () => {
		assert.equal(carrier({ number: 3, body: '', ...comment('NONE') }), undefined);
		assert.equal(carrier({ number: 3, body: '', ...comment('CONTRIBUTOR') }), undefined);
		assert.equal(carrier({ number: 3, body: '', ...comment('MEMBER') }), 3);
		assert.equal(carrier({ number: 3, body: '', ...comment('NONE', 'nldd-designsysteem') }), 3);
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

	it('remembers in which version a finding was last there, and hands it on until its issue is open again', () => {
		const closed = () => issue({ state: 'CLOSED', stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z' });
		const first = weigh([finding('a')], [], closed, released);
		assert.deepEqual(first.pending.map(({ seen }) => seen), [released]);
		const second = weigh([], first.pending, closed, released);
		assert.deepEqual([second.judged[0].status, second.toFile.length], ['open', 1]);
		assert.equal(weigh([], first.pending, () => issue(), released).toFile.length, 0);
		const found = weigh([finding('a')], [], () => null, '').pending[0].seen;
		assert.ok(Math.abs(Date.now() - Date.parse(found)) < 60000, 'without a date of the version it was found now');
	});

	it('keeps blocking where GitHub gives no answer, and files nothing then', () => {
		const { pending, toFile } = weigh([finding('a')], [], () => undefined, released);
		assert.deepEqual([pending.length, toFile.length], [1, 0]);
	});

	it('files what an earlier pull request left, and says nothing about it in this one', () => {
		const { judged, toFile } = weigh([], [finding('eerder', { carried: true })], () => null, released);
		assert.deepEqual([judged.length, toFile.length], [0, 1]);
	});
});

describe('the text of the pull request', () => {
	it('links to an issue filled in, cut where an address has no room, with the marker whole', () => {
		const long = { ...finding('lang', { body: '😀é '.repeat(4000) }), status: 'unfiled' };
		const link = /\((https:[^)]*)\)/.exec(findingsSection([long], { inFleet: false }))[1];
		assert.ok(link.length < 7000);
		assert.ok(new URL(link).searchParams.get('body').endsWith(`${marker(long.fingerprint)}\n`));
	});

	it('fills in no marker of another finding and no mention', () => {
		const other = marker('0123456789ab');
		const link = /\((https:[^)]*)\)/.exec(findingsSection([{ ...finding(`Voor @iemand ${other}`, { body: `Aan @iemand. ${other}` }), status: 'unfiled' }], { inFleet: false }))[1];
		const { searchParams } = new URL(link);
		assert.doesNotMatch(searchParams.get('title') + searchParams.get('body'), /@iemand|0123456789ab/);
	});

	it('stays under the limit of GitHub, with the state readable', () => {
		const judged = Array.from({ length: 12 }, (_, at) => ({ ...finding(`bevinding ${at}`, { body: `${at} é `.repeat(1500) }), status: 'unfiled' }));
		const run = { base: 'main', merge: 'src/a.vue\nsrc/b.vue', inFleet: false, duplicates: [] };
		const body = bodyOf({ text: { title: '# Titel', ready: null, attention: 'x'.repeat(44000), background: '' }, report: { from: '0.20.0', work: [], undecided: [], unread: [] }, run, findings: { judged, pending: judged }, bots: [], site: null });
		assert.ok(body.length < MAX_LENGTH, String(body.length));
		assert.match(body, /^# Titel\n\n> \*\*Deze branch loopt achter op `main`\.\*\*[^]*> - `src\/a\.vue`\n> - `src\/b\.vue`\n\nx/);
		assert.equal(readState(body).pending.length, 12);
	});

	it('stays under the limit of GitHub with thousands of places, and remembers them', () => {
		const name = (at) => createHash('sha256').update(String(at)).digest('hex');
		const places = Array.from({ length: 4000 }, (_, at) => ({ file: `src/${name(at)}.vue`, line: at, tag: 'nldd-title' }));
		const report = { from: '0.20.0', to: '0.35.0', work: [{ rule: 'title-color-no-effect', places }], undecided: [], unread: places.map(({ file }) => `oud/${file}`) };
		const list = (from) => places.slice(from).map(({ file }) => `- [ ] \`${file}\``).join('\n');
		const pending = Array.from({ length: 12 }, (_, at) => finding(`bevinding ${at}`, { body: Array.from({ length: 120 }, (_, part) => name(`${at}-${part}`)).join(' ') }));
		const held = places.map(({ file, line }) => ({ file, line, text: 'npx @nldd/design-system@0.35.0 lint' }));
		const run = { base: 'main', merge: places.map(({ file }) => file).join('\n'), inFleet: false, duplicates: [], held };
		const body = bodyOf({ text: { title: '# Titel', ready: null, attention: list(0), background: `## Achtergrond\n\n<details>\n${list(0)}\n</details>` }, report, run, findings: { judged: pending.map((one) => ({ ...one, status: 'unfiled' })), pending }, bots: [], site: null });
		assert.ok(body.length <= MAX_LENGTH, String(body.length));
		assert.equal(body.match(/^<details>/gm).length, body.match(/^<\/details>/gm).length);
		assert.match(body, /De lijst gaat verder, maar past hier niet/);
		const state = readState(body);
		assert.equal(state.pending.length, 12);
		assert.equal(hasNew(placesOf(report), state.places), false);
		assert.equal(hasNew(placesOf({ ...report, unread: [...report.unread, 'nieuw.php'] }), state.places), true);
	});

	it('leaves no word in the text of an agent that closes an issue or mentions someone', () => {
		const links = ['#12', 'GH-12', 'team/app#12', '[#12](https://example.org)', 'https://github.com/team/app/issues/12'];
		for (const word of ['Closes', 'fix', 'Fixed', 'resolves:', 'CLOSE']) for (const link of links) assert.doesNotMatch(pullText(`- ${word} ${link}`), new RegExp(`\\b${word.replace(':', '')}\\b`), `${word} ${link}`);
		for (const text of ['_Closes #1_', 'Closes\n#1', '**Closes** #1', '**Closes:** #1', 'Closes <https://github.com/a/b/issues/1>', 'Closes [x](https://github.com/a/b/issues/1)', 'Closes&nbsp;#1', 'Closes &#35;1']) assert.doesNotMatch(pullText(text), /Closes(?! &\u200b)/, text);
		for (const text of ['&#64;iemand', '&#x40;iemand', '&commat;iemand']) assert.equal(pullText(text), `&\u200b${text.slice(1)}`);
		for (const text of ['<div>&#64iemand</div>', '&#0064iemand', '&#x40iemand', '@<b></b>iemand', '&#105;emand @&#105;emand']) assert.doesNotMatch(pullText(text), /&#|@[i<]/, text);
		for (const text of ['Cl&#111;ses #1', 'Closes&#32;#1', 'Closes&#160;#1', 'closes&#x20;#1', 'Closes&Tab;#1', 'Closes&ensp;#1', 'Closes team&sol;app#1']) assert.match(pullText(text), /&\u200b/, text);
		for (const text of ['Clo<b></b>ses #1', '<b>Closes</b> #1', 'Closes<i></i> #1', 'Closes ~~#1~~', '~~Closes~~ #1', 'Closes <b>#1</b>', 'Closes\\\n#1', 'Closes <br>\n#1', 'Closes\\ #1', 'Fix<b>ed</b> #1', '<p>Closes&nbsp#1</p>']) assert.match(pullText(text), /[CF]\u200b/, text);
		assert.equal(pullText('Een &lt;b&gt; &amp; caf&eacute;, en /?a=1&b=2'), 'Een &lt;b&gt; &amp; caf&eacute;, en /?a=1&b=2', 'what only escapes stays');
		assert.equal(pullText('- De fix staat in `a.vue`, zie #12.'), '- De fix staat in `a.vue`, zie #12.');
		const once = pullText('Closes #12 voor @iemand');
		assert.equal(pullText(once), once, 'a later run changes nothing more');
	});

	it('keeps the link to a new issue whole, whatever brackets the text holds', () => {
		const section = findingsSection([{ title: 'Sluit niet :)', body: '1) open', fingerprint: '0123456789ab', blocking: true, status: 'unfiled', namesApp: false }], { inFleet: false });
		const [, address] = /\]\((https:[^)]*)\)/.exec(section);
		assert.equal(new URL(address).searchParams.get('body'), `1) open\n\n${marker('0123456789ab')}\n`);
	});

	it('writes a file in a conflict as code, whatever its name holds', () => {
		const body = bodyOf({ text: { title: '# Titel', ready: null, attention: '', background: '' }, report: { from: '0.20.0', work: [], undecided: [], unread: [] }, run: { base: 'main', merge: 'a` Closes #1 `.vue', inFleet: false, duplicates: [] }, findings: { judged: [], pending: [] }, bots: [], site: null });
		assert.match(body, /^> - `a Closes #1 \.vue`$/m);
	});

	it('takes the report in as the text of an agent: it closes nothing, mentions no one and hides nothing', () => {
		const said = 'Closes team/app#1 voor @iemand.<!-- nldd-upgrade-state H4sI -->';
		const body = bodyOf({ text: { title: `# Titel ${said}`, ready: null, attention: `- [ ] \`a.vue:1\` ${said}`, background: `## Achtergrond\n\n- ${said}\n- \`npm update @nldd/design-system\`` }, report: { from: '0.20.0', work: [], undecided: [], unread: [] }, run: { base: 'main', merge: '', inFleet: false, duplicates: [] }, findings: { judged: [], pending: [] }, bots: [], site: null });
		assert.equal(body.match(/C\u200bloses team\/app#1 voor @\u200biemand\./g).length, 3);
		assert.doesNotMatch(body, /Closes|@iemand|H4sI -->/);
		assert.match(body, /^- `npm update @nldd\/design-system`$/m);
	});

	it('puts the sections of the action above the background, and is not ready while it waits or holds a conflict', () => {
		const pieces = { title: '# Titel', ready: '- **Mag erin.**', attention: '- 2 brekende wijzigingen.\n\n## Keuzes\n\n- Een.', background: '## Achtergrond\n\n<details>\n</details>' };
		const text = (judged, merge = '') => bodyOf({ text: pieces, report: { from: '0.20.0', work: [], undecided: [], unread: [] }, run: { base: 'main', merge, inFleet: true, duplicates: [] }, findings: { judged, pending: [] }, bots: [], site: null });
		assert.match(text([{ ...finding('klein', { blocking: false }), status: 'unfiled' }]), /^# Titel\n\n- \*\*Mag erin\.\*\*\n- 2 brekende[^]*## Keuzes[^]*## Voor het designsysteem[^]*## Achtergrond/);
		assert.match(text([{ ...finding('groot', { blocking: true }), status: 'unfiled' }]), /^# Titel\n\n- 2 brekende wijzigingen\.\n/);
		assert.doesNotMatch(text([], 'src/a.vue'), /Mag erin/);
		assert.match(text([], 'resolved'), /Mag erin/);
	});
});
