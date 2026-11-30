<script lang="ts">
	/**
	 * ReadingProgress
	 *
	 * Thin bar that fills as the reader moves through the page, or through one
	 * element when `target` is set. Styling is the site's: the root is
	 * `.reading-progress` and the bar is `.reading-progress__indicator`, scaled
	 * on X from 0 to 1.
	 *
	 * @module components
	 * @component ReadingProgress
	 * @author Bob Moore <bob.moore@midwestfamilymadison.com>
	 * @version 1.0.0
	 */
	interface Props {
		class?: string;
		/** CSS selector of the element to measure. Defaults to the whole page. */
		target?: string;
	}

	let { class: className = 'reading-progress', target = '' }: Props = $props();

	let amount = $state(0);

	$effect(() => {
		const element = target
			? document.querySelector<HTMLElement>(target)
			: document.documentElement;
		if (!element) return;

		const update = () => {
			const { top, height } = element.getBoundingClientRect();
			// Starts when the element's top reaches the viewport top, ends when
			// its bottom reaches the viewport bottom. An element shorter than the
			// viewport ends when its bottom leaves the top instead.
			const distance = height - window.innerHeight;
			const ratio = distance > 0 ? -top / distance : -top / height;
			amount = Math.min(Math.max(ratio, 0), 1);
		};

		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		// Catches the element growing (images loading, accordions opening).
		const observer = new ResizeObserver(update);
		observer.observe(element);

		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
			observer.disconnect();
		};
	});
</script>

<div class={className} aria-hidden="true">
	<span
		class="reading-progress__indicator"
		style:transform="scaleX({amount})"
	></span>
</div>
