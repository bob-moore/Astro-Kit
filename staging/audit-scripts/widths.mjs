import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
for (const w of [320, 360, 375, 412, 600, 768, 1024, 1280, 1920]) {
	const p = await (await b.newContext({ viewport: { width: w, height: 800 } })).newPage();
	await p.goto(process.argv[2], { waitUntil: 'networkidle' });
	const r = await p.evaluate(() => { const h = document.querySelector('.site-header__inner').getBoundingClientRect(); const logo = document.querySelector('.site-header__logo').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, headerH: Math.round(h.height), logo: `${Math.round(logo.width)}x${Math.round(logo.height)}` }; });
	console.log(String(w).padStart(5), 'overflow', r.over + 'px', ' header height', r.headerH + 'px', ' logo', r.logo);
}
await b.close();
