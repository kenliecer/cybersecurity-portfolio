import { type CollectionEntry, getCollection } from 'astro:content';

export type Writeup = CollectionEntry<'writeups'>;

export async function getWriteups(): Promise<Writeup[]> {
	const entries = await getCollection('writeups', ({ data }) => import.meta.env.DEV || !data.draft);
	return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function groupByPlatform(writeups: Writeup[]) {
	return [...Map.groupBy(writeups, ({ data }) => data.platform)];
}
