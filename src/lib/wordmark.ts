import { trackHeat } from './pointer-heat';

const RADIUS = 6;

export function animateWordmark(root: HTMLElement) {
	const original = root.textContent ?? '';
	const grid = original.replace(/\n$/, '').split('\n');
	const columns = Math.max(...grid.map((row) => row.length));
	const heat = trackHeat(root, columns, grid.length, RADIUS);
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let running = false;

	function tick(now: number) {
		running = heat.update(now) && !motion.matches;
		root.textContent = running
			? grid.map((row, y) => [...row].map((glyph, x) => heat.scramble(glyph, x, y, now / 1000)).join('')).join('\n')
			: original;
		if (running) requestAnimationFrame(tick);
	}

	function start() {
		if (running || motion.matches) return;
		running = true;
		requestAnimationFrame(tick);
	}

	root.addEventListener('pointermove', start);
	root.addEventListener('pointerdown', start);
}
