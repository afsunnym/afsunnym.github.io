<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import SpreadBook from '#lib/components/SpreadBook.svelte';
	import TitleRule from '#lib/components/TitleRule.svelte';
	import { profile } from '#lib/data/profile-fields.js';
	import { portfolioPdf } from '#lib/paths.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);
	const facts = $derived(
		[
			{ label: 'Location', value: project.location },
			{ label: 'Year', value: String(project.year) },
			{
				label: project.contextLabel ?? 'Practice / context',
				value: project.context
			},
			{ label: 'Role', value: project.role },
			{ label: 'Outcome', value: project.outcome },
			{ label: 'Tutor', value: project.tutor },
			{ label: 'Team', value: project.team.join(', ') }
		].filter((fact): fact is { label: string; value: string } => Boolean(fact.value))
	);
	const bookSheets = $derived([
		...project.design.map((sheet) => ({ ...sheet, section: 'Design' })),
		...project.technical.map((sheet) => ({ ...sheet, section: 'Technical drawings' }))
	]);
</script>

{#snippet backLink()}
	<a
		href="/work"
		class="meta-label inline-flex items-center gap-2 text-ink-400 transition-colors hover:text-ink-700"
	>
		<Arrow direction="left" />
		All projects
	</a>
{/snippet}

{#snippet ctaLink(href: string, label: string, external = false)}
	{@const attrs = external
		? { target: '_blank', rel: 'noopener' }
		: { 'data-sveltekit-reload': '' }}
	<a {href} {...attrs} class="outline-button">
		{label}
	</a>
{/snippet}

<svelte:head>
	<title>{project.title} — {profile.name}</title>
	<meta name="description" content={project.description} />
</svelte:head>

<main class="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6">
	<div class="pt-8 sm:px-6">
		{@render backLink()}
	</div>

	<section class="mt-5 grid gap-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-start">
		<div>
			<p class="panel-title">
				{project.categories.join(' · ')}
			</p>
			<div class="mt-4">
				<TitleRule>
					<h1
						class="text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink-900 sm:text-5xl"
					>
						{project.title}
					</h1>
				</TitleRule>
			</div>
			<p class="mt-4 max-w-xl text-base leading-[1.6] text-ink-500">{project.description}</p>

			<dl class="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
				{#each facts as fact}
					<div>
						<dt class="meta-label text-ink-400">
							{fact.label}
						</dt>
						<dd class="mt-1 text-sm leading-snug text-ink-700">{fact.value}</dd>
					</div>
				{/each}
			</dl>

			<div class="mt-7 flex flex-wrap gap-3">
				{#if project.pdfPage}
					{@render ctaLink(
						`${portfolioPdf}#page=${project.pdfPage}`,
						`Portfolio PDF, page ${project.pdfPage}`
					)}
				{/if}
				{#if project.model}
					{@render ctaLink(project.model.protocol, 'ODD protocol (PDF)')}
				{/if}
			</div>
		</div>

		<enhanced:img
			src={project.cover}
			alt={`${project.title} cover image`}
			fetchpriority="high"
			sizes="(min-width: 1400px) 660px, (min-width: 1024px) 45vw, 100vw"
			class="w-full rounded-md border border-line object-cover"
		/>
	</section>

	<p class="mt-8 max-w-3xl text-[15px] leading-[1.65] text-ink-500 sm:px-6">
		{project.overview}
	</p>

	{#if bookSheets.length}
		<section class="mt-12">
			<SectionHeading title="Portfolio pages" meta={`${bookSheets.length} pages`} />
			<div class="mt-5">
				<SpreadBook sheets={bookSheets} />
			</div>
		</section>
	{/if}

	{#if project.model}
		<section class="mt-12">
			<SectionHeading title="Run the model" meta="NetLogo Web export" />
			<div class="mt-5 overflow-hidden rounded-md border border-line bg-white">
				<iframe
					src={project.model.src}
					title={project.model.title}
					height="760"
					loading="lazy"
					class="w-full"
				></iframe>
			</div>
			<p class="mt-3 text-[13px] text-ink-400">
				Press Setup, then Go. If the model does not load in your browser,
				<a
					href={project.model.src}
					target="_blank"
					rel="noopener"
					class="text-ink-700 underline underline-offset-2"
				>
					open it in a new tab
				</a>.
			</p>
		</section>
	{/if}

	{#if project.figures?.length}
		<section class="mt-12">
			<SectionHeading title="Figures" meta={`${project.figures.length} figures`} />
			<div class="mt-5 grid gap-6 sm:grid-cols-2">
				{#each project.figures as fig}
					<figure>
						<a
							href={fig.src}
							target="_blank"
							rel="noopener"
							class="block overflow-hidden rounded-sm border border-line bg-white"
						>
							<img src={fig.src} alt={fig.alt} loading="lazy" decoding="async" class="w-full" />
						</a>
						<figcaption class="mt-2 text-xs leading-snug text-ink-400">{fig.alt}</figcaption>
					</figure>
				{/each}
			</div>
		</section>
	{/if}

	{#if project.links?.length}
		<div class="mt-10 flex flex-wrap gap-3 sm:px-6">
			{#each project.links as link}
				{@render ctaLink(link.href, link.label, true)}
			{/each}
		</div>
	{/if}

	<div class="mt-12 flex items-center gap-3 sm:px-6">
		{@render backLink()}
	</div>
</main>
