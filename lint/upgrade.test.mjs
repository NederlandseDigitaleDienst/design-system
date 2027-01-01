import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createLinter } from './linter.js';
import { loadData, resolveSeverities } from './rule-data.js';
import { lintProject } from './session.js';
import { causeIn, lockedFor, lockfileCommand, packageOf, runQuietly } from './lockfiles.js';
import { compareVersions, raisePins, rangeAllows } from './pins.js';
import { breakingFor, reportedNames, withRead } from './breaking.js';
import { upgradeProject, withRendered } from './upgrade.js';
import { formatReport, formatSummary, piecesOf, splitReport } from './upgrade-report.js';

const DATA = loadData();
const severities = resolveSeverities(DATA, {});

/**
 * The TypeScript of this checkout, a development dependency. The linter itself reads the
 * TypeScript of the project it checks, so a job that installs only what a consumer gets has
 * none: what is tested through it is skipped there, as `lint/*.test.mjs` also runs on the
 * lowest supported Node with `--omit=dev`.
 */
const typescript = (() => {
	try {
		return createRequire(join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json'))('typescript');
	} catch {
		return undefined;
	}
})();

function project(files) {
	const root = mkdtempSync(join(tmpdir(), 'nldd-upgrade-'));
	for (const [name, source] of Object.entries(files)) {
		mkdirSync(dirname(join(root, name)), { recursive: true });
		writeFileSync(join(root, name), source);
	}
	return root;
}

const read = (root, name) => readFileSync(join(root, name), 'utf8');

describe('the version, wherever a project names it', () => {
	it('orders versions by number, not as text', () => {
		assert.ok(compareVersions('0.9.0', '0.13.2') < 0);
		assert.ok(compareVersions('0.27.1', '0.27.0') > 0);
		assert.equal(compareVersions('1.0.0', '1.0.0'), 0);
	});

	it('leaves a committed copy of the package alone: its version is that of the files next to it', () => {
		const copy = JSON.stringify({ name: '@nldd/design-system', version: '0.20.0', main: 'dist/nldd.js' }, null, 2);
		assert.deepEqual(raisePins('package.json', copy, '0.28.0'), { source: copy, raised: [], left: [], there: [] });
	});

	it('keeps the address of a tarball where the record next to it stays', () => {
		const lock = JSON.stringify({ '@nldd/design-system': { version: '0.13.2', resolved: 'https://registry.npmjs.org/@nldd/design-system/-/design-system-0.13.2.tgz', integrity: 'sha512-ours' } }, null, 2);
		const { source, raised, left } = raisePins('pins.json', lock, '0.28.0', () => undefined);
		assert.equal(source, lock);
		assert.deepEqual(raised, []);
		assert.deepEqual(left.map(({ reason }) => reason), ['other-hash', 'record-stays']);
	});

	it('raises a dependency and keeps the range the project chose', () => {
		const manifest = (range) => JSON.stringify({ dependencies: { '@nldd/design-system': range, lit: '^3.0.0' } }, null, 2);
		for (const [from, to] of [['^0.13.2', '^0.27.1'], ['~0.13.2', '~0.27.1'], ['0.13.2', '0.27.1']]) {
			const { source, raised } = raisePins('package.json', manifest(from), '0.27.1');
			assert.equal(source, manifest(to));
			assert.deepEqual(raised, [{ kind: 'manifest', from: '0.13.2', line: 3 }]);
		}
	});

	it('knows which ranges allow the new version, and which is the oldest a range can mean', () => {
		const target = '0.35.0';
		for (const range of ['latest', '*', '', 'workspace:*', '>=0.20.0', '0.x', '0', '^0.35', '~0.35.0', '0.35.x', '>=0.20 <1', '0.20.0 - 0.40.0', '^0.12 || ^0.35']) assert.equal(rangeAllows(range, target).allows, true, range);
		for (const [range, lowest] of [['^0.12', '0.12.0'], ['0.12.x', '0.12.0'], ['~0.12', '0.12.0'], ['>=0.20.0 <0.30.0', '0.20.0'], ['<0.35.0', undefined], ['>0.35.0', '0.35.1'], ['next', undefined], ['github:team/fork', undefined]]) {
			assert.deepEqual(rangeAllows(range, target), { allows: false, ...(lowest && { lowest }) }, range);
		}
	});

	it('names a range in a catalog that does not allow the new version, and a short version in an address', () => {
		const inCatalog = (range) => raisePins('pnpm-workspace.yaml', `catalog:\n  '@nldd/design-system': ${range} # de vloot\n`, '0.35.0');
		for (const range of ['^0.34', '"0.34.x"', "'>=0.30 <0.35'"]) assert.deepEqual(inCatalog(range).left.map(({ reason, line }) => [reason, line]), [['old-range', 2]], range);
		assert.equal(inCatalog("'^0.34.1'").source, "catalog:\n  '@nldd/design-system': '^0.35.0' # de vloot\n");
		assert.deepEqual(inCatalog('">=0.30"').left.map(({ reason }) => reason), ['range']);
		assert.deepEqual(inCatalog('catalog:ui').left, []);
		const address = (version) => raisePins('index.html', `<script src="https://cdn.example/npm/@nldd/design-system@${version}/dist/a.js"></script>`, '0.35.0').left.map(({ reason, text, from }) => [reason, text, from]);
		assert.deepEqual(address('0.30'), [['old-range', '0.30', '0.30.0']]);
		assert.deepEqual(address('^0.30.1'), [['old-range', '^0.30.1', '0.30.1']]);
		for (const fine of ['0', '0.35', 'latest']) assert.deepEqual(address(fine), [], fine);
	});

	it('reads what a lockfile gives for a range, next to a newer one', () => {
		const root = project({
			'yarn.lock': '"@nldd/design-system@0.35.1":\n  version "0.35.1"\n\n"@nldd/design-system@>=0.30.0":\n  version "0.35.0"\n',
			'berry/yarn.lock': '"@nldd/design-system@npm:0.35.1, @nldd/design-system@npm:>=0.30.0":\n  version: 0.35.1\n',
			'pnpm-lock.yaml': "importers:\n  p2:\n    dependencies:\n      '@nldd/design-system':\n        specifier: '>=0.30.0'\n        version: 0.35.0(lit@3.0.0)\n",
		});
		assert.deepEqual(lockedFor(join(root, 'yarn.lock'), '>=0.30.0'), ['0.35.0']);
		assert.deepEqual(lockedFor(join(root, 'berry/yarn.lock'), '>=0.30.0'), ['0.35.1']);
		assert.deepEqual(lockedFor(join(root, 'pnpm-lock.yaml'), '>=0.30.0'), ['0.35.0']);
	});

	it('leaves a range that is no single version, and says so', () => {
		for (const range of ['workspace:*', 'latest', '>=0.13.0', 'github:org/repo']) {
			const source = JSON.stringify({ dependencies: { '@nldd/design-system': range } });
			const result = raisePins('package.json', source, '0.27.1');
			assert.equal(result.source, source);
			assert.equal(result.left.length, 1, range);
		}
	});

	it('never lowers a version, and leaves one that is there already', () => {
		const source = JSON.stringify({ dependencies: { '@nldd/design-system': '^0.28.0' } });
		assert.equal(raisePins('package.json', source, '0.27.1').source, source);
		assert.deepEqual(raisePins('package.json', source, '0.28.0').raised, []);
	});

	it('raises a version in an address or a command', () => {
		const source = '<script type="module" src="https://cdn.jsdelivr.net/npm/@nldd/design-system@0.13.2/dist/index.js"></script>\nnpx @nldd/design-system@0.13.2 lint\n';
		const { source: raised } = raisePins('index.html', source, '0.27.1');
		assert.equal(raised, source.replaceAll('0.13.2', '0.27.1'));
	});

	it('raises a version in the catalog of a workspace, and takes a package that points there for raised', () => {
		const workspace = (range) => `packages:\n  - apps/*\ncatalog:\n  '@nldd/design-system': ${range} # the design system\n  lit: ^3.0.0\ncatalogs:\n  next:\n    "@nldd/design-system": "${range}"\n`;
		const { source, raised } = raisePins('pnpm-workspace.yaml', workspace('^0.13.2'), '0.27.1');
		assert.equal(source, workspace('^0.27.1'));
		assert.deepEqual(raised, [{ kind: 'manifest', from: '0.13.2', line: 4 }, { kind: 'manifest', from: '0.13.2', line: 8 }]);
		assert.deepEqual(raisePins('package.json', JSON.stringify({ dependencies: { '@nldd/design-system': 'catalog:' } }), '0.27.1').left, []);
	});

	it('raises an override, a resolution or any other key that is the name of the package', () => {
		const manifest = (range) => JSON.stringify({ dependencies: { '@nldd/design-system': range }, overrides: { '@nldd/design-system': range } }, null, 2);
		assert.equal(raisePins('package.json', manifest('^0.13.2'), '0.27.1').source, manifest('^0.27.1'));
		const versions = (range) => JSON.stringify({ '@nldd/design-system': range, lit: '3.0.0' });
		assert.equal(raisePins('versions.json', versions('0.13.2'), '0.27.1').source, versions('0.27.1'));
		assert.deepEqual(raisePins('versions.json', versions('see the docs'), '0.27.1').left, []);
	});

	it('leaves an address in a tag with the integrity hash of the file it loads, and says so', () => {
		const source = '<script src="https://cdn.jsdelivr.net/npm/@nldd/design-system@0.13.2/dist/index.js" integrity="sha384-abc" crossorigin="anonymous"></script>\n<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@nldd/design-system@0.13.2/dist/styles.css">\n';
		const result = raisePins('index.html', source, '0.27.1');
		assert.equal(result.source, source.replace('@0.13.2/dist/styles', '@0.27.1/dist/styles'));
		assert.deepEqual(result.left.map(({ line }) => line), [1]);
	});

	it('leaves an address with a hash next to it, in whatever way that is written', () => {
		const url = 'https://cdn.jsdelivr.net/npm/@nldd/design-system@0.13.2/dist/index.js';
		const hash = `sha384-${'Ab3/'.repeat(16)}`;
		const guarded = {
			'object.ts': `useHead({ script: [{ src: '${url}', integrity: '${hash}' }] });`,
			'deeper.ts': `useHead({ script: { src: '${url}', attrs: { integrity: hashes.main } } });`,
			'call.js': `load('${url}', '${hash}');`,
			'call.py': `asset(url="${url}", sha256="${'a1'.repeat(32)}")`,
			'map.json': JSON.stringify({ imports: { nldd: url }, integrity: { [url]: hash } }, null, 2),
			'map.html': `<script type="importmap">\n${JSON.stringify({ imports: { nldd: url }, integrity: { [url]: hash } })}\n</script>`,
			'bound.vue': `<template><component :is="'script'" src="${url}" :integrity="hash"></component></template>`,
			'a.jsx': `<script src="${url}" integrity={hash} />`,
			'a.yml': `cdn: ${url}\nchecksum: sha256:${'a1'.repeat(32)}\n`,
			'versions.json': JSON.stringify({ '@nldd/design-system': '0.13.2', integrity: hash }),
			'requirements.txt': `${url}#${'a1'.repeat(20)}`,
		};
		for (const [file, source] of Object.entries(guarded)) {
			const result = raisePins(file, source, '0.27.1');
			assert.equal(result.source, source, file);
			assert.ok(result.left.length > 0 && result.left.every(({ reason }) => reason === 'file-hash'), file);
		}
	});

	it('raises an address where the hash belongs to something else', () => {
		const url = 'https://cdn.jsdelivr.net/npm/@nldd/design-system@0.13.2/dist/index.js';
		const free = {
			'list.ts': `const links = [{ href: '${url}' }, { href: 'https://example.org/a.js', integrity: 'sha384-abc' }];`,
			'ci.yml': `steps:\n  - uses: actions/checkout@${'a1'.repeat(20)}\n  - run: npx @nldd/design-system@0.13.2 lint\n    image: node@sha256:${'b2'.repeat(32)}\n`,
			'two.html': `<link href="${url}">\n<script src="https://example.org/a.js" integrity="sha384-abc"></script>`,
			'compare.js': `if (a < b) load('${url}'); if (c > d) stop();`,
			'parts.sh': `curl ${url}\n\necho "${'b2'.repeat(32)}  other.tgz" | sha256sum --check\n`,
		};
		for (const [file, source] of Object.entries(free)) {
			const result = raisePins(file, source, '0.27.1');
			assert.equal(result.source, source.replace('0.13.2', '0.27.1'), file);
			assert.deepEqual(result.left, [], file);
		}
	});

	it('raises the address of the tarball', () => {
		const source = 'curl -O https://registry.npmjs.org/@nldd/design-system/-/design-system-0.13.2.tgz\n';
		assert.equal(raisePins('fetch.sh', source, '0.27.1').source, source.replace('0.13.2', '0.27.1'));
	});

	describe('a record with a hash', () => {
		const registry = { '0.16.0': { integrity: 'sha512-AAAA', shasum: 'a'.repeat(40) }, '0.27.1': { integrity: 'sha512-BBBB', shasum: 'b'.repeat(40) } };
		const dist = (version) => registry[version];

		it('gets the version and the hash of the new one, whether it names the package or stands under its name', () => {
			const named = (version, { integrity, shasum }) => JSON.stringify({ package: '@nldd/design-system', version, integrity, shasum }, null, 2);
			assert.equal(raisePins('pinned.json', named('0.16.0', registry['0.16.0']), '0.27.1', dist).source, named('0.27.1', registry['0.27.1']));
			const keyed = (version, { integrity }) => JSON.stringify({ vendored: { '@nldd/design-system': { version, integrity } } }, null, 2);
			assert.equal(raisePins('vendor.json', keyed('0.16.0', registry['0.16.0']), '0.27.1', dist).source, keyed('0.27.1', registry['0.27.1']));
		});

		it('stays as it is when the hash is not the one the registry has for that version', () => {
			const source = JSON.stringify({ name: '@nldd/design-system', version: '0.16.0', integrity: 'sha384-of-one-file' }, null, 2);
			const result = raisePins('pinned.json', source, '0.27.1', dist);
			assert.equal(result.source, source);
			assert.equal(result.left.length, 1);
		});

		it('takes the address next to it along when its hash went along', () => {
			const record = (version, { integrity }) => JSON.stringify({ '@nldd/design-system': { version, resolved: `https://registry.npmjs.org/@nldd/design-system/-/design-system-${version}.tgz`, integrity } }, null, 2);
			assert.equal(raisePins('pinned.json', record('0.16.0', registry['0.16.0']), '0.27.1', dist).source, record('0.27.1', registry['0.27.1']));
		});

		it('stays as it is with a hash deeper in it, or one with a colon', () => {
			for (const held of [{ files: { 'dist/index.js': 'sha384-of-one-file' } }, { checksum: 'sha256:abcdef' }]) {
				const source = JSON.stringify({ name: '@nldd/design-system', version: '0.16.0', ...held }, null, 2);
				const result = raisePins('pinned.json', source, '0.27.1', dist);
				assert.equal(result.source, source);
				assert.deepEqual(result.left.map(({ reason }) => reason), ['other-hash']);
			}
		});

		it('stays as it is when the registry does not answer', () => {
			const source = JSON.stringify({ name: '@nldd/design-system', version: '0.16.0', integrity: 'sha512-AAAA' }, null, 2);
			assert.equal(raisePins('pinned.json', source, '0.27.1').source, source);
		});
	});

	it('leaves a version in a JSON file that is not a record of the package', () => {
		const source = JSON.stringify({ name: 'my-app', version: '0.16.0', uses: '@nldd/design-system' });
		assert.equal(raisePins('app.json', source, '0.27.1').source, source);
	});

	it('finds the lockfile above a manifest, and the command that rewrites only that', () => {
		const root = project({ 'package-lock.json': '{}', 'apps/web/package.json': '{}' });
		const lock = lockfileCommand(join(root, 'apps/web'), root);
		assert.equal(lock.directory, root);
		assert.deepEqual(lock.command, ['npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund']]);
		assert.equal(lockfileCommand(join(project({ 'package.json': '{}' })), '/'), undefined);
	});

	it('takes the package manager at the version the project names, or at the one that wrote its lockfile', () => {
		const wanted = (name, files) => packageOf(name, project(files));
		const manifest = (fields) => ({ 'package.json': JSON.stringify(fields) });
		assert.equal(wanted('pnpm', manifest({ packageManager: 'pnpm@9.15.0+sha512.abc' })), 'pnpm@9.15.0');
		assert.equal(wanted('pnpm', manifest({ devEngines: { packageManager: { name: 'pnpm', version: '^10.2.0' } } })), 'pnpm@^10.2.0');
		assert.equal(wanted('pnpm', manifest({ devEngines: { packageManager: { name: 'pnpm', version: 'file:../elders' } } })), 'pnpm@latest');
		assert.equal(wanted('pnpm', { ...manifest({ packageManager: 'yarn@4.9.1' }), 'pnpm-lock.yaml': "lockfileVersion: '6.0'\n" }), 'pnpm@8');
		assert.equal(wanted('pnpm', { 'pnpm-lock.yaml': "lockfileVersion: '9.0'\n" }), 'pnpm@latest');
		const overrides = { pnpm: { overrides: { 'is-number': '7.0.0' } } };
		assert.equal(wanted('pnpm', { ...manifest(overrides), 'pnpm-lock.yaml': "lockfileVersion: '9.0'\n" }), 'pnpm@10', 'the last that reads the settings in package.json');
		assert.equal(wanted('pnpm', { ...manifest({ ...overrides, packageManager: 'pnpm@12.29.0' }), 'pnpm-lock.yaml': "lockfileVersion: '9.0'\n" }), 'pnpm@12.29.0');
		assert.equal(wanted('yarn', { 'yarn.lock': '# yarn lockfile v1\n' }), 'yarn@1');
		assert.equal(wanted('yarn', { 'yarn.lock': '__metadata:\n  version: 6\n' }), '@yarnpkg/cli-dist@3');
		assert.equal(wanted('yarn', { 'yarn.lock': '__metadata:\n  version: 8\n' }), '@yarnpkg/cli-dist@4');
		assert.equal(wanted('yarn', { ...manifest({ packageManager: 'yarn@4.9.1' }), '.yarnrc.yml': '' }), '@yarnpkg/cli-dist@4.9.1');
		assert.equal(wanted('bun', { 'bun.lock': '{}' }), 'bun@latest');
	});

	it('gets a package manager from npm that is not there, and Yarn 2 and up where only Yarn 1 is', { skip: process.platform === 'win32' && 'the stand-ins are shell scripts' }, () => {
		const bin = project({});
		const script = (name, text) => writeFileSync(join(bin, name), `#!/bin/sh\n${text}\n`, { mode: 0o755 });
		// npm install --prefix <home> … <package>: puts a program there that says which package it is of.
		script('npm', 'for last; do :; done; mkdir -p "$3/node_modules/.bin"; for name in pnpm yarn; do printf \'#!/bin/sh\\necho "%s $*"\\n\' "$last" > "$3/node_modules/.bin/$name"; chmod +x "$3/node_modules/.bin/$name"; done');
		script('yarn', 'if [ "$1" = --version ]; then echo 1.22.22; else echo "the yarn that was there $*"; fi');
		for (const name of ['mkdir', 'chmod']) script(name, `PATH=/usr/bin:/bin exec ${name} "$@"`);
		const path = process.env.PATH;
		process.env.PATH = bin;
		try {
			const output = (command, files) => runQuietly(command, ['install'], project(files)).output?.trim();
			assert.equal(output('pnpm', { 'package.json': '{"packageManager":"pnpm@9.15.0"}' }), 'pnpm@9.15.0 install');
			assert.equal(output('yarn', { 'yarn.lock': '# yarn lockfile v1\n' }), 'the yarn that was there install');
			assert.equal(output('yarn', { 'yarn.lock': '__metadata:\n  version: 8\n' }), '@yarnpkg/cli-dist@4 install');
		} finally {
			process.env.PATH = path;
		}
	});

	it('finds a shrinkwrap, and the lockfile of the workspace above the project', () => {
		const shrunk = project({ 'npm-shrinkwrap.json': '{}', 'package-lock.json': '{}' });
		assert.equal(lockfileCommand(shrunk, shrunk).lockfile, 'npm-shrinkwrap.json');
		const lock = JSON.stringify({ packages: { 'node_modules/@nldd/design-system': { version: '0.13.2' } } });
		const root = project({ '.git/HEAD': '', 'package-lock.json': lock, 'packages/app/package.json': '{}' });
		const app = join(root, 'packages/app');
		assert.equal(lockfileCommand(app, app).directory, root);
		writeFileSync(join(root, 'package-lock.json'), '{}');
		assert.equal(lockfileCommand(app, app), undefined, 'a lockfile without the package is of something else');
		const loose = project({ 'package-lock.json': lock, 'app/package.json': '{}' });
		assert.equal(lockfileCommand(join(loose, 'app'), join(loose, 'app')), undefined, 'outside a repository nothing says they belong together');
	});
});

