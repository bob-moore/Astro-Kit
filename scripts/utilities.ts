
/**
 * Formats variant names with BEM-style prefix for css classes
 *
 * @param variant string | string[] The variant name(s) to format
 * @param prefix string The BEM-style prefix to use
 * @returns string[] The formatted variant names with the prefix applied
 */
export const formatVariants = ( variant: string | string[], prefix : string ) => {
	return ( Array.isArray(variant) ? variant : [variant])
		.map((variantName) => `${prefix}--${variantName.trim()}`)
		.filter(Boolean);;
}
