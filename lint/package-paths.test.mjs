import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { missingPaths } from './package-paths.js';

/** A directory with these files. */
function directoryWith(files) {
	const root = mkdtempSync(join(tmpdir(), 'nldd-paths-'));
	for (const [file, text] of Object.entries(files)) {
		mkdirSync(dirname(join(root, file)), { recursive: true });
		writeFileSync(join(root, file), text);
	}
	return root;
}

const built = pathToFileURL(`${directoryWith({ 'dist/components/index.js': '', 'dist/css/theme-base.css': '', 'dist/css/themes/geel.css': '', 'dist/fonts/Mono[wght].woff2': '' })}/`);
const pkg = { version: '0.36.0', exports: { '.': './dist/components/index.js', './button': { default: './dist/button.js' }, './styles/themes/*': './dist/css/themes/*.css' } };
const missing = (source, filename = 'a.js', root = built) => missingPaths(source, filename, pkg, root).map(({ path }) => path);

describe('missingPaths', () => {
	it('names an import this version does not have', () => {
		assert.deepEqual(missing("import '@nldd/design-system';\nimport '@nldd/design-system/button';\nconst a = await import(`@nldd/design-system/weg`);\n"), ['@nldd/design-system/weg']);
		assert.deepEqual(missing('@import "@nldd/design-system/styles/themes/geel";\n@import "@nldd/design-system/styles/themes/roze";\n@import url(@nldd/design-system/themes/geel.css);\n', 'a.css'), ['@nldd/design-system/styles/themes/roze', '@nldd/design-system/themes/geel.css']);
	});

	it('names a file that is gone, in any kind of file', () => {
		assert.deepEqual(missing('COPY node_modules/@nldd/design-system/dist/css/theme-base.css node_modules/@nldd/design-system/dist/css/variables.css /srv/\n', 'Dockerfile'), ['dist/css/variables.css']);
		assert.deepEqual(missing('cp -r node_modules/@nldd/design-system/dist/css node_modules/@nldd/design-system/dist/palettes /srv\n', 'vendor.sh'), ['dist/palettes']);
		assert.deepEqual(missing("join(root, 'node_modules', '@nldd', 'design-system', 'dist', 'css', 'variables.css')"), ['dist/css/variables.css']);
	});

	it('reads the version in the address of a CDN: another version has files of its own', () => {
		const link = (version) => `<link href="https://cdn.example/npm/@nldd/design-system@${version}/dist/css/variables.css">`;
		assert.deepEqual(missing(link('0.36.0'), 'a.html'), ['dist/css/variables.css']);
		assert.deepEqual(missing(link('0.33.0') + link('latest'), 'a.html'), []);
	});

	it('reads a path up to where a variable or a pattern goes on', () => {
		assert.deepEqual(missing('`node_modules/@nldd/design-system/dist/css/${name}.css`; "node_modules/@nldd/design-system/dist/css/*.css"; "node_modules/@nldd/design-system/dist/fonts/Mono[wght].woff2"; "node_modules/@nldd/design-system/dist/css/theme" + rest'), []);
		assert.deepEqual(missing('`node_modules/@nldd/design-system/dist/palettes/${name}.css`; import(`@nldd/design-system/themes/${name}.css`); import(`@nldd/design-system/styles/themes/${name}`)'), ['@nldd/design-system/themes/', 'dist/palettes/'].reverse());
	});

	it('leaves out what is no reference: a comment, prose, documentation, a tree a test made up', () => {
		assert.deepEqual(missing("// import '@nldd/design-system/weg';\n# cp node_modules/@nldd/design-system/dist/weg.css\nconst prefix = '@nldd/design-system/';\nconst text = 'the old @nldd/design-system/weg';\nconst fake = 'node_modules/@nldd/design-system/sheet.js';\n"), []);
		assert.deepEqual(missing("import '@nldd/design-system/weg';", 'README.md'), []);
	});

	it('holds an import in a script against the exports, and a path a tool reads against the files', () => {
		const path = '@nldd/design-system/dist/css/theme-base.css';
		assert.deepEqual(missing(`import '${path}';\nrequire('${path}');\nimport x from "${path}";\n`), [path, path, path]);
		assert.deepEqual(missing(`join(modules, '${path}');\n`), []);
		assert.deepEqual(missing(`@import '${path}';\n@import "~${path}";\n`, 'a.css'), []);
	});

	it('reads around a comment, and arguments on more lines', () => {
		const gone = 'node_modules/@nldd/design-system/dist/css/weg.css';
		assert.deepEqual(missing(`<!-- old:\n<link href="${gone}">\n--> <link href="${gone}">\n{# "${gone}" #}`, 'a.html'), ['dist/css/weg.css']);
		assert.deepEqual(missing(`/*\n${gone}\n*/ a;\nb(); // was '${gone}'\n#COPY ${gone} /srv\nglob('src/*.js'); c('${gone}'); d('*/');\n`), ['dist/css/weg.css']);
		assert.deepEqual(missing("join(\n\t'node_modules/@nldd/design-system/dist',\n\t'css',\n\t'weg.css',\n)"), ['dist/css/weg.css']);
		assert.deepEqual(missing(`<file>${gone}</file>`, 'pom.xml'), ['dist/css/weg.css']);
		const [{ offset, endOffset }] = missingPaths(`/* a */\r\nx('${gone}')`, 'a.js', pkg, built);
		assert.deepEqual([offset, endOffset], [25, 9 + 3 + gone.length]);
	});

	it('leaves out what a CDN makes, a finding in a report, and the prose of MDX', () => {
		const cdn = 'https://cdn.example/npm/@nldd/design-system@0.36.0/dist';
		assert.deepEqual(missing(`"${cdn}/css/theme-base.min.css" "${cdn}/components/index.js/+esm" "${cdn}/css/weg.min.css"`, 'a.html'), ['dist/css/weg.css']);
		assert.deepEqual(missing('{ "rule": "package-path-not-found", "message": "`@nldd/design-system/weg`", "tag": "@nldd/design-system/weg" }', 'report.json'), []);
		assert.deepEqual(missing("import '@nldd/design-system/weg';\n\nIt was `@nldd/design-system/oud`.\n", 'a.mdx'), ['@nldd/design-system/weg']);
	});

	it('leaves out a name the project gives, and does not say a build stops on a type', () => {
		assert.deepEqual(missing(`<script type="importmap">{ "imports": { "@nldd/design-system/eigen.js": "/a.js" } }</script><script type="module">import '@nldd/design-system/eigen.js';</script>`, 'a.html'), []);
		const map = (key) => `<script type="importmap">{ "imports": { "@nldd/design-system/${key}": "/static/" } }</script><script type="module">import '@nldd/design-system/actions/weg.js';</script><link href="node_modules/@nldd/design-system/dist/css/weg.css">`;
		assert.deepEqual(missing(map(''), 'a.html'), ['dist/css/weg.css']);
		assert.deepEqual(missing(map('actions/'), 'a.html'), ['dist/css/weg.css']);
		assert.deepEqual(missing(map('layout/'), 'a.html').includes('@nldd/design-system/actions/weg.js'), true);
		const isImport = (source) => missingPaths(source, 'a.ts', pkg, built).map((one) => one.isImport);
		assert.deepEqual(isImport("import type { A } from '@nldd/design-system/weg';\nimport { a } from '@nldd/design-system/weg';\n"), [false, true]);
	});

	it('leaves out a comment after code', () => {
		const gone = 'node_modules/@nldd/design-system/dist/css/weg.css';
		assert.deepEqual(missing(`run: cp a b # was ${gone}\n`, 'a.yml'), []);
		assert.deepEqual(missing(`<a>{/* "${gone}" */}</a>\nfoo(/* '${gone}' */); //'${gone}'\n`, 'a.jsx'), []);
	});

	it('reads on past a comment that never ends, and takes no longer for many of them', () => {
		const gone = "'node_modules/@nldd/design-system/dist/css/weg.css'";
		assert.deepEqual(missing(` /* <!-- {# ${gone} /* ${gone} */ ${gone}`, 'a.html'), ['dist/css/weg.css']);
		const start = Date.now();
		for (const part of [' /*', '<!--', '{#', gone, "import '@nldd/design-system/button';"]) missing((part + gone).repeat(2) + part.repeat(900_000 / part.length));
		assert.ok(Date.now() - start < 5000, `${Date.now() - start} ms`);
	});

	it('says nothing about files where the package has no build', () => {
		assert.deepEqual(missing("'node_modules/@nldd/design-system/dist/css/weg.css'", 'a.js', pathToFileURL(`${directoryWith({ 'package.json': '{}' })}/`)), []);
	});
});

