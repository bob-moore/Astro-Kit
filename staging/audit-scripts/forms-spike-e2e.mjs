import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const DIST = new URL('../dist/', import.meta.url).pathname;
const TMP = new URL('../.tmp/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const axeSource = await readFile(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');

const server = createServer(async (req, res) => {
	let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	if (path.endsWith('/')) path += 'index.html';
	try {
		const body = await readFile(join(DIST, path));
		res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
		res.end(body);
	} catch {
		res.writeHead(404).end('nf');
	}
});
await new Promise((r) => server.listen(4399, r));

await mkdir(TMP, { recursive: true });
const files = {
	'resume.pdf': Buffer.alloc(2048, 1),
	'samples.docx': Buffer.alloc(4096, 2),
	'notes.txt': Buffer.alloc(100, 3),
	'huge.pdf': Buffer.alloc(6 * 1024 * 1024, 4),
	'extra.pdf': Buffer.alloc(512, 5),
	'extra2.pdf': Buffer.alloc(513, 6),
};
for (const [name, buf] of Object.entries(files)) await writeFile(join(TMP, name), buf);
const f = (n) => join(TMP, n);

const results = {};
const log = (page, ok, msg) => (results[page].checks.push({ ok, msg }), console.log(`${ok ? 'PASS' : 'FAIL'} [${page}] ${msg}`));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });

async function axe(page, name, where) {
	await page.evaluate(axeSource);
	const out = await page.evaluate(async () => {
		const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] });
		return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
	});
	results[name].axe[where] = out;
	console.log(`AXE  [${name}] ${where}: ${out.length ? JSON.stringify(out) : 'no violations'}`);
}

async function measure(name) {
	const ctx = await browser.newContext({ viewport: { width: 800, height: 1000 } });
	const page = await ctx.newPage();
	results[name] = { checks: [], axe: {}, assets: [] };
	const consoleErrors = [];
	page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
	page.on('pageerror', (e) => consoleErrors.push(String(e)));
	const t0 = Date.now();
	page.on('response', async (r) => {
		const url = new URL(r.url());
		if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) {
			const body = await r.body().catch(() => null);
			if (body) results[name].assets.push({ file: url.pathname, raw: body.length, gzip: gzipSync(body).length, br: brotliCompressSync(body).length });
		}
	});
	await page.goto(`http://localhost:4399/${name}/`, { waitUntil: 'networkidle' });
	if (name !== 'baseline') {
		await page.waitForFunction(() => document.querySelector('astro-island') && !document.querySelector('astro-island').hasAttribute('ssr'), null, { timeout: 15000 });
		results[name].hydrateMs = Date.now() - t0;
	}
	return { page, ctx, consoleErrors };
}

