import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { site } from '@src/site.config';
import { postPath, sortPosts } from '@src/lib/blog';

export async function GET(context: { site?: URL }) {
	const posts = sortPosts(
		await getCollection('posts', ({ data }) => !data.draft),
	);

	return rss({
		title: site.name,
		description: site.description,
		site: context.site?.href ?? site.url,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.publishDate,
			categories: [post.data.category, ...post.data.tags],
			link: postPath(post),
		})),
	});
}
