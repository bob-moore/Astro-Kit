---
name: new-post
description: Add a blog post with the right frontmatter, category and tags, and confirm the taxonomy routes generate. Use when writing or porting a post.
---

# New post

Posts are the only content collection. Schema: `src/content.config.ts`.

## Steps

1. **Create** `src/content/posts/<slug>.md` (or `.mdx`). The filename is the
   slug; the URL is `/blog/<category-slug>/<slug>/`.

2. **Frontmatter**:

    ```yaml
    ---
    title: The post title
    description: One real sentence. Doubles as the meta description and the archive excerpt.
    category: Guides
    tags:
        - astro
        - performance
    publishDate: 2026-03-01
    updatedDate: 2026-03-12 # optional
    author: Real Name # optional — omit rather than invent
    draft: false
    ---
    ```

    The schema is `.strict()`: an unknown key fails the build. `description` is
    required and must be unique across the site.

3. **Category vs tags.** `category` is single, required, and owns the URL.
   Reusing an existing category keeps the archive meaningful — check
   `src/content/posts/` before inventing one. `tags` are optional,
   cross-cutting, and each generates `/blog/tag/<tag>/`.

4. **Author.** Only a real, attributable person. Omit the field rather than
   inventing a byline — it becomes a `BlogPosting.author` claim.

5. **Drafts** (`draft: true`) are excluded from every route, archive and feed.

6. **MDX** can use the components registered in `src/lib/mdx-components.ts`
   without importing them.

## Verify

```
npm run build && npm test
```

Confirm the post, its category archive, and each tag archive all appear in the
build output, and that the post is in `dist/rss.xml`.
