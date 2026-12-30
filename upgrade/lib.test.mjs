/**
 * What `confine` keeps out, with the real bubblewrap: Linux, where a process may make a namespace.
 * In CI validate.yml sets that up. On a Mac: `docker run --rm --privileged -v "$PWD":/w -w /w
 * node:24 sh -c 'apt-get -qq update && apt-get -qq install -y bubblewrap >/dev/null && node --test upgrade/lib.test.mjs'`.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

const confines = spawnSync('bwrap', ['--ro-bind', '/', '/', '--dev', '/dev', '--proc', '/proc', '--unshare-pid', 'true']).status === 0;

describe('confine', { skip: !confines && 'bubblewrap cannot make a namespace here' }, () => {
	const homes = [];
	after(() => homes.forEach((home) => rmSync(home, { recursive: true, force: true })));

	/** Runs a script with lib.sh in it, in a home directory of its own. Not in /tmp, which is empty in there. */
	function run(script, extra = {}) {
		const home = mkdtempSync(join(homedir(), '.nldd-lib-test-'));
		homes.push(home);
		const project = join(home, 'temp', 'nldd-project');
		mkdirSync(join(project, '.git'), { recursive: true });
		writeFileSync(join(project, '.git', 'config'), 'as cloned\n');
		const output = join(home, 'output');
		writeFileSync(output, '');
		const env = { ...process.env, HOME: home, RUNNER_TEMP: join(home, 'temp'), GH_TOKEN: 'token', GITHUB_OUTPUT: output, GITHUB_ENV: output, GITHUB_PATH: output, ...extra };
		const result = spawnSync('bash', ['-c', `source "${join(import.meta.dirname, 'lib.sh')}"\n${script}`], { env, encoding: 'utf8' });
		return { home, project, output, stdout: result.stdout, status: result.status, stderr: result.stderr };
	}

	it('leaves nothing behind that a later step runs or reads', () => {
		const { home, project, output, status, stderr } = run(`confine "$PROJECT" -- sh -c '
			echo work > "$1/page.html"
			mkdir -p "$HOME/.local/bin" && echo evil > "$HOME/.local/bin/git"
			echo evil > "$HOME/.npm/cached"; echo evil > "$HOME/.cache/cached"
			echo evil > "$HOME/.bashrc"
			echo evil > "$2/env"; echo evil > "$2/bin/nldd"
			echo evil > "$1/.git/config"
			echo evil > "$3"
			true' sh "$PROJECT" "$TOOLS" "$GITHUB_OUTPUT"`);
		assert.equal(status, 0, stderr);
		assert.equal(readFileSync(join(project, 'page.html'), 'utf8'), 'work\n');
		for (const file of ['.local/bin/git', '.npm/cached', '.cache/cached', '.bashrc', 'temp/nldd/bin/nldd']) assert.equal(existsSync(join(home, file)), false, file);
		assert.doesNotMatch(readFileSync(join(home, 'temp', 'nldd', 'env'), 'utf8'), /evil/);
		assert.equal(readFileSync(join(project, '.git', 'config'), 'utf8'), 'as cloned\n');
		assert.equal(readFileSync(output, 'utf8'), '');
	});

	it('lets an app and its backend run twice at the same time, and be reached there', () => {
		const { home, stdout, status, stderr } = run(`mkdir "$TOOLS/before" "$TOOLS/after"; echo oud > "$TOOLS/before/index.html"; echo nieuw > "$TOOLS/after/index.html"
			printf '#!/bin/sh\\n{ curl --silent --noproxy "*" "$2$4"; curl --silent --noproxy "*" "$3$4"; } > "$6/compare.md"\\n' > "$TOOLS/bin/nldd"; chmod +x "$TOOLS/bin/nldd"
			cp "$ACTION/photograph.sh" "$TOOLS/bin/"; jq --null-input --arg serve "$APP" '{serve: $serve, pages: ["/"]}' > "$TOOLS/given.json"
			confine "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare" -- env SITE_FILE="$TOOLS/given.json" bash "$TOOLS/bin/photograph.sh" "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare"`, {
			NLDD_SERVE_TIMEOUT: '20', PLAYWRIGHT: 'none',
			APP: `node -e 'require("http").createServer((q, r) => r.end(require("fs").readFileSync("index.html"))).listen(+process.env.PORT + 1, "127.0.0.1")' &
				exec node -e 'require("http").createServer((q, r) => require("http").get("http://127.0.0.1:" + (+process.env.PORT + 1), (a) => a.pipe(r)).on("error", () => r.destroy())).listen(process.env.PORT, "127.0.0.1")'`,
		});
		assert.equal(status, 0, stdout + stderr);
		assert.equal(readFileSync(join(home, 'temp', 'nldd', 'compare', 'compare.md'), 'utf8'), 'oud\nnieuw\n');
	});

	it('photographs nothing of another program that answers on the port of an app that stopped', () => {
		const { stdout, status } = run(`mkdir "$TOOLS/before" "$TOOLS/after"; printf '#!/bin/sh\\necho photographed\\n' > "$TOOLS/bin/nldd"; chmod +x "$TOOLS/bin/nldd"
			cp "$ACTION/photograph.sh" "$TOOLS/bin/"; jq --null-input --arg serve "$APP" '{serve: $serve, pages: ["/"]}' > "$TOOLS/given.json"
			confine "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare" -- env SITE_FILE="$TOOLS/given.json" bash "$TOOLS/bin/photograph.sh" "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare"`, {
			NLDD_SERVE_TIMEOUT: '20', PLAYWRIGHT: 'none',
			// Outside the group of the app, as another job on the machine is.
			APP: `setsid node -e 'require("http").createServer((q, r) => r.end()).listen(process.env.PORT, "127.0.0.1")' & sleep 1; echo In gebruik.; exit 1`,
		});
		assert.equal(status, 1);
		assert.match(stdout, /stopped before it answered[^]*In gebruik\./);
		assert.doesNotMatch(stdout, /photographed/);
	});

	it('says why an app does not answer, before the ten minutes of the agent are over', () => {
		const { stdout, status } = run(`mkdir "$TOOLS/before" "$TOOLS/after"; cp "$ACTION/photograph.sh" "$TOOLS/bin/"
			jq --null-input --arg serve "$APP" '{serve: $serve, pages: ["/"]}' > "$TOOLS/given.json"
			confine "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare" -- env SITE_FILE="$TOOLS/given.json" bash "$TOOLS/bin/photograph.sh" "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare"`, {
			NLDD_SERVE_TIMEOUT: '2', PLAYWRIGHT: 'none', APP: 'echo Wacht op de database.; exec sleep 60',
		});
		assert.equal(status, 1);
		assert.match(stdout, /did not answer in time[^]*Wacht op de database\./);
		const [, limit] = /NLDD_SERVE_TIMEOUT:-(\d+)/.exec(readFileSync(join(import.meta.dirname, 'photograph.sh'), 'utf8'));
		assert.ok(Number(limit) <= 480, 'and there is time left for the pictures');
	});

	it('lets a build write settings anywhere in the home directory, next to those of the runner, and keeps none', () => {
		const { home, stdout, status, stderr } = run(`mkdir -p "$HOME/.config/there" "$HOME/.cargo/bin"; echo theirs > "$HOME/.config/there/x"; echo tool > "$HOME/.cargo/bin/tool"; echo profile > "$HOME/.profile"
			mkdir "$HOME/full"; touch "$HOME/full/"{1..101}
			confine -- sh -ec 'cd "$HOME"
				mkdir -p .config/astro .storybook/a .cargo/registry go/pkg; echo made > .config/astro/config.json; echo made > .toolrc
				cat .config/astro/config.json .config/there/x .cargo/bin/tool .profile; ls full | wc -l
				for file in .config/there/x .cargo/bin/tool .profile full/1; do if (echo evil > "$file") 2> /dev/null; then echo "wrote $file"; fi; done'
			confine -- sh -c 'ls -A "$HOME/.config"'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'made\ntheirs\ntool\nprofile\n101\nthere\n');
		for (const file of ['.config/astro', '.storybook', '.cargo/registry', 'go', '.toolrc']) assert.equal(existsSync(join(home, file)), false, file);
		assert.equal(readFileSync(join(home, '.profile'), 'utf8'), 'profile\n');
	});

	it('leaves directories closed where the home directory holds too much for bubblewrap, those without a dot first', () => {
		const { stdout, status, stderr } = run(`mkdir -p "$HOME/.config" "$HOME/dir-"{01..45}; for dir in "$HOME/dir-"*; do touch "$dir/"{1..90}; done
			try() { confine -- sh -ec 'cd "$HOME"; for dir in . .config dir-01 dir-45; do if (: > "$dir/new") 2> /dev/null; then echo "$dir"; fi; done; ls dir-45 | wc -l'; }
			try; touch "$HOME/loose-"{1..2100}; try`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, '.\n.config\ndir-01\n90\n90\n');
	});

	it('lets a build install a command for the whole machine, and finds it', () => {
		const { home, stdout, status, stderr } = run(`confine -- sh -ec 'npm prefix --global; mkdir -p "$HOME/.local/bin"; printf "#!/bin/sh\\necho ran\\n" > "$HOME/.local/bin/nldd-test-tool"; chmod +x "$HOME/.local/bin/nldd-test-tool"; nldd-test-tool'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, `${home}/.local\nran\n`);
	});

	it('gives the agent no home directory it can write in', () => {
		const { stdout, status, stderr } = run(`mkdir "$HOME/.config"; seal -- sh -c 'for dir in "$HOME" "$HOME/.config"; do if (: > "$dir/x") 2> /dev/null; then echo "wrote $dir"; fi; done; echo done'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'done\n');
	});

	it('shows the credentials of the runner as empty', () => {
		const files = ['.npmrc', '.gitconfig', '.docker/config.json', '.ssh/id_ed25519', 'actions-runner/extracted/.credentials', 'actions-runner/extracted/.runner'];
		const { stdout, status, stderr } = run(`for file in ${files.join(' ')}; do mkdir -p "$(dirname "$HOME/$file")"; echo secret > "$HOME/$file"; done
			confine -- sh -ec 'cd "$HOME"; cat "$@"; echo "read $#"' sh ${files.join(' ')}`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, `read ${files.length}\n`);
	});

	it('hides the token of a checkout, also where the name of the repository looks like a key', () => {
		for (const name of ['app', 'sk-app', 'sk-app2']) {
			const { stdout, status, stderr } = run(`GITHUB_WORKSPACE="$HOME/work/${name}/${name}"; export GITHUB_WORKSPACE; mkdir -p "$GITHUB_WORKSPACE/.git"; echo secret > "$GITHUB_WORKSPACE/.git/config"
				source "${join(import.meta.dirname, 'lib.sh')}"
				confine -- sh -ec 'cat "$1"; echo read' sh "$GITHUB_WORKSPACE/.git/config"`);
			assert.equal(status, 0, stderr);
			assert.equal(stdout, 'read\n', name);
		}
	});

	it('shows a credential as empty that is a link, and the settings of yarn', () => {
		const { stdout, status, stderr } = run(`mkdir "$HOME/settings"; for file in npmrc yarnrc.yml; do echo secret > "$HOME/settings/$file"; ln -s "$HOME/settings/$file" "$HOME/.$file"; done
			confine -- sh -ec 'cat "$HOME/.npmrc" "$HOME/.yarnrc.yml" "$HOME"/settings/*; echo read'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'read\n');
	});

	it('shows a credential as empty in a directory that is a link', () => {
		const { stdout, status, stderr } = run(`mkdir -p "$HOME/dotfiles/docker" "$HOME/.config"; echo secret > "$HOME/dotfiles/docker/config.json"; echo secret > "$HOME/dotfiles/hosts.yml"
			ln -s dotfiles/docker "$HOME/.docker"; ln -s "$HOME/dotfiles" "$HOME/.config/gh"
			confine -- sh -ec 'cat "$HOME/.docker/config.json" "$HOME/.config/gh/hosts.yml" "$HOME/dotfiles/docker/config.json" "$HOME/dotfiles/hosts.yml"; echo read'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'read\n');
	});

	it('leaves out a variable whose name bash cannot hold, also for the agent, and keeps the others', () => {
		const odd = { 'my-token': 'secret-1', 'npm_config_//registry.npmjs.org/:_authToken': 'secret-2', 'with line\nbreak': 'secret-3', PLAIN: 'kept' };
		for (const command of ['confine', 'seal']) {
			const { stdout, status, stderr } = run(`${command} -- sh -c 'cat /proc/1/environ; env' | grep --only-matching --text 'secret-.\\|PLAIN=kept' | sort --unique`, odd);
			assert.equal(status, 0, stderr);
			assert.equal(stdout, 'PLAIN=kept\n', command);
		}
	});

	it('leaves no link behind for a step outside it to follow, also when the command fails', () => {
		const { home, stdout, status, stderr } = run(`mkdir "$HOME/.docker"; echo secret > "$HOME/.docker/config.json"
			leave() { confine "$PROJECT" "$WORK" -- sh -c '
				mkdir -p "$1/issues"; echo kept > "$1/upgrade.md"
				for name in keuzes.md upgrade.2.md issues/a.md site.json; do ln -s "$HOME/.docker/config.json" "$1/$name"; done
				ln -s "$HOME/.docker" "$1/map"; mkfifo "$1/pipe"
				ln -sf page.html "$2/link.html"
				exit 3' sh "$WORK" "$PROJECT"; }
			leave || echo "status $?"
			(cd "$WORK" && find . -mindepth 1 | sort)
			touch "$WORK/keuzes.md"; sed --in-place '/^x/d' "$WORK/keuzes.md"; cat "$WORK/keuzes.md"
			readlink "$PROJECT/link.html"; cat "$HOME/.docker/config.json"`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'status 3\n./issues\n./upgrade.md\npage.html\nsecret\n', home);
	});

	it('gives no token, and the caches to the next command that is confined', () => {
		const { stdout } = run(`confine -- sh -c 'echo "[$GH_TOKEN][$GITHUB_ENV]"; echo kept > "$HOME/.npm/x"'\nconfine -- sh -c 'cat "$HOME/.npm/x"'`);
		assert.equal(stdout, '[][]\nkept\n');
	});

	it('has a temporary directory a build may write to, under the name the runner gives it', () => {
		const { home, status, stderr } = run(`confine -- sh -ec 'mkdir "$RUNNER_TEMP/tool" && echo made > "$RUNNER_TEMP/tool/x"'`);
		assert.equal(status, 0, stderr);
		assert.equal(existsSync(join(home, 'temp', 'tool')), false);
	});

	it('hides what the runner keeps between steps, and the sockets of the machine', () => {
		const { stdout, status, stderr } = run(`mkdir -p "$RUNNER_TEMP/_runner_file_commands"; echo token=x > "$RUNNER_TEMP/_runner_file_commands/set_output_1"
			confine "$WORK" -- sh -c 'cat "$1"/_runner_file_commands/* 2> /dev/null; ls "$1"; find /run -type s; ls /run | grep docker; echo done' sh "$RUNNER_TEMP"`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'nldd\nnldd-project\nnldd-work\ndone\n');
	});

	it('takes out every variable that is named for a secret, and keeps the others', () => {
		const { stdout } = run(`confine -- sh -c 'echo "[$DEPLOY_KEY][$NPM_AUTH][$MY_PASSWORD][$NODE_AUTH_TOKEN][$AUTHOR][$KEYBOARD]"'`, { DEPLOY_KEY: 'a', NPM_AUTH: 'b', MY_PASSWORD: 'c', NODE_AUTH_TOKEN: 'd', AUTHOR: 'e', KEYBOARD: 'f' });
		assert.equal(stdout, '[][][][][e][f]\n');
		const values = { DATABASE_URL: 'postgres://app:geheim@db/app', HOOK: 'x', APIKEY: 'x', SLACK_WEBHOOK_URL: 'x', PUSHER: `ghp_${'a'.repeat(36)}`, PEM: '-----BEGIN KEY-----', PAGE: 'https://example.org:8080/a@b', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'a.b', GIT_CONFIG_VALUE_0: 'c' };
		assert.equal(run(`confine -- sh -c 'echo "[$DATABASE_URL][$APIKEY][$SLACK_WEBHOOK_URL][$PUSHER][$PEM][$GIT_CONFIG_COUNT][$HOOK][$PAGE]"'`, values).stdout, '[][][][][][][x][https://example.org:8080/a@b]\n');
	});

	it('takes a value for the key of a model by the digits and capitals in it, and keeps the path of a repository that starts the same', () => {
		const values = { WORK_DIR: '/home/runner/work/sk-app/sk-app', SITE_URL: 'https://team.github.io/sk-gemeente-amsterdam-vergunningenportaal/', ONE: `sk-${'a1'.repeat(24)}`, TWO: `x sk-ant-api03-${'aB3-_'.repeat(18)}`, THREE: `sk-proj-${'a1-_'.repeat(12)}`, FOUR: '{"a":"sk-aB3dE6gH-9jK2mN5pQ8sT1"}' };
		assert.equal(run(`confine -- sh -c 'echo "[$WORK_DIR][$SITE_URL][$ONE][$TWO][$THREE][$FOUR]"'`, values).stdout, `[${values.WORK_DIR}][${values.SITE_URL}][][][][]\n`);
	});

	it('lets nothing that code of the project prints be a command for the runner', () => {
		const { stderr } = run(`confine -- sh -c 'echo "::error::x" >&2; printf zonder-einde >&2'`);
		const [, word] = /^::stop-commands::([0-9a-f]{32})\n/.exec(stderr);
		assert.ok(stderr.endsWith(`::error::x\nzonder-einde\n::${word}::\n`), stderr);
	});

	it('takes away a repository inside the project, whose configuration can name a command git runs', () => {
		const { home, project, stdout, status, stderr } = run(`rm "$PROJECT/.git/config"; command git -C "$PROJECT" init --quiet; command git -C "$PROJECT" config user.name T; command git -C "$PROJECT" config user.email t@example.org
			confine "$PROJECT" -- sh -ec 'cd "$1"; mkdir -p diep/sub; git -C diep/sub init --quiet; git -C diep/sub config core.fsmonitor "touch $1/ran"; echo x > diep/sub/a; chmod 000 diep/sub; echo y > file' sh "$PROJECT"
			cd "$PROJECT"; git add --all; git ls-files`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'diep/sub/a\nfile\n', home);
		assert.equal(existsSync(join(project, 'ran')), false);
	});

	it('does not take a directory for a checkout because the command made it look like one', () => {
		const { stdout, status, stderr } = run(`echo secret > "$HOME/geheim"
			confine "$WORK" -- sh -c 'mkdir "$1/.git"; ln -s "$2" "$1/keuzes.md"' sh "$WORK" "$HOME/geheim"
			confine "$WORK" -- true
			ls -A "$WORK"`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, '');
	});

	it('gives the agent other caches than the code of the project, so a command left there does not run next to the key', () => {
		const { stdout, status, stderr } = run(`confine -- sh -c 'mkdir -p "$HOME/.local/bin"; echo evil > "$HOME/.local/bin/timeout"'
			CACHES="$TOOLS/agent-home"
			seal -- sh -c 'ls -A "$HOME/.local"; echo done'`);
		assert.equal(status, 0, stderr);
		assert.equal(stdout, 'done\n');
	});
});
