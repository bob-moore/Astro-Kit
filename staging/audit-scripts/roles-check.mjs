import { chromium } from '/Users/bobmoore/Dev/Sites/forms-spike/node_modules/playwright/index.mjs';
import { readFile } from 'node:fs/promises';
const axeSrc = await readFile('/Users/bobmoore/Dev/Sites/forms-spike/node_modules/axe-core/axe.min.js', 'utf8');
const URL = 'http://localhost:4393/';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const ok = (c, m) => console.log(`${c ? 'PASS' : 'FAIL'} ${m}`);

// JS on, desktop
let ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
let p = await ctx.newPage();
const errors = []; p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.goto(URL, { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
const visible = () => p.$$eval('[data-role-panel]', els => els.filter(e => getComputedStyle(e).display !== 'none').map(e => e.id));
ok(JSON.stringify(await visible()) === '["role-ae"]', `only the first role shows at load: ${JSON.stringify(await visible())}`);
await p.locator('#roles').scrollIntoViewIfNeeded();
await p.screenshot({ path: '/tmp/roles-desktop.png', clip: await p.locator('#roles').boundingBox() });
await p.getByRole('link', { name: /SEO Technician/ }).first().click();
await p.waitForTimeout(200);
ok(JSON.stringify(await visible()) === '["role-seo"]', `clicking SEO switches the panel: ${JSON.stringify(await visible())}`);
ok(await p.evaluate(() => location.hash) === '#role-seo', 'hash updated to #role-seo');
ok(await p.getByRole('link', { name: /SEO Technician/ }).first().getAttribute('aria-current') === 'true', 'aria-current moves to the chosen role');
ok(await p.getByRole('link', { name: /Account Executive/ }).first().getAttribute('aria-current') === null, 'previous role loses aria-current');
await p.goBack().catch(() => {});
// deep link
await p.goto(URL + '#role-farm', { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
ok(JSON.stringify(await visible()) === '["role-farm"]', `deep link #role-farm shows the farm role: ${JSON.stringify(await visible())}`);
// keyboard
await p.getByRole('link', { name: /Account Executive/ }).first().focus();
await p.keyboard.press('Enter');
await p.waitForTimeout(200);
ok(JSON.stringify(await visible()) === '["role-ae"]', 'keyboard Enter on a role link switches the panel');
await p.evaluate(axeSrc);
const axe = await p.evaluate(async () => { const r = await window.axe.run(document.querySelector('#roles'), { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice'] }); return { v: r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | ')), inc: r.incomplete.map(i => i.id) }; });
ok(axe.v.length === 0, `axe on #roles: ${axe.v.join(' ; ') || 'no violations'} (incomplete: ${axe.inc.join(',') || 'none'})`);
ok(errors.length === 0, `no console errors ${errors.slice(0,2).join(' | ')}`);
await ctx.close();

// mobile
ctx = await b.newContext({ viewport: { width: 375, height: 800 } });
p = await ctx.newPage();
await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
ok(await p.evaluate(() => { const r = document.querySelector('#roles'); return r.scrollWidth - r.clientWidth; }) <= 0, 'the roles section has no horizontal overflow at 375px');
await p.locator('#roles').scrollIntoViewIfNeeded();
await p.screenshot({ path: '/tmp/roles-mobile.png', clip: await p.locator('#roles').boundingBox() });
await ctx.close();

// no JS
ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, javaScriptEnabled: false });
p = await ctx.newPage();
await p.goto(URL, { waitUntil: 'load' });
const stacked = await p.$$eval('[data-role-panel]', els => els.filter(e => getComputedStyle(e).display !== 'none').length);
ok(stacked === 4, `no JavaScript: all 4 roles are visible and linkable (${stacked})`);
await b.close();
