import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const ok = (c, m) => console.log(`${c ? 'PASS' : 'FAIL'} ${m}`);
for (const [w, reduced] of [[1280, 'no-preference'], [375, 'no-preference'], [1280, 'reduce']]) {
	const ctx = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: reduced });
	const p = await ctx.newPage();
	await p.goto('http://localhost:4393/', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
	const label = `${w}px ${reduced}`;
	for (const title of ['SEO Technician', 'Account Executive']) {
		await p.locator('#roles').scrollIntoViewIfNeeded();
		await p.getByRole('link', { name: new RegExp('^' + title) }).first().click();
		await p.waitForTimeout(100);
		const before = await p.evaluate(() => scrollY);
		await p.locator('#role-' + (title.startsWith('SEO') ? 'seo' : 'ae') + ' [data-apply-role]').click();
		await p.waitForTimeout(1500);
		const r = await p.evaluate(() => { const a = document.getElementById('apply'); const sel = a?.querySelector('select'); const f = document.activeElement; return { top: Math.round(a.getBoundingClientRect().top), scrollY: Math.round(scrollY), role: sel?.value, focus: f ? `${f.tagName.toLowerCase()}[name=${f.getAttribute('name')}]` : null, hash: location.hash }; });
		ok(r.top >= -2 && r.top <= 40, `${label} · ${title}: form scrolled into view (form top ${r.top}px, scrollY ${before} → ${r.scrollY})`);
		ok(r.role === title || r.role?.startsWith(title.slice(0, 8)), `${label} · ${title}: form role is "${r.role}"`);
		ok(/input\[name=name\]/.test(r.focus ?? ''), `${label} · ${title}: focus on first empty field (${r.focus})`);
	}
	// general application link
	await p.locator('#roles').scrollIntoViewIfNeeded();
	await p.getByRole('link', { name: 'Send a general application' }).first().click(); await p.waitForTimeout(1500);
	const g = await p.evaluate(() => ({ top: Math.round(document.getElementById('apply').getBoundingClientRect().top), role: document.querySelector('#apply select')?.value }));
	ok(g.top >= -2 && g.top <= 40 && /General interest/.test(g.role), `${label} · general application: top ${g.top}px, role "${g.role}"`);
	await ctx.close();
}
await b.close();
