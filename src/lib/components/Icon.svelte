<script lang="ts">
	let { name, class: className = '' }: { name: string; class?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	class={className}
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	aria-hidden="true"
>
	{#if name === 'role' || name === 'work'}
		<rect x="3" y="7" width="18" height="13" rx="2" />
		<path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
	{:else if name === 'experience'}
		<circle cx="12" cy="12" r="9" />
		<path d="M12 7v5l3 2" stroke-linecap="round" />
	{:else if name === 'pin'}
		<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" stroke-linejoin="round" />
		<circle cx="12" cy="10" r="2.5" />
	{:else if name === 'person'}
		<circle cx="12" cy="8" r="3.5" />
		<path d="M5 20c1-3.5 4-5 7-5s6 1.5 7 5" stroke-linecap="round" />
	{:else if name === 'document'}
		<path
			d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
			stroke-linejoin="round"
		/>
		<path d="M14 3v5h5" stroke-linejoin="round" />
	{:else if name === 'mail'}
		<rect x="3" y="5" width="18" height="14" rx="2" />
		<path d="m3 7 9 6 9-6" stroke-linejoin="round" />
	{:else if name === 'linkedin'}
		<rect x="3" y="3" width="18" height="18" rx="2" />
		<path d="M8 10v7M8 7v.5M12 17v-4a2 2 0 0 1 4 0v4" stroke-linecap="round" />
	{:else if name === 'globe' || name === 'languages'}
		<circle cx="12" cy="12" r="9" />
		<path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
	{:else if name === 'skills'}
		<circle cx="12" cy="12" r="3" />
		<path
			d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
			stroke-linecap="round"
		/>
	{:else if name === 'education'}
		<path d="m2 9 10-5 10 5-10 5L2 9Z" stroke-linejoin="round" />
		<path d="M6 11v5c3 2 9 2 12 0v-5" stroke-linecap="round" />
	{:else}
		<path d="M12 21c0-6 3-11 8-13-1 6-3 11-8 13Z" stroke-linejoin="round" />
		<path d="M12 21c0-5-2-9-6-11 1 5 2 9 6 11Z" stroke-linejoin="round" />
	{/if}
</svg>
