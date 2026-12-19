<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { spreadsOf } from '#lib/spreads.js';

	type BookSheet = { src: string; alt: string; page: number; section: string };

	let { sheets }: { sheets: BookSheet[] } = $props();

	let anchor = $state(0);
	let book: HTMLDivElement | undefined = $state();
	const wide = new MediaQuery('(min-width: 640px)');

	const views = $derived(
		wide.current
			? spreadsOf(sheets)
			: spreadsOf(sheets)
					.flat()
					.map((sheet) => [sheet])
	);
	const currentIndex = $derived(
		Math.max(
			views.findIndex((view) => view.some((sheet) => sheet.page === anchor)),
			0
		)
	);
	const current = $derived(views[currentIndex]);

	function turn(step: number) {
		const target = views[currentIndex + step];
		if (target?.length) anchor = target[0].page;
	}

	function onKeydown(event: KeyboardEvent) {
		if (!book || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
		const box = book.getBoundingClientRect();
		if (box.bottom < 0 || box.top > window.innerHeight) return;
		turn(event.key === 'ArrowLeft' ? -1 : 1);
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="sm:px-6">
	<div bind:this={book} class="overflow-hidden rounded-md border border-line bg-white">
		<div class="grid {current.length === 1 ? '' : 'sm:grid-cols-2 sm:divide-x sm:divide-line'}">
			{#each current as sheet (sheet.page)}
				<figure>
					<a
						href={sheet.src}
						target="_blank"
						rel="noopener"
						class="block"
						aria-label={`Open page ${sheet.page} larger`}
					>
						<img
							src={sheet.src}
							alt={sheet.alt}
							width="1191"
							height="1684"
							decoding="async"
							class="w-full"
						/>
					</a>
					<figcaption class="border-t border-line px-3 py-2 text-xs leading-snug text-ink-400">
						{sheet.section} · page {sheet.page} — {sheet.alt}
					</figcaption>
				</figure>
			{/each}
		</div>
	</div>

	<div class="mt-4 flex items-center justify-center gap-5">
		<button
			type="button"
			class="outline-button disabled:pointer-events-none disabled:opacity-40"
			aria-label="Previous spread"
			disabled={currentIndex === 0}
			onclick={() => turn(-1)}
		>
			<Arrow direction="left" />
		</button>
		<span class="text-xs tabular-nums text-ink-400">{currentIndex + 1} / {views.length}</span>
		<button
			type="button"
			class="outline-button disabled:pointer-events-none disabled:opacity-40"
			aria-label="Next spread"
			disabled={currentIndex >= views.length - 1}
			onclick={() => turn(1)}
		>
			<Arrow />
		</button>
	</div>
</div>
