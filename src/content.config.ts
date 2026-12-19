import { readdirSync, readFileSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const base = './src/content/writeups';

// Drafts are skipped before loading so their screenshots never reach dist.
function findDrafts() {
	return readdirSync(base, { recursive: true, encoding: 'utf8' })
		.filter((file) => file.endsWith('.md'))
		.filter((file) => {
			const frontmatter = readFileSync(`${base}/${file}`, 'utf8').split(/^---\s*$/m)[1] ?? '';
			return !/^draft:\s*false\s*$/m.test(frontmatter);
		});
}

const excluded = import.meta.env.PROD ? findDrafts().map((file) => `!${file}`) : [];

const writeups = defineCollection({
	loader: glob({ base, pattern: ['**/*.md', ...excluded] }),
	schema: z.strictObject({
		title: z.string().min(1),
		date: z.coerce.date(),
		platform: z.enum(['TryHackMe', 'HackTheBox', 'Personal']),
		category: z.enum(['SOC', 'Forensics', 'Network', 'Web', 'Pentesting', 'Cryptography', 'OSINT', 'Other']),
		difficulty: z.enum(['Info', 'Easy', 'Medium', 'Hard', 'Insane']).optional(),
		tags: z.array(z.string()).default([]),
		tools: z.array(z.string()).default([]),
		summary: z.string().min(1).max(220),
		draft: z.boolean().default(true),
	}),
});

export const collections = { writeups };
