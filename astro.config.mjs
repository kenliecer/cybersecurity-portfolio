import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://sec.kenliecer.com',
	output: 'static',
	integrations: [sitemap()],
	vite: { build: { assetsInlineLimit: 0 } },
	markdown: {
		shikiConfig: { theme: 'vitesse-dark' },
	},
});