async function drive(name) {
	const { page, ctx, consoleErrors } = await measure(name);
	const R = results[name];
	const heading = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');

	// Step 1
	await page.getByLabel(/Full name/).fill('Pat Example');
	await page.getByLabel(/^Email/).fill('pat@example.com');
	await axe(page, name, 'step1');

	// date picker
	try {
		if (name === 'svelte') {
			await page.locator('.dp__trigger').click();
			await page.locator('.dp__day:not([data-disabled]):not([data-outside-month])').first().click();
		} else {
			await page.getByLabel(/Earliest start date/).click();
			await page.locator('.mantine-DateInput-day:not([data-disabled]):not([data-outside])').first().click();
		}
		await page.keyboard.press('Escape').catch(() => {});
		log(name, true, 'date picker opened and a day was picked');
	} catch (e) {
		log(name, false, `date picker: ${String(e).split('\n')[0]}`);
		await page.keyboard.press('Escape');
	}

	await page.getByRole('button', { name: 'Continue' }).click();
	await page.waitForTimeout(150);
	log(name, /Step 2 of 3/.test(await heading()), `focus moves to step heading (got "${await heading()}")`);

	// Empty step 2 → errors
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.waitForTimeout(150);
	const alert = page.getByRole('alert');
	log(name, (await alert.count()) > 0 && /Skills is required/.test(await alert.innerText()) && /Resume and work samples is required/.test(await alert.innerText()), 'empty step shows error summary with both fields');
	log(name, (await page.evaluate(() => document.activeElement?.getAttribute('role'))) === 'alert', 'focus moves to error summary');
	await axe(page, name, 'step2-errors');

	// Multiselect
	try {
		const ms = page.getByLabel(/^Skills/).first();
		await ms.click();
		await ms.pressSequentially('sell');
		await page.getByRole('option', { name: /Consultative selling/ }).click();
		await ms.fill('');
		await ms.pressSequentially('seo');
		await page.getByRole('option', { name: /SEO/ }).first().click();
		await page.keyboard.press('Escape');
		const body = await page.locator('main').innerText();
		log(name, /Consultative selling/.test(body) && /SEO/.test(body), 'multiselect: search + pick two options');
		// keyboard: ArrowDown + Enter
		await ms.focus();
		await ms.fill('');
		await ms.pressSequentially('copy');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');
		await page.keyboard.press('Escape');
		log(name, /Copywriting/.test(await page.locator('main').innerText()), 'multiselect: keyboard-only selection (type, ArrowDown, Enter)');
	} catch (e) {
		log(name, false, `multiselect: ${String(e).split('\n')[0]}`);
	}

	// Dropzone
	const input = page.locator('input[type=file]');
	try {
		await input.setInputFiles([f('resume.pdf'), f('samples.docx')]);
		await page.waitForTimeout(150);
		let body = await page.locator('main').innerText();
		log(name, /resume\.pdf/.test(body) && /samples\.docx/.test(body), 'dropzone: two files accepted and listed');
		await input.setInputFiles([f('notes.txt'), f('huge.pdf')]);
		await page.waitForTimeout(250);
		body = await page.locator('main').innerText();
		log(name, /notes\.txt/.test(body) && /huge\.pdf/.test(body) && !/notes\.txt \(/.test(body), 'dropzone: wrong type and oversize file rejected with messages');
		await input.setInputFiles([f('extra.pdf'), f('extra2.pdf')]);
		await page.waitForTimeout(250);
		body = await page.locator('main').innerText();
		log(name, /extra\.pdf \(/.test(body) && !/extra2\.pdf \(/.test(body), 'dropzone: 3-file cap enforced');
		await page.getByRole('button', { name: 'Remove extra.pdf' }).click();
		log(name, !/extra\.pdf \(/.test(await page.locator('main').innerText()), 'dropzone: remove a file');
	} catch (e) {
		log(name, false, `dropzone: ${String(e).split('\n')[0]}`);
	}
	await axe(page, name, 'step2-filled');

	// Drag-and-drop event path
	try {
		const zone = name === 'svelte' ? page.locator('.dz__zone') : page.locator('.mantine-Dropzone-root');
		const dt = await page.evaluateHandle(() => {
			const d = new DataTransfer();
			d.items.add(new File([new Uint8Array(300)], 'dropped.pdf', { type: 'application/pdf' }));
			return d;
		});
		await page.getByRole('button', { name: 'Remove extra2.pdf' }).click({ timeout: 500 }).catch(() => {});
		await page.getByRole('button', { name: /Remove (samples\.docx)/ }).click();
		await zone.dispatchEvent('dragover', { dataTransfer: dt });
		await zone.dispatchEvent('drop', { dataTransfer: dt });
		await page.waitForTimeout(250);
		log(name, /dropped\.pdf/.test(await page.locator('main').innerText()), 'dropzone: real drag-and-drop event adds a file');
	} catch (e) {
		log(name, false, `drag-drop: ${String(e).split('\n')[0]}`);
	}

	await page.getByRole('button', { name: 'Continue' }).click();
	await page.waitForTimeout(150);
	const review = await page.locator('main').innerText();
	log(name, /Step 3 of 3/.test(review) && /Consultative selling/.test(review) && /resume\.pdf/.test(review), 'review step shows values from both earlier steps');
	if (!/Step 3 of 3/.test(review)) console.log('DEBUG body:', review.replace(/\n+/g, ' | ').slice(0, 700));
	await axe(page, name, 'review');

	await page.getByRole('button', { name: 'Back' }).click();
	await page.waitForTimeout(150);
	log(name, /Consultative selling/.test(await page.locator('main').innerText()) && /resume\.pdf/.test(await page.locator('main').innerText()), 'Back keeps selections and files');
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.waitForTimeout(100);
	await page.getByRole('button', { name: 'Submit application' }).click();
	await page.waitForTimeout(150);
	const payload = await page.getByTestId('payload').innerText().catch(() => '');
	log(name, /skills=consultative-selling/.test(payload) && /resume=resume\.pdf/.test(payload), `submit builds multipart FormData (${payload.slice(0, 90)}…)`);

	R.consoleErrors = consoleErrors;
	if (consoleErrors.length) console.log(`CONSOLE ERRORS [${name}]:`, consoleErrors.slice(0, 5));
	await page.screenshot({ path: join(TMP, `${name}-done.png`) });
	await ctx.close();
}

await measure('baseline').then(({ ctx }) => ctx.close());
await drive('svelte');
await drive('preact');
await browser.close();
server.close();

const sum = (name, key) => results[name].assets.reduce((n, a) => n + a[key], 0);
const kb = (n) => (n / 1024).toFixed(1).padStart(7);
console.log('\nAssets loaded (JS+CSS)            raw      gzip    brotli');
for (const n of ['baseline', 'svelte', 'preact']) {
	console.log(`${n.padEnd(12)} ${kb(sum(n, 'raw'))} KB ${kb(sum(n, 'gzip'))} KB ${kb(sum(n, 'br'))} KB  hydrate≈${results[n].hydrateMs ?? '-'}ms`);
}
for (const n of ['svelte', 'preact']) {
	const pass = results[n].checks.filter((c) => c.ok).length;
	console.log(`${n}: ${pass}/${results[n].checks.length} checks`);
}
await writeFile(join(TMP, 'results.json'), JSON.stringify(results, null, 2));
