# Audit scripts (from the mwf-careers-lp build)

Throwaway Playwright scripts used to verify the careers page in a real browser.
They are kept as the starting point for a repeatable `npm run audit` in the
core package. They are site-specific in their selectors and hard-code paths.

| Script | What it checks |
| --- | --- |
| `serve.mjs <dist> <port>` | Static server for `dist/` with gzip, to approximate Cloudflare. |
| `live-axe.mjs <url>` | axe (WCAG 2.0 to 2.2 AA plus best-practice) at 375 and 1280 px, plus the form's error state. |
| `overflow.mjs <url> <width>` | Lists elements wider than the viewport. |
| `widths.mjs <url>` | Horizontal overflow and header height at 320 to 1920 px. |
| `roles-check.mjs` | Positions section: switching, hash, deep link, keyboard, no-JavaScript fallback, axe, overflow. |
| `apply-scroll.mjs` | Apply buttons scroll to the form, pre-select the role and focus the first field (desktop, phone, reduced motion). |
| `faq.mjs` | FAQ renders, exclusive group, structured data matches the page. |
| `footer.mjs` | Footer hover, focus ring, target size, overflow, axe. |
| `facts.mjs` | `FactList` with 1 to 6 items at seven widths. |
| `culture.mjs` | Culture photos: sizes, loading, overflow, axe. |
| `sticky.mjs` | Sticky sidebar travels while scrolling. |
| `forms-spike-e2e.mjs`, `forms-spike-RESULTS.md` | The Svelte + bits-ui versus Preact + Mantine experiment and its results. |

## Running them

- They import Playwright from `../forms-spike/node_modules/playwright`; point that at a real
  install (add `playwright` and `axe-core` as dev dependencies of the package that owns the audit).
- Playwright 1.64 expects a newer Chromium build than the cached one on this machine, so pass the
  cached headless shell: `CHROMIUM=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1234/*/chrome-headless-shell)`
  (the scripts call `chromium.launch({ executablePath: process.env.CHROMIUM })`).
- Lighthouse is run with `npx lighthouse@12 <url> --form-factor=mobile --chrome-flags="--headless=new --no-sandbox"`
  and `CHROME_PATH` set to the cached "Google Chrome for Testing" binary.
- The scripts expect `dist/` served on a local port (`serve.mjs`) and the careers page's markup.
