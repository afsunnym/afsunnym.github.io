<script lang="ts">
	let { title, meta }: { title: string; meta: string } = $props();
</script>

<div class="flex items-baseline gap-4 sm:px-6">
	<h2 class="panel-title">{title}</h2>
	<span class="h-px flex-1 bg-line"></span>
	<span class="text-xs text-ink-400">{meta}</span>
</div>
