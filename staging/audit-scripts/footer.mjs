import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
import { readFile } from 'node:fs/promises';
const axeSrc = await readFile('/Users/bobmoore/Dev/Sites/forms-spike/node_modules/axe-core/axe.min.js', 'utf8');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const ok = (c, m) => console.log(`${c ? 'PASS' : 'FAIL'} ${m}`);
for (const w of [320, 375, 768, 1280]) {
	const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
	await p.goto('http://localhost:4393/', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
	const f = p.locator('footer');
	await f.scrollIntoViewIfNeeded();
	const ov = await p.evaluate(() => { const e = document.querySelector('footer'); return e.scrollWidth - e.clientWidth; });
	ok(ov <= 0, `${w}px footer has no horizontal overflow`);
	if (w === 1280) {
		const link = f.getByRole('link', { name: /Privacy policy/ });
		const read = () => link.evaluate(e => { const c = getComputedStyle(e); return { color: c.color, thick: c.textDecorationThickness }; });
		const before = await read(); await link.hover(); await p.waitForTimeout(300); const during = await read();
		ok(before.color !== during.color && /220, 179, 98/.test(during.color), `hover: ${before.color} ${before.thick} → ${during.color} ${during.thick}`);
		await p.mouse.move(0, 0); await link.focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(300);
		const foc = await link.evaluate(e => { const c = getComputedStyle(e); return { color: c.color, outline: c.outlineStyle + ' ' + c.outlineWidth }; });
		ok(/220, 179, 98/.test(foc.color) && /solid 2px/.test(foc.outline), `keyboard focus: ${foc.color}, outline ${foc.outline}`);
		for (const name of [/Facebook/, /View on Maps/, /FCC EEO/, /\(608\)/]) { const l = f.getByRole('link', { name }); await l.hover(); await p.waitForTimeout(250); ok(/220, 179, 98/.test(await l.evaluate(e => getComputedStyle(e).color)), `hover works on ${name}`); }
		await p.evaluate(axeSrc);
		const a = await p.evaluate(async () => { const x = await window.axe.run(document.querySelector('footer'), { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice'] }); return { v: x.violations.map(v => v.id + ':' + v.nodes.map(n => n.target.join(' ')).join('|')), inc: x.incomplete.map(i => i.id) }; });
		ok(a.v.length === 0, `axe footer: ${a.v.join(' ; ') || 'no violations'} (incomplete: ${a.inc.join(',') || 'none'})`);
		await f.screenshot({ path: '/tmp/footer-1280.png' });
		await p.locator('section:has-text("Step up and make an impact")').first().screenshot({ path: '/tmp/cta-1280.png' });
	}
	if (w === 375) { await f.screenshot({ path: '/tmp/footer-375.png' }); await p.locator('section:has-text("Step up and make an impact")').first().screenshot({ path: '/tmp/cta-375.png' }); }
}
await b.close();
