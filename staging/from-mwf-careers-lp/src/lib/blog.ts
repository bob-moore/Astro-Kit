import type { CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

export const slugifyTerm = (term: string) =>
	term
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

export const categoryPath = (category: string) =>
	`/blog/${slugifyTerm(category)}/`;

export const postPath = (post: PostEntry) =>
	`${categoryPath(post.data.category)}${post.id}/`;

export const tagPath = (tag: string) => `/blog/tag/${slugifyTerm(tag)}/`;

export const sortPosts = (posts: PostEntry[]) =>
	posts.sort(
		(a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
	);
