/**
 * Formats variant names with BEM-style prefix for css classes
 *
 * Empty or whitespace-only names are dropped, so an empty string or
 * empty array yields no classes.
 *
 * @param variant string | string[] The variant name(s) to format
 * @param prefix string The BEM-style prefix to use
 * @returns string[] The formatted variant names with the prefix applied
 */
export const formatVariants = ( variant: string | string[], prefix : string ) => {
	return ( Array.isArray(variant) ? variant : [variant])
		.map((variantName) => variantName.trim())
		.filter(Boolean)
		.map((variantName) => `${prefix}--${variantName}`);
}
