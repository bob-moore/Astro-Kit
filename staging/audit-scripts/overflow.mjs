import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const p = await (await b.newContext({ viewport: { width: +process.argv[3], height: 800 } })).newPage();
await p.goto(process.argv[2], { waitUntil: 'networkidle' });
const r = await p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 0.5 && getComputedStyle(e).position !== 'fixed').slice(0, 8).map(e => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')} right=${e.getBoundingClientRect().right.toFixed(1)} w=${e.getBoundingClientRect().width.toFixed(1)} text="${(e.textContent||'').trim().slice(0,30)}"`); });
console.log(r.join('\n') || 'none');
await b.close();
