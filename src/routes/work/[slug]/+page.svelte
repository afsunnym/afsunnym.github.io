<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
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
	const gallerySections = $derived([
		{
			heading: 'Design',
			sheets: project.design,
			empty: 'No design sheets in the portfolio PDF for this project.'
		},
		{
			heading: 'Technical drawings',
			sheets: project.technical,
			empty: 'No technical drawings in the portfolio PDF for this project.'
		}
	]);
</script>

{#snippet backLink()}
	<a
		href="/work"
		class="meta-label inline-flex items-center gap-2 text-[#5f7d76] transition-colors hover:text-[#1d4737]"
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

{#snippet figureCard(src: string, alt: string, caption: string, width?: number, height?: number)}
	<figure>
		<a
			href={src}
			target="_blank"
			rel="noopener"
			class="block overflow-hidden rounded-sm border border-[#c9d6d3] bg-white"
		>
			<img
				{src}
				{alt}
				{width}
				{height}
				loading="lazy"
				decoding="async"
				class={`${width !== undefined && height !== undefined ? 'h-auto ' : ''}w-full`}
			/>
		</a>
		<figcaption class="mt-2 text-xs leading-snug text-[#5f7d76]">{caption}</figcaption>
	</figure>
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
			<p class="text-xs font-semibold uppercase tracking-[0.28em] text-[#3b6a62]">
				{project.categories.join(' · ')}
			</p>
			<div class="mt-4">
				<TitleRule>
					<h1
						class="text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-[#0f322c] sm:text-5xl"
					>
						{project.title}
					</h1>
				</TitleRule>
			</div>
			<p class="mt-4 max-w-xl text-base leading-[1.6] text-[#3f5f5b]">{project.description}</p>

			<dl class="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
				{#each facts as fact}
					<div>
						<dt class="meta-label text-[#5f7f77]">
							{fact.label}
						</dt>
						<dd class="mt-1 text-sm leading-snug text-[#1d4737]">{fact.value}</dd>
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
			class="w-full rounded-md border border-[#c9d6d3] object-cover"
		/>
	</section>

	<p class="mt-8 max-w-3xl text-[15px] leading-[1.65] text-[#3f5f5b] sm:px-6">
		{project.overview}
	</p>

	{#if project.pdfPage}
		{#each gallerySections as section}
			<section class="mt-12">
				<SectionHeading title={section.heading} meta={`${section.sheets.length} sheets`} />
				{#if section.sheets.length}
					<div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
						{#each section.sheets as sheet}
							{@render figureCard(
								sheet.src,
								sheet.alt,
								`Page ${sheet.page} — ${sheet.alt}`,
								1191,
								1684
							)}
						{/each}
					</div>
				{:else}
					<p class="mt-4 text-[13px] text-[#5f7d76] sm:px-6">
						{section.empty}
					</p>
				{/if}
			</section>
		{/each}
	{/if}

	{#if project.model}
		<section class="mt-12">
			<SectionHeading title="Run the model" meta="NetLogo Web export" />
			<div class="mt-5 overflow-hidden rounded-md border border-[#c9d6d3] bg-white">
				<iframe
					src={project.model.src}
					title={project.model.title}
					height="760"
					loading="lazy"
					class="w-full"
				></iframe>
			</div>
			<p class="mt-3 text-[13px] text-[#5f7d76]">
				Press Setup, then Go. If the model does not load in your browser,
				<a
					href={project.model.src}
					target="_blank"
					rel="noopener"
					class="text-[#1d4737] underline underline-offset-2"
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
					{@render figureCard(fig.src, fig.alt, fig.alt)}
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