describe('the breaking changes on the way', () => {
	const breaking = {
		'0.13.0': ['Before the project started'],
		'0.14.0': ['`size` on `nldd-title` takes a name', '`nldd-kanban` has a new slot'],
		'0.15.0': ['`nldd-text` takes its text in a `<p>`'],
		'0.16.0': ['After the target'],
	};

	it('keeps those after the version a project has, up to the target, that name a component it uses', () => {
		const { total, touching } = breakingFor(breaking, { from: '0.13.0', target: '0.15.0', used: new Set(['nldd-title', 'nldd-text']) });
		assert.equal(total, 3);
		assert.deepEqual(touching.map(({ version, uses }) => [version, uses]), [['0.14.0', ['nldd-title']], ['0.15.0', ['nldd-text']]]);
	});

	it('does not take a longer tag for a shorter one', () => {
		assert.deepEqual(breakingFor(breaking, { from: '0.13.0', target: '0.15.0', used: new Set(['nldd-title-cell']) }).touching, []);
	});

	it('keeps one that names no component, unless a rule finds it', () => {
		const names = reportedNames({ rules: [], removedTokens: { '--semantics-oud': {} } });
		const entries = ['**`@nldd/design-system/styles/variables` is now `@nldd/design-system/styles/theme-base`.** No rule: an import', '`--semantics-oud` is gone', '`nldd-kanban` has a new slot. No rule: a script'];
		const changes = breakingFor({ '0.14.0': entries }, { from: '0.13.0', target: '0.14.0', used: new Set(['nldd-title']), names });
		assert.deepEqual(changes.touching.map(({ text, uses, open }) => [text, uses, open]), [[entries[0], [], true]]);
		assert.deepEqual(withRead(changes, '0.14.0').touching.map(({ open }) => open), [false]);
	});

	it('leaves to a person what no rule finds, until someone went through that version', () => {
		const names = reportedNames({ rules: [{ id: 'title-size-renamed', aliases: ['title-size'] }], removedTokens: { '--semantics-oud': {} } });
		const entries = ['`nldd-title` has another size: `title-size-renamed`', '`nldd-title`, under the old name `title-size`', '`--semantics-oud` is gone from `nldd-title`', '`nldd-title` is taller', '`nldd-title`: `title-size-renamed` finds the attribute. No rule: a script that sets it'];
		const changes = breakingFor({ '0.14.0': entries, '0.15.0': ['`nldd-title` is lower'] }, { from: '0.13.0', target: '0.15.0', used: new Set(['nldd-title']), names });
		assert.deepEqual(changes.touching.map(({ open }) => open), [false, false, false, true, true, true]);
		assert.deepEqual(withRead(changes, '0.14.0').touching.map(({ open }) => open), [false, false, false, false, false, true]);
	});
});

