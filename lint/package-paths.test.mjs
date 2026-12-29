import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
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
});
