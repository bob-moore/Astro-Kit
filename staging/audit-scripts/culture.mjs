import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
import { readFile } from 'node:fs/promises';
const axeSrc = await readFile('/Users/bobmoore/Dev/Sites/forms-spike/node_modules/axe-core/axe.min.js', 'utf8');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const sect = (p) => p.locator('section:has-text("Life at Mid-West Family")').first();
for (const w of [320, 375, 768, 1024, 1280, 1920]) {
	const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
	await p.goto('http://localhost:4393/', { waitUntil: 'networkidle' });
	await sect(p).scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
	const r = await p.evaluate(() => { const s = [...document.querySelectorAll('section')].find(e => e.textContent.includes('Life at Mid-West Family')); const imgs = [...s.querySelectorAll('img')]; return { overflow: s.scrollWidth - s.clientWidth, pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, imgs: imgs.map(i => `${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)} loaded=${i.complete && i.naturalWidth > 0} src=${i.currentSrc.split('/').pop().replace(/\.[A-Za-z0-9_]{6}_/, '_')}`) }; });
	console.log(`${String(w).padStart(5)}px section overflow ${r.overflow}  page overflow ${r.pageOverflow}\n        ${r.imgs.join('\n        ')}`);
	if (w === 1280 || w === 375) await sect(p).screenshot({ path: `/tmp/culture-${w}.png` });
	if (w === 1280) { await p.evaluate(axeSrc); const a = await p.evaluate(async () => { const s = [...document.querySelectorAll('section')].find(e => e.textContent.includes('Life at Mid-West Family')); const x = await window.axe.run(s, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }); return { v: x.violations.map(v => v.id), inc: x.incomplete.map(i => i.id) }; }); console.log('        axe:', a.v.join(',') || 'no violations', '| incomplete:', a.inc.join(',') || 'none'); }
	await ctx.close();
}
await b.close();
