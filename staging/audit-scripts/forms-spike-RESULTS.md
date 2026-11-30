# Forms spike: Svelte + bits-ui vs Preact + Mantine

Same schema and validation (`src/shared/`), same 14 behavioural checks (`scripts/e2e.mjs`), run in headless Chromium.
Build: `npx astro build`. Run: `CHROMIUM=<path to chrome-headless-shell> node scripts/e2e.mjs`.

| | Svelte + bits-ui | Preact + Mantine 8 |
| --- | --- | --- |
| Checks passed | 14/14 | 14/14 |
| JS+CSS loaded, gzip | 79.9 KB | 121.1 KB |
| JS+CSS loaded, brotli | 69.3 KB | 103.5 KB |
| Hydration (local, relative) | ~0.8 s | ~1.1 s |
| axe violations | 0 | colour-contrast (Mantine "dimmed" #868e96, 3.3:1), unlabeled dropzone file input |
| Widget source lines | 375 (+55 CSS) | 271 (theme + styles in the library) |

Setup friction, Preact side: Mantine 9 cannot run on Preact (imports React 19.2 `Activity`); Mantine 8 needed explicit
aliases and `noExternal` for SSR (`astro.config.mjs`). A step-button `type` swap submitted the form until keyed.
Svelte side: bits-ui needs `openOnClick` on the combobox, and segment keys must be indexes.
