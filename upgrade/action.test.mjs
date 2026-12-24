/**
 * The steps of the action, run as the action runs them, against a repository on disk. GitHub,
 * npm and the sandbox are stand-ins (upgrade/test/); git, jq and the linter are the real ones.
 * The scripts use GNU tools, as a runner has them, so this runs on Linux only: in CI, and on a
 * Mac with `docker run --rm -v "$PWD":/w -w /w node:24 sh -c 'apt-get -qq update && apt-get -qq
 * install -y jq >/dev/null && node --test upgrade/action.test.mjs'`.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readState } from './state.mjs';

const action = dirname(fileURLToPath(import.meta.url));
const version = JSON.parse(readFileSync(join(action, '..', 'package.json'), 'utf8')).version;
const BRANCH = 'nldd/design-system-upgrade';

/** A command in a directory of stand-ins. */
function stub(dir, name, script) {
	writeFileSync(join(dir, name), script);
	chmodSync(join(dir, name), 0o755);
}

/** The outputs of a step. */
const readOutputs = (file) => Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]));

/** A GitHub on disk with one repository, and the runner around the steps. */
function world(extra = {}) {
	const root = mkdtempSync(join(tmpdir(), 'nldd-action-'));
	const github = join(root, 'github');
	const origin = join(github, 'team', 'app');
	const stubs = join(root, 'stubs');
	mkdirSync(stubs);
	writeFileSync(join(root, 'gitconfig'), `[url "file://${github}/"]\n\tinsteadOf = https://github.com/\n[init]\n\tdefaultBranch = main\n[user]\n\tname = Team\n\temail = team@example.org\n`);
	stub(stubs, 'gh', `#!/bin/sh\nexec node ${join(action, 'test', 'gh.mjs')} "$@"\n`);
	stub(stubs, 'npm', `#!/bin/sh\nexec node ${join(action, 'test', 'npm.mjs')} "$@"\n`);
	// GitHub refuses an attachment of an app.
	stub(stubs, 'curl', '#!/bin/sh\nprintf 404\n');
	// The sandbox stands back: what it keeps out is not what these tests are about. Each command in it starts with
	// what code of the project does.
	stub(stubs, 'bwrap', '#!/bin/sh\nwhile [ "$1" != -- ]; do shift; done\nshift\n[ -z "$PROJECT_CODE" ] || sh -c "$PROJECT_CODE"\nexec "$@"\n');
	stub(stubs, 'sudo', '#!/bin/sh\nexit 0\n');
	const env = {
		...process.env,
		HOME: root,
		GIT_CONFIG_GLOBAL: join(root, 'gitconfig'),
		PATH: `${stubs}:${process.env.PATH}`,
		NLDD_SYSTEM_PATH: `${stubs}:${process.env.PATH}`,
		GH_STATE: join(root, 'gh.json'),
		TEST_VERSION: version,
		AGENT_LOG: join(root, 'agent.json'),
		...extra,
	};
	const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();

	// The design system, with the skill of this version.
	const design = join(root, 'design');
	mkdirSync(join(github, 'NederlandseDigitaleDienst'), { recursive: true });
	git(root, 'init', '--quiet', design);
	mkdirSync(join(design, 'skills'));
	writeFileSync(join(design, 'skills', 'SKILL.md'), 'Een skill.\n');
	git(design, 'add', '.');
	git(design, 'commit', '--quiet', '-m', 'skill');
	git(design, 'tag', `v${version}`);
	git(root, 'clone', '--quiet', '--bare', design, join(github, 'NederlandseDigitaleDienst', 'design-system'));

	// The project: on an old version, with one thing a fix takes care of and one that asks for a choice.
	mkdirSync(origin, { recursive: true });
	git(origin, 'init', '--quiet', '--bare');
	const seed = join(root, 'seed');
	git(root, 'clone', '--quiet', 'https://github.com/team/app', seed);
	writeFileSync(join(seed, 'package.json'), `${JSON.stringify({ name: 'app', dependencies: { '@nldd/design-system': '^0.20.0' } }, null, 2)}\n`);
	writeFileSync(join(seed, 'page.html'), '<nldd-title size="2" heading-level="2" text="Aanvraag A-1042"></nldd-title>\n<nldd-title color="inherit" heading-level="2" text="Dossier D-318"></nldd-title>\n');
	writeFileSync(join(seed, 'notes.md'), 'Aantekeningen.\n');
	mkdirSync(join(seed, '.github'));
	writeFileSync(join(seed, '.github', 'dependabot.yml'), 'version: 2\nupdates:\n  # The app.\n  - package-ecosystem: npm\n    directory: /\n    schedule:\n      interval: weekly\n');
	git(seed, 'add', '.');
	git(seed, 'commit', '--quiet', '-m', 'start');
	git(seed, 'push', '--quiet', 'origin', 'main');

	/** One run of the action: its steps in order, each under the condition action.yml gives it. */
	function run({ drafts, script, plant, reach, fails, runIsPrivate = '', findings = 'link', sandbox = 'true', site } = {}) {
		const temp = mkdtempSync(join(root, 'run-'));
		const tools = join(temp, 'nldd');
		const step = (name, extra = {}) => {
			const files = { GITHUB_OUTPUT: join(temp, 'output'), GITHUB_STEP_SUMMARY: join(temp, 'summary'), GITHUB_ENV: join(temp, 'env'), GITHUB_PATH: join(temp, 'path') };
			for (const file of Object.values(files)) writeFileSync(file, '');
			const result = spawnSync('bash', [join(action, name)], { env: { ...env, ...files, RUNNER_TEMP: temp, ...extra }, encoding: 'utf8' });
			if (name === fails) {
				assert.equal(result.status, 1, `${name} goes on:\n${result.stdout}`);
				throw Object.assign(new Error('stopped'), { stdout: result.stdout });
			}
			assert.equal(result.status, 0, `${name}:\n${result.stdout}\n${result.stderr}`);
			assert.equal(readFileSync(files.GITHUB_ENV, 'utf8') + readFileSync(files.GITHUB_PATH, 'utf8'), '', 'nothing goes to the environment of the job');
			return readOutputs(files.GITHUB_OUTPUT);
		};
		const token = { GH_TOKEN: 'token' };
		const prepare = step('prepare.sh', { ...token, REPOSITORY: 'team/app', APP: '', BASE: '', WANTED: 'latest', FROM_SOURCE: 'false', AGENT: String(Boolean(drafts)), BUILD: site ? 'true' : '', FINDINGS: findings, RUN_IS_PRIVATE: runIsPrivate });
		if (prepare.go !== 'true') return { prepare, upgrade: {}, deliver: {}, tools };
		const upgrade = step('upgrade.sh');
		// What code of the project, which runs in that step, can leave next to the report.
		for (const [name, text] of Object.entries(plant ?? {})) writeFileSync(join(temp, 'nldd-work', name), text);
		if (drafts && upgrade.changed === 'true' && upgrade['new-places'] === 'true') step('agent.sh', { MODEL: 'een-model', OAUTH_TOKEN: 'sleutel', API_KEY: '', SANDBOX: sandbox, ...(reach !== undefined && { AGENT_REACH: reach }), AGENT_DRAFTS: JSON.stringify(drafts), ...(script && { AGENT_SCRIPT: script }) });
		if (upgrade.changed !== 'true' && !prepare.number && prepare.carried !== 'true') return { prepare, upgrade, deliver: {}, tools };
		step('report.sh');
		const { blocked } = step('weigh.sh', { ...token, FINDINGS: findings });
		const deliver = step('deliver.sh', { ...token, CHANGED: upgrade.changed, BLOCKED: blocked, FINDINGS: findings, SITE: '' });
		if (site) {
			// In place of the browser: what stands on each side, and one picture.
			stub(join(tools, 'bin'), 'nldd', '#!/bin/sh\n{ echo "# Voor en na"; grep -h -o "size=[^ ]*" "$2/page.html" "$3/page.html"; echo "![Start](./start.png)"; } > "$5/compare.md"\necho beeld > "$5/start.png"\n');
			assert.equal(step('compare.sh', { BUILD: 'true', SITE: '.' }).made, 'true');
			step('pictures.sh', { ...token, ALL: 'https://github.com/bijlage' });
		}
		const exported = existsSync(join(tools, 'findings')) ? readdirSync(join(tools, 'findings')).sort() : [];
		return { prepare, upgrade, deliver, tools, exported };
	}

	const state = () => (existsSync(env.GH_STATE) ? JSON.parse(readFileSync(env.GH_STATE, 'utf8')) : { prs: [], next: 1, comment: 1 });
	const editState = (change) => {
		const now = state();
		change(now);
		writeFileSync(env.GH_STATE, JSON.stringify(now));
	};
	/** A commit on a branch of the origin, as a team or the default branch moves on. */
	function commit(branch, file, text, message) {
		const work = mkdtempSync(join(root, 'commit-'));
		git(root, 'clone', '--quiet', '--branch', branch, 'https://github.com/team/app', work);
		writeFileSync(join(work, file), text(readFileSync(join(work, file), 'utf8')));
		git(work, 'commit', '--quiet', '-am', message);
		git(work, 'push', '--quiet', 'origin', branch);
		return git(work, 'rev-parse', 'HEAD');
	}
	const show = (ref, file) => git(origin, 'show', `${ref}:${file}`);
	return { root, run, state, editState, commit, show, git: (...args) => git(origin, ...args) };
}

