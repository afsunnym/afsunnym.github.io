<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import PanelHeading from '#lib/components/PanelHeading.svelte';
	import { findProject } from '#lib/data/projects.js';
	import { profile } from '#lib/data/profile-fields.js';
	import uponHero from '#lib/assets/images/upon-hero.jpg?enhanced';

	const featured = findProject('shusha-hotel-complex')!;
</script>

{#snippet snapshotItem(icon: string, label: string, value: string, valueClass = '')}
	<div class="flex gap-4">
		<Icon name={icon} class="mt-0.5 h-5 w-5 shrink-0 text-ink-500" />
		<div>
			<dt class="meta-label text-ink-400">
				{label}
			</dt>
			<dd class={`mt-1 text-[15px] text-ink-700 ${valueClass}`.trim()}>
				{value}
			</dd>
		</div>
	</div>
{/snippet}

{#snippet featuredMeta(icon: string, spacing: string, text: string)}
	<p class={`${spacing} flex items-center gap-2 text-[13px] text-ink-500`}>
		<Icon name={icon} class="h-4 w-4 text-ink-500" />
		{text}
	</p>
{/snippet}

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
	<meta name="description" content={profile.metaDescription} />
</svelte:head>

<section id="top" class="relative mt-6 overflow-hidden">
	<enhanced:img
		src={uponHero}
		alt=""
		fetchpriority="high"
		class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
	/>
	<div class="absolute inset-0 bg-gradient-to-r from-page via-page/75 to-page/10"></div>
	<div
		class="relative mx-auto grid max-w-[1400px] items-start gap-10 px-4 py-12 sm:px-12 lg:grid-cols-[1.35fr_1fr] lg:py-16"
	>
		<div class="max-w-2xl">
			<PageEyebrow label="Architecture + Urban Design" />
			<h1
				class="mt-6 text-5xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink-900 sm:text-6xl"
			>
				Where design meets research and computation, with people in mind.
			</h1>
			<p class="mt-6 max-w-xl text-base leading-[1.65] text-ink-500">
				{profile.bio[0]}
			</p>
			<a
				href="/work"
				class="mt-8 inline-flex items-center gap-3 border-b border-ink-700 pb-1 text-xs font-semibold uppercase tracking-[0.28em] text-ink-900 transition-colors hover:border-ink-500 hover:text-ink-600"
			>
				Explore selected work
				<Arrow />
			</a>
		</div>

		<aside
			class="w-full max-w-md rounded-md border border-line/80 bg-white/70 p-7 shadow-panel backdrop-blur lg:justify-self-end"
		>
			<PanelHeading title="Career snapshot" class="text-ink-400" />
			<dl class="mt-5 space-y-5">
				{@render snapshotItem('role', 'Role', profile.role)}
				{@render snapshotItem('experience', 'Experience', '2015 – 2024')}
				{@render snapshotItem('focus', 'Focus areas', profile.focusAreas, 'leading-snug')}
			</dl>
			<div class="mt-6 panel-divider"></div>
			<a href="/cv" class="mt-5 flex items-center gap-3 text-link">
				<Icon name="document" class="h-5 w-5 text-ink-500" />
				View full CV
				<span class="ml-1"><Arrow /></span>
			</a>
		</aside>
	</div>
</section>

<section id="work" class="mx-auto max-w-[1400px] px-4 pb-10 pt-6 sm:px-6">
	<a
		href={`/work/${featured.slug}`}
		class="group relative block overflow-hidden rounded-md border border-line"
	>
		<enhanced:img
			src={featured.cover}
			alt={`${featured.title} render stitched from the portfolio spread`}
			class="h-auto w-full"
		/>
		<div
			class="absolute inset-x-4 bottom-4 max-w-sm rounded-md border border-white/70 bg-white/75 p-6 shadow-float backdrop-blur sm:inset-x-auto sm:bottom-8 sm:left-8 sm:p-7"
		>
			<p class="text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-400">
				Featured project
			</p>
			<div class="mt-3 panel-divider"></div>
			<h2 class="mt-4 text-2xl font-semibold tracking-tight text-ink-900">
				{featured.title}
			</h2>
			{@render featuredMeta('pin', 'mt-3', featured.location ?? '')}
			{@render featuredMeta('person', 'mt-1.5', `Role: ${featured.role}`)}
			<p
				class="meta-label mt-4 inline-flex items-center gap-2 text-ink-700 transition-colors group-hover:text-ink-500"
			>
				View project
				<Arrow />
			</p>
		</div>
	</a>
</section>

<section id="about" class="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6">
	<div class="rounded-md border border-line bg-white/60 p-8 backdrop-blur">
		<p class="panel-title text-ink-400">About</p>
		<p class="mt-4 max-w-3xl text-base leading-[1.65] text-ink-500">
			{profile.bioSummary}
		</p>
		<a href="/about" class="mt-5 inline-flex items-center gap-3 text-link">
			More about me
			<Arrow />
		</a>
	</div>
</section>
