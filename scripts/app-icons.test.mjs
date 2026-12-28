import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const directory = join(import.meta.dirname, '../src/assets/favicon');
const themes = readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);

/** Width and height, from the header every PNG starts with. */
function dimensions(file) {
	const bytes = readFileSync(file);
	return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

for (const theme of ['', ...themes]) {
	test(`${theme || 'the default'} has the icons for a home screen, at their size`, () => {
		for (const [name, size] of [['touch-icon', 180], ['app-icon-192', 192], ['app-icon-512', 512], ['app-icon-maskable-512', 512]]) {
			const file = join(directory, theme, `${name}.png`);
			assert.ok(existsSync(file), `${file} is missing: run npm run generate:app-icons`);
			assert.deepEqual(dimensions(file), [size, size]);
		}
	});
}
