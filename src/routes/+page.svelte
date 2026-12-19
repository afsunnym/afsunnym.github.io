<script lang="ts">
	import Arrow from '#lib/components/Arrow.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import PanelHeading from '#lib/components/PanelHeading.svelte';
	import { findProject } from '#lib/data/projects.js';
	import { profile } from '#lib/data/profile-fields.js';

	const featured = findProject('shusha-hotel-complex')!;
	const hero = findProject('zagulba-resort')!;
</script>

{#snippet snapshotItem(icon: string, label: string, value: string, valueClass = '')}
	<div class="flex gap-4">
		<Icon name={icon} class="mt-0.5 h-5 w-5 shrink-0 text-[#4b7766]" />
		<div>
			<dt class="meta-label text-[#5f7f77]">
				{label}
			</dt>
			<dd class={`mt-1 text-[15px] text-[#1d4737] ${valueClass}`.trim()}>
				{value}
			</dd>
		</div>
	</div>
{/snippet}

{#snippet featuredMeta(icon: string, spacing: string, text: string)}
	<p class={`${spacing} flex items-center gap-2 text-[13px] text-[#3f5f5b]`}>
		<Icon name={icon} class="h-4 w-4 text-[#4b7766]" />
		{text}
	</p>
{/snippet}

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
	<meta name="description" content={profile.metaDescription} />
</svelte:head>

<section id="top" class="relative mt-6 overflow-hidden">
	<enhanced:img
		src={hero.cover}
		alt=""
		fetchpriority="high"
		class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
	/>
	<div
		class="absolute inset-0 bg-gradient-to-r from-[#f3f5f1] via-[#f3f5f1]/75 to-[#f3f5f1]/10"
	></div>
	<div
		class="relative mx-auto grid max-w-[1400px] items-start gap-10 px-4 py-12 sm:px-12 lg:grid-cols-[1.35fr_1fr] lg:py-16"
	>
		<div class="max-w-2xl">
			<PageEyebrow label="Urban spatial science" />
			<h1
				class="mt-6 text-5xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#0f322c] sm:text-6xl"
			>
				Where urban design meets computation.
			</h1>
			<p class="mt-6 max-w-xl text-base leading-[1.65] text-[#3f5f5b]">
				{profile.bio[0]}
			</p>
			<a
				href="/work"
				class="mt-8 inline-flex items-center gap-3 border-b border-[#1d4737] pb-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#0f322c] transition-colors hover:border-[#4b7f6c] hover:text-[#33645c]"
			>
				Explore selected work
				<Arrow />
			</a>
		</div>

		<aside
			class="w-full max-w-md rounded-md border border-[#c9d8d6]/80 bg-white/70 p-7 shadow-[0_12px_40px_rgba(22,56,45,0.08)] backdrop-blur lg:justify-self-end"
		>
			<PanelHeading title="Career snapshot" class="text-[#5f7d76]" />
			<dl class="mt-5 space-y-5">
				{@render snapshotItem('role', 'Role', profile.role)}
				{@render snapshotItem('experience', 'Experience', '2015 – 2024')}
				{@render snapshotItem('focus', 'Focus areas', profile.focusAreas, 'leading-snug')}
			</dl>
			<div class="mt-6 panel-divider"></div>
			<a href="/cv" class="mt-5 flex items-center gap-3 text-link">
				<Icon name="document" class="h-5 w-5 text-[#4b7766]" />
				View full CV
				<span class="ml-1"><Arrow /></span>
			</a>
		</aside>
	</div>
</section>

<section id="work" class="mx-auto max-w-[1400px] px-4 pb-10 pt-6 sm:px-6">
	<a
		href={`/work/${featured.slug}`}
		class="group relative block overflow-hidden rounded-md border border-[#c9d6d3]"
	>
		<enhanced:img
			src={featured.cover}
			alt={`${featured.title} facade with stone arches and planting`}
			class="h-[420px] w-full object-cover sm:h-[560px]"
		/>
		<div
			class="absolute inset-x-4 bottom-4 max-w-sm rounded-md border border-white/70 bg-white/75 p-6 shadow-[0_12px_40px_rgba(22,56,45,0.12)] backdrop-blur sm:inset-x-auto sm:bottom-8 sm:left-8 sm:p-7"
		>
			<p class="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5f7d76]">
				Featured project
			</p>
			<div class="mt-3 h-px w-full bg-[#d9e2dc]"></div>
			<h2 class="mt-4 text-2xl font-semibold tracking-tight text-[#0f322c]">
				{featured.title}
			</h2>
			{@render featuredMeta('pin', 'mt-3', featured.location ?? '')}
			{@render featuredMeta('person', 'mt-1.5', `Role: ${featured.role}`)}
			<p
				class="meta-label mt-4 inline-flex items-center gap-2 text-[#1d4737] transition-colors group-hover:text-[#4b7f6c]"
			>
				View project
				<Arrow />
			</p>
		</div>
	</a>
</section>

<section id="about" class="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6">
	<div class="rounded-md border border-[#c9d6d3] bg-white/60 p-8 backdrop-blur">
		<p class="panel-title text-[#5f7d76]">About</p>
		<p class="mt-4 max-w-3xl text-base leading-[1.65] text-[#3f5f5b]">
			{profile.bioSummary}
		</p>
		<a href="/about" class="mt-5 inline-flex items-center gap-3 text-link">
			More about me
			<Arrow />
		</a>
	</div>
</section>
