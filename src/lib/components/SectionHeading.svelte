<script lang="ts">
	let { title, meta }: { title: string; meta: string } = $props();
</script>

<div class="flex items-baseline gap-4 sm:px-6">
	<h2 class="panel-title">{title}</h2>
	<span class="h-px flex-1 bg-[#cfdad3]"></span>
	<span class="text-xs text-[#5f7d76]">{meta}</span>
</div>
