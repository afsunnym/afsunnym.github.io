<script lang="ts">
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import PanelHeading from '#lib/components/PanelHeading.svelte';
	import TitleRule from '#lib/components/TitleRule.svelte';
	import { contactDetails } from '#lib/data/contacts.js';
	import { aboutTools, languages } from '#lib/data/cv.js';
	import { profile } from '#lib/data/profile-fields.js';

	const glanceRows: { label: string; value: string; valueClass?: string }[] = [
		{ label: 'Based in', value: contactDetails.location.label },
		{ label: 'Focus areas', value: profile.focusAreas, valueClass: 'leading-snug' },
		{
			label: 'Languages',
			value: languages.map((language) => language.name).join(', '),
			valueClass: 'leading-relaxed'
		}
	];
	const ctaLinks = [
		{ href: '/cv', label: 'View CV' },
		{ href: '/work', label: 'Projects' }
	];
	const services = [
		{
			title: 'Architectural design',
			text: 'Concept design, design development and detailed drawings for buildings.'
		},
		{
			title: 'Spatial analysis',
			text: 'QGIS, R and Python for geographic data, statistics and visualisation.'
		},
		{
			title: 'Urban & landscape design',
			text: 'Public-space regeneration, masterplanning and design development.'
		}
	];
</script>

<svelte:head>
	<title>About — {profile.name}</title>
	<meta name="description" content={profile.metaDescription} />
</svelte:head>

<section class="mx-auto max-w-[1400px] px-4 pb-6 pt-10 sm:px-6">
	<div class="sm:px-12">
		<PageEyebrow label="About" />
		<div class="mt-5">
			<TitleRule>
				<h1 class="page-title">
					{profile.name}
				</h1>
			</TitleRule>
		</div>
		<p class="mt-2 text-2xl text-ink-600">{profile.role}</p>
		<div class="mt-6 max-w-2xl space-y-4 text-base leading-[1.65] text-ink-500">
			{#each profile.bio as paragraph}
				<p>{paragraph}</p>
			{/each}
		</div>
	</div>
</section>

<main
	class="mx-auto grid max-w-[1400px] items-start gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,340px)_1fr]"
>
	<aside class="card p-6">
		<PanelHeading title="At a glance" />
		<dl class="mt-5 space-y-4 text-sm">
			{#each glanceRows as row}
				<div>
					<dt class="meta-label text-ink-400">
						{row.label}
					</dt>
					<dd class={`mt-1 text-ink-700 ${row.valueClass ?? ''}`.trim()}>
						{row.value}
					</dd>
				</div>
			{/each}
		</dl>
		<div class="mt-6 panel-divider"></div>
		<div class="mt-5 flex flex-wrap gap-3">
			{#each ctaLinks as link}
				<a href={link.href} class="outline-button">
					{link.label}
				</a>
			{/each}
		</div>
	</aside>

	<section class="card p-7">
		<PanelHeading title="What I do" />
		<div class="mt-6 grid gap-5 sm:grid-cols-3">
			{#each services as service}
				<div>
					<h2 class="text-sm font-semibold text-ink-900">{service.title}</h2>
					<p class="mt-1.5 text-sm leading-[1.55] text-ink-500">{service.text}</p>
				</div>
			{/each}
		</div>
		<div class="mt-6 panel-divider"></div>
		<p class="meta-label mt-5 text-ink-400">Toolbox</p>
		<div class="mt-3 flex flex-wrap gap-2">
			{#each aboutTools as tool}
				<span
					class="rounded-sm bg-chip px-2.5 py-1 text-[11px] font-medium leading-none text-ink-700"
				>
					{tool}
				</span>
			{/each}
		</div>
	</section>
</main>
