const FADE_MS = 60;
const SCRAMBLE_RATE = 24;
const SCRAMBLE = '01<>/\\{}[]$#&%x';

export function trackHeat(root: HTMLElement, columns: number, rows: number, radius: number) {
	const heat = new Float32Array(rows * columns);
	const pointer = { x: 0, y: 0, active: false };
	let lastUpdate = 0;

	function track(event: PointerEvent) {
		const box = root.getBoundingClientRect();
		pointer.x = ((event.clientX - box.left) / box.width) * columns;
		pointer.y = ((event.clientY - box.top) / box.height) * rows;
		pointer.active = true;
	}

	const release = () => (pointer.active = false);
	root.addEventListener('pointermove', track);
	root.addEventListener('pointerdown', track);
	root.addEventListener('pointerleave', release);
	root.addEventListener('pointercancel', release);

	function update(now: number) {
		const cooling = Math.exp((lastUpdate - now) / FADE_MS);
		lastUpdate = now;
		let peak = 0;
		for (let i = 0; i < heat.length; i++) {
			heat[i] *= cooling;
			if (pointer.active) {
				const dx = ((i % columns) - pointer.x) * 0.6;
				const dy = Math.floor(i / columns) - pointer.y;
				heat[i] = Math.max(heat[i], Math.min(1, 1.6 * (1 - Math.hypot(dx, dy) / radius)));
			}
			peak = Math.max(peak, heat[i]);
		}
		return peak > 0.05;
	}

	function scramble(glyph: string, x: number, y: number, time: number) {
		const amount = heat[y * columns + x];
		if (glyph === ' ' || amount < 0.05) return glyph;
		const step = Math.floor(time * SCRAMBLE_RATE);
		const noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + step * 37.719) * 43758.5453) % 1;
		if (noise > amount) return glyph;
		return SCRAMBLE[Math.floor(noise * 997) % SCRAMBLE.length];
	}

	return { update, scramble };
}
