<script lang="ts">
	import { cvPdf, portfolioPdf } from '#lib/paths.js';

	const documents = [
		{ href: cvPdf, label: 'Download CV' },
		{ href: portfolioPdf, label: 'Download portfolio' }
	];
</script>

<div class="mt-5 flex flex-wrap gap-3">
	{#each documents as doc}
		<a href={doc.href} data-sveltekit-reload class="outline-button">
			{doc.label}
		</a>
	{/each}
</div>
