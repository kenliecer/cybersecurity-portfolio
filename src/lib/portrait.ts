import { trackHeat } from './pointer-heat';

const IDLE_FRAME_MS = 1000 / 24;
const RADIUS = 11;
const LINE_RAMP = '.:-=+*#%@';
const SHADE_RAMP = '.,:;-~=+';
const DOT_RAMP = '  ...::o';

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
const readGrid = (root: HTMLElement, selector: string) =>
	(root.querySelector(selector)?.textContent ?? '').replace(/\n$/, '').split('\n');

export function animatePortrait(root: HTMLElement) {
	const canvas = root.querySelector('canvas');
	const context = canvas?.getContext('2d');
	if (!canvas || !context) return;

	const lines = readGrid(root, '.lines');
	const shade = readGrid(root, '.shade');
	const dots = readGrid(root, '.dots');
	const rows = lines.length;
	const columns = Math.max(...[...lines, ...shade, ...dots].map((row) => row.length));
	const heat = trackHeat(root, columns, rows, RADIUS);
	const styles = getComputedStyle(root);
	const color = (name: string) => styles.getPropertyValue(name).trim();
	const palette = { lines: color('--green'), shade: color('--shade'), dots: color('--line') };
	const motion = matchMedia('(prefers-reduced-motion: reduce)');

	let cellHeight = 0;
	let frame = 0;
	let lastDraw = 0;
	let visible = false;
	let reacting = false;

	function resize() {
		const ratio = Math.min(devicePixelRatio, 2);
		canvas!.width = Math.round(root.clientWidth * ratio);
		canvas!.height = Math.round(root.clientHeight * ratio);
		cellHeight = canvas!.height / rows;
	}

	function glyphAt(x: number, y: number, time: number): [string, keyof typeof palette] | null {
		const line = LINE_RAMP.indexOf(lines[y][x] ?? ' ');
		if (line >= 0) {
			const wave = Math.sin(x * 0.16 + y * 0.28 - time * 2.4) + Math.sin(x * 1.7 - y * 2.3 + time * 3);
			return [LINE_RAMP[clamp(Math.round(line + 1 + wave * 0.8), LINE_RAMP.length - 1)], 'lines'];
		}
		const tone = SHADE_RAMP.indexOf(shade[y]?.[x] ?? ' ');
		if (tone >= 0) {
			const wave = Math.sin(x * 0.12 - y * 0.2 + time * 1.3) * 1.5;
			return [SHADE_RAMP[clamp(Math.round(tone + wave), SHADE_RAMP.length - 1)], 'shade'];
		}
		if (dots[y]?.[x] === '.') {
			const wave = Math.sin(x * 0.13 + time * 1.1) + Math.sin(y * 0.24 - time * 0.9) + Math.sin((x * 0.6 + y) * 0.17 + time * 1.5);
			return [DOT_RAMP[clamp(Math.floor(((wave + 3) / 6) * DOT_RAMP.length), DOT_RAMP.length - 1)], 'dots'];
		}
		return null;
	}

	function draw(time: number) {
		context!.clearRect(0, 0, canvas!.width, canvas!.height);
		context!.font = `700 ${cellHeight}px "IBM Plex Mono", monospace`;
		context!.textBaseline = 'top';
		for (let y = 0; y < rows; y++) {
			const text = { lines: '', shade: '', dots: '' };
			for (let x = 0; x < columns; x++) {
				const cell = glyphAt(x, y, time);
				for (const layer of ['lines', 'shade', 'dots'] as const) {
					text[layer] += cell?.[1] === layer ? heat.scramble(cell[0], x, y, time) : ' ';
				}
			}
			for (const layer of ['dots', 'shade', 'lines'] as const) {
				context!.fillStyle = palette[layer];
				context!.fillText(text[layer], 0, y * cellHeight);
			}
		}
	}

	function tick(now: number) {
		frame = requestAnimationFrame(tick);
		const wasReacting = reacting;
		reacting = heat.update(now);
		if (!reacting && !wasReacting && now - lastDraw < IDLE_FRAME_MS - 2) return;
		lastDraw = now;
		draw(now / 1000);
	}

	function update() {
		const shouldRun = visible && !motion.matches;
		root.classList.toggle('animated', !motion.matches);
		cancelAnimationFrame(frame);
		if (shouldRun) frame = requestAnimationFrame(tick);
	}

	motion.addEventListener('change', update);

	new ResizeObserver(resize).observe(root);
	document.fonts.load('700 12px "IBM Plex Mono"').finally(() => {
		resize();
		new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		}).observe(root);
	});
}
