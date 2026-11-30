# Removed from mwf-careers-lp

Paths under this folder mirror the site. Everything here follows the site's
conventions at the time (flat components, styles in `src/styles/`, JSDoc
headings), so it can be promoted into a package with only its imports fixed.

## Not copied as files

**The `contact` form registry entry** (`src/lib/forms.ts`), used by
`ContactForm`, `pages/contact/` and the Worker tests:

```ts
	contact: {
		id: 'contact',
		subject: 'Contact form submission',
		redirectTo: '/contact/thank-you/',
		submitLabel: 'Send message',
		consent:
			'By submitting this form you agree to us storing the details above so we can reply.',
		fields: [
			{
				name: 'name',
				label: 'Name',
				type: 'text',
				required: true,
				maxLength: 120,
				autocomplete: 'name',
			},
			{
				name: 'email',
				label: 'Email',
				type: 'email',
				required: true,
				maxLength: 254,
				autocomplete: 'email',
			},
			{
				name: 'phone',
				label: 'Phone',
				type: 'tel',
				maxLength: 40,
				autocomplete: 'tel',
				help: 'Optional.',
			},
			{
				name: 'message',
				label: 'How can we help?',
				type: 'textarea',
				required: true,
				maxLength: 4000,
			},
		],
	},
```

The text-only validation tests it carried (required fields, email format,
max length, unknown fields dropped, trimming) now run against the `apply`
form in the site's `tests/forms.test.mjs`.

**Test expectations** for the removed routes are in `routes.test.mjs.orig`
(about, contact, thank-you, the blog taxonomy, the feed).

## Also removed from the site

- `@astrojs/mdx` and `@astrojs/rss` dependencies, and the `mdx()` integration.
- The `posts` content collection and the `<link rel="alternate" type="application/rss+xml">` in `Base.astro`.
- The `@sections` alias (`astro.config.ts`, `tsconfig.json`).
- `ApplyForm.svelte` and `apply-form.scss`, superseded by `components/Forms/Apply.svelte`.
- The `new-post` agent skill (`.agents/skills/new-post`).

`blogPostingGraph` in `src/seo.ts` stays in the site for now; it moves with
`seo.ts` into the core package.

## Navigation (work in progress, removed 2026-11-02)

`src/components/Nav.astro`, `NavItem.astro` and `Nav/` (`types.ts`, `style.scss`)
were an unfinished navigation component set. The careers landing page has no
navigation, so they were removed from the site. They were never complete:
`NavItem.astro` has syntax errors (an unterminated import) and `Nav.astro`
imported a stylesheet from the wrong folder. Treat them as a sketch, not a
working component. `Overlay` and `ToggleButton` stay in the site and were
written to serve this nav.