describe('nldd lint on a path into the package', () => {
	const lint = (root, ...args) => JSON.parse(execFileSync(process.execPath, [join(import.meta.dirname, 'cli.js'), 'lint', '--format', 'json', ...args], { cwd: root, encoding: 'utf8' }));

	it('reads files without a component too, warns, and takes a suppression', () => {
		const line = "resolve('@nldd/design-system/styles/weg')\n";
		const root = directoryWith({ 'tokens.ts': line, 'build.rb': line, 'package-lock.json': line, 'node_modules/x/a.js': line, 'fine.py': `# nldd-lint-disable-next-line package-path-not-found -- the old name, on purpose\n${line}` });
		const output = JSON.stringify(lint(root));
		assert.equal(output.match(/"package-path-not-found"/g).length, 2, output);
		assert.match(output, /tokens\.ts/);
		assert.match(output, /build\.rb/);
		assert.doesNotMatch(output, /suppression-not-needed/);
		assert.doesNotMatch(JSON.stringify(lint(root, '--ignore', 'package-path-not-found')), /package-path-not-found/);
	});

	it('is silent about an import that a rename has just corrected', () => {
		const old = "import '@nldd/design-system/drag-handle-cell';\n";
		const root = directoryWith({ 'a.vue': `<script setup>\n${old}</script>\n<template><nldd-drag-handle-cell></nldd-drag-handle-cell></template>\n`, 'register.ts': old });
		// The renamed tag is an error, so this one exits 1.
		const { stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'cli.js'), 'lint', '--format', 'json'], { cwd: root, encoding: 'utf8' });
		assert.equal(stdout.match(/"package-path-not-found"/g).length, 2, stdout);
		assert.doesNotMatch(JSON.stringify(lint(root, '--fix')), /package-path-not-found/);
	});

	it('reads a snippet from stdin, and goes on past a file it may not read', () => {
		const line = "import '@nldd/design-system/weg';\n";
		const cli = join(import.meta.dirname, 'cli.js');
		const root = directoryWith({ 'a.rb': line.replace('import', 'require') });
		symlinkSync(root, join(root, 'loop'));
		assert.match(execFileSync(process.execPath, [cli, 'lint', '--stdin', '--filename', 'a.ts', '--format', 'json'], { cwd: root, input: line, encoding: 'utf8' }), /package-path-not-found/);
		writeFileSync(join(root, 'secret'), line);
		chmodSync(join(root, 'secret'), 0);
		symlinkSync('/dev/zero', join(root, 'endless'));
		assert.match(execFileSync(process.execPath, [cli, 'lint'], { cwd: root, encoding: 'utf8', timeout: 20_000 }), /package-path-not-found/);
	});

	it('keeps what another rule found in a file that is read for its paths only', () => {
		const root = directoryWith({ 'a.ts': "import '@nldd/design-system/weg';\nconst a = html`<nldd-weg></nldd-weg>`;\n", 'README.md': '<nldd-weg></nldd-weg>\n' });
		const run = (...args) => execFileSync(process.execPath, [join(import.meta.dirname, 'cli.js'), 'lint', ...args], { cwd: root, encoding: 'utf8' });
		const baseline = () => JSON.parse(readFileSync(join(root, '.nldd-lint-baseline.json'), 'utf8'));
		run('a.ts', 'README.md', '--update-baseline');
		const before = baseline();
		assert.equal(before['a.ts']['unknown-element|nldd-weg'], 1);
		assert.doesNotMatch(run(), /no longer found/);
		for (const flag of ['--update-baseline', '--tighten-baseline']) {
			run(flag);
			assert.deepEqual(baseline(), before, flag);
		}
	});

	it('drops a corrected file from the baseline', () => {
		const root = directoryWith({ Dockerfile: 'COPY node_modules/@nldd/design-system/dist/css/form-section.css /srv/\n' });
		const run = (...args) => execFileSync(process.execPath, [join(import.meta.dirname, 'cli.js'), 'lint', ...args], { cwd: root, encoding: 'utf8' });
		run('--update-baseline');
		assert.doesNotMatch(run(), /package-path-not-found/);
		writeFileSync(join(root, 'Dockerfile'), 'FROM scratch\n');
		run('--tighten-baseline');
		assert.doesNotMatch(readFileSync(join(root, '.nldd-lint-baseline.json'), 'utf8'), /package-path-not-found/);
	});
});
