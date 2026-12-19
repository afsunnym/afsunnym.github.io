<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import TitleRule from '#lib/components/TitleRule.svelte';
	import { profile } from '#lib/data/profile-fields.js';
	import { projects } from '#lib/data/projects.js';
	import type { ProjectGroup } from '#lib/data/projects.js';

	const categoryGroups: { name: ProjectGroup; description: string }[] = [
		{
			name: 'Architecture',
			description: 'Built work, competitions and design studies.'
		},
		{
			name: 'Urban design',
			description: 'Public space, settlement redevelopment and masterplanning.'
		},
		{
			name: 'Spatial data science',
			description: 'Agent-based modelling, spatial analysis and data-driven urban research.'
		}
	];

	const groups = categoryGroups.map((group) => ({
		...group,
		items: projects.filter((project) => project.group === group.name)
	}));
</script>

<svelte:head>
	<title>Work — {profile.name}</title>
	<meta
		name="description"
		content={`Selected projects by ${profile.name}: architecture, urban design and spatial data science, with design sheets and technical drawings.`}
	/>
</svelte:head>

<section class="mx-auto max-w-[1400px] px-4 pb-8 pt-10 sm:px-6">
	<div class="sm:px-6">
		<PageEyebrow label="Selected work" />
		<div class="mt-5">
			<TitleRule>
				<h1
					class="text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#0f322c] sm:text-6xl"
				>
					Projects
				</h1>
			</TitleRule>
		</div>
		<p class="mt-5 max-w-2xl text-base leading-[1.6] text-[#3f5f5b]">
			Academic and personal work, from agent-based simulation to urban design. Each project
			separates its design sheets from its technical drawings.
		</p>
	</div>
</section>

<main class="mx-auto max-w-[1400px] px-4 sm:px-6">
	{#each groups as group}
		<section class="mt-4 pb-12">
			<SectionHeading title={group.name} meta={`${group.items.length} projects`} />
			<p class="mt-3 max-w-2xl text-[13px] text-[#5f7d76] sm:px-6">{group.description}</p>
			<div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each group.items as project}
					<a
						href={`/work/${project.slug}`}
						class="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[0_12px_40px_rgba(22,56,45,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4737]"
					>
						<div class="relative h-52 overflow-hidden border-b border-[#c9d6d3]">
							<enhanced:img
								src={project.cover}
								alt={`${project.title} cover image`}
								loading="lazy"
								sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
								class="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
							/>
						</div>
						<div class="flex flex-1 flex-col p-6">
							<p class="meta-label flex flex-wrap items-center gap-2 text-[#5f7d76]">
								<span>{project.year}</span>
								<span aria-hidden="true">·</span>
								<span>{project.categories.slice(0, 2).join(' / ')}</span>
							</p>
							<h3
								class="mt-3 text-lg font-semibold tracking-tight text-[#0f322c] group-hover:text-[#33645c]"
							>
								{project.title}
							</h3>
							{#if project.location}
								<p class="mt-1 text-[13px] text-[#3b6a62]">{project.location}</p>
							{/if}
							<p class="mt-3 text-sm leading-[1.55] text-[#3f5f5b]">{project.description}</p>
							<div
								class="mt-auto flex items-center justify-between gap-4 pt-5 text-xs text-[#5f7d76]"
							>
								<span>
									{#if project.pdfPage}
										{project.design.length} design · {project.technical.length} technical
									{:else if project.model}
										Interactive model
									{:else}
										{project.figures?.length ?? 0} figures
									{/if}
								</span>
								<span
									class="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1d4737]"
								>
									View
									<Arrow />
								</span>
							</div>
						</div>
					</a>
				{/each}
			</div>
		</section>
	{/each}
</main>
