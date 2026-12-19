<script lang="ts">
	let { direction = 'right' }: { direction?: 'left' | 'right' } = $props();

	const path = $derived(
		direction === 'left'
			? 'M20 12H5m0 0 5.5-5.5M5 12l5.5 5.5'
			: 'M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5'
	);
</script>

<svg
	viewBox="0 0 24 24"
	class="h-3.5 w-3.5"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	aria-hidden="true"
>
	<path d={path} stroke-linecap="round" stroke-linejoin="round" />
</svg>
