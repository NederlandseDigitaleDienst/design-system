/**
 * Rewrites a PNG with a palette when it has at most 256 colors: one byte per
 * pixel instead of three, with every pixel the same. Chromium always writes
 * full color, which makes a flat icon more than twice as large.
 */
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const RGB = 2;
const PALETTE = 3;
const RGBA = 6;

function chunks(png) {
	const found = [];
	for (let offset = SIGNATURE.length; offset < png.length;) {
		const length = png.readUInt32BE(offset);
		found.push({ type: png.toString('latin1', offset + 4, offset + 8), data: png.subarray(offset + 8, offset + 8 + length) });
		offset += length + 12;
	}
	return found;
}

function chunk(type, data) {
	const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
	const length = Buffer.alloc(4);
	length.writeUInt32BE(data.length);
	const checksum = Buffer.alloc(4);
	checksum.writeUInt32BE(crc32(body));
	return Buffer.concat([length, body, checksum]);
}

function paeth(left, up, corner) {
	const estimate = left + up - corner;
	const [a, b, c] = [left, up, corner].map((value) => Math.abs(estimate - value));
	if (a <= b && a <= c) return left;
	return b <= c ? up : corner;
}

/** The pixels of an 8-bit PNG without interlacing: its size, and `channels` bytes for each pixel. */
export function readPixels(png) {
	const parts = chunks(png);
	const header = parts[0].data;
	const width = header.readUInt32BE(0);
	const height = header.readUInt32BE(4);
	const channels = { [RGB]: 3, [PALETTE]: 1, [RGBA]: 4 }[header[9]];
	if (header[8] !== 8 || !channels || header[12]) throw new Error('only an 8-bit PNG in color, without interlacing');
	const raw = inflateSync(Buffer.concat(parts.filter(({ type }) => type === 'IDAT').map(({ data }) => data)));
	const stride = width * channels;
	const pixels = Buffer.alloc(stride * height);
	for (let y = 0; y < height; y++) {
		const filter = raw[y * (stride + 1)];
		for (let x = 0; x < stride; x++) {
			const at = y * stride + x;
			const left = x >= channels ? pixels[at - channels] : 0;
			const up = y ? pixels[at - stride] : 0;
			const corner = x >= channels && y ? pixels[at - stride - channels] : 0;
			const predicted = [0, left, up, (left + up) >> 1, paeth(left, up, corner)][filter];
			pixels[at] = raw[y * (stride + 1) + 1 + x] + predicted;
		}
	}
	const palette = parts.find(({ type }) => type === 'PLTE')?.data;
	return { width, height, channels, pixels, palette };
}

export function withPalette(png) {
	const { width, height, channels, pixels } = readPixels(png);
	const colors = new Map();
	const rows = Buffer.alloc((width + 1) * height);
	for (let pixel = 0; pixel < width * height; pixel++) {
		const at = pixel * channels;
		if (channels === 4 && pixels[at + 3] !== 255) throw new Error('a palette here has no transparency');
		const color = pixels.readUIntBE(at, 3);
		if (!colors.has(color)) colors.set(color, colors.size);
		rows[pixel + Math.floor(pixel / width) + 1] = colors.get(color);
	}
	if (colors.size > 256) return png;
	const header = Buffer.from(chunks(png)[0].data);
	header[9] = PALETTE;
	const palette = Buffer.alloc(colors.size * 3);
	for (const [color, index] of colors) palette.writeUIntBE(color, index * 3, 3);
	return Buffer.concat([
		SIGNATURE,
		chunk('IHDR', header),
		chunk('PLTE', palette),
		chunk('IDAT', deflateSync(rows, { level: 9 })),
		chunk('IEND', Buffer.alloc(0)),
	]);
}
