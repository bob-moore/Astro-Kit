export default {
	plugins: ['prettier-plugin-astro', 'prettier-plugin-svelte'],
	useTabs: true,
	tabWidth: 4,
	singleQuote: true,
	overrides: [
		{
			files: ['*.md', '*.mdx', '*.yml', '*.yaml', '*.json', '*.jsonc'],
			options: { useTabs: false, tabWidth: 4 },
		},
		{
			files: ['package-lock.json'],
			options: { useTabs: false, tabWidth: 2 },
		},
	],
};
