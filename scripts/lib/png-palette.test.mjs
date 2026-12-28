import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import { readPixels, withPalette } from './png-palette.js';

function chunk(type, data) {
	const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
	const number = (value) => { const bytes = Buffer.alloc(4); bytes.writeUInt32BE(value); return bytes; };
	return Buffer.concat([number(data.length), body, number(crc32(body))]);
}

/** A PNG in full color, from rows that each start with the number of their filter. */
function png(width, rows) {
	const header = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0, 8, 2, 0, 0, 0]);
	header.writeUInt32BE(width, 0);
	header.writeUInt32BE(rows.length, 4);
	return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.from(rows.flat()))), chunk('IEND', Buffer.alloc(0))]);
}

function colors(file) {
	const { channels, pixels, palette } = readPixels(file);
	return channels === 1 ? [...pixels].map((index) => palette.toString('hex', index * 3, index * 3 + 3)) : pixels.toString('hex').match(/.{6}/g);
}

test('every pixel keeps its color, whatever filter its row had', () => {
	const file = png(2, [
		[0, 10, 20, 30, 40, 50, 60],
		[1, 10, 20, 30, 30, 30, 30],
		[2, 0, 0, 0, 1, 1, 1],
		[3, 5, 10, 15, 0, 0, 0],
		[4, 0, 0, 0, 0, 0, 0],
	]);
	const small = withPalette(file);
	assert.equal(readPixels(small).channels, 1);
	assert.deepEqual(colors(small), colors(file));
	assert.deepEqual(colors(file).slice(0, 6), ['0a141e', '28323c', '0a141e', '28323c', '0a141e', '29333d']);
});

test('a PNG with more colors than a palette holds stays as it is', () => {
	const file = png(300, [[0, ...Array.from({ length: 300 }, (_, i) => [i >> 8, i & 255, 0]).flat()]]);
	assert.equal(withPalette(file), file);
});

test('the app icons have a palette', () => {
	const file = readFileSync(join(import.meta.dirname, '../../src/assets/favicon/app-icon-512.png'));
	assert.equal(readPixels(file).channels, 1);
});
