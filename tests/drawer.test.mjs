import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { compile } from 'sass';

const root = JSON.parse(readFileSync('package.json', 'utf8'));
const astro = () => readFileSync('src/components/Drawer.astro', 'utf8');
const trigger = () => readFileSync('src/components/DrawerTrigger.astro', 'utf8');

test('Drawer is one Astro component with no trigger component beside it', () => {
	assert.ok(existsSync('src/components/Drawer.astro'));
	assert.ok(!existsSync('src/components/DrawerTrigger.astro'));
	assert.ok(!existsSync('src/components/Drawer.svelte'));
	assert.ok(!existsSync('src/components/Drawer.tsx'));
	assert.ok(!existsSync('src/scripts/drawers.ts'));
	assert.doesNotMatch(readFileSync('src/index.ts', 'utf8'), /DrawerTrigger/);
});

test('Drawer is a native dialog driven by invoker commands, with no store', () => {
	const source = astro();
	assert.match(source, /@component Drawer/);
	assert.match(source, /<dialog/);
	assert.match(source, /closedby="any"/);
	assert.match(source, /command: 'close'/);
	assert.match(source, /drawer__inner/);
	assert.match(source, /drawer--\$\{side\}/);
	assert.match(source, /styles\/components\/drawer\.scss/);
	assert.doesNotMatch(source, /nanostores|showModal\(\)|data-drawer-open/);
	assert.doesNotMatch(source, /@src|@styles|@components/);
});

test('Drawer takes no button or icon props; the close button is a replaceable slot', () => {
	const source = astro();
	const props = source.slice(source.indexOf('type Props'), source.indexOf('} = Astro.props'));
	assert.doesNotMatch(props, /triggerVariant|closeButton|[iI]con/);
	assert.match(props, /\bid: string/);
	assert.doesNotMatch(source, /DrawerTrigger|randomUUID/);
	assert.match(source, /<slot name="close">/);
});

test('the open button is an optional plain Button, on by default', () => {
	const source = astro();
	assert.match(source, /showTrigger\?: boolean/);
	assert.match(source, /showTrigger = true/);
	assert.match(source, /showTrigger\s*&&/);
	assert.match(source, /command: 'show-modal'/);
	assert.match(source, /aria-haspopup="dialog"/);
	assert.match(source, /<slot name="trigger">/);
});

test('Safari gets a backdrop-click fallback only where closedby is missing', () => {
	const source = astro();
	assert.match(source, /<script>/);
	assert.match(source, /'closedBy' in HTMLDialogElement\.prototype/);
	assert.match(source, /getBoundingClientRect\(\)/);
});

test('the stylesheet compiles and slides with CSS only', () => {
	const css = compile('src/styles/components/drawer.scss').css;
	for (const side of ['start', 'end', 'top', 'bottom']) {
		assert.match(css, new RegExp(`\\.drawer--${side}`));
	}
	assert.match(css, /\.drawer\[open\]/);
	assert.match(css, /@starting-style/);
	assert.match(css, /allow-discrete/);
	assert.match(css, /prefers-reduced-motion/);
});

test('the Drawer pulls in no framework or store dependency', () => {
	for (const name of ['nanostores', 'preact']) {
		assert.equal(root.dependencies?.[name], undefined, name);
		assert.equal(root.devDependencies?.[name], undefined, name);
	}
	assert.equal(root.exports['./drawers'], undefined);
});
