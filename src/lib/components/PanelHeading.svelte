<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';

	let {
		title,
		icon,
		divider = true,
		class: className = ''
	}: { title: string; icon?: string; divider?: boolean; class?: string } = $props();
</script>

<p
	class={`${icon ? 'flex items-center gap-3 ' : ''}panel-title${className ? ` ${className}` : ''}`}
>
	{#if icon}
		<Icon name={icon} class="h-4 w-4" />
	{/if}
	{title}
</p>
{#if divider}
	<div class="mt-4 panel-divider"></div>
{/if}
