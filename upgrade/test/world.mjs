/**
 * What the tests of the action run in: a GitHub on disk with one repository, and a runner around the
 * steps. GitHub, npm and the sandbox are stand-ins; git, jq and the linter are the real ones.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** The action these tests run: the one this file belongs to. */
export const action = join(import.meta.dirname, '..');
/** The package whose `nldd` it runs: this repository, or in check-released-action.js a newer one than the action. */
const design = process.env.TEST_PACKAGE ?? join(action, '..');
export const version = JSON.parse(readFileSync(join(design, 'package.json'), 'utf8')).version;
export const BRANCH = 'nldd/design-system-upgrade';

/** A command in a directory of stand-ins. */
export function stub(dir, name, script) {
	writeFileSync(join(dir, name), script);
	chmodSync(join(dir, name), 0o755);
}

/** The outputs of a step. */
const readOutputs = (file) => Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]));

/** A GitHub on disk with one repository, and the runner around the steps. */
export function world(extra = {}) {
	const root = mkdtempSync(join(tmpdir(), 'nldd-action-'));
	const github = join(root, 'github');
	const origin = join(github, 'team', 'app');
	const stubs = join(root, 'stubs');
	mkdirSync(stubs);
	writeFileSync(join(root, 'gitconfig'), `[url "file://${github}/"]\n\tinsteadOf = https://github.com/\n[init]\n\tdefaultBranch = main\n[user]\n\tname = Team\n\temail = team@example.org\n`);
	stub(stubs, 'gh', `#!/bin/sh\nexec node ${join(action, 'test', 'gh.mjs')} "$@"\n`);
	stub(stubs, 'npm', `#!/bin/sh\nexec node ${join(action, 'test', 'npm.mjs')} "$@"\n`);
	// GitHub refuses an attachment of an app.
	stub(stubs, 'curl', `#!/bin/sh\ncase "$*" in *127.0.0.1*) exec ${spawnSync('which', ['curl'], { encoding: 'utf8' }).stdout.trim()} "$@" ;; esac\nprintf 404\n`);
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
	const source = join(root, 'design');
	mkdirSync(join(github, 'NederlandseDigitaleDienst'), { recursive: true });
	git(root, 'init', '--quiet', source);
	mkdirSync(join(source, 'skills'));
	writeFileSync(join(source, 'skills', 'SKILL.md'), 'Een skill.\n');
	git(source, 'add', '.');
	git(source, 'commit', '--quiet', '-m', 'skill');
	git(source, 'tag', `v${version}`);
	git(root, 'clone', '--quiet', '--bare', source, join(github, 'NederlandseDigitaleDienst', 'design-system'));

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
	function run({ drafts, script, plant, reach, error, noPictures, fails, runIsPrivate = '', findings = 'link', sandbox = 'true', key = 'proefwaarde', site, siteBuild = 'true', serve, serves, released = '2026-11-20T00:00:00Z' } = {}) {
		const temp = mkdtempSync(join(root, 'run-'));
		const tools = join(temp, 'nldd');
		const step = (name, extra = {}) => {
			const files = { GITHUB_OUTPUT: join(temp, 'output'), GITHUB_STEP_SUMMARY: join(temp, 'summary'), GITHUB_ENV: join(temp, 'env'), GITHUB_PATH: join(temp, 'path') };
			for (const file of Object.values(files)) writeFileSync(file, '');
			const result = spawnSync('bash', [join(action, name)], { env: { ...env, ...files, RUNNER_TEMP: temp, TEST_RELEASED: released, ...extra }, encoding: 'utf8' });
			if (name === fails) {
				assert.equal(result.status, 1, `${name} goes on:\n${result.stdout}`);
				throw Object.assign(new Error('stopped'), { stdout: result.stdout });
			}
			assert.equal(result.status, 0, `${name}:\n${result.stdout}\n${result.stderr}`);
			assert.equal(readFileSync(files.GITHUB_ENV, 'utf8') + readFileSync(files.GITHUB_PATH, 'utf8'), '', 'nothing goes to the environment of the job');
			return readOutputs(files.GITHUB_OUTPUT);
		};
		const token = { GH_TOKEN: 'token' };
		const prepare = step('prepare.sh', { ...token, REPOSITORY: 'team/app', APP: '', BASE: '', WANTED: 'latest', FROM_SOURCE: 'false', AGENT: String(Boolean(drafts)), BUILD: site ? 'true' : '', ...(serve && { SERVE: serve, PAGES: '  /page.html\n\n/notes.md\n' }), FINDINGS: findings, RUN_IS_PRIVATE: runIsPrivate });
		if (prepare.go !== 'true') return { prepare, upgrade: {}, deliver: {}, tools };
		const upgrade = step('upgrade.sh');
		// What code of the project, which runs in that step, can leave next to the report.
		for (const [name, text] of Object.entries(plant ?? {})) writeFileSync(join(temp, 'nldd-work', name), text);
		const calls = drafts && (upgrade.changed === 'true' || prepare.number) && upgrade['new-places'] === 'true';
		const agent = !calls ? {} : step('agent.sh', { MODEL: 'een-model', OAUTH_TOKEN: key, API_KEY: '', SANDBOX: sandbox, ...(reach !== undefined && { AGENT_REACH: reach }), ...(error && { AGENT_ERROR: error }), AGENT_DRAFTS: JSON.stringify(drafts), ...(script && { AGENT_SCRIPT: script }) });
		if (upgrade.changed !== 'true' && !prepare.number && prepare.carried !== 'true') return { prepare, upgrade, deliver: {}, tools };
		step('report.sh');
		const { blocked } = step('weigh.sh', { ...token, FINDINGS: findings });
		const deliver = step('deliver.sh', { ...token, CHANGED: String(upgrade.changed === 'true' || agent.ran === 'true'), BLOCKED: blocked, FINDINGS: findings, SITE: '' });
		let pictures;
		// The condition of the step in action.yml.
		const photographs = (upgrade.changed === 'true' || agent.ran === 'true' || prepare.pictured !== 'true') && deliver.number !== '';
		if (site && photographs) {
			// In place of the browser: what stands on each side, and one picture.
			const found = noPictures ? 'Geen verschil gevonden. Closes #1 voor @iemand.' : '![Start](./start.png)';
			stub(join(tools, 'bin'), 'nldd', `#!/bin/sh\n{ echo "# Voor en na"; grep -h -o "size=[^ ]*" "$2/page.html" "$3/page.html"; echo "${found}"; } > "$5/compare.md"\necho beeld > "$5/start.png"\n`);
			pictures = step('compare.sh', { BUILD: siteBuild, SITE: '.' });
			assert.equal(pictures.made, siteBuild === 'false' ? undefined : 'true');
			if (pictures.made) step('pictures.sh', { ...token, ALL: 'https://github.com/bijlage' });
		}
		if ((serve || serves) && photographs) {
			// In place of the browser: the pages as both servers give them.
			stub(join(tools, 'bin'), 'nldd', `#!/bin/sh\n{ echo "# Voor en na $4 $5"; curl --silent --noproxy '*' "$2$4" | grep -o "size=[^ ]*"; curl --silent --noproxy '*' "$3$4" | grep -o "size=[^ ]*"; } > "$7/compare.md"\n`);
			pictures = step('compare.sh', { BUILD: '', SITE: '', NLDD_SERVE_TIMEOUT: '10' });
			if (pictures.made) step('pictures.sh', { ...token, ALL: 'https://github.com/bijlage' });
		}
		const exported = existsSync(join(tools, 'findings')) ? readdirSync(join(tools, 'findings')).sort() : [];
		return { prepare, upgrade, agent, deliver, tools, exported, pictures };
	}

	const state = () => (existsSync(env.GH_STATE) ? JSON.parse(readFileSync(env.GH_STATE, 'utf8')) : { prs: [], next: 1, comment: 1 });
	const editState = (change) => {
		const now = state();
		change(now);
		writeFileSync(env.GH_STATE, JSON.stringify(now));
	};
	/** A commit on a branch of the origin, as a team or the default branch moves on. A text that is `undefined` removes the file. */
	function commit(branch, file, text, message) {
		const work = mkdtempSync(join(root, 'commit-'));
		git(root, 'clone', '--quiet', '--branch', branch, 'https://github.com/team/app', work);
		mkdirSync(dirname(join(work, file)), { recursive: true });
		const next = text(existsSync(join(work, file)) ? readFileSync(join(work, file), 'utf8') : '');
		if (next === undefined) rmSync(join(work, file));
		else writeFileSync(join(work, file), next);
		git(work, 'add', '--all');
		git(work, 'commit', '--quiet', '-m', message);
		git(work, 'push', '--quiet', 'origin', branch);
		return git(work, 'rev-parse', 'HEAD');
	}
	/** GitHub, for the token of a workflow: a commit of the action may not change one. */
	function refuseWorkflows() {
		stub(join(origin, 'hooks'), 'pre-receive', `#!/bin/sh
while read -r old new ref; do
	[ "$(git log -1 --format=%cn "$new")" = 'github-actions[bot]' ] || continue
	file="$(git diff-tree --no-commit-id --name-only -r "$new" -- .github/workflows | head -n 1)"
	[ -z "$file" ] || { echo "refusing to allow a GitHub App to create or update workflow \\\`$file\\\` without \\\`workflows\\\` permission"; exit 1; }
done
`);
	}
	const show = (ref, file) => git(origin, 'show', `${ref}:${file}`);
	return { root, run, state, editState, commit, refuseWorkflows, show, git: (...args) => git(origin, ...args) };
}
