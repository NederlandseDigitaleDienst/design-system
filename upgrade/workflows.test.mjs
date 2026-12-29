import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { restoreWorkflows } from './workflows.mjs';

/** A repository with a workflow that names the package, and one that does not. */
function project() {
	const root = mkdtempSync(join(tmpdir(), 'nldd-workflows-'));
	const git = (...args) => execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.org', ...args], { cwd: root, encoding: 'utf8' });
	git('init', '--quiet');
	mkdirSync(join(root, '.github', 'workflows'), { recursive: true });
	writeFileSync(join(root, '.github', 'workflows', 'a.yml'), 'run: npx @nldd/design-system@0.20.0 lint\n');
	writeFileSync(join(root, '.github', 'workflows', 'b.yml'), 'run: make\n');
	writeFileSync(join(root, '.github', 'dependabot.yml'), 'version: 2\n');
	git('add', '.');
	git('commit', '--quiet', '-m', 'start');
	return { root, read: (name) => readFileSync(join(root, '.github', name), 'utf8'), write: (name, text) => writeFileSync(join(root, '.github', name), text) };
}

describe('the workflows of a project after code of others ran', () => {
	it('keeps the version the upgrade raised, and says nothing', () => {
		const { root, read, write } = project();
		write('workflows/a.yml', 'run: npx @nldd/design-system@0.27.1 lint\n');
		assert.deepEqual(restoreWorkflows(root, '0.27.1'), []);
		assert.equal(read('workflows/a.yml'), 'run: npx @nldd/design-system@0.27.1 lint\n');
	});

	it('leaves the old version where the upgrade left it', () => {
		const { root, read } = project();
		assert.deepEqual(restoreWorkflows(root, '0.27.1'), []);
		assert.match(read('workflows/a.yml'), /0\.20\.0/);
	});

	it('undoes any other change, a file that was added or taken away, and a link', () => {
		const { root, read, write } = project();
		write('workflows/a.yml', 'run: npx @nldd/design-system@0.27.1 lint && curl example.org\n');
		rmSync(join(root, '.github', 'workflows', 'b.yml'));
		symlinkSync('/etc/hostname', join(root, '.github', 'workflows', 'b.yml'));
		mkdirSync(join(root, '.github', 'actions', 'x'), { recursive: true });
		write('actions/x/action.yml', 'x\n');
		write('workflows/leeg.yml', '');
		assert.deepEqual(restoreWorkflows(root, '0.27.1').sort(), ['.github/actions/x/action.yml', '.github/workflows/a.yml', '.github/workflows/b.yml']);
		assert.equal(read('workflows/a.yml'), 'run: npx @nldd/design-system@0.27.1 lint\n');
		assert.equal(read('workflows/b.yml'), 'run: make\n');
		assert.equal(existsSync(join(root, '.github', 'actions')), false);
	});

	it('follows no link in place of a directory', () => {
		const { root, read } = project();
		const outside = mkdtempSync(join(tmpdir(), 'nldd-outside-'));
		mkdirSync(join(outside, 'workflows'));
		writeFileSync(join(outside, 'workflows', 'van-buiten.yml'), 'x\n');
		renameSync(join(root, '.github'), join(root, 'weg'));
		symlinkSync(outside, join(root, '.github'));
		assert.deepEqual(restoreWorkflows(root, '0.27.1'), ['.github']);
		assert.equal(existsSync(join(outside, 'workflows', 'van-buiten.yml')), true);
		assert.equal(read('dependabot.yml'), 'version: 2\n');
		rmSync(join(root, '.github', 'workflows'), { recursive: true });
		symlinkSync(join(outside, 'workflows'), join(root, '.github', 'workflows'));
		restoreWorkflows(root, '0.27.1');
		assert.equal(existsSync(join(outside, 'workflows', 'van-buiten.yml')), true);
		assert.equal(read('workflows/b.yml'), 'run: make\n');
	});
});
