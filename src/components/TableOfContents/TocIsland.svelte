<script>
	let { items = [], className = 'article-toc card' } = $props();
	let activeId = $state(items[0]?.id ?? '');

	$effect(() => {
		const headings = items
			.map((item) => document.getElementById(item.id))
			.filter(Boolean);

		if (headings.length === 0) return;

		let frame = 0;

		const updateActiveId = () => {
			const activationOffset = Math.min(window.innerHeight * 0.25, 180);
			let current = headings[0];

			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= activationOffset) {
					current = heading;
				} else {
					break;
				}
			}

			if (current?.id) {
				activeId = current.id;
			}
		};

		const scheduleUpdate = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				updateActiveId();
			});
		};

		updateActiveId();
		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate);

		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', scheduleUpdate);
			window.removeEventListener('resize', scheduleUpdate);
		};
	});
</script>

<section class={className}>
	<h2 class="eyebrow">On this page</h2>
	<nav class="article-toc__nav" aria-label="Table of contents">
		{#each items as item}
			<a
				class="article-toc__item article-toc__item--depth-{item.depth}"
				class:is-active={activeId === item.id}
				href="#{item.id}"
			>
				{item.text}
			</a>
		{/each}
	</nav>
</section>
