<script lang="ts">
	/**
	 * NavigationToggle
	 *
	 * Button that opens and closes a navigation submenu. It only owns the
	 * `aria-expanded` state; navigation.scss reads that attribute to show or
	 * hide the submenu next to it, so no target id is needed.
	 *
	 * @module components
	 * @component NavigationToggle
	 * @author Bob Moore <bob.moore@midwestfamilymadison.com>
	 * @version 1.0.0
	 */
	interface Props {
		label?: string;
		expanded?: boolean;
	}

	let { label = 'Toggle submenu', expanded = $bindable(false) }: Props =
		$props();
</script>

<button
	type="button"
	class="navigation__sub-toggle"
	aria-expanded={expanded}
	onclick={() => (expanded = !expanded)}
>
	<span class="navigation__sub-toggle-icon">
		<svg
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
					d="M10.5858 6.34317L12 4.92896L19.0711 12L12 19.0711L10.5858 17.6569L16.2427 12L10.5858 6.34317Z"
					fill="currentColor"
			/>
		</svg>
	</span>
	<span class="navigation__sub-toggle-label screen-reader-text">{label}</span>
</button>
