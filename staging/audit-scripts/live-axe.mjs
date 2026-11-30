import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
import { readFile } from 'node:fs/promises';
const axeSrc = await readFile('/Users/bobmoore/Dev/Sites/forms-spike/node_modules/axe-core/axe.min.js', 'utf8');
const URL = process.argv[2];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const run = async (page, label) => {
	await page.evaluate(axeSrc);
	const r = await page.evaluate(async () => {
		const x = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
		return { v: x.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' ') + ' :: ' + (n.any[0] || n.none[0] || n.all[0] || {}).message).slice(0, 4) })), passes: x.passes.length, incomplete: x.incomplete.map(i => i.id) };
	});
	console.log(`${label}: ${r.v.length} violations, ${r.passes} rules passed, incomplete: ${r.incomplete.join(',') || 'none'}`);
	for (const v of r.v) console.log('  -', v.id, `(${v.impact})`, v.help, '\n     ', v.nodes.join('\n      '));
};
for (const [w, h] of [[375, 800], [1280, 900]]) {
	const ctx = await b.newContext({ viewport: { width: w, height: h } });
	const page = await ctx.newPage();
	await page.goto(URL, { waitUntil: 'networkidle' });
	await page.waitForTimeout(800);
	await run(page, `${w}px default`);
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	console.log(`${w}px horizontal overflow: ${overflow}px`);
	// error state of the first apply form
	const submit = page.getByRole('button', { name: 'Submit application' }).first();
	await submit.click();
	await page.waitForTimeout(300);
	await run(page, `${w}px apply form with errors`);
	await ctx.close();
}
await b.close();
