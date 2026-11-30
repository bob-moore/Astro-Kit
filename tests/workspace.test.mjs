import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { format, resolveConfig } from 'prettier';
import { compile } from 'sass';

const root = JSON.parse(readFileSync('package.json', 'utf8'));

test('the repository root is the installable Astro package', () => {
	assert.equal(root.name, '@mdmdevops/astro-web-kit');
	assert.equal(root.private, true);
	assert.equal(root.workspaces, undefined);
	assert.ok(existsSync('README.md'));
	assert.ok(existsSync('CHANGELOG.md'));
});

test('staging code is not wired into the package', () => {
	const manifest = readFileSync('package.json', 'utf8');
	assert.doesNotMatch(manifest, /staging/);
});

test('@mdmdevops/astro-web-kit exports the Button Astro component', () => {
	const entry = realpathSync(
		fileURLToPath(import.meta.resolve('@mdmdevops/astro-web-kit')),
	);
	assert.equal(entry, realpathSync('src/index.ts'));

	const barrel = readFileSync(entry, 'utf8');
	assert.match(
		barrel,
		/export \{ default as Button \} from '\.\/components\/Button\.astro';/,
	);

	const button = readFileSync('src/components/Button.astro', 'utf8');
	assert.match(button, /import '\.\.\/styles\/button\.css';/);
	assert.doesNotMatch(button, /button\.scss/);
});

test('Button accepts one or more open-ended variants', () => {
	const button = readFileSync('src/components/Button.astro', 'utf8');

	assert.match(button, /variant\?: string \| string\[\];/);
	assert.match(button, /Array\.isArray\(variant\)/);
	assert.match(button, /`button--\$\{variantName\}`/);
});

test('the package publishes compiled CSS instead of requiring consumer Sass', () => {
	assert.equal(
		root.exports['./styles/button.css'],
		'./src/styles/button.css',
	);
	assert.equal(root.exports['./styles/button.scss'], undefined);
	assert.deepEqual(root.sideEffects, ['**/*.css']);
	assert.ok(existsSync('src/styles/button.css'));

	const css = readFileSync('src/styles/button.css', 'utf8');
	assert.match(css, /\.button--primary/);
	assert.match(css, /\.button--secondary/);
	assert.match(css, /\.button--ghost/);
	assert.doesNotMatch(css, /\.button--(?:ink|accent)/);
});

test('the committed Button CSS matches its SCSS source', async () => {
	const compiled = compile('src/styles/button.scss', { style: 'expanded' });
	const prettierConfig = await resolveConfig('src/styles/button.css');
	const expected = await format(compiled.css, {
		...prettierConfig,
		filepath: 'src/styles/button.css',
	});
	const actual = readFileSync('src/styles/button.css', 'utf8');

	assert.equal(actual, expected);
});