describe('the action, step by step', { skip: process.platform !== 'linux' && 'the scripts use GNU tools: run this on Linux' }, () => {
	it('opens a pull request with the version, the fixes, what is left and its state', () => {
		const { run, state, show } = world();
		const { upgrade, tools } = run();
		assert.equal(upgrade.changed, 'true');
		const [pr] = state().prs;
		assert.equal(pr.title, `chore: designsysteem naar ${version}`);
		assert.match(pr.body, new RegExp(`^# Designsysteem van 0\\.20\\.0 naar ${version.replaceAll('.', '\\.')}\\n\\n- \\*\\*1 plek vraagt om een keuze`));
		assert.deepEqual(readState(pr.body), { from: '0.20.0', places: { 'title-color-no-effect|page.html|nldd-title': 1 }, pending: [] });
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
		assert.deepEqual(finding, { title, body: 'In een smalle kolom valt de knop over de rand.', blocking: true, namesApp: false });

		// The issue is filed with the marker, and closed as done before the release.
		editState((now) => (now.issues = [{ number: 31, state: 'CLOSED', labels: { nodes: [{ name: 'uit-upgrade' }] }, stateReason: 'COMPLETED', closedAt: '2026-11-19T00:00:00Z', body: `Tekst.\n<!-- nldd-finding ${fingerprint} -->` }]));
		// Nothing changed in the project; that the release solved it is enough.
		assert.equal(run().upgrade.changed, 'false');
		pr = state().prs.find(({ head }) => head === BRANCH);
		assert.equal(pr.draft, false);
		assert.match(pr.body, /- \*\*Opgelost:\*\* nldd-table: een cel met een knop krijgt geen ruimte, in NederlandseDigitaleDienst\/design-system#31\./);
		assert.deepEqual(readState(pr.body).pending, []);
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
		assert.throws(() => run({ drafts: {}, script: 'echo "const x = \'sleutel\'" > lek.js', fails: 'agent.sh' }), ({ stdout }) => /The agent left the key for the model in its work/.test(stdout) && !stdout.includes('sleutel'));
		assert.equal(state().prs.length, 0);
	});

	it('takes only the parts of the report by their number, and no name that code of the project made up', () => {
		const { root, run, state } = world();
		const work = mkdtempSync(join(root, 'commit-'));
		execFileSync('git', ['clone', '--quiet', join(root, 'github', 'team', 'app'), work]);
		symlinkSync('/proc/self/environ', join(work, 'lek.md'));
		for (const args of [['add', '.'], ['-c', 'user.name=T', '-c', 'user.email=t@example.org', 'commit', '--quiet', '-m', 'Een link'], ['push', '--quiet']]) execFileSync('git', args, { cwd: work });
		run({ plant: { 'upgrade.2.md': 'Deel twee.', 'upgrade.2\nlek.md': 'x', 'upgrade.x.md': 'Verzonnen.' } });
		assert.deepEqual(state().prs[0].comments.map(({ body }) => body), ['<!-- nldd-upgrade -->\nDeel twee.']);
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
		assert.deepEqual(rest, { sandbox: [true, true, true], domains: ['registry.npmjs.org', 'pypi.org', 'files.pythonhosted.org'], scrub: '1' });
		assert.ok(env.includes('CLAUDE_CODE_OAUTH_TOKEN'));
		assert.deepEqual(env.filter((name) => /^(GH_TOKEN|OAUTH_TOKEN|API_KEY|GITHUB_(ENV|PATH|OUTPUT))$/.test(name)), []);
		assert.equal(show(BRANCH, 'gemaakt.txt'), 'Van de agent.');
		assert.match(state().prs[0].body, /## Keuzes\n\n- De kleur volgt het vlak\.[^]*_Afgewerkt door een agent: een-model, met Claude Code 2\.1\.354\._/);

		assert.match(prompt, new RegExp(`from @nldd/design-system 0\\.20\\.0 to ${version.replaceAll('.', '\\.')}\\.\\n`));
		assert.doesNotMatch(prompt, /\{[A-Z]+\}/, 'every name is filled in');

		const open = world();
		open.run({ drafts: {}, sandbox: 'false' });
		const off = JSON.parse(readFileSync(join(open.root, 'agent.json'), 'utf8'));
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
		run();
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
		assert.match(state().prs[0].body, /gaf een conflict in de lockfile of `package\.json`/);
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
