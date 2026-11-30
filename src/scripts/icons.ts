import iconSet from '@iconify-json/material-symbols/icons.json';

export type IconVariant = 'outlined' | 'rounded' | 'sharp';

type IconData = { body: string; width?: number; height?: number };
type IconSet = {
	icons: Record<string, IconData>;
	aliases?: Record<string, Partial<IconData> & { parent: string }>;
	width: number;
	height: number;
};

const set = iconSet as unknown as IconSet;

/** Iconify suffix per variant, as [outline (unfilled), filled]. */
const suffixes: Record<IconVariant, [string, string]> = {
	outlined: ['-outline', ''],
	rounded: ['-outline-rounded', '-rounded'],
	sharp: ['-outline-sharp', '-sharp'],
};

/**
 * Looks up a Material Symbols icon in `@iconify-json/material-symbols` at
 * build time, so pages ship inline SVG instead of an icon font. Names are
 * the underscore-separated names shown on fonts.google.com/icons.
 */
export function getIcon(name: string, variant: IconVariant, filled: boolean) {
	if (!/^[a-z0-9_]+$/.test(name)) {
		throw new Error(
			`Invalid Material Symbols name "${name}". Copy its underscore-separated name from fonts.google.com/icons.`,
		);
	}
	if (!(variant in suffixes)) {
		throw new Error(
			`Unknown icon variant "${variant}". Use ${Object.keys(suffixes).join(', ')}.`,
		);
	}
	const key = name.replaceAll('_', '-') + suffixes[variant][filled ? 1 : 0];
	const alias = set.aliases?.[key];
	const icon = set.icons[key] ?? (alias && { ...set.icons[alias.parent], ...alias });
	if (!icon?.body) {
		throw new Error(
			`Material Symbols icon "${name}" (${variant}${filled ? ', filled' : ''}) was not found in @iconify-json/material-symbols.`,
		);
	}
	const width = icon.width ?? set.width;
	const height = icon.height ?? set.height;
	return { viewBox: `0 0 ${width} ${height}`, body: icon.body };
}