describe('nldd upgrade', () => {
	const files = {
		'package.json': JSON.stringify({ dependencies: { '@nldd/design-system': '^0.20.0' } }, null, 2),
		'package-lock.json': '{}',
		'page.html': '<nldd-title size="2" heading-level="2" text="Aanvraag A-1042"></nldd-title>\n<nldd-title color="inherit" heading-level="2" text="Dossier D-318"></nldd-title>\n',
		'docs/index.md': '# Start\n\n<nldd-title size="4" heading-level="2" text="Mijn Dienst"></nldd-title>\n',
		'render.py': 'def title(level):\n    return f\'<nldd-title size="6" heading-level="{level}" text="Dakisolatie"></nldd-title>\'\n',
	};
	const upgrade = (root, options = {}) => {
		const ran = [];
		const run = (command, args) => {
			ran.push([command, ...args].join(' '));
			return { ok: true, output: '' };
		};
		return upgradeProject(DATA, { root, target: '0.27.1', breaking: { '0.22.0': ['`size` on `nldd-title` takes `display-1` to `display-6`: `title-size-renamed`'] }, config: {}, severities, run, ...options }).then((result) => ({ result, ran }));
	};

	it('does not write through a link: what it points at is raised where it stands, or is not of this project', async () => {
		const pin = 'npx @nldd/design-system@0.20.0 lint\n';
		const outside = project({ 'pins.sh': pin });
		const root = project({ ...files, 'own.sh': pin });
		symlinkSync(join(outside, 'pins.sh'), join(root, 'pins.sh'));
		await upgrade(root);
		assert.notEqual(read(root, 'own.sh'), pin);
		assert.equal(read(outside, 'pins.sh'), pin);
	});

	it('raises the version, rewrites the lockfile and applies every fix, in each kind of file', async () => {
		const root = project(files);
		const { result, ran } = await upgrade(root);
		assert.equal(result.from, '0.20.0');
		assert.equal(result.to, '0.27.1');
		assert.match(read(root, 'package.json'), /"\^0\.27\.1"/);
		assert.deepEqual(ran, ['npm install --package-lock-only --ignore-scripts --no-audit --no-fund']);
		assert.match(read(root, 'page.html'), /size="display-2"/);
		assert.match(read(root, 'docs/index.md'), /size="display-4"/);
		assert.match(read(root, 'render.py'), /size="display-6" heading-level="\{level\}"/);
		assert.equal(result.fixed.total, 3);
		assert.deepEqual(result.fixed.byRule, { 'title-size-renamed': 3 });
	});

	it('leaves a file that is not UTF-8, and one a build wrote, and says so', async () => {
		const root = project({ ...files, 'dist/index.html': '<script src="https://cdn.example/@nldd/design-system@0.20.0/a.js"></script>\n' });
		const latin = Buffer.from('<p>Café</p><script src="https://cdn.example/@nldd/design-system@0.20.0/a.js"></script>\n', 'latin1');
		writeFileSync(join(root, 'oud.html'), latin);
		// A scan without git leaves `dist` out; one that is committed is read.
		execFileSync('git', ['init', '--quiet'], { cwd: root });
		const { result } = await upgrade(root);
		assert.deepEqual(readFileSync(join(root, 'oud.html')), latin);
		assert.match(read(root, 'dist/index.html'), /@0\.20\.0/);
		assert.deepEqual(result.notRaised.map(({ file, reason }) => [file, reason]).sort(), [['dist/index.html', 'built'], ['oud.html', 'not-utf8']]);
		const report = formatReport(result);
		assert.match(report, /`oud\.html:1`: `0\.20\.0` is niet aangepast, want het bestand is geen UTF-8/);
		assert.match(report, /`dist\/index\.html:1`: `0\.20\.0` is niet aangepast, want dit bestand komt uit een build/);
	});

	it('writes what the project named itself as code, whatever is in it', async () => {
		const { result } = await upgrade(project({ ...files, 'page.html': '<nldd-icon name="a` <img src=x>"></nldd-icon>\n<nldd-title size="2" heading-level="2" text="x" bestaat`niet="x"></nldd-title>\n' }));
		const report = formatReport(result);
		assert.match(report, /There is no icon named `a <img src=x>`\./);
		const rendered = { pages: 1, failed: [{ url: 'http://localhost/?q=`*a*', error: 'did not load completely, without /a_`b`_c.js' }], landed: [], bare: ['http://localhost/[a](b)'], left: 0, work: [], standing: [] };
		assert.match(formatReport({ ...result, rendered }), /gelezen: `http:\/\/localhost\/\?q=\*a\*` \(`did not load completely, without \/a_b_c\.js`\)[^]*beoordeeld: `http:\/\/localhost\/\[a\]\(b\)`/);
		for (const line of report.split('\n')) assert.equal((line.match(/`/g) ?? []).length % 2, 0, line);
	});

	it('is not ready while a version has to be raised by hand', async () => {
		const { result } = await upgrade(project({ ...files, 'page.html': '' }), { breaking: {} });
		assert.match(formatReport(result), /Klaar om te mergen/);
		const held = (...reasons) => formatReport({ ...result, notRaised: reasons.map((reason, line) => ({ file: 'a.html', line, text: '0.20.0', reason })) });
		for (const reason of ['not-utf8', 'file-hash', 'other-hash', 'record-stays', 'ambiguous', 'built']) {
			assert.doesNotMatch(held(reason), /Klaar om te mergen/, reason);
			assert.match(held(reason), /^# [^\n]*\n\n- \*\*1 versie is niet opgehoogd\.\*\*/, reason);
		}
		assert.match(held('range'), /Klaar om te mergen/, 'a range such as workspace:* is what the project chose');
	});

	it('says why a package manager stopped, and not where its log is', () => {
		const npm = 'npm error code ERESOLVE\nnpm error ERESOLVE unable to resolve dependency tree\nnpm error\nnpm error A complete log of this run can be found in: /home/runner/.npm/_logs/2026-debug-0.log\n';
		assert.equal(causeIn(npm), 'ERESOLVE unable to resolve dependency tree');
		assert.equal(causeIn(npm.replaceAll('npm error', 'npm ERR!')), 'ERESOLVE unable to resolve dependency tree');
		assert.equal(causeIn(' ERR_PNPM_NO_MATCHING_VERSION  No matching version found for x@9\n\nThis error happened while installing\n'), 'ERR_PNPM_NO_MATCHING_VERSION  No matching version found for x@9');
		assert.equal(causeIn('spawn pnpm ENOENT'), 'spawn pnpm ENOENT');
		assert.equal(causeIn('npm warn deprecated x@1: throws an error on Node 24\nwarning y@2: no error handling\nnpm error No matching version found\n'), 'No matching version found');
		assert.equal(causeIn('➤ YN0000: ┌ Resolution step\n➤ YN0016: │ @nldd/design-system@npm:0.35.1: All versions satisfying "0.35.1" are quarantined\n➤ YN0000: └ Completed\n➤ YN0000: · Failed with errors in 0s 19ms\n'), '@nldd/design-system@npm:0.35.1: All versions satisfying "0.35.1" are quarantined');
	});

	/** A project on a range, with a lockfile that holds a version, and a package manager that writes `writes` in it. */
	const locked = (version) => JSON.stringify({ packages: { 'node_modules/@nldd/design-system': { version } } }, null, 2);
	const onRange = (range, version, more = {}) => project({ 'package.json': JSON.stringify({ dependencies: { '@nldd/design-system': range } }), ...(version && { 'package-lock.json': locked(version) }), ...more });
	const writing = (writes) => (command, args, directory) => {
		if (command !== 'npm' || args[0] !== 'install') return { ok: true, output: '' };
		if (writes instanceof Error) return { ok: false, error: writes.message };
		if (writes) writeFileSync(join(directory, 'package-lock.json'), locked(writes));
		return { ok: true, output: '' };
	};

	it('does not say a project is there already where no version of it says so', async () => {
		for (const range of ['^0.20', '0.20.x']) {
			const { result } = await upgrade(onRange(range, '0.20.4', { 'page.html': files['page.html'] }), { run: writing() });
			const report = formatReport(result);
			assert.equal(result.from, '0.20.0', range);
			assert.match(report, /1 versie is niet opgehoogd/, range);
			assert.match(report, /`size` on `nldd-title` takes/, 'with the breaking changes on the way');
			assert.doesNotMatch(report, /stond al op|niet gevonden|Klaar om te mergen/, range);
			assert.doesNotMatch(formatSummary(result), /already/, range);
		}
		const { result: latest } = await upgrade(onRange('latest', '0.20.4'), { run: writing() });
		assert.equal(latest.from, '0.20.4', 'the lockfile says what latest was');
		assert.match(formatReport(latest), /\*\*staat nog op 0\.20\.4\*\*, want de afhankelijkheid laat die ook toe\. Draai `npm update @nldd\/design-system`/);
		assert.doesNotMatch(formatReport(latest), /stond al op|Klaar om te mergen/);
		const { result: unknown } = await upgrade(onRange('latest'));
		assert.match(formatReport(unknown), /Welke versie het project heeft, is niet gevonden/);
		assert.match(formatSummary(unknown), /no version of @nldd\/design-system found/);
		const { result: there } = await upgrade(onRange('^0.27.1', '0.27.1'));
		assert.match(formatReport(there), /Het project stond al op 0\.27\.1/);
		const { result: newer } = await upgrade(onRange('^0.30.0', '0.30.0'));
		assert.match(formatReport(newer), /op een nieuwere versie dan 0\.27\.1/);
	});

	it('is not ready while one package of a workspace stays on a range that does not allow the version', async () => {
		const { result } = await upgrade(onRange('^0.20.0', undefined, { 'packages/b/package.json': JSON.stringify({ dependencies: { '@nldd/design-system': '0.12.x' } }) }), { breaking: {} });
		assert.doesNotMatch(formatReport(result), /Klaar om te mergen/);
		assert.match(formatReport(result), /`packages\/b\/package\.json:1`: `0\.12\.x` is niet aangepast/);
	});

	it('writes a lockfile that an earlier run left behind', async () => {
		const root = onRange('^0.20.0', '0.20.0');
		const { result: first } = await upgrade(root, { install: 'none' });
		assert.deepEqual(first.lockfiles.map(({ ok }) => ok), [false]);
		const { result: failing } = await upgrade(root, { run: writing(new Error('ERESOLVE')) });
		assert.deepEqual(failing.lockfiles.map(({ ok, error }) => [ok, error]), [[false, 'ERESOLVE']]);
		assert.doesNotMatch(formatReport(failing), /Klaar om te mergen/);
		const { result: second } = await upgrade(root, { run: writing('0.27.1') });
		assert.deepEqual(second.lockfiles.map(({ ok }) => ok), [true]);
		const { result: third } = await upgrade(root, { run: writing(new Error('niet nodig')) });
		assert.deepEqual(third.lockfiles, []);
	});

	it('looks again at the versions and the lockfiles after the list was worked', async () => {
		const root = onRange('^0.20.0', '0.20.0', { 'pins.sh': 'npx @nldd/design-system@0.20.0 lint\n' });
		const { result: since } = await upgrade(root, { install: 'none', breaking: {} });
		assert.doesNotMatch(formatReport(since), /Klaar om te mergen/);
		writeFileSync(join(root, 'package-lock.json'), locked('0.27.1'));
		const { result: done } = await upgrade(root, { since, breaking: {} });
		assert.deepEqual(done.lockfiles.map(({ ok }) => ok), [true]);
		assert.match(formatReport(done), /Klaar om te mergen/);
		writeFileSync(join(root, 'package-lock.json'), locked('0.20.0'));
		writeFileSync(join(root, 'pins.sh'), 'npx @nldd/design-system@0.20.0 lint\n');
		const { result: back } = await upgrade(root, { since: done, breaking: {} });
		assert.deepEqual([back.lockfiles.map(({ ok }) => ok), back.notRaised.map(({ reason }) => reason)], [[false], ['later']]);
		assert.doesNotMatch(formatReport(back), /Klaar om te mergen/);
		assert.match(read(root, 'pins.sh'), /0\.20\.0/, 'and writes nothing');
	});

	it('installs with full where nothing had to be raised too, and says when that failed', async () => {
		const ran = [];
		const root = onRange('^0.27.1', '0.27.1');
		await upgrade(root, { install: 'full', run: (command, args) => (ran.push([command, args[0]].join(' ')), { ok: true, output: '' }) });
		assert.deepEqual(ran, ['npm install']);
		const { result } = await upgrade(root, { install: 'full', from: '0.20.0', breaking: {}, run: writing(new Error('ENOTFOUND')) });
		assert.match(formatReport(result), /De afhankelijkheden konden niet geïnstalleerd worden/);
		assert.doesNotMatch(formatReport(result), /Klaar om te mergen/);
	});

	it('leaves the lockfile of a project that is there already as it was, whatever an install rewrites in it', async () => {
		const root = onRange('^0.27.1', '0.27.1');
		const before = read(root, 'package-lock.json');
		const install = (output) => (command, args, directory) => {
			if (command === 'npm' && args[0] === 'install') writeFileSync(join(directory, 'package-lock.json'), before.replace('{', '{ "version": "1.1.0",'));
			return output;
		};
		const { result } = await upgrade(root, { install: 'full', run: install({ ok: true, output: '' }) });
		assert.equal(read(root, 'package-lock.json'), before);
		assert.deepEqual(result.lockfiles, []);
		await upgrade(root, { install: 'full', run: install({ ok: false, error: 'ENOTFOUND' }) });
		assert.equal(read(root, 'package-lock.json'), before, 'also when it failed halfway');
	});

	it('keeps the lockfile an install wrote where it was behind on the range in the manifest', async () => {
		const lockfiles = {
			'pnpm-lock.yaml': (range) => `importers:\n\n  .:\n    dependencies:\n      '@nldd/design-system':\n        specifier: ${range}\n        version: 0.27.1\n\npackages:\n\n  '@nldd/design-system@0.27.1':\n    resolution: {}\n`,
			'yarn.lock': (range) => `"@nldd/design-system@npm:${range}":\n  version: 0.27.1\n`,
		};
		for (const [file, lock] of Object.entries(lockfiles)) {
			const root = project({ 'package.json': JSON.stringify({ dependencies: { '@nldd/design-system': '^0.27.1' } }), [file]: lock('^0.27.0') });
			const { result } = await upgrade(root, { install: 'full', run: (command, args, directory) => {
				if (args[0] === 'install') writeFileSync(join(directory, file), lock('^0.27.1'));
				return { ok: true, output: '' };
			} });
			assert.equal(read(root, file), lock('^0.27.1'), file);
			assert.deepEqual(result.lockfiles.map(({ ok }) => ok), [true], file);
		}
	});

	it('leaves node_modules alone where git does not ignore it', async () => {
		const root = project({ ...files, 'node_modules/x/a.md': 'npx @nldd/design-system@0.20.0 lint\n' });
		execFileSync('git', ['init', '--quiet'], { cwd: root });
		await upgrade(root);
		assert.match(read(root, 'node_modules/x/a.md'), /0\.20\.0/);
	});

	it('is not ready while the app imports a path that is gone', async () => {
		const root = project({ ...files, 'page.html': '', 'register.ts': "import '@nldd/design-system/page';\nimport '@nldd/design-system/split-view-pane';\n" });
		const { result } = await upgrade(root, { breaking: {} });
		assert.match(formatReport(result), /### `package-path-not-found` \(1\)[^]*`register\.ts:2`[^\n]*split-view-pane/);
		const { result: again } = await upgrade(root, { since: result, breaking: {}, read: '0.27.1' });
		assert.doesNotMatch(formatReport(again), /Klaar om te mergen/);
		writeFileSync(join(root, 'register.ts'), "import '@nldd/design-system/page';\n");
		const { result: solved } = await upgrade(root, { since: result, breaking: {} });
		assert.match(formatReport(solved), /Klaar om te mergen/);
	});

	it('says an address with a hash still loads the old version, and what that means for the fixes', async () => {
		const { result } = await upgrade(project({ 'index.html': `<script src="https://cdn.example/@nldd/design-system@0.20.0/a.js" integrity="sha384-${'a'.repeat(64)}"></script>\n${files['page.html']}` }));
		assert.equal(result.from, '0.20.0');
		const report = formatReport(result);
		assert.match(report, /1 versie is niet opgehoogd\.\*\* Dat moet met de hand, en voor het mergen: de aangepaste markup is voor 0\.27\.1/);
		assert.match(report, /`size` on `nldd-title`/);
		assert.doesNotMatch(report, /niet gevonden/);
		assert.match(formatSummary(result), /^stays at 0\.20\.0, not raised to 0\.27\.1/);
	});

	it('does not take the word of the first run for a lockfile in conflict, or for a package that is gone', async () => {
		const root = onRange('^0.20.0', '0.20.0');
		const { result: since } = await upgrade(root, { run: writing('0.27.1'), breaking: {} });
		assert.match(formatReport(since), /Klaar om te mergen/);
		writeFileSync(join(root, 'package-lock.json'), `<<<<<<< HEAD\n${locked('0.27.1')}\n=======\n${locked('0.27.1')}\n>>>>>>> main\n`);
		assert.match(formatReport((await upgrade(root, { since, breaking: {} })).result), /1 lockfile is niet bijgewerkt/);
		writeFileSync(join(root, 'package-lock.json'), locked('0.27.1'));
		writeFileSync(join(root, 'package.json'), '{}');
		const gone = formatReport((await upgrade(root, { since, breaking: {} })).result);
		assert.match(gone, /Geen `package\.json` noemt `@nldd\/design-system` nog/);
		assert.doesNotMatch(gone, /Klaar om te mergen/);
	});

	it('is not ready where a file did not parse', async () => {
		const { result } = await upgrade(project({ ...files, 'page.html': '', 'kapot.tsx': 'export const A = () => <nldd-card><nldd-title size="2"></nldd-card>;\n' }), { breaking: {} });
		assert.deepEqual(result.unread, ['kapot.tsx']);
		assert.doesNotMatch(formatReport(result), /Klaar om te mergen/);
	});

	it('is not ready where a page of the running app was not read', async () => {
		const { result } = await upgrade(project({ ...files, 'page.html': '' }), { breaking: {} });
		const with_ = (session) => formatReport(withRendered(DATA, result, { results: [], pages: 1, failed: [], landed: [], left: 0, ...session }, '/x'));
		assert.match(with_({}), /Klaar om te mergen/);
		const failed = with_({ failed: [{ url: 'http://localhost/weg', error: 'HTTP 404' }] });
		assert.match(failed, /1 pagina is niet gelezen in de draaiende app/);
		assert.match(failed, /`http:\/\/localhost\/weg` \(`HTTP 404`\)/);
		assert.doesNotMatch(failed, /Klaar om te mergen/);
		assert.doesNotMatch(with_({ left: 3 }), /Klaar om te mergen/);
		const login = with_({ landed: [{ url: 'http://localhost/', end: 'http://localhost/login' }] });
		assert.match(login, /`http:\/\/localhost\/` leidde naar `http:\/\/localhost\/login`/);
		assert.doesNotMatch(login, /Klaar om te mergen/);
		assert.doesNotMatch(with_({ bare: ['http://localhost/'] }), /Klaar om te mergen|Niets wat/);
	});

	it('names the lockfile of the workspace above, and leaves it', async () => {
		const top = project({ '.git/HEAD': '', 'package-lock.json': '{ "node_modules/@nldd/design-system": {} }', 'packages/app/package.json': files['package.json'] });
		const { result, ran } = await upgrade(join(top, 'packages/app'));
		assert.deepEqual(ran, []);
		assert.deepEqual(result.lockfiles.map(({ file, ok }) => [file, ok]), [['../../package-lock.json', false]]);
		const report = formatReport(result);
		assert.match(report, /`\.\.\/\.\.\/package-lock\.json`: \*\*niet bijgewerkt\*\*\. Draai `cd \.\.\/\.\. && npm install/);
		assert.doesNotMatch(report, /Klaar om te mergen/);
	});

	it('lists what is left with its place, and changes nothing there', async () => {
		const root = project(files);
		const { result } = await upgrade(root);
		assert.deepEqual(result.work.map(({ rule, places }) => [rule, places]), [['title-color-no-effect', [{ file: 'page.html', line: 2, tag: 'nldd-title' }]]]);
		assert.match(read(root, 'page.html'), /color="inherit"/);
		assert.deepEqual(result.breaking.touching.map(({ version }) => version), ['0.22.0']);
	});

	it('finds a breaking change by the tag the project had, also after a fix or an earlier run renamed it', async () => {
		const breaking = { '0.33.0': ['`toggleHighlight()` on `nldd-text-editor` is now `toggleTextHighlight()`. No rule: the linter reads markup'] };
		const old = { ...files, 'package.json': files['package.json'].replace('0.20.0', '0.32.0'), 'page.html': '<nldd-text-editor accessible-label="Notitie"></nldd-text-editor>\n<script>editor.toggleHighlight();</script>\n' };
		const root = project(old);
		const { result } = await upgrade(root, { target: '0.34.0', breaking });
		assert.match(read(root, 'page.html'), /<nldd-rich-text-editor/);
		assert.equal(result.breaking.touching.length, 1);
		assert.match(formatReport(result), /- \*\*1 brekende wijziging kan de linter niet vinden\.\*\*[^]*- \[ \] `toggleHighlight/);
		assert.doesNotMatch(formatReport(result), /Klaar om te mergen/);
		const { result: worked } = await upgrade(root, { target: '0.34.0', breaking, since: result, read: '0.34.0' });
		assert.match(formatReport(worked), /Klaar om te mergen[^]*Brekende wijzigingen die jullie kunnen raken \(1\)/);
		// The next run starts from the renamed tag.
		assert.equal((await upgrade(root, { target: '0.34.0', breaking, from: '0.32.0' })).result.breaking.touching.length, 0);
		assert.equal((await upgrade(root, { target: '0.34.0', breaking, from: '0.32.0', before: project(old) })).result.breaking.touching.length, 1);
	});

	it('says what the whole pull request did, also in a run that finds it done', async () => {
		const old = { ...files, 'package.json': files['package.json'].replace('0.20.0', '0.32.0'), 'page.html': '<nldd-text-editor accessible-label="Notitie"></nldd-text-editor>\n', 'main.js': "import '@nldd/design-system/text-editor';\nconst tag = 'nldd-' + 'x';\ndocument.querySelector('nldd-text-editor');\n" };
		const root = project(old);
		const options = { target: '0.34.0', breaking: {}, from: '0.32.0' };
		const { result: first } = await upgrade(root, options);
		assert.ok(first.fixed.inFiles.some(({ file, references }) => file === 'main.js' && references), 'a script with a renamed tag is a changed file too');
		writeFileSync(join(root, 'package-lock.json'), '{ "node_modules/@nldd/design-system": {\n "version": "0.34.0" } }');
		const { result: bare } = await upgrade(root, options);
		assert.equal(bare.fixed.total, 0);
		const { result: done } = await upgrade(project(old), options);
		const { result: again } = await upgrade(root, { ...options, done });
		assert.deepEqual([again.pinned, again.fixed.byRule, again.fixed.inFiles], [first.pinned, first.fixed.byRule, first.fixed.inFiles]);
		assert.deepEqual(again.lockfiles.map(({ file, ok }) => [file, ok]), [['package-lock.json', true]]);
		const okWith = async (lock) => {
			writeFileSync(join(root, 'package-lock.json'), lock);
			return (await upgrade(root, { ...options, done })).result.lockfiles[0].ok;
		};
		const npm = (own, range) => JSON.stringify({ packages: { '': { dependencies: { '@nldd/design-system': range } }, 'node_modules/@nldd/design-system': { version: own }, 'node_modules/ander': { version: '0.34.0' } } }, null, 2);
		assert.equal(await okWith(npm('0.32.0', '^0.34.0')), false, 'another package at that version says nothing, nor does the range');
		assert.equal(await okWith(npm('0.34.0', '^0.34.0')), true);
		for (const raised of ["  '@nldd/design-system@0.34.0':\n    resolution: x\n", '"@nldd/design-system@^0.34.0":\n  version "0.34.0"\n', '"@nldd/design-system@npm:^0.34.0":\n  version: 0.34.0\n', '"@nldd/design-system": ["@nldd/design-system@0.34.0", ""]']) {
			assert.equal(await okWith(raised), true, raised);
			assert.equal(await okWith(raised.replaceAll('0.34.0', '0.34.01')), false, raised);
		}
	});

	it('leaves a change of the types out for a project without TypeScript', async () => {
		const breaking = { '0.22.0': ['**The TypeScript names of `nldd-title` changed**: search for `TitleSize`'] };
		assert.equal((await upgrade(project(files), { breaking })).result.breaking.touching.length, 0);
		assert.equal((await upgrade(project({ ...files, 'app.ts': 'export {};\n' }), { breaking })).result.breaking.touching.length, 1);
	});

	it('gives the report in pieces that together are the report', async () => {
		const { result } = await upgrade(project({ ...files, 'page.html': '' }));
		for (const one of [result, { ...result, breaking: { total: 0, touching: [] } }, { ...result, notes: '- Een keuze.' }]) {
			const report = formatReport(one);
			const { title, ready, attention, background } = piecesOf(one, splitReport(report)[0]);
			assert.equal([ready, title, attention, background].filter(Boolean).every((piece) => report.includes(piece)), true);
			assert.equal(Boolean(ready), /Klaar om te mergen/.test(report));
			assert.doesNotMatch(attention, /Klaar om te mergen|## Achtergrond/);
			assert.match(background, /^## Achtergrond\n/);
		}
	});

	it('keeps apart what a rule the project had already finds', async () => {
		const page = '<nldd-title text="Aanvraag A-1042"></nldd-title>\n';
		const since = (after) => ({ ...DATA, rules: DATA.rules.map((rule) => (rule.id === 'title-needs-heading-level' ? { ...rule, after } : rule)) });
		const upgraded = async (after) => (await upgradeProject(since(after), { root: project({ ...files, 'page.html': page }), target: '0.27.1', breaking: {}, config: {}, severities, run: () => ({ ok: true, output: '' }) }));
		const had = await upgraded('0.16.0');
		assert.deepEqual([had.work.length, had.standing.map(({ rule }) => rule)], [0, ['title-needs-heading-level']]);
		const brought = await upgraded('0.22.0');
		assert.deepEqual([brought.work.map(({ rule }) => rule), brought.standing.length], [['title-needs-heading-level'], 0]);
		assert.match(formatReport(had), /<summary>Stond er al \(1\)<\/summary>\n\nWaarschuwingen van regels die er in 0\.20\.0 ook waren/);
	});

	it('reads the project again after the list was worked, and holds what is left against the first run', async () => {
		const root = project(files);
		const { result: first } = await upgrade(root);
		// Someone works the list: the attribute that has no effect goes.
		writeFileSync(join(root, 'page.html'), read(root, 'page.html').replace(' color="inherit"', ''));
		const { result, ran } = await upgrade(root, { since: JSON.parse(JSON.stringify(first)) });
		assert.deepEqual(ran, [], 'a second reading installs nothing');
		assert.deepEqual([result.from, result.pinned, result.fixed.total], ['0.20.0', first.pinned, 3], 'the version and the fixes are those of the first run');
		assert.deepEqual(result.work, []);
		assert.deepEqual(result.earlier.work, [{ rule: 'title-color-no-effect', places: 1 }]);
		const report = formatReport({ ...result, notes: '- De kleur volgt nu het vlak.\n' });
		assert.match(report, /- Daarna is de lijst afgewerkt:\n {2}- `title-color-no-effect`: van 1 naar 0/);
		assert.match(report, /## Keuzes\n\n- De kleur volgt nu het vlak\.\n\n## Achtergrond\n/);
		assert.doesNotMatch(report, /## Nog te doen|## De versie|Niets/, 'what has nothing to say is not there');
	});

	it('puts notes that bring a title and headings of their own under the heading of the report', async () => {
		const { result } = await upgrade(project(files));
		const report = formatReport({ ...result, notes: '# Keuzes bij de upgrade\n\n## Wat ik liet staan\n\n- De kleur.\n\n### In de zijbalk\n\n- Het kopje.\n' });
		assert.match(report, /\n## Keuzes\n\n### Wat ik liet staan\n\n- De kleur\.\n\n#### In de zijbalk\n/);
		assert.doesNotMatch(report, /Keuzes bij de upgrade/);
	});

	it('names an old tag in a second reading only where a line still does', async () => {
		const root = project(files);
		const { result: first } = await upgrade(root);
		writeFileSync(join(root, 'notes.css'), '/* nldd-task-board-column */\n/* nldd-kanban-column */\n');
		const since = { ...first, fixed: { ...first.fixed, stillNamed: ['notes.css:1', 'notes.css:2', 'gone.css:1'] } };
		const { result } = await upgrade(root, { since });
		assert.deepEqual(result.fixed.stillNamed, ['notes.css:1']);
	});

	it('changes nothing in a second reading, also where a fix could', async () => {
		const root = project(files);
		const { result: first } = await upgrade(root);
		writeFileSync(join(root, 'page.html'), '<nldd-title size="3" heading-level="2" text="Aanvraag A-1043"></nldd-title>\n');
		const { result } = await upgrade(root, { since: first });
		assert.match(read(root, 'page.html'), /size="3"/);
		assert.deepEqual(result.work.map(({ rule }) => rule), ['title-size-renamed']);
		assert.match(formatReport(result), /- `title-size-renamed`: nieuw, 1/);
		await assert.rejects(upgrade(root, { since: { ...first, to: '0.26.0' } }), /Run the same version/);
	});

	it('cuts a report too long for one pull request at a section, and leaves nothing out', () => {
		const section = (name, lines) => `## ${name}\n\n${Array.from({ length: lines }, (_, index) => `- [ ] \`src/${name}/${index}.tsx:1\` \`<nldd-text>\``).join('\n')}`;
		const text = `# Designsysteem van 0.20.0 naar 0.27.1\n\n${section('Eerste', 40)}\n\n${section('Tweede', 40)}\n\n${section('Derde', 400)}\n`;
		assert.deepEqual(splitReport(text), [text]);
		const parts = splitReport(text, 4000);
		assert.ok(parts.length > 2 && parts.every((part) => part.length <= 4000));
		assert.match(parts[0], /^# Designsysteem van 0\.20\.0 naar 0\.27\.1\n\n## Eerste[^]*Het verslag gaat verder in de reacties hieronder\.\n$/);
		assert.match(parts[1], /^# Designsysteem van 0\.20\.0 naar 0\.27\.1 \(deel 2 van \d+\)\n\n/);
		assert.doesNotMatch(parts.at(-1), /gaat verder/);
		const places = (value) => value.match(/- \[ \] `[^`]+`/g);
		assert.deepEqual(parts.flatMap(places), places(text));
	});

	it('comes from the version it is told, where a continued pull request has raised the pins before', async () => {
		const { result } = await upgrade(project({ ...files, 'package.json': JSON.stringify({ dependencies: { '@nldd/design-system': '^0.25.0' } }, null, 2) }), { from: '0.20.0' });
		assert.equal(result.from, '0.20.0');
		assert.deepEqual(result.pinned.map(({ from }) => from), ['0.25.0']);
		assert.match(formatReport(result), /^# Designsysteem van 0\.20\.0 naar 0\.27\.1/);
	});

	it('comes from the version the project installs, not from an old mention in a document', async () => {
		const { result } = await upgrade(project({ ...files, 'README.md': 'Sinds `npm i @nldd/design-system@0.14.0` gebruiken we het designsysteem.\n' }));
		assert.equal(result.from, '0.20.0');
	});

	it('puts an error the project made so itself under the work, and an old built-in warning apart', async () => {
		const page = '<nldd-title text="Aanvraag A-1042" heading-level="2"></nldd-title>\n';
		const config = { rules: { 'title-needs-heading-level': 'error' } };
		const suppressed = '<!-- nldd-lint-disable-next-line unknown-attribute -->\n<nldd-title text="Dossier D-318" heading-level="2" kleur="rood"></nldd-title>\n';
		const { result } = await upgrade(project({ ...files, 'page.html': page + suppressed, 'own.css': '.a { --_button-gap: 0; }\n' }), {
			config,
			severities: resolveSeverities(DATA, config.rules),
		});
		const rules = (list) => list.map(({ rule }) => rule);
		assert.ok(!rules(result.standing).includes('title-needs-heading-level'), 'an error of the project is work');
		// From 0.20.0: a built-in rule that came after it is brought, one from before it was there already.
		assert.ok(rules(result.work).includes('local-variable-no-override'));
		assert.deepEqual(rules(result.standing), ['suppression-needs-reason']);
	});

	it('says first what the reader has to do', async () => {
		const root = project(files);
		const { result } = await upgrade(root);
		assert.match(formatReport(result), /^# Designsysteem van 0\.20\.0 naar 0\.27\.1\n\n- \*\*1 plek vraagt om een keuze\.\*\* Die staat onder "Nog te doen"\.\n- 1 brekende wijziging kan jullie raken\. Hij staat onder "Achtergrond"\./);
		writeFileSync(join(root, 'page.html'), read(root, 'page.html').replace(' color="inherit"', ''));
		const { result: after } = await upgrade(root, { since: result });
		const moved = [{ version: '0.27.0', text: '**`styles/variables` is now `styles/theme-base`.** No rule: an import.', uses: [], byHand: true, open: true }];
		const report = formatReport({ ...after, breaking: { total: 1, touching: moved } });
		assert.match(report, /- \*\*1 brekende wijziging kan de linter niet vinden\.\*\*[^]*- \[ \] `styles\/variables` is now `styles\/theme-base`\n/);
		assert.doesNotMatch(report, /Klaar om te mergen/);
		assert.match(formatReport({ ...after, breaking: { total: 1, touching: moved.map((change) => ({ ...change, open: false })) } }), /Klaar om te mergen/);
		assert.match(formatReport({ ...after, breaking: { total: 0, touching: [] } }), /^# Designsysteem van 0\.20\.0 naar 0\.27\.1\n\n- \*\*Klaar om te mergen\*\*/);
	});

	it('does not call a project ready that was there already, because no one knows what it passed', async () => {
		const root = project(files);
		await upgrade(root);
		writeFileSync(join(root, 'page.html'), read(root, 'page.html').replace(' color="inherit"', ''));
		const { result } = await upgrade(root);
		assert.equal(result.from, undefined);
		assert.match(formatReport(result), /stond al op 0\.27\.1[^]*--from/);
		assert.doesNotMatch(formatReport(result), /Klaar om te mergen/);
		assert.equal(piecesOf(result, formatReport(result)).ready, null);
	});

	it('is not ready where a lockfile stayed behind or a line still names an old tag', async () => {
		const root = project({ ...files, 'page.html': '' });
		const { result } = await upgrade(root);
		assert.match(formatReport(result), /- \*\*Klaar om te mergen\*\*/);
		const behind = formatReport({ ...result, lockfiles: [{ file: 'package-lock.json', command: 'npm install', ok: false, error: 'geen netwerk' }] });
		assert.match(behind, /- \*\*1 lockfile is niet bijgewerkt\.\*\*[^]*## De versie\n\n- `package-lock\.json`: \*\*niet bijgewerkt\*\*\. Draai `npm install`\. De fout: `geen netwerk`/);
		const named = formatReport({ ...result, fixed: { ...result.fixed, stillNamed: ['notes.css:1'] } });
		assert.match(named, /## Nog te doen\n\n### Noemt nog een oude naam\n\n- \[ \] `notes\.css:1`/);
		for (const report of [behind, named]) assert.doesNotMatch(report, /Klaar om te mergen/);
	});

	it('lists the breaking changes per version, and names a component only where the text does not', async () => {
		const { result } = await upgrade(project(files));
		const touching = [
			{ version: '0.22.0', text: '**`nldd-title` takes its size from its level.**', uses: ['nldd-title', 'nldd-text'] },
			{ version: '0.22.0', text: '**Events have a plain name.**', uses: ['nldd-list'] },
			{ version: '0.23.0', text: '**`box` is now `tile`.**', uses: ['nldd-icon'] },
		];
		const report = formatReport({ ...result, breaking: { total: 9, touching } });
		assert.match(report, /\*\*\[0\.22\.0\]\([^)]*\)\*\*\n\n- `nldd-title` takes its size from its level\n- Events have a plain name \(`nldd-list`\)\n\n\*\*\[0\.23\.0\]/);
	});

	it('lists a workaround whose issue this release solved, and leaves one that waits or was not planned', async () => {
		const issues = {
			101: { state: 'closed', reason: 'completed', closedAt: '2026-11-01T00:00:00Z' },
			102: { state: 'open' },
			103: { state: 'closed', reason: 'not_planned', closedAt: '2026-11-01T00:00:00Z' },
			104: { state: 'closed', reason: 'completed', closedAt: '2026-12-24T00:00:00Z' },
			105: { state: 'closed', reason: 'duplicate', closedAt: '2026-11-01T00:00:00Z' },
		};
		const page = '<!-- nldd-lint-disable-next-line unknown-attribute -- https://github.com/NederlandseDigitaleDienst/design-system/issues/101, 0.20.0, it cannot yet -->\n<nldd-title heading-level="2" text="Aanvraag A-1042"></nldd-title>\n';
		const script = '// Remove once NLDD #102 is fixed.\nconst a = 1;\n// Reported as NederlandseDigitaleDienst/design-system#103 and design-system#104.\n// Until NLDD #105.\n';
		const run = (command, args) => ({ ok: true, output: args.includes('time') ? JSON.stringify({ '0.27.1': '2026-11-20T00:00:00Z' }) : '' });
		const result = await upgradeProject(DATA, { root: project({ ...files, 'page.html': page, 'static/side.js': script }), target: '0.27.1', breaking: {}, config: {}, severities, run, askIssue: async (number) => issues[number] });
		const byIssue = Object.fromEntries(result.workarounds.map(({ issue, status, file, line }) => [issue, [status, `${file}:${line}`]]));
		assert.deepEqual(byIssue, { 101: ['solved', 'page.html:1'], 102: ['open', 'static/side.js:1'], 103: ['open', 'static/side.js:3'], 104: ['open', 'static/side.js:3'], 105: ['open', 'static/side.js:4'] });
		const report = formatReport(result);
		assert.match(report, /- \*\*1 workaround kan weg:\*\*/);
		assert.match(report, /## Workarounds\n\n5 plekken verwijzen naar een issue van het designsysteem\.\n1 issue is opgelost in 0\.27\.1 of eerder[^\n]*\n\n- \[ \] `page\.html:1`: \[#101\]\(https:\/\/github\.com\/NederlandseDigitaleDienst\/design-system\/issues\/101\) is opgelost/);
	});

	it('does not say that a workaround may go when a choice names it and its file', async () => {
		const place = (file, issue, status = 'solved') => ({ file, line: 3, issue, status });
		const { result: upgraded } = await upgrade(project(files));
		const result = { ...upgraded, workarounds: [place('src/menu.vue', 101), place('src/lijst.vue', 101), place('src/kop.vue', 10)] };
		assert.match(formatReport(result), /\*\*3 workarounds kunnen weg:/);
		const report = formatReport({ ...result, notes: '- De workaround voor design-system#101 blijft in `src/menu.vue`:\n  het menu sluit anders niet.\n- In `kop.vue` en `lijst.vue` is een label veranderd.\n' });
		assert.match(report, /\*\*2 workarounds kunnen weg:/);
		assert.match(report, /- \[ \] `src\/lijst\.vue:3`/, 'the same issue in another file');
		assert.match(report, /- \[ \] `src\/kop\.vue:3`/, '#10 is not #101');
		assert.doesNotMatch(report, /- \[ \] `src\/menu\.vue/);
		assert.match(report, /Van 1 plek is het issue opgelost en staat de workaround er nog\. Waarom, staat onder "Keuzes": `src\/menu\.vue:3` \(\[#101\]/);
	});

	it('takes what GitHub said before, asks only the rest, and names the issues without an answer', async () => {
		const asked = [];
		const root = project({ ...files, 'static/side.js': '// NLDD #101, NLDD #102 and NLDD #103.\n' });
		const result = await upgradeProject(DATA, { root, target: '0.27.1', breaking: {}, config: {}, severities, run: () => ({ ok: true, output: '' }), issues: { 101: { state: 'closed', reason: 'completed', closedAt: '2026-11-01T00:00:00Z' }, 102: { state: 'open' } }, askIssue: async (number) => void asked.push(number) });
		assert.deepEqual(asked, [103]);
		assert.deepEqual(result.workarounds.map(({ status }) => status), ['solved', 'open', 'unknown']);
		assert.match(formatReport(result), /Van 1 plek kon de stand van het issue niet worden opgevraagd\. Kijk zelf of het is opgelost: \[#103\]\(/);
	});

	it('installs what the lockfile lists when asked to, so the types of the project can be read', async () => {
		const { ran } = await upgrade(project(files), { install: 'full' });
		assert.deepEqual(ran, ['npm install --ignore-scripts --no-audit --no-fund']);
	});

	it('leaves the lockfile alone when told to, and says it is not rewritten', async () => {
		const { result, ran } = await upgrade(project(files), { install: 'none' });
		assert.deepEqual(ran, []);
		assert.deepEqual([result.lockfiles[0].ok, result.lockfiles[0].skipped], [false, true]);
	});

	it('has nothing left to do when run a second time', async () => {
		const root = project(files);
		await upgrade(root);
		const { result } = await upgrade(root);
		assert.deepEqual(result.pinned, []);
		assert.equal(result.fixed.total, 0);
	});

	it('writes a report that names each place once, and a summary in one line', async () => {
		const { result } = await upgrade(project(files));
		const report = formatReport(result);
		assert.match(report, /^# Designsysteem van 0\.20\.0 naar 0\.27\.1\n/);
		assert.match(report, /- `package\.json:3`: afhankelijkheid, van 0\.20\.0 naar 0\.27\.1/);
		assert.match(report, /- \[ \] `page\.html:2` `<nldd-title>`/);
		assert.match(report, /changelog\/0\.22\.0\//);
		assert.ok(!report.includes('—'));
		assert.equal(formatSummary(result), '0.20.0 -> 0.27.1 in 1 place; fixed 3 in 3 files; 1 place left to do.');
	});

	it('adds what a running page shows, per component of the app that rendered it', async () => {
		const root = project(files);
		const { result } = await upgrade(root);
		const finding = (renderedBy) => ({ rule: 'text-needs-element', severity: 'error', message: 'Text goes in an element.', line: 4, tag: 'nldd-text', renderedBy });
		// A warning of a rule the project had already is no work of this upgrade, on a page as in the source.
		const old = { rule: 'suppression-needs-reason', severity: 'warn', message: 'Say why.', line: 9, tag: '' };
		const session = { pages: 2, failed: [], results: [{ filename: join(root, 'rendered/index.html'), findings: [finding('Row < Page'), finding('Row < Page'), finding('Card'), old] }] };
		const read = withRendered(DATA, result, session, root);
		const report = formatReport(read);
		assert.match(report, /- \*\*1 plek vraagt om een keuze\.\*\* Die staat onder "Nog te doen"\.\n- \*\*3 plekken vragen om een keuze in de draaiende app\.\*\* Ze staan onder "Op de draaiende pagina"\./);
		assert.match(report, /Daarnaast 1 waarschuwing van regels die er al waren\./);
		assert.match(formatSummary(read), /4 places left to do\.$/);
		assert.match(report, /## Op de draaiende pagina\n\n2 pagina's gelezen/);
		assert.match(report, /- \[ \] `Row`: 2\n- \[ \] `Card`: 1/);
	});
});

describe('markup in Python strings', () => {
	const lint = async (source) => (await createLinter(DATA).lintSource(source, 'render.py')).findings.filter(({ severity }) => severity !== 'hint');
	const rulesOf = async (source) => (await lint(source)).map(({ rule }) => rule);

	it('reads a literal as markup, and a hole as a bound value', async () => {
		const findings = await lint('a = f\'<nldd-title size="6" heading-level="{level}" text="{title}"></nldd-title>\'\n');
		assert.deepEqual(findings.map(({ rule, line }) => [rule, line]), [['title-size-renamed', 1]]);
		assert.ok(findings[0].fix);
	});

	it('takes a hole of `.format()` and of `%` for bound too', async () => {
		assert.deepEqual(await rulesOf('a = \'<nldd-title size="{}" heading-level="2" text="x"></nldd-title>\'.format(size)\n'), []);
		assert.deepEqual(await rulesOf('a = \'<nldd-title size="%s" heading-level="2" text="x"></nldd-title>\' % size\n'), []);
		for (const hole of ['%s', '%(body)s', '%d %%']) assert.deepEqual(await rulesOf(`a = '<nldd-text>${hole}</nldd-text>' % body\n`), [], hole);
		assert.deepEqual(await rulesOf("a = '<nldd-text>50% van de aanvragen</nldd-text>'\n"), ['text-needs-element']);
		assert.deepEqual(await rulesOf('a = f\'<nldd-button{attrs} text="Verstuur"></nldd-button>\'\n'), []);
	});

	it('says nothing about what an element holds when the literal does not close it', async () => {
		assert.deepEqual(await rulesOf("a = '<nldd-list>' + items + '</nldd-list>'\nb = '<nldd-accordion>'\n"), []);
	});

	it('leaves a docstring and a comment alone: they name markup and render none', async () => {
		const source = '"""Renders a <nldd-title size="4">."""\n# <nldd-title size="2">\n\ndef f():\n    """Gives <nldd-title size="3">."""\n    return 1\n';
		assert.deepEqual(await rulesOf(source), []);
	});

	it('reads a literal over several lines, inside brackets', async () => {
		const source = 'def f(level):\n    return (\n        f"""\n        <nldd-title size="5" heading-level="{level}" text="x"></nldd-title>\n        """\n    )\n';
		assert.deepEqual((await lint(source)).map(({ rule, line }) => [rule, line]), [['title-size-renamed', 4]]);
	});

	it('leaves a pattern that looks for markup alone, as a test has', async () => {
		const source = "import re\na = re.search(r'<nldd-buton[^>]*>', html)\nb = re.compile(r'<nldd-menu-(item|divider)[ >]')\nc = '<nldd-text-feld\\b[^>]*>'\nd = re.findall(r'<nldd-icon[^>]*icon=\\\"([^\\\"]+)\\\"', html)\ne = re.findall(r'<nldd-menu slot=\"popup\".*?</nldd-menu>', html)\n";
		assert.deepEqual(await rulesOf(source), []);
	});

	it('reads a quote behind a backslash as the quote it is, and writes no fix there', async () => {
		const findings = await lint('a = "<nldd-title size=\\"3\\" heading-level=\\"2\\" text=\\"x\\"></nldd-title>"\nb = \'<nldd-title size=\\\'display-3\\\' heading-level=\\\'2\\\' text=\\\'x\\\'></nldd-title>\'\n');
		assert.deepEqual(findings.map(({ rule, line }) => [rule, line]), [['title-size-renamed', 1]]);
		assert.equal(findings[0].fix, undefined);
	});

	it('gives what stands in a string as a warning at most, since strings were not read before', async () => {
		const source = "a = '<nldd-text>Dakisolatie</nldd-text>'\n";
		assert.deepEqual((await lint(source)).map(({ rule, severity }) => [rule, severity]), [['text-needs-element', 'warn']]);
		const own = createLinter(DATA, { severities: { 'text-needs-element': 'error' } });
		assert.deepEqual((await own.lintSource(source, 'render.py')).findings.map(({ severity }) => severity), ['error'], 'a level the project set itself stands');
		const inMarkup = (await createLinter(DATA).lintSource('<nldd-text>Dakisolatie</nldd-text>', 'page.html')).findings;
		assert.deepEqual(inMarkup.map(({ rule, severity }) => [rule, severity]), [['text-needs-element', 'error']]);
	});

	it('reads `\\n` between two attributes as white space', async () => {
		assert.deepEqual(await rulesOf('a = "<nldd-title\\n  size=\\"display-3\\"\\n  heading-level=\\"2\\" text=\\"x\\"></nldd-title>"\n'), []);
	});

	it('says a raw literal with a quote behind a backslash was not read', async () => {
		assert.deepEqual(await rulesOf('a = r"<nldd-title size=\\"3\\" text=\\"x\\"></nldd-title>"\n'), ['file-not-read']);
	});

	it('is found by a scan, and only where a literal holds a component', async () => {
		const root = project({ 'a.py': 'a = \'<nldd-title size="6" heading-level="2" text="x"></nldd-title>\'\n', 'b.py': 'print("plain")\n' });
		const session = await lintProject(DATA, { root, severities });
		assert.deepEqual(session.results.map(({ filename }) => filename), [join(root, 'a.py')]);
	});
});

describe('Markdown in a scan', () => {
	it('is read only on request', async () => {
		const root = project({ 'docs/a.md': '<nldd-title size="4" heading-level="2" text="x"></nldd-title>\n' });
		assert.equal((await lintProject(DATA, { root, severities })).results.length, 0);
		assert.equal((await lintProject(DATA, { root, severities, markdown: true })).results.length, 1);
	});

	it('is read for what it renders: an example in a code block or a mention is documentation', async () => {
		const page = '# Start\n\nUse `<nldd-buton>` or any `<nldd-*>`, and all <nldd-*> tags.\n\n```html\n<nldd-title size="4"></nldd-title>\n```\n';
		const root = project({ 'docs/a.md': page });
		const rulesIn = (session) => session.results.flatMap(({ findings }) => findings.map(({ rule }) => rule)).filter((rule) => rule !== 'title-needs-heading-level');
		assert.deepEqual(rulesIn(await lintProject(DATA, { root, severities, markdown: true })), []);
		assert.ok(rulesIn(await lintProject(DATA, { root, severities, paths: ['docs/a.md'] })).includes('title-size-renamed'));
	});
});

describe('an expression in JSX, read by its type', { skip: typescript === undefined && 'typescript is a development dependency, and this install has none' }, async () => {
	const { createTypes } = await import('./types.js');
	const { applyFixes } = await import('./fix.js');
	const component = (body) => `type Row = { label: string; count: number; note?: string; cell: unknown };\nexport function View({ row, children }: { row: Row; children: any }) {\n\treturn ${body};\n}\n`;
	const lintIn = async (body, options = {}) => {
		const root = project({ 'tsconfig.json': JSON.stringify({ compilerOptions: { jsx: 'preserve', strict: true }, include: ['*.tsx'] }) });
		const linter = createLinter(DATA, { types: options.untyped ? undefined : createTypes({ compiler: typescript }), undecided: options.undecided });
		return linter.lintSource(component(body), join(root, 'View.tsx'));
	};
	const rulesOf = async (body, options) => (await lintIn(body, options)).findings.filter(({ severity }) => severity !== 'hint').map(({ rule }) => rule);

	it('takes a string or a number for text, also where it may be missing', async () => {
		for (const expression of ['row.label', 'row.count', 'row.note', 'row.label.toUpperCase()', 'row.note ?? row.label']) {
			assert.deepEqual(await rulesOf(`<nldd-text>{${expression}}</nldd-text>`), ['text-needs-element'], expression);
		}
	});

	it('says nothing about a type that can be an element, or that did not resolve', async () => {
		for (const expression of ['children', 'row.cell', 'missing.label']) {
			assert.deepEqual(await rulesOf(`<nldd-text>{${expression}}</nldd-text>`), [], expression);
		}
	});

	it('says nothing without the types, as before', async () => {
		assert.deepEqual(await rulesOf('<nldd-text>{row.label}</nldd-text>', { untyped: true }), []);
	});

	it('puts the text in its element, expression and all', async () => {
		const body = '<nldd-text size="sm">{row.label} van {row.count}</nldd-text>';
		const { findings } = await lintIn(body);
		assert.match(applyFixes(component(body), findings).source, /<nldd-text size="sm"><p>\{row\.label\} van \{row\.count\}<\/p><\/nldd-text>/);
	});

	it('lists a place where the content stays open, for the rules someone asks about', async () => {
		const asked = { undecided: (rule) => rule.id === 'text-needs-element' };
		assert.deepEqual((await lintIn('<nldd-text>{children}</nldd-text>', asked)).undecided.map(({ rule, tag, line }) => [rule, tag, line]), [['text-needs-element', 'nldd-text', 3]]);
		// A bound attribute is open on every element, so it is no place to look.
		assert.deepEqual((await lintIn('<nldd-text text={row.label}></nldd-text>', asked)).undecided, []);
		assert.deepEqual((await lintIn('<nldd-text>{children}</nldd-text>')).undecided, []);
	});
});

describe('JSX behind `?.` or a cast', () => {
	const rulesOf = async (source) => (await createLinter(DATA).lintSource(source, 'View.tsx')).findings.filter(({ severity }) => severity !== 'hint').map(({ rule }) => rule);

	it('is read as the JSX it is', async () => {
		const view = (list) => `export const View = ({ rows }) => <nldd-list accessible-label="Aanvragen">{${list}.map((row) => <nldd-text key={row.id}>Dakisolatie</nldd-text>)}</nldd-list>;`;
		for (const list of ['rows', 'rows?', '(rows as Row[])', 'rows!']) assert.deepEqual(await rulesOf(view(list)), ['text-needs-element'], list);
	});
});

describe('text where only a line of text may stand', () => {
	it('gets a `<span>`, since a `<p>` may not stand in a button, a paragraph or other text', async () => {
		const { applyFixes } = await import('./fix.js');
		const fixedOf = async (source) => applyFixes(source, (await createLinter(DATA).lintSource(source, 'page.html')).findings).source;
		assert.match(await fixedOf('<button type="button"><nldd-text>Bewaar</nldd-text></button>\n'), /<nldd-text><span>Bewaar<\/span><\/nldd-text>/);
		assert.match(await fixedOf('<p>Status: <nldd-text weight="bold">in behandeling</nldd-text></p>\n'), /<nldd-text weight="bold"><span>in behandeling<\/span><\/nldd-text>/);
		assert.match(await fixedOf('<div><nldd-text>Dakisolatie</nldd-text></div>\n'), /<nldd-text><p>Dakisolatie<\/p><\/nldd-text>/);
	});

	it('gets a `<span>` where the app cuts the text off at the end of a line, so the ellipsis still shows', async () => {
		const { applyFixes } = await import('./fix.js');
		const fixedOf = async (source, file = 'page.html') => applyFixes(source, (await createLinter(DATA).lintSource(source, file)).findings).source;
		assert.match(await fixedOf('<div class="row hug-truncate"><nldd-text>Dossier D-318</nldd-text></div>\n'), /<nldd-text><span>Dossier D-318<\/span>/);
		assert.match(await fixedOf('<nldd-text style="white-space: nowrap; text-overflow: ellipsis">Dossier D-318</nldd-text>\n'), /<span>Dossier D-318<\/span>/);
		assert.match(await fixedOf('export const A = () => <nldd-text truncate>Dossier D-318</nldd-text>;\n', 'a.tsx'), /<span>Dossier D-318<\/span>/);
		assert.match(await fixedOf("export const A = () => <div style={{ whiteSpace: 'nowrap' }}><nldd-text>Dossier D-318</nldd-text></div>;\n", 'a.tsx'), /<span>Dossier D-318<\/span>/);
		assert.match(await fixedOf('<div class="truncated-list"><section><div><nldd-text>Dakisolatie</nldd-text></div></section></div>\n'), /<p>Dakisolatie<\/p>/, 'three levels up is too far to say');
	});
});

describe('a fix around a hole that can only be text', () => {
	it('leaves text alone in an element the app made inline, where a `<p>` would start a new line', async () => {
		const { applyFixes } = await import('./fix.js');
		const source = '<nldd-text style="display: inline">Dakisolatie</nldd-text>\n';
		const { findings } = await createLinter(DATA).lintSource(source, 'page.html');
		assert.deepEqual(findings.filter(({ rule }) => rule === 'text-needs-element').map(({ fix }) => fix), [undefined]);
		assert.equal(applyFixes(source, findings).source, source);
		const jsx = "export const A = () => <nldd-text style={{ display: 'inline' }}>Dakisolatie</nldd-text>;\n";
		assert.equal(applyFixes(jsx, (await createLinter(DATA).lintSource(jsx, 'a.tsx')).findings).source, jsx);
	});

	it('leaves the lines of a template literal as they are, since their indent is text', async () => {
		const { applyFixes } = await import('./fix.js');
		const source = 'export const A = () => (\n\t<nldd-text>\n\t\t{`een\n  twee`}\n\t</nldd-text>\n);\n';
		assert.match(applyFixes(source, (await createLinter(DATA).lintSource(source, 'a.tsx')).findings).source, /\t\t<p>\{`een\n {2}twee`\}<\/p>\n/);
	});

	it('wraps `{{ }}` in Vue', async () => {
		const { applyFixes } = await import('./fix.js');
		const source = '<template>\n\t<nldd-text>{{ label }}</nldd-text>\n</template>\n';
		const { findings } = await createLinter(DATA).lintSource(source, 'View.vue');
		assert.match(applyFixes(source, findings).source, /<nldd-text><p>\{\{ label \}\}<\/p><\/nldd-text>/);
	});
});
