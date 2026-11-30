# @bmd/astro-kit

Shared Astro components, styles, and tooling for MDM sites. Sites install the
package directly from GitHub and import only what they use.

**Status: first vertical slice.** The package exports the Button component; no
site depends on it yet. The extraction source is `../mwf-careers-lp`; the thin
scaffold that will depend on this is `../astro-starter`.

## Install

```sh
npm install github:bob-moore/astro-kit
```

Pin a tag or commit for reproducible builds:

```sh
npm install github:bob-moore/astro-kit
```

```astro
---
import { Button } from '@bmd/astro-kit';
---

<Button href="/contact/" variant="primary">
    Contact us
</Button>

<Button variant={['secondary', 'compact']}>Save changes</Button>
```

`variant` accepts a string or an array of strings. Each value becomes a BEM
modifier class, so the second example renders with `button--secondary` and
`button--compact`. The package styles `primary`, `secondary`, and `ghost`;
themes can define any additional modifier classes they use.

Button SCSS is maintained as package source and compiled before release. The
component imports the generated CSS, so consuming sites do not need Sass.

## Layout

| Path       | Purpose                                                              |
| ---------- | -------------------------------------------------------------------- |
| `src/`     | Published components, styles, and package entrypoints.               |
| `docs/`    | The extraction plan and remaining decisions.                         |
| `staging/` | Code removed from a site, kept until a second use proves extraction. |
| `tests/`   | Package structure and export checks.                                 |

`staging/from-mwf-careers-lp/` holds what the careers site no longer carries:
the blog (pages, layouts, `PostCard`, `PostList`, `lib/blog.ts`, RSS, sample
posts), `about` and `contact` pages, the contact form, the starter `CTA` and
`FeatureGrid` modules, `PublishDate`, `Canvas`, the old `sections/` copy and the
superseded `ApplyForm`. Paths mirror the site, and the files use the site's
current conventions (flat components, styles under `src/styles/`, JSDoc
headings). Promote a file out of `staging/` into a package when it is ready,
and fix its imports on the way (see `docs/extraction-plan.md`).

## Commands

```
npm install
npm run build:css
npm test
```
