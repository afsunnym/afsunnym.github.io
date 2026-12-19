<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="flex items-center gap-5 sm:gap-8">
	{@render children()}
	<span class="mt-1 hidden h-[2px] flex-1 bg-ink-900 sm:block" aria-hidden="true"></span>
</div>
