import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile } from 'sass';

const astro = () => readFileSync('src/components/ReadingProgress.astro', 'utf8');
const css = () =>
	compile('src/styles/components/reading-progress.scss').css;

test('ReadingProgress is CSS only: no script, no Svelte island', () => {
	const source = astro();
	assert.match(source, /@component ReadingProgress/);
	assert.match(source, /reading-progress__indicator/);
	assert.match(source, /aria-hidden="true"/);
	assert.match(source, /styles\/components\/reading-progress\.scss/);
	assert.doesNotMatch(source, /<script/);
	assert.doesNotMatch(source, /@src|@styles|@components/);
});

test('ReadingProgress is exported from the barrel', () => {
	assert.match(
		readFileSync('src/index.ts', 'utf8'),
		/export \{ default as ReadingProgress \} from '\.\/components\/ReadingProgress\.astro'/,
	);
});

test('reading-progress.scss uses a scroll timeline behind @supports', () => {
	const out = css();
	assert.match(out, /@layer components/);
	assert.match(out, /@supports \(animation-timeline: scroll\(\)\)/);
	assert.match(out, /animation-timeline: scroll\(root\)/);
	assert.match(out, /scaleX\(0\)/);
	assert.match(out, /scaleX\(1\)/);
	assert.match(out, /\.reading-progress \{\s*display: none/);
});
