import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { getWriteups } from '../lib/writeups';

export async function GET(context: APIContext) {
	const writeups = await getWriteups();
	return rss({
		title: SITE.title,
		description: SITE.description,
		site: context.site!,
		items: writeups.map(({ id, data }) => ({
			title: data.title,
			description: data.summary,
			pubDate: data.date,
			link: `/writeups/${id}/`,
		})),
	});
}
