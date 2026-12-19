<script lang="ts">
	let { label, icon = 'star' }: { label: string; icon?: 'star' | 'mail' } = $props();
</script>

<p class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#3b6a62]">
	<svg
		viewBox="0 0 24 24"
		class="h-4 w-4"
		fill="none"
		stroke="currentColor"
		stroke-width="1.6"
		aria-hidden="true"
	>
		{#if icon === 'mail'}
			<path d="M4 6h16v12H4zM4 7l8 6 8-6" stroke-linejoin="round" />
		{:else}
			<path d="M12 3 6.5 11h3L5 17h4.5L7 21h10l-2.5-4H19l-4.5-6h3L12 3Z" stroke-linejoin="round" />
		{/if}
	</svg>
	{label}
</p>
