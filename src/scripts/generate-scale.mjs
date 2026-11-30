#!/usr/bin/env node
/**
 * Generates src/styles/_scale.scss from the modular-scale definition below.
 *
 * The scale is derived, never hand-edited. To change the system, edit CONFIG
 * and re-run `npm run scale`. Editing _scale.scss directly will be overwritten.
 *
 * Model
 * -----
 * Every step is an exponent on a ratio, anchored at 1rem on step 300:
 *
 *   n = (step - 300) / 100
 *   min = ratioMin ** n
 *   max = ratioMax ** n
 *
 * A fluid token interpolates linearly between `min` at VIEWPORT.min and `max`
 * at VIEWPORT.max, expressed as clamp(min, intercept + slope*vw, max):
 *
 *   slope     = 1600 * (max - min) / (vMax - vMin)     // rem per 1vw
 *   intercept = min - slope * vMin / 1600
 *
 * Below the anchor (n <= 0) the two ratios invert — ratioMax ** n becomes
 * SMALLER than ratioMin ** n, which yields clamp(min, ..., max) with min > max.
 * CSS resolves that to the min and the token silently stops scaling. Sub-anchor
 * steps therefore use `max = min * ratioMin`: one gentle step of growth, in the
 * ramp's own ratio. That rule reproduces the previously hand-patched step-300
 * values of the base and larger ramps exactly.
 */

const CONFIG = {
	anchorStep: 300,
	anchorRem: 1,
	steps: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],

	// Fluid interpolation window. Matches the `sm` and `xl` breakpoints in
	// src/styles/_mixins.scss so the fluid range spans the same span the
	// layout breakpoints do.
	viewport: { min: 640, max: 1280 },

	precision: 3,

	// Type ramps. `suffix` is appended to the base --clamp token name.
	typeRamps: [
		{
			suffix: '',
			ratioMin: 1.125,
			ratioMax: 1.25,
			label: 'editorial / default — Major Second to Major Third',
		},
		{
			suffix: '--larger',
			ratioMin: 1.25,
			ratioMax: 1.33,
			label: 'marketing / hero — Major Third to Perfect Fourth',
		},
		{
			suffix: '--smaller',
			ratioMin: 1.067,
			ratioMax: 1.2,
			label: 'dense UI — Minor Second to Minor Third',
		},
	],

	// Spacing uses the base ramp only. Steps at or below the anchor are fixed:
	// the 1rem anchor is the stable reference all other rhythm is measured
	// against, and sub-anchor gaps are too small for fluid growth to read.
	//
	// Spacing has its own, wider step list than type: 50 for tight gaps, then
	// 100-1600 for layout rhythm. `fixed` pins an off-ratio step to a chosen
	// rem value, since step 50 on the ramp (0.745rem) would sit almost on top
	// of step 100 (0.79rem).
	spacing: {
		ratioMin: 1.125,
		ratioMax: 1.25,
		fluidFromStep: 400,
		steps: [50, ...Array.from({ length: 16 }, (_, i) => (i + 1) * 100)],
		fixed: { 50: 0.5 },
	},

	// Off-ratio utility step. Kept at its designed value rather than forced
	// onto the 1.125 ramp (which would put it at 0.702rem).
	utilityStep: { name: 50, rem: 0.64, ratioMin: 1.125 },
};

const round = (n, p = CONFIG.precision) => Number(n.toFixed(p));
const rem = (n) => `${round(n)}rem`;
const exponent = (step) => (step - CONFIG.anchorStep) / 100;

function endpoints(step, ratioMin, ratioMax) {
	const n = exponent(step);
	const min = CONFIG.anchorRem * ratioMin ** n;
	// Below the anchor the ratios invert; grow by one step of the ramp's own
	// minimum ratio instead of letting max fall under min.
	const max = n > 0 ? CONFIG.anchorRem * ratioMax ** n : min * ratioMin;
	return { min: round(min), max: round(max) };
}

function fluid(min, max) {
	if (round(max) <= round(min)) return rem(min);
	const { min: vMin, max: vMax } = CONFIG.viewport;
	const slope = (1600 * (max - min)) / (vMax - vMin);
	const intercept = min - (slope * vMin) / 1600;
	return `clamp(${rem(min)}, ${rem(intercept)} + ${round(slope)}vw, ${rem(max)})`;
}

const lines = [];
const push = (s = '') => lines.push(s);

const { min: vMin, max: vMax } = CONFIG.viewport;

push('// GENERATED FILE — do not edit by hand.');
push('// Source: scripts/generate-scale.mjs   Regenerate: npm run scale');
push('// ---------------------------------------------------------------');
push(
	`// Modular scale anchored at ${CONFIG.anchorRem}rem on step ${CONFIG.anchorStep}.`,
);
push(
	`// Fluid tokens interpolate between ${vMin}px and ${vMax}px (the \`sm\` and`,
);
push(
	'// `xl` breakpoints in _mixins.scss), then hold flat outside that range.',
);
push('// ---------------------------------------------------------------');
push('// Ramps:');
for (const r of CONFIG.typeRamps) {
	push(
		`//   --font-size--<step>--clamp${r.suffix}  ${r.ratioMin} -> ${r.ratioMax}  (${r.label})`,
	);
}
push('');
push(':root {');

// ---- Spacing -------------------------------------------------------------
const spacingEndpoints = (step) => {
	const fixed = CONFIG.spacing.fixed[step];
	if (fixed !== undefined) return { min: fixed, max: fixed };
	return endpoints(step, CONFIG.spacing.ratioMin, CONFIG.spacing.ratioMax);
};

push('\t// Spacing — static');
for (const step of CONFIG.spacing.steps) {
	const { min } = spacingEndpoints(step);
	push(`\t--spacing-size--${step}: ${rem(min)};`);
}
push('');
push(
	`\t// Spacing — fluid. Steps below ${CONFIG.spacing.fluidFromStep} are fixed: the`,
);
push(
	'\t// anchor is the stable reference for all rhythm, and sub-anchor gaps are',
);
push('\t// too small for fluid growth to be perceptible.');
for (const step of CONFIG.spacing.steps) {
	const { min, max } = spacingEndpoints(step);
	const value =
		step < CONFIG.spacing.fluidFromStep ? rem(min) : fluid(min, max);
	push(`\t--spacing-size--${step}--clamp: ${value};`);
}

// ---- Type ----------------------------------------------------------------
push('');
push('\t// Type — off-ratio utility step for microcopy.');
const u = CONFIG.utilityStep;
push(`\t--font-size--${u.name}: ${rem(u.rem)};`);
push(
	`\t--font-size--${u.name}--clamp: ${fluid(u.rem, round(u.rem * u.ratioMin))};`,
);

for (const step of CONFIG.steps) {
	push('');
	const base = endpoints(
		step,
		CONFIG.typeRamps[0].ratioMin,
		CONFIG.typeRamps[0].ratioMax,
	);
	push(`\t--font-size--${step}: ${rem(base.min)};`);
	for (const ramp of CONFIG.typeRamps) {
		const { min, max } = endpoints(step, ramp.ratioMin, ramp.ratioMax);
		push(
			`\t--font-size--${step}--clamp${ramp.suffix}: ${fluid(min, max)};`,
		);
	}
}

push('}');
push('');

const { writeFileSync } = await import('node:fs');
const { fileURLToPath } = await import('node:url');
const out = fileURLToPath(
	new URL('../styles/_scale.scss', import.meta.url),
);
writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${out} (${lines.length} lines, viewport ${vMin}-${vMax}px)`);
