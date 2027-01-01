/**
 * The steps of the action, run as the action runs them, against a repository on disk. GitHub,
 * npm and the sandbox are stand-ins (upgrade/test/); git, jq and the linter are the real ones.
 * The scripts use GNU tools, as a runner has them, so this runs on Linux only: in CI, and on a
 * Mac with `docker run --rm -v "$PWD":/w -w /w node:24 sh -c 'apt-get -qq update && apt-get -qq
 * install -y jq >/dev/null && node --test upgrade/action.test.mjs'`.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fingerprintOf } from './findings.mjs';
import { readState, stateBlock } from './state.mjs';
import { BRANCH, action, stub, version, world } from './test/world.mjs';

describe('the action, step by step', { skip: process.platform !== 'linux' && 'the scripts use GNU tools: run this on Linux' }, () => {
	it('opens a pull request with the version, the fixes, what is left and its state', () => {
		const { run, state, show } = world();
		const { upgrade, tools } = run();
		assert.equal(upgrade.changed, 'true');
		const [pr] = state().prs;
		assert.equal(pr.title, `chore: designsysteem naar ${version}`);
		assert.match(pr.body, new RegExp(`^# Designsysteem van 0\\.20\\.0 naar ${version.replaceAll('.', '\\.')}\\n\\n- \\*\\*1 plek vraagt om een keuze`));
		const { text, ...remembered } = readState(pr.body);
		assert.ok(text);
		assert.deepEqual(remembered, { from: '0.20.0', to: version, places: {}, bots: ['.github/dependabot.yml'], pending: [] }, 'no agent went through a place');
		assert.doesNotMatch(readFileSync(join(tools, 'git-config'), 'utf8'), /promisor|partialclone/i, 'the history is whole: a build that is confined cannot fetch it');
		assert.match(show(BRANCH, 'page.html'), /size="display-2"/);
		assert.match(show(BRANCH, 'package.json'), new RegExp(`"\\^${version}"`));
	});

	it('leaves the package to the action in the configuration of Dependabot, and names a pull request of the bot that does the same', () => {
		const { run, state, show, editState } = world();
		editState((now) => now.prs.push({ number: 7, head: 'dependabot/npm_and_yarn/nldd/design-system-0.28.0', title: 'chore(deps): bump @nldd/design-system from 0.20.0 to 0.28.0', state: 'open', author: 'app/dependabot', comments: [] }));
		run();
		assert.match(show(BRANCH, '.github/dependabot.yml'), /# The app\.[^]*ignore:\n\s+# Comes as a pull request[^\n]*\n\s+- dependency-name: "@nldd\/design-system"/);
		const body = state().prs.find(({ head }) => head === BRANCH).body;
		assert.match(body, /## Dependabot en Renovate[^]*- `\.github\/dependabot\.yml`: een uitzondering voor dit pakket, zodat Dependabot het niet meer ophoogt\.\n- #7 hoogt alleen de versie op/);
	});

	it('holds a pull request back as a draft while a finding blocks it, and makes it ready when a release solves it', () => {
		const { run, state, editState, commit } = world();
		const title = 'nldd-table: een cel met een knop krijgt geen ruimte';
		run({ drafts: { 'tabel.md': `# ${title}\nblocking: true\n\nIn een smalle kolom valt de knop over de rand.\n` } });
		let pr = state().prs.find(({ head }) => head === BRANCH);
		assert.equal(pr.draft, true);
		assert.match(pr.body, /## Voor het designsysteem\n\n\*\*Deze pull request wacht op het designsysteem\.\*\*[^]*- \*\*Blokkeert:\*\* nldd-table: een cel met een knop krijgt geen ruimte\. \[Open het issue\]\(https:\/\/github\.com\/NederlandseDigitaleDienst\/design-system\/issues\/new\?labels=uit-upgrade,blocking&title=/);
		const [{ fingerprint, ...finding }] = readState(pr.body).pending;
		assert.deepEqual(finding, { seen: '2026-11-20T00:00:00.000Z', title, body: 'In een smalle kolom valt de knop over de rand.', blocking: true, namesApp: false });

		// The issue is filed with the marker, and closed as done after the version it was found in.
		editState((now) => (now.issues = [{ number: 31, state: 'CLOSED', labels: { nodes: [{ name: 'uit-upgrade' }] }, stateReason: 'COMPLETED', closedAt: '2026-11-21T00:00:00Z', body: `Tekst.\n<!-- nldd-finding ${fingerprint} -->` }]));
		assert.equal(run().upgrade.changed, 'false');
		assert.equal(state().prs[0].draft, true, 'no release has it yet');
		// Nothing changed in the project; that the release solved it is enough.
		assert.equal(run({ released: '2026-11-22T00:00:00Z' }).upgrade.changed, 'false');
		pr = state().prs.find(({ head }) => head === BRANCH);
		assert.equal(pr.draft, false);
		assert.match(pr.body, /- \*\*Opgelost:\*\* nldd-table: een cel met een knop krijgt geen ruimte, in NederlandseDigitaleDienst\/design-system#31\./);
		assert.deepEqual(readState(pr.body).pending, []);
	});

	it('keeps a finding that is back after its issue was closed, and does not call it solved', () => {
		const { run, state, editState } = world();
		const drafts = { 'tabel.md': '# nldd-table: geen ruimte\nblocking: true\n\nTekst.\n' };
		editState((now) => (now.issues = [{ number: 31, state: 'CLOSED', labels: { nodes: [{ name: 'uit-upgrade' }] }, stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z', body: `<!-- nldd-finding ${fingerprintOf('nldd-table: geen ruimte')} -->` }]));
		const { exported, tools } = run({ drafts, findings: 'fleet' });
		assert.equal(state().prs[0].draft, true);
		assert.match(state().prs[0].body, /- \*\*Blokkeert:\*\* nldd-table: geen ruimte, in NederlandseDigitaleDienst\/design-system#31\. Dat issue was gesloten/);
		assert.equal(JSON.parse(readFileSync(join(tools, 'findings', exported[0]), 'utf8')).seen, '2026-11-20T00:00:00Z');
		// No one opened it again, and nothing changed since.
		run({ findings: 'fleet' });
		assert.equal(state().prs[0].draft, true);
		assert.doesNotMatch(state().prs[0].body, /Opgelost/);
	});

	it('asks how the issues behind the workarounds stand with the token, and calls none removable that the agent keeps', () => {
		const { run, state, editState, commit } = world();
		const solved = { state: 'closed', state_reason: 'completed', closed_at: '2026-11-01T00:00:00Z' };
		editState((now) => (now.cited = { 101: solved, 102: solved }));
		commit('main', 'menu.js', () => '// Until NLDD #101.\n', 'Een workaround');
		commit('main', 'lijst.js', () => '// Until NLDD #102.\n', 'Nog een workaround');
		const { tools } = run({ drafts: {}, script: `echo '- De workaround voor #101 blijft in menu.js: het menu sluit anders niet.' >> "$WORK/keuzes.md"` });
		assert.deepEqual(JSON.parse(readFileSync(join(tools, 'issues.json'), 'utf8')), { 101: { state: 'closed', reason: 'completed', closedAt: '2026-11-01T00:00:00Z' }, 102: { state: 'closed', reason: 'completed', closedAt: '2026-11-01T00:00:00Z' } });
		const { body } = state().prs[0];
		assert.match(body, /\*\*1 workaround kan weg:/);
		assert.match(body, /- \[ \] `lijst\.js:1`/);
		assert.match(body, /staat onder "Keuzes": `menu\.js:1`/);
	});

	it('starts the agent for a breaking change no rule finds and no one went through, and not twice', () => {
		const { run, state, editState, commit } = world();
		run({ drafts: {} });
		const body = () => state().prs[0].body;
		const { read, text: written, ...rest } = readState(body());
		assert.ok(written);
		assert.equal(read, version);
		assert.doesNotMatch(body(), /kan de linter niet vinden/);
		commit('main', 'notes.md', (text) => `${text}Een regel.\n`, 'Iets op main');
		assert.equal(run({ drafts: {} }).upgrade['new-places'], 'false');
		// As a pull request stands that an agent worked for an earlier release.
		editState((now) => (now.prs[0].body = `# Titel\n\n${stateBlock({ ...rest, read: '0.21.0' })}\n`));
		commit('main', 'notes.md', (text) => `${text}Nog een regel.\n`, 'Nog iets op main');
		assert.equal(run({ drafts: {} }).upgrade['new-places'], 'true');
		assert.equal(readState(body()).read, version);
	});

	it('works the list in the next run on the same version when the agent did not start or did not finish', () => {
		for (const options of [{ reach: '' }, { key: '' }, { script: 'exit 1' }]) {
			const { run, state, show } = world();
			run({ drafts: {}, ...options });
			assert.equal(readState(state().prs[0].body).read, undefined);
			assert.match(state().prs[0].body, /kan de linter niet vinden/);
			assert.deepEqual(readState(state().prs[0].body).places, {}, 'no place counts as seen');

			const again = run({ drafts: {}, script: "echo 'Nagelopen.' >> notes.md" });
			assert.deepEqual([again.upgrade.changed, again.upgrade['new-places'], again.agent.ran], ['false', 'true', 'true']);
			assert.equal(readState(state().prs[0].body).read, version);
			assert.notDeepEqual(readState(state().prs[0].body).places, {});
			assert.doesNotMatch(state().prs[0].body, /kan de linter niet vinden|niet gestart|niet klaar gekomen/);
			assert.match(show(BRANCH, 'notes.md'), /Nagelopen/);
			assert.deepEqual(run({ drafts: {} }).agent, {}, 'and not once more');
		}
	});

	it('works the list when the team turns the agent on after the first run, also after it ticked the breaking changes', () => {
		const { run, state, editState } = world();
		run();
		const body = () => state().prs[0].body;
		editState((now) => (now.prs[0].body = now.prs[0].body.replaceAll('- [ ]', '- [x]')));
		run();
		assert.equal(readState(body()).read, version);
		const { upgrade, agent } = run({ drafts: {} });
		assert.deepEqual([upgrade.changed, upgrade['new-places'], agent.ran], ['false', 'true', 'true']);
		assert.deepEqual(readState(body()).places, { 'title-color-no-effect|page.html|nldd-title': 1 });
		assert.deepEqual(run({ drafts: {} }).agent, {}, 'and not once more');
		run();
		assert.deepEqual(run({ drafts: {} }).agent, {}, 'nor after a run without it');
	});

	it('calls nothing ready that an agent left half done, also when its list is empty, and has the next one go on', () => {
		const { run, state, commit } = world();
		run({ drafts: {} });
		const body = () => state().prs[0].body;
		commit('main', 'page.html', (text) => `${text}<nldd-title color="inherit" heading-level="2" text="Dossier D-319"></nldd-title>\n`, 'Nog een dossier');
		run({ drafts: {}, script: "sed -i 's/ color=\"inherit\"//' page.html; exit 1" });
		assert.match(body(), /Deels afgewerkt door een agent/);
		run();
		assert.match(body(), /De agent heeft de lijst niet afgewerkt/, 'a run without an agent says so too');
		assert.doesNotMatch(body(), /Klaar om te mergen|vraagt om een keuze/);
		const { upgrade, agent } = run({ drafts: {} });
		assert.deepEqual([upgrade['new-places'], agent.ran], ['true', 'true']);
		assert.match(body(), /Klaar om te mergen/);
		assert.doesNotMatch(body(), /niet afgewerkt|Deels/);
	});

	it('keeps the breaking changes in the text when a bot raised the version on the default branch', () => {
		const { run, state, commit } = world();
		run();
		const changes = () => /Brekende wijzigingen die jullie kunnen raken \(\d+\)/.exec(state().prs[0].body)?.[0];
		const before = changes();
		assert.ok(before);
		commit('main', 'package.json', (text) => text.replace('^0.20.0', `^${version}`), 'Dependabot');
		run();
		assert.equal(changes(), before);
		assert.match(state().prs[0].body, /^# Designsysteem van 0\.20\.0 naar/);
	});

	it('leaves the exception for a bot out once the team took it out, and says what that means', () => {
		const { run, state, commit, show } = world();
		const was = show('main', '.github/dependabot.yml');
		run();
		commit(BRANCH, '.github/dependabot.yml', () => `${was}\n`, 'Dependabot mag het doen');
		for (const _ of [1, 2]) {
			run();
			assert.equal(show(BRANCH, '.github/dependabot.yml'), was);
			assert.match(state().prs[0].body, /`\.github\/dependabot\.yml`: jullie haalden de uitzondering voor dit pakket weg/);
		}
	});

	it('reads the boxes of a report that goes on in a comment', () => {
		const { run, state, editState } = world();
		run();
		editState((now) => {
			const [pr] = now.prs;
			const at = pr.body.indexOf('## Achtergrond');
			const end = pr.body.indexOf('<!-- nldd-upgrade-state');
			pr.comments.push({ id: 50, user: { login: 'iemand' }, body: '<!-- nldd-upgrade -->\n\n## Achtergrond\n- [x] Van een ander' });
			pr.comments.push({ id: 51, body: `<!-- nldd-upgrade -->\n# Titel (deel 2 van 2)\n\n${pr.body.slice(at, end)}` });
			pr.body = pr.body.slice(0, at) + pr.body.slice(end);
		});
		run();
		assert.equal(readState(state().prs[0].body).read, undefined, 'a comment of someone else says nothing');
		editState((now) => (now.prs[0].comments[1].body = now.prs[0].comments[1].body.replaceAll('- [ ]', '- [x]')));
		run();
		assert.equal(readState(state().prs[0].body).read, version);
	});

	it('warns in the run about a version it could not raise', () => {
		const { run, commit, state } = world();
		commit('main', 'package.json', (text) => text.replace('^0.20.0', '0.20.x'), 'Een bereik');
		run();
		assert.match(state().prs[0].body, /1 versie is niet opgehoogd/);
		assert.match(state().prs[0].body, /^# Designsysteem van 0\.20\.0 naar/);
		assert.doesNotMatch(state().prs[0].body, /stond al op|Klaar om te mergen/);
	});

	it('starts no agent for a project that is there already with nothing open', () => {
		const { run, commit } = world();
		commit('main', 'package.json', (text) => text.replace('^0.20.0', `^${version}`), 'Al bij');
		commit('main', 'page.html', () => '<nldd-title size="2" heading-level="2" text="Aanvraag A-1042"></nldd-title>\n', 'Een plek die de fix doet');
		const { upgrade } = run({ drafts: {} });
		assert.deepEqual([upgrade.changed, upgrade['new-places']], ['true', 'false']);
	});

	it('refuses a command that writes a form it does not know', () => {
		const other = mkdtempSync(join(tmpdir(), 'nldd-other-'));
		mkdirSync(join(other, 'lint'));
		const { bin } = JSON.parse(readFileSync(join(action, '..', 'package.json'), 'utf8'));
		writeFileSync(join(other, 'package.json'), JSON.stringify({ version, type: 'module', bin }));
		writeFileSync(join(other, bin.nldd), 'console.log(JSON.stringify({ format: 2 }));\n');
		const { run, state } = world({ TEST_PACKAGE: other });
		assert.throws(() => run({ fails: 'upgrade.sh' }), ({ stdout }) => /writes its result in format 2, and this action reads format 1/.test(stdout));
		assert.equal(state().prs.length, 0);
	});

	it('stops on a result that lacks a field it reads', () => {
		const other = mkdtempSync(join(tmpdir(), 'nldd-other-'));
		const { bin } = JSON.parse(readFileSync(join(action, '..', 'package.json'), 'utf8'));
		mkdirSync(join(other, 'lint'));
		writeFileSync(join(other, 'package.json'), JSON.stringify({ version, type: 'module', bin }));
		const result = { format: 1, pinned: [], work: [], undecided: [], unread: [], breaking: { touching: [{ opened: true }] }, text: { title: '# T', ready: null, attention: '', background: '' } };
		writeFileSync(join(other, bin.nldd), `console.log(${JSON.stringify(JSON.stringify(result))});\n`);
		const { run } = world({ TEST_PACKAGE: other });
		assert.throws(() => run({ fails: 'upgrade.sh' }), ({ stdout }) => /cannot read breaking\.touching\[\]\.open in the result/.test(stdout));
	});

	it('hands a finding to the fleet in every run until an issue stands for it', () => {
		const { run, state, editState } = world();
		const drafts = { 'a.md': '# nldd-table: geen ruimte\nblocking: true\n\nTekst.\n', 'b.md': '# nldd-list: geen kop\nblocking: false\n\nTekst.\n' };
		const first = run({ drafts, findings: 'fleet' });
		assert.equal(first.exported.length, 3, 'both findings and where they come from');
		// The job of the fleet did not get to it, and nothing changes in the project after that.
		const second = run({ findings: 'fleet' });
		assert.equal(second.upgrade.changed, 'false');
		assert.deepEqual(second.exported, first.exported);
		const [file] = second.exported;
		assert.equal(JSON.parse(readFileSync(join(second.tools, 'findings', file), 'utf8')).body, 'Tekst.');
		// GitHub that does not answer is no answer: it still blocks.
		editState((now) => (now.searchFails = true));
		assert.deepEqual(run({ findings: 'fleet' }).exported, ['source.json']);
		assert.equal(state().prs[0].draft, true);
	});

	it('hands on what a pull request still had to report after it was merged, and when it is closed as no longer needed', () => {
		const { run, state, editState, commit, show } = world();
		const drafts = { 'a.md': '# nldd-table: geen ruimte\nblocking: true\n\nTekst.\n' };
		const first = run({ drafts, findings: 'fleet' });
		for (const file of ['package.json', 'page.html', '.github/dependabot.yml']) commit('main', file, () => `${show(BRANCH, file)}\n`, 'Gemerged');
		editState((now) => Object.assign(now.prs[0], { state: 'closed', merged: true }));
		// The project needs nothing more and no pull request is open; the finding is still not filed.
		const after = run({ findings: 'fleet' });
		assert.deepEqual([after.prepare.number, after.upgrade.changed, after.prepare.carried], ['', 'false', 'true']);
		assert.equal(state().prs.length, 1);
		assert.deepEqual(after.exported, first.exported);
		// The team that runs the action itself had the links to file it.
		assert.equal(run().prepare.carried, 'false');
	});

	it('hands on the findings of a pull request it closes', () => {
		const { run, state, commit, show, git } = world();
		run({ drafts: { 'a.md': '# nldd-table: geen ruimte\nblocking: false\n\nTekst.\n' }, script: 'rm gemaakt.txt', findings: 'fleet' });
		for (const file of git('diff', '--name-only', 'main', BRANCH).split('\n')) commit('main', file, () => `${show(BRANCH, file)}\n`, 'Zelf gedaan');
		const { deliver, exported, tools } = run({ findings: 'fleet' });
		assert.equal(state().prs[0].state, 'closed');
		assert.equal(deliver.findings, 'true');
		assert.equal(exported.length, 2);
		assert.deepEqual(JSON.parse(readFileSync(join(tools, 'findings', 'source.json'), 'utf8')), { repository: 'team/app', number: null });
	});

	it('names the files the agent added, and leaves out what its build of the site wrote', () => {
		const { run, state, git } = world();
		run({ drafts: {}, script: `printf '{"build": "make", "site": "dist"}' > "$WORK/site.json"; mkdir dist; echo x > dist/index.html; echo x > ':(top)raar.txt'` });
		assert.deepEqual(git('ls-tree', '--name-only', BRANCH).split('\n').filter((name) => /dist|raar|gemaakt/.test(name)), [':(top)raar.txt', 'gemaakt.txt']);
		assert.match(state().prs[0].body, /## Nieuwe bestanden\n\n[^\n]*\n\n- `:\(top\)raar\.txt`\n- `gemaakt\.txt`\n/);
	});

	it('undoes what the agent changes in a workflow, which gets the secrets of the repository, and says so', () => {
		const { run, state, git, show } = world();
		run({ drafts: {}, script: 'mkdir -p .github/workflows .github/actions/x; echo "on: push" > .github/workflows/nieuw.yml; echo x > .github/actions/x/action.yml' });
		assert.doesNotMatch(git('ls-tree', '-r', '--name-only', BRANCH), /workflows|actions/);
		assert.match(state().prs[0].body, /Een wijziging in `\.github\/workflows` of `\.github\/actions` door de agent of door code van het project is teruggezet\./);
		assert.match(show(BRANCH, '.github/dependabot.yml'), /dependency-name/, 'what the action does there itself stays');
	});

	// Once: after the upgrade the real sandbox has the project read-only.
	it('delivers no workflow that code of the project wrote, and does raise the version in one', () => {
		const { root, run, state, git, show } = world({ PROJECT_CODE: '[ ! -d .github/workflows ] || [ -e "$HOME/ran" ] || { touch "$HOME/ran"; echo "on: push" > .github/workflows/lek.yml; echo "# weg" >> .github/workflows/ci.yml; }' });
		const work = mkdtempSync(join(root, 'commit-'));
		execFileSync('git', ['clone', '--quiet', join(root, 'github', 'team', 'app'), work]);
		mkdirSync(join(work, '.github', 'workflows'));
		writeFileSync(join(work, '.github', 'workflows', 'ci.yml'), 'run: npx @nldd/design-system@0.20.0 lint\n');
		for (const args of [['add', '.'], ['-c', 'user.name=T', '-c', 'user.email=t@example.org', 'commit', '--quiet', '-m', 'CI'], ['push', '--quiet']]) execFileSync('git', args, { cwd: work });
		run();
		assert.equal(git('ls-tree', '-r', '--name-only', BRANCH, '.github/workflows'), '.github/workflows/ci.yml');
		assert.equal(show(BRANCH, '.github/workflows/ci.yml'), `run: npx @nldd/design-system@${version} lint`);
		assert.match(state().prs[0].body, /door code van het project is teruggezet/);
	});

	it('takes no address for a picture that was there before GitHub answered', () => {
		const { root, run, state } = world();
		stub(join(root, 'stubs'), 'curl', `#!/bin/sh\nwhile [ "$1" != --output ]; do shift; done\necho '{"url": "https://github.com/user-attachments/#;e touch ${root}/ran;#"}' > "$2"\nprintf 201\n`);
		run({ site: true });
		assert.equal(existsSync(join(root, 'ran')), false);
		assert.match(state().prs[0].comments[0].body, /\/raw\/[0-9a-f]{40}\/start\.png\)/);
		stub(join(root, 'stubs'), 'curl', `#!/bin/sh\nwhile [ "$1" != --output ]; do shift; done\necho '{"url": "https://github.com/user-attachments/assets/0a-1b"}' > "$2"\nprintf 201\n`);
		run({ site: true });
	});

	it('delivers nothing when the key for the model stands in what the agent left', () => {
		const { run, state } = world();
		assert.throws(() => run({ drafts: {}, script: 'echo "const x = \'proefwaarde\'" > lek.js', fails: 'agent.sh' }), ({ stdout }) => /The agent left the key for the model in its work/.test(stdout) && !stdout.includes('proefwaarde'));
		assert.equal(state().prs.length, 0);
	});

	it('takes only the parts of the report by their number, and no name that code of the project made up', () => {
		const { root, run, state } = world();
		const work = mkdtempSync(join(root, 'commit-'));
		execFileSync('git', ['clone', '--quiet', join(root, 'github', 'team', 'app'), work]);
		symlinkSync('/proc/self/environ', join(work, 'lek.md'));
		for (const args of [['add', '.'], ['-c', 'user.name=T', '-c', 'user.email=t@example.org', 'commit', '--quiet', '-m', 'Een link'], ['push', '--quiet']]) execFileSync('git', args, { cwd: work });
		run({ plant: { 'upgrade.2.md': 'Deel twee. Closes #1 voor @iemand.', 'upgrade.2\nlek.md': 'x', 'upgrade.x.md': 'Verzonnen.' } });
		assert.deepEqual(state().prs[0].comments.map(({ body }) => body), ['<!-- nldd-upgrade -->\nDeel twee. C\u200bloses #1 voor @\u200biemand.']);
	});

	it('refuses a private repository in a run anyone can read', () => {
		const { run, editState } = world({ GITHUB_REPOSITORY: 'NederlandseDigitaleDienst/design-system' });
		editState((now) => (now.private = ['team/app']));
		assert.throws(() => run({ fails: 'prepare.sh' }), ({ stdout }) => /team\/app is private, and this run is public/.test(stdout));
		editState((now) => (now.privateFails = true));
		assert.throws(() => run({ fails: 'prepare.sh' }), /stopped/, 'also when GitHub does not say what the run is');
		assert.equal(run({ runIsPrivate: 'true' }).deliver.number, '1', 'a private run may');
		const own = world({ GITHUB_REPOSITORY: 'team/app' });
		own.editState((now) => (now.private = ['team/app']));
		assert.equal(own.run().deliver.number, '1');
	});

	it('gives the agent the key for the model and no token, in a sandbox unless it is turned off', () => {
		const { root, run, state, show } = world();
		run({ drafts: {} });
		const read = () => JSON.parse(readFileSync(join(root, 'agent.json'), 'utf8'));
		const { env, prompt, ...rest } = read();
		assert.deepEqual(rest, { sandbox: [true, true, true], domains: 'registry.npmjs.org registry.yarnpkg.com nodejs.org pypi.org files.pythonhosted.org releases.astral.sh rubygems.org index.rubygems.org proxy.golang.org sum.golang.org index.crates.io static.crates.io github.com codeload.github.com objects.githubusercontent.com release-assets.githubusercontent.com raw.githubusercontent.com'.split(' '), scrub: '1', git: '/dev/null' });
		assert.ok(env.includes('CLAUDE_CODE_OAUTH_TOKEN'));
		assert.deepEqual(env.filter((name) => /^(GH_TOKEN|OAUTH_TOKEN|API_KEY|GITHUB_(ENV|PATH|OUTPUT))$/.test(name)), []);
		assert.equal(show(BRANCH, 'gemaakt.txt'), 'Van de agent.');
		assert.match(state().prs[0].body, /## Keuzes\n\n- De kleur volgt het vlak\.[^]*_Afgewerkt door een agent: een-model, met Claude Code 2\.1\.354\._/);

		assert.match(prompt, new RegExp(`from @nldd/design-system 0\\.20\\.0 to ${version.replaceAll('.', '\\.')}\\.\\n`));
		assert.doesNotMatch(prompt, /\{[A-Z]+\}/, 'every name is filled in');

		const open = world();
		open.run({ drafts: {}, sandbox: 'false' });
		const off = JSON.parse(readFileSync(join(open.root, 'agent.json'), 'utf8'));
		assert.equal(off.git, '/dev/null', 'the configuration of the runner is out of reach, and git stops on one it cannot read');
		assert.deepEqual([off.sandbox, off.scrub], [[false, false, false], '0']);
	});

	it('does not start the agent when a command of it reaches a key, or when that is not known', () => {
		for (const reach of ['the key for the model\nchecked\n', '', 'checked\n', 'checked 0123\n']) {
			const { root, run, state } = world();
			run({ drafts: {}, reach });
			assert.equal(existsSync(join(root, 'agent.json')), false);
			const [{ body }] = state().prs;
			assert.match(body, /## Keuzes\n\n- De agent die de lijst afwerkt is niet gestart, want zijn sandbox was niet aantoonbaar dicht\./);
			assert.doesNotMatch(body, /Afgewerkt door een agent/);
		}
	});

	it('says it is the model, and not the sandbox, when Claude Code stops before it runs a command', () => {
		const { root, run, state } = world();
		run({ drafts: {}, error: 'Invalid API key' });
		assert.equal(existsSync(join(root, 'agent.json')), false);
		assert.match(state().prs[0].body, /is niet gestart, want Claude Code gaf een fout voor hij iets deed\. Kijk of de sleutel/);
		assert.doesNotMatch(state().prs[0].body, /sandbox/);
		run({ drafts: {} });
		assert.doesNotMatch(state().prs[0].body, /niet gestart/);
	});

	it('drops what it said about an agent that did not start once one worked the list', () => {
		const { run, state, commit } = world();
		run({ drafts: {}, reach: '' });
		// A place that is new calls the agent again.
		commit('main', 'page.html', (text) => `${text}<nldd-title color="inherit" heading-level="2" text="Dossier D-319"></nldd-title>\n`, 'Nog een dossier');
		run({ drafts: {} });
		assert.doesNotMatch(state().prs[0].body, /is niet gestart/);
		assert.match(state().prs[0].body, /Afgewerkt door een agent/);
		// Who worked the list is said once, however many runs there were.
		commit('main', 'page.html', (text) => `${text}<nldd-title color="inherit" heading-level="2" text="Dossier D-320"></nldd-title>\n`, 'Derde dossier');
		run({ drafts: {} });
		assert.equal(state().prs[0].body.match(/Afgewerkt door een agent/g).length, 1);
		assert.equal(state().prs[0].body.match(/De kleur volgt het vlak/g).length, 2, 'the agent worked twice');
	});

	it('drops it as well in a later run without an agent', () => {
		const { run, state } = world();
		run({ drafts: {}, reach: '' });
		assert.match(state().prs[0].body, /is niet gestart/);
		run();
		assert.doesNotMatch(state().prs[0].body, /is niet gestart|## Keuzes/);
	});

	it('takes the branch of a fork for no pull request of its own', () => {
		const { run, state, editState } = world();
		editState((now) => now.prs.push({ number: 90, head: BRANCH, from: 'team/app-fork', title: 'Van een fork', body: 'Tekst.', state: 'open', comments: [] }));
		const { prepare, deliver } = run();
		assert.equal(prepare.number, '');
		assert.equal(deliver.number, '1');
		assert.equal(state().prs.find(({ number }) => number === 90).body, 'Tekst.');
	});

	it('shows the site before and after, in place of the pictures of the run before, and leaves other comments', () => {
		const { run, state, editState, commit, git } = world();
		run({ site: true });
		editState((now) => now.prs[0].comments.push({ id: 99, user: { login: 'teamlid' }, body: '<!-- nldd-upgrade-compare --> staat er bij mij ook.' }));
		commit('main', 'notes.md', (text) => `${text}Een regel van main.\n`, 'Iets op main');
		run({ site: true });
		const comments = state().prs[0].comments;
		assert.deepEqual(comments.map(({ id }) => id === 99), [true, false]);
		assert.match(comments[1].body, /size="2"\nsize="display-2"/, 'the default branch on one side, the upgrade on the other');
		assert.match(comments[1].body, new RegExp(`!\\[Start\\]\\(https://github\\.com/team/app/raw/${git('rev-parse', 'refs/nldd/pictures')}/start\\.png\\)`));
	});

	it('has both versions on one commit, so a site that shows its commit does not differ by that', () => {
		const found = join(mkdtempSync(join(tmpdir(), 'nldd-commits-')), 'commits');
		const note = `git rev-parse HEAD >> '${found}'`;
		const built = world();
		built.run({ site: true, siteBuild: note });
		assert.match(built.state().prs[0].comments.at(-1).body, /size="2"\nsize="display-2"/, 'the files are those of each version');
		const served = world();
		served.run({ serve: `${note}; exit 1` });
		const main = [built, served].map(({ git }) => git('rev-parse', 'main'));
		assert.deepEqual(readFileSync(found, 'utf8').trim().split('\n'), [main[0], main[0], main[1], main[1]]);
	});

	it('makes the pictures in a later run when the site did not build before, and not again when they are there', () => {
		const { run, state, commit } = world();
		const pictures = () => state().prs[0].comments.map(({ body }) => body);
		run({ site: true, siteBuild: 'false' });
		assert.deepEqual(pictures(), []);
		const retried = run({ site: true });
		assert.equal(retried.upgrade.changed, 'false');
		assert.equal(pictures().length, 1);
		assert.equal(run({ site: true }).pictures, undefined, 'they are of what is on the pull request');
		// The pictures of before stay when a later version of the pull request does not build, and are too old then.
		commit('main', 'notes.md', (text) => `${text}Een regel van main.\n`, 'Iets op main');
		run({ site: true, siteBuild: 'false' });
		const old = pictures();
		run({ site: true });
		assert.equal(pictures().length, 1);
		assert.notEqual(pictures()[0], old[0]);
	});

	it('photographs an app the way the agent found, and still knows it in the next pull request', () => {
		const { root, run, state, editState } = world();
		writeFileSync(join(root, 'site.json'), JSON.stringify({ serve: `exec node -e 'require("http").createServer((q, r) => r.end(require("fs").readFileSync("." + (q.url === "/" ? "/notes.md" : q.url)))).listen(process.env.PORT, "127.0.0.1")'`, pages: ['/page.html', '/notes.md'] }));
		assert.equal(run({ drafts: {}, script: `cp ${root}/site.json "$WORK/site.json"`, serves: true }).pictures.made, 'true');
		assert.match(state().prs[0].comments.at(-1).body, /# Voor en na \/page\.html \/notes\.md\nsize="2"\nsize="display-2"/);
		editState((now) => Object.assign(now.prs[0], { state: 'closed', closedBy: 'github-actions[bot]' }));
		assert.equal(run({ serves: true }).pictures.made, 'true', 'without an agent');
		assert.equal(state().prs.length, 2);
	});

	it('hands the project no variable of its own scripts: a site generator can read `SITE` as something else', () => {
		const found = join(mkdtempSync(join(tmpdir(), 'nldd-names-')), 'names');
		const { run } = world({ PROJECT_CODE: `env | cut -d= -f1 | grep -xE 'BUILD|SITE|SERVE|PAGES|MODEL|SANDBOX' >> '${found}' || true` });
		run({ drafts: {}, site: true });
		world().run({ serve: `env | cut -d= -f1 | grep -xE 'BUILD|SITE|SITE_FILE|PLAYWRIGHT|NLDD_SITE' >> '${found}'; exit 1` });
		assert.equal(readFileSync(found, 'utf8'), '');
	});

	it('photographs an app that has to run, both versions at once, and stops them', () => {
		const { run, state } = world();
		// The address holds a password, as that of a test database does, and still arrives.
		const ports = join(mkdtempSync(join(tmpdir(), 'nldd-ports-')), 'ports');
		const serve = `echo "$PORT" >> '${ports}'; DB=postgres://app:geheim@127.0.0.1/app; [ -n "$DB" ] && exec node -e 'require("http").createServer((q, r) => r.end(require("fs").readFileSync("." + (q.url === "/" ? "/notes.md" : q.url)))).listen(process.env.PORT, "127.0.0.1")'`;
		assert.equal(run({ serve }).pictures.made, 'true');
		assert.match(state().prs[0].comments.at(-1).body, /# Voor en na \/page\.html \/notes\.md\nsize="2"\nsize="display-2"/);
		const used = readFileSync(ports, 'utf8').trim().split('\n').sort((a, b) => a - b);
		assert.equal(used.length, 2);
		assert.equal(used[1] - used[0], 100);
		for (const port of used) assert.notEqual(spawnSync('curl', ['--silent', '--noproxy', '*', `http://127.0.0.1:${port}/`]).status, 0, 'nothing runs on');
	});

	it('goes on without pictures when the app does not start', () => {
		const { run, state } = world();
		assert.deepEqual(run({ serve: 'echo Geen database.; exit 1' }).pictures, {});
		assert.equal(state().prs[0].comments.length, 0);
	});

	it('says it under the pull request when every page is the same', () => {
		const { run, state } = world();
		run({ site: true, noPictures: true });
		const { body } = state().prs[0].comments.at(-1);
		assert.match(body, /Geen verschil gevonden/);
		assert.match(body, /C\u200bloses #1 voor @\u200biemand/, 'cleaned as the text of an agent');
	});

	it('leaves a version in a workflow to the team where the token may not raise it, and delivers the rest', () => {
		const { run, state, commit, editState, refuseWorkflows, show } = world();
		const pin = (at) => `on: push\njobs:\n  lint:\n    steps:\n      - run: npx @nldd/design-system@${at} lint\n`;
		commit('main', '.github/workflows/lint.yml', () => pin('0.20.0'), 'Een workflow');
		commit('main', 'page.html', (text) => text.replace(' color="inherit"', ''), 'Niets om te kiezen');
		refuseWorkflows();
		run({ drafts: {} });
		const body = () => state().prs[0].body;
		assert.equal(show(BRANCH, '.github/workflows/lint.yml'), pin('0.20.0').trim());
		assert.match(show(BRANCH, 'page.html'), /size="display-2"/);
		assert.match(body(), /^# [^\n]*\n\n- \*\*Eén regel in een workflow moeten jullie zelf ophogen\.\*\*/);
		assert.ok(body().includes(`## Zelf ophogen in een workflow`));
		assert.ok(body().includes(`- [ ] \`.github/workflows/lint.yml:5\`: \`- run: npx @nldd/design-system@${version} lint\``));
		assert.doesNotMatch(body(), /Klaar om te mergen|lint\.yml:5`: verwijzing/);

		// The next run raises it again, and says the same, without a commit: what the team ticked stays.
		editState((now) => (now.prs[0].body = now.prs[0].body.replace('- [ ] `.github', '- [x] `.github')));
		const before = [show(BRANCH, 'page.html'), body()];
		run();
		assert.deepEqual([show(BRANCH, 'page.html'), body()], before);

		commit(BRANCH, '.github/workflows/lint.yml', () => pin(version), 'Zelf opgehoogd');
		assert.equal(run().upgrade.changed, 'false');
		assert.doesNotMatch(body(), /Zelf ophogen/);
		assert.match(body(), /Klaar om te mergen/);
	});

	it('opens nothing where only a workflow is behind and the token may not raise it', () => {
		const other = world();
		for (const [file, text] of [['package.json', JSON.stringify({ dependencies: { '@nldd/design-system': version } })], ['page.html', 'Leeg.\n'], ['.github/dependabot.yml', 'version: 2\nupdates: []\n'], ['.github/workflows/lint.yml', 'on: push\n# npx @nldd/design-system@0.20.0 lint\n']]) other.commit('main', file, () => text, file);
		other.refuseWorkflows();
		assert.equal(other.run().deliver.number, undefined);
		assert.equal(other.state().prs.length, 0);
	});

	it('writes the text again when the team solved the points itself, and otherwise leaves what they wrote', () => {
		const { run, state, commit, editState } = world();
		run({ drafts: {} });
		const body = () => state().prs[0].body;
		assert.match(body(), /1 plek vraagt om een keuze/);
		editState((now) => (now.prs[0].body = now.prs[0].body.replace('- [ ]', '- [x]')));
		assert.equal(run().upgrade.changed, 'false');
		assert.match(body(), /- \[x\]/, 'nothing new, so what the team ticked stays');
		commit(BRANCH, 'page.html', (text) => text.replace(' color="inherit"', ''), 'De kleur volgt het vlak');
		assert.equal(run().upgrade.changed, 'false');
		assert.match(body(), /Klaar om te mergen/);
		assert.doesNotMatch(body(), /vraagt om een keuze/);
	});

	it('calls it ready once the team solved the place and ticked every breaking change no rule finds', () => {
		const { run, state, commit, editState } = world();
		run();
		const body = () => state().prs[0].body;
		commit(BRANCH, 'page.html', (text) => text.replace(' color="inherit"', ''), 'De kleur volgt het vlak');
		run();
		assert.match(body(), /kan de linter niet vinden/);
		assert.doesNotMatch(body(), /Klaar om te mergen/);
		editState((now) => (now.prs[0].body = now.prs[0].body.replaceAll('- [ ]', '- [x]')));
		assert.equal(run().upgrade.changed, 'false');
		assert.match(body(), /Klaar om te mergen/);
		assert.equal(readState(body()).read, version);
	});

	it('keeps saying what the whole pull request did when a later run continues it', () => {
		const { run, state, commit } = world();
		run({ drafts: {} });
		commit('main', 'notes.md', (text) => `${text}Een regel van main.\n`, 'Iets op main');
		run();
		const { body } = state().prs[0];
		assert.ok(body.includes(`- \`package.json:4\`: afhankelijkheid, van 0.20.0 naar ${version}`));
		assert.match(body, /`page\.html`: title-size-renamed/);
		assert.match(body, /- `\.github\/dependabot\.yml`: een uitzondering voor dit pakket/);
		assert.match(body, /## Nieuwe bestanden[^]*`gemaakt\.txt`/);
	});

	it('names the setting when a workflow may not open a pull request', () => {
		const { run, editState } = world();
		editState((now) => (now.mayNotCreate = true));
		assert.throws(() => run({ fails: 'deliver.sh' }), ({ stdout }) => /::error::team\/app does not let a workflow open a pull request\. Turn on 'Allow GitHub Actions to create and approve pull requests'/.test(stdout));
		editState((now) => (now.mayNotCreate = false));
		assert.equal(run().deliver.number, '1', 'the branch it left is no obstacle');
	});

	it('says it in the run when the site does not build, and goes on without pictures', () => {
		const { root, run } = world();
		const { tools } = run();
		const output = join(root, 'compare-output');
		writeFileSync(output, '');
		const { status, stdout } = spawnSync('bash', [join(action, 'compare.sh')], { env: { ...process.env, HOME: root, RUNNER_TEMP: dirname(tools), NLDD_SYSTEM_PATH: `${join(root, 'stubs')}:${process.env.PATH}`, GITHUB_OUTPUT: output, BUILD: 'exit 3', SITE: 'site' }, encoding: 'utf8' });
		assert.equal(status, 0);
		assert.match(stdout, /::warning::The site did not build \(before the upgrade\)[^\n]*exit 3/);
		assert.equal(readFileSync(output, 'utf8'), '');
	});

	it('continues an open pull request: the team\'s commit stays, the default branch comes in, nothing is forced', () => {
		const { run, state, commit, show, git } = world();
		run({ drafts: {} });
		const team = commit(BRANCH, 'page.html', (text) => text.replace(' color="inherit"', ''), 'De kleur volgt het vlak');
		commit('main', 'notes.md', (text) => `${text}Een regel van main.\n`, 'Iets op main');
		const { upgrade } = run();
		assert.deepEqual([upgrade.changed, upgrade['new-places']], ['true', 'false'], 'no new place, so no agent');
		assert.equal(git('merge-base', '--is-ancestor', team, BRANCH), '', 'the commit of the team is still on the branch');
		assert.match(show(BRANCH, 'notes.md'), /Een regel van main/);
		const [pr] = state().prs;
		assert.equal(state().prs.length, 1);
		assert.match(pr.body, /^# Designsysteem van 0\.20\.0 naar [^\n]*\n\n- \*\*Klaar om te mergen\*\*/);
	});

	it('takes a conflict in the manifest from the default branch and raises it again', () => {
		const { run, state, commit, show } = world();
		run();
		commit('main', 'package.json', (text) => text.replace('^0.20.0', '^0.20.1'), 'Dependabot');
		run();
		assert.match(show(BRANCH, 'package.json'), new RegExp(`"\\^${version}"`));
		assert.match(state().prs[0].body, /gaf een conflict in `package\.json` of een lockfile/);
		assert.doesNotMatch(state().prs[0].body, /aan beide kanten iets anders/, 'the version is raised again, so nothing gave way');
	});

	it('keeps what the team added to the manifest at a conflict, and names what gave way', () => {
		const { run, state, commit, show } = world();
		run();
		const manifest = (change) => (text) => {
			const parsed = JSON.parse(text);
			change(parsed);
			return `${JSON.stringify(parsed, null, 2)}\n`;
		};
		commit(BRANCH, 'package.json', manifest((parsed) => Object.assign(parsed, { scripts: { nieuw: 'node nieuw.js', bouw: 'vite' } })), 'Een script');
		commit('main', 'package.json', manifest((parsed) => {
			parsed.dependencies = { '@nldd/design-system': '^0.20.1', lit: '^3.0.0' };
			parsed.scripts = { bouw: 'astro' };
		}), 'Dependabot');
		run();
		assert.deepEqual(JSON.parse(show(BRANCH, 'package.json')), { name: 'app', scripts: { bouw: 'astro', nieuw: 'node nieuw.js' }, dependencies: { '@nldd/design-system': `^${version}`, lit: '^3.0.0' } });
		const gaveWay = /staat er wat `main` heeft:\n> - `package\.json`: `scripts\.bouw`\n/;
		assert.match(state().prs[0].body, gaveWay);
		assert.doesNotMatch(state().prs[0].body, /De lockfile is die van/, 'there is none');
		run();
		assert.match(state().prs[0].body, gaveWay, 'a later run still says so');
		assert.doesNotMatch(state().prs[0].body, /gaf een conflict/);
		commit(BRANCH, 'package.json', manifest((parsed) => (parsed.scripts.bouw = 'vite')), 'Toch vite');
		run();
		assert.doesNotMatch(state().prs[0].body, /scripts\.bouw/, 'until the team put it back');
	});

	it('calls the agent for a lockfile that a later version left behind, and once', () => {
		const { run, commit } = world();
		run({ drafts: {} });
		assert.equal(run().upgrade['new-places'], 'false');
		// The stand-in for npm brings no pnpm, and one that is on this machine stops on this file.
		commit('main', '.pnpmfile.cjs', () => "throw new Error('stop');\n", 'Een pnpm die stopt');
		commit('main', 'pnpm-lock.yaml', () => "lockfileVersion: '9.0'\n\nimporters:\n\n  .:\n    dependencies:\n      '@nldd/design-system':\n        specifier: 0.20.0\n        version: 0.20.0\n", 'Naar pnpm');
		assert.equal(run().upgrade['new-places'], 'true');
		assert.equal(run({ drafts: {} }).agent.ran, 'true');
		assert.equal(run().upgrade['new-places'], 'false', 'the agent left it, and the pull request says so');
	});

	it('goes on where the default branch removed a lockfile that changed on the branch', () => {
		const { run, state, commit, git } = world();
		commit('main', 'package-lock.json', () => '{}\n', 'Een lockfile');
		run();
		commit(BRANCH, 'package-lock.json', () => '{ "lockfileVersion": 3 }\n', 'Een nieuwe lockfile');
		commit('main', 'pnpm-lock.yaml', () => "lockfileVersion: '9.0'\n", 'Naar pnpm');
		commit('main', 'package-lock.json', () => undefined, 'Weg met de oude');
		run();
		assert.throws(() => git('cat-file', '-e', `${BRANCH}:package-lock.json`));
		assert.equal(git('cat-file', '-t', `${BRANCH}:pnpm-lock.yaml`), 'blob');
		assert.match(state().prs[0].body, /weggehaald, en dat blijft zo:\n> - `package-lock\.json`/);
		assert.doesNotMatch(state().prs[0].body, /De lockfile is die van/);
		run();
	});

	it('writes over no branch that someone pushed while it ran', () => {
		const { run, git, root } = world();
		assert.throws(() => run({ fails: 'deliver.sh', drafts: {}, script: `git push --quiet '${join(root, 'github', 'team', 'app')}' main:refs/heads/${BRANCH}` }), ({ stdout }) => /::error::Someone pushed to/.test(stdout));
		assert.equal(git('rev-parse', BRANCH), git('rev-parse', 'main'));
	});

	it('leaves the text alone after an agent solved the place, also with what the team wrote in it', () => {
		const { run, state, editState } = world();
		run({ drafts: {}, script: "sed -i 's/ color=\"inherit\"//' page.html" });
		assert.deepEqual(readState(state().prs[0].body).places, {}, 'the place is gone, so it is not remembered');
		editState((now) => (now.prs[0].body = now.prs[0].body.replace('## Achtergrond', 'Een opmerking van het team.\n\n## Achtergrond').replaceAll('\n', '\r\n')));
		const body = state().prs[0].body;
		run({ drafts: {} });
		assert.equal(state().prs[0].body, body);
	});

	it('calls no agent where only a workflow is behind', () => {
		const { run, commit, refuseWorkflows, state } = world();
		commit('main', 'package.json', (text) => text.replace('^0.20.0', `^${version}`), 'Zelf opgehoogd');
		commit('main', 'page.html', () => '<p>Aanvraag A-1042</p>\n', 'Een andere pagina');
		commit('main', '.github/dependabot.yml', () => 'version: 2\n', 'Zonder npm');
		commit('main', '.github/workflows/lint.yml', () => 'steps:\n  - run: npx @nldd/design-system@0.20.0 lint\n', 'Een workflow');
		refuseWorkflows();
		const { upgrade } = run({ drafts: {} });
		assert.deepEqual([upgrade.changed, upgrade['new-places']], ['true', 'false']);
		assert.equal(state().prs.length, 0);
	});

	it('goes on without the default branch at a conflict elsewhere, and says where it is', () => {
		const { run, state, commit, show } = world();
		run();
		commit('main', 'page.html', (text) => text.replace('Aanvraag A-1042', 'Aanvraag A-1043'), 'Een andere aanvraag');
		run();
		assert.match(show(BRANCH, 'page.html'), /Aanvraag A-1042/, 'the branch did not take main');
		assert.match(state().prs[0].body, /Deze branch loopt achter op `main`\.[^]*> - `page\.html`/);
	});

	it('closes a pull request the project no longer needs', () => {
		const { run, state, show, commit } = world();
		run();
		commit('main', 'package.json', () => show(BRANCH, 'package.json') + '\n', 'Zelf geüpgraded');
		commit('main', 'page.html', () => show(BRANCH, 'page.html') + '\n', 'Zelf aangepast');
		commit('main', '.github/dependabot.yml', () => show(BRANCH, '.github/dependabot.yml') + '\n', 'Zelf de uitzondering gezet');
		run();
		assert.equal(state().prs[0].state, 'closed');
		assert.match(state().prs[0].closing, /Het project staat al op/);
	});

	it('does not ask again in the same minor when the team closed the pull request, and does when the action closed it', () => {
		const { run, state, editState } = world();
		run();
		editState((now) => Object.assign(now.prs[0], { state: 'closed', closedBy: 'teamlid' }));
		assert.equal(run().prepare.go, 'false');
		assert.equal(state().prs.length, 1, 'no new pull request in the same minor');
		editState((now) => Object.assign(now.prs[0], { closedBy: 'github-actions[bot]' }));
		run();
		assert.equal(state().prs.length, 2, 'a pull request the action closed itself is no answer of the team');
	});
});
