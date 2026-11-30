---
title: Hello world
description: The first post, showing the category and tag taxonomy at work.
category: Announcements
tags:
    - starter
    - meta
publishDate: 2026-01-15
---

Replace this post. It exists so the blog routes, the category archive, and the
tag archive all have something to generate from on a fresh clone.

## Taxonomy

`category` is a single required value and owns the post's URL:
`/blog/<category>/<slug>/`. `tags` are optional and cross-cutting, each one
generating `/blog/tag/<tag>/`.
