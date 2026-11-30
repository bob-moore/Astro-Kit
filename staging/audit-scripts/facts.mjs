import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
let bad = 0;
for (const w of [320, 375, 600, 768, 1024, 1280, 1920]) {
	const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
	await p.goto('http://localhost:4393/#role-farm', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
	for (const n of [1, 2, 3, 4, 5, 6]) {
		const r = await p.evaluate((n) => {
			const list = document.querySelector('#role-farm .fact-list');
			const base = list.querySelector('.fact-list__item');
			const items = [...list.children];
			while (list.children.length < n) list.appendChild(base.cloneNode(true));
			while (list.children.length > n) list.lastElementChild.remove();
			const box = list.getBoundingClientRect();
			const problems = [];
			for (const it of list.children) {
				const r = it.getBoundingClientRect();
				if (r.left < box.left - 0.5 || r.right > box.right + 0.5) problems.push('item outside box');
				for (const t of it.querySelectorAll('dt,dd')) { const tr = t.getBoundingClientRect(); if (tr.right > box.right + 0.5) problems.push('text overflows'); if (t.scrollWidth > t.clientWidth + 1) problems.push('text clipped'); }
			}
			const page = document.documentElement.scrollWidth - document.documentElement.clientWidth;
			if (page > 0 && box.right > innerWidth) problems.push('page overflow from list');
			return { problems, h: Math.round(box.height) };
		}, n);
		if (r.problems.length) { bad++; console.log(`FAIL width ${w} items ${n}: ${[...new Set(r.problems)].join(', ')}`); }
	}
	if (w === 375 || w === 1280) { await p.evaluate(() => document.querySelector('#role-farm .fact-list').scrollIntoView({ block: 'center' })); await p.locator('#role-farm header').first().screenshot({ path: `/tmp/facts-${w}.png` }); }
}
console.log(bad === 0 ? 'PASS: 1-6 facts lay out cleanly at 320, 375, 600, 768, 1024, 1280, 1920' : `${bad} failures`);
await b.close();
