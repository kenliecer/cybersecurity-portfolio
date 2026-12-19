import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const CELL_RATIO = 0.6;
const MAX_DOT_AREA = 900;
const assets = new URL('../src/assets/', import.meta.url);

async function readGray(input) {
	const { data, info } = await sharp(input)
		.flatten({ background: '#fff' })
		.grayscale()
		.raw()
		.toBuffer({ resolveWithObject: true });
	return { data, width: info.width, height: info.height, channels: info.channels };
}

// Halftone dots are small isolated blobs; the drawing's strokes are large ones.
function splitLayers({ data, width, height, channels }) {
	const strokes = new Uint8Array(width * height);
	const dots = new Uint8Array(width * height);
	const seen = new Uint8Array(width * height);

	for (let start = 0; start < seen.length; start++) {
		if (seen[start] || data[start * channels] > 127) continue;
		const blob = [start];
		seen[start] = 1;
		for (let i = 0; i < blob.length; i++) {
			const x = blob[i] % width;
			const neighbours = [
				x > 0 ? blob[i] - 1 : -1,
				x < width - 1 ? blob[i] + 1 : -1,
				blob[i] - width,
				blob[i] + width,
			];
			for (const next of neighbours) {
				if (next < 0 || next >= seen.length || seen[next]) continue;
				if (data[next * channels] > 127) continue;
				seen[next] = 1;
				blob.push(next);
			}
		}
		const layer = blob.length > MAX_DOT_AREA ? strokes : dots;
		for (const pixel of blob) layer[pixel] = 1;
	}
	return { strokes, dots };
}

function toGrid(layer, width, height, columns) {
	const cellWidth = width / columns;
	const rows = Math.round(height / (cellWidth / CELL_RATIO));
	const cellHeight = height / rows;
	return Array.from({ length: rows }, (_, row) =>
		Array.from({ length: columns }, (_, column) => {
			let sum = 0;
			let count = 0;
			for (let y = Math.floor(row * cellHeight); y < Math.floor((row + 1) * cellHeight); y++) {
				for (let x = Math.floor(column * cellWidth); x < Math.floor((column + 1) * cellWidth); x++) {
					sum += layer[y * width + x];
					count++;
				}
			}
			return sum / count;
		}),
	);
}

const pick = (ramp, value) => ramp[Math.min(ramp.length - 1, Math.floor(value * ramp.length))];
const toText = (grid, glyph) =>
	grid.map((row, y) => row.map((value, x) => glyph(value, x, y)).join('').trimEnd()).join('\n') + '\n';

async function portrait(columns) {
	const image = await readGray(new URL('toon.jpg', assets).pathname);
	const { strokes, dots } = splitLayers(image);
	const strokeGrid = toGrid(strokes, image.width, image.height, columns);
	const dotGrid = toGrid(dots, image.width, image.height, columns);
	const rows = dotGrid.length;

	await writeFile(new URL('portrait-lines.txt', assets), toText(strokeGrid, (v) => pick(' .:-=+*#%@@', v)));
	await writeFile(
		new URL('portrait-shade.txt', assets),
		toText(dotGrid, (v, x, y) => {
			if (strokeGrid[y][x] > 0.1) return ' ';
			if (v > 0.04) return ' ';
			return pick('.,:;-~=+', 0.15 + 0.5 * (x / columns) + 0.35 * (1 - y / rows));
		}),
	);
	await writeFile(
		new URL('portrait-dots.txt', assets),
		toText(dotGrid, (v, x, y) => (v > 0.04 && strokeGrid[y][x] <= 0.1 ? '.' : ' ')),
	);
}

async function wordmark(text, columns) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="900"><text x="40" y="720" font-family="Arial Black, Arial" font-weight="900" font-size="720">${text}</text></svg>`;
	const trimmed = await sharp(Buffer.from(svg)).flatten({ background: '#fff' }).trim().toBuffer();
	const { data, width, height, channels } = await readGray(trimmed);
	const ink = Float32Array.from({ length: width * height }, (_, i) => 1 - data[i * channels] / 255);
	const grid = toGrid(ink, width, height, columns);
	await writeFile(new URL('wordmark.txt', assets), toText(grid, (v) => pick(' .:=+*#%@@', v)));
}

await portrait(96);
await wordmark('KEN', 64);
