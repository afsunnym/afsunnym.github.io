<script lang="ts">
	import DocumentLinks from '#lib/components/DocumentLinks.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import PanelHeading from '#lib/components/PanelHeading.svelte';
	import TitleRule from '#lib/components/TitleRule.svelte';
	import { contactDetails } from '#lib/data/contacts.js';
	import { profile } from '#lib/data/profile-fields.js';
	import { languages, tools } from '#lib/data/cv.js';
	import { findProject } from '#lib/data/projects.js';

	const hero = findProject('diriyah-gate-ii')!;

	const contacts = [
		{ ...contactDetails.email, icon: 'mail' },
		{ ...contactDetails.location, icon: 'pin' },
		{ ...contactDetails.linkedin, icon: 'linkedin' },
		{ ...contactDetails.website, icon: 'globe' }
	];

	const skills = [
		'Agent-Based Modelling',
		'Spatial Analysis',
		'Data Analysis',
		'Data Visualisation',
		'Statistical Analysis',
		'Urban Design',
		'Architectural Design',
		'Landscape Design'
	];

	const education = [
		{
			degree: 'MRes Urban Spatial Science',
			school: 'University College London (UCL), The Bartlett Centre for Advanced Spatial Analysis',
			place: 'London, UK',
			years: '2024 – 2025'
		},
		{
			degree: 'MSc Sustainable Architecture and Landscape Design',
			school: 'Politecnico di Milano',
			place: 'Milan, Italy',
			years: '2016 – 2019'
		},
		{
			degree: 'BSc Architecture',
			school: 'Azerbaijan University of Architecture and Construction',
			place: 'Baku, Azerbaijan',
			years: '2011 – 2015'
		}
	];

	const experience = [
		{
			period: 'Jan – Sep 2024',
			role: 'Spatial Planner / Urban Designer',
			org: 'State Tourism Agency of the Republic of Azerbaijan',
			place: 'Baku, Azerbaijan',
			bullets: [
				'Led the redesign and redevelopment of small towns and villages in the Department of Cultural Heritage and Regional Tourism.',
				'Revitalised public spaces, improved connectivity and supported sustainable community development.'
			]
		},
		{
			period: 'May – Oct 2023',
			role: 'Architect',
			org: 'ADS74',
			place: 'Rotterdam, Netherlands',
			bullets: [
				'Contributed to conceptual design for historical-district redevelopment and residential development projects for large-scale competitions.',
				'Collaborated with international firms including X-Architects and O.M.A.'
			]
		},
		{
			period: 'Mar 2021 – Sep 2022',
			role: 'Lecturer (part-time)',
			org: 'Azerbaijan University of Architecture and Construction',
			place: 'Baku, Azerbaijan',
			bullets: [
				'Taught in the Landscape Architecture department on design principles, spatial planning and sustainable development.',
				'Mentored students as future landscape designers and architects.'
			]
		},
		{
			period: 'May 2021 – May 2022',
			role: 'Architect',
			org: "Foglie D'Alloro",
			place: 'Baku, Azerbaijan',
			bullets: [
				'Took a leading role in Concept Design and Architectural Design Development.',
				'Oversaw design progression for large-scale public and small-scale private construction projects.'
			]
		},
		{
			period: 'Feb 2020 – Mar 2021',
			role: 'Architect',
			org: 'Studio-PA',
			place: 'Baku, Azerbaijan',
			bullets: [
				'Worked across conceptual and detailed design phases, coordinating clients, subcontractors and the design team.',
				'Reviewed material submittals, specifications and shop drawings from subcontractors.'
			]
		},
		{
			period: 'Nov 2019 – Feb 2020',
			role: 'Junior Architect',
			org: 'Chalk Studio',
			place: 'Baku, Azerbaijan',
			bullets: [
				'Prepared drawings from concept to final design from the client brief and coordinated consultants.',
				'Managed ongoing renovations of residential and retail projects and monitored progress.'
			]
		},
		{
			period: 'Sep – Dec 2015',
			role: 'Architectural Intern',
			org: 'Kon-Lay Ltd',
			place: 'Baku, Azerbaijan',
			bullets: ['Worked as a draftsman in the technical design team preparing as-built drawings.']
		}
	];

	const selectedCards: { slug: string; alt: string; blurb?: string }[] = [
		{
			slug: 'shusha-hotel-complex',
			alt: 'Shusha Hotel Complex facade',
			blurb:
				'Competition-winning hotel complex; led concept design and architectural design development.'
		},
		{
			slug: 'zagulba-resort',
			alt: 'Zagulba Resort masterplan aerial view'
		},
		{
			slug: 'spma-social-mixing',
			alt: 'Map of expansion-weighted economic group entropy per hexagon in São Paulo',
			blurb:
				'MRes dissertation measuring economic and trip-motive diversity across the day on H3 hexagons.'
		}
	];
	const selectedProjects = selectedCards.map((card) => ({
		...card,
		project: findProject(card.slug)!
	}));
</script>

<svelte:head>
	<title>Curriculum Vitae — {profile.name}</title>
	<meta
		name="description"
		content={`Curriculum vitae of ${profile.name}, architect and urban designer.`}
	/>
</svelte:head>

<section class="relative overflow-hidden">
	<enhanced:img
		src={hero.cover}
		alt=""
		class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60"
	/>
	<div
		class="absolute inset-0 bg-gradient-to-b from-[#f3f5f1]/70 via-[#f3f5f1]/60 to-[#f3f5f1]"
	></div>
	<div
		class="relative mx-auto grid max-w-[1400px] items-center gap-10 px-4 py-10 sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:py-12"
	>
		<div>
			<PageEyebrow label="Curriculum vitae" />
			<div class="mt-4">
				<TitleRule>
					<h1 class="page-title">{profile.name}</h1>
				</TitleRule>
			</div>
			<p class="mt-2 text-2xl text-[#3b6a62]">{profile.role}</p>
			<p class="mt-4 max-w-md text-base leading-[1.6] text-[#3f5f5b]">{profile.cvSummary}</p>
			<DocumentLinks />
		</div>

		<ul
			class="space-y-3.5 text-sm text-[#1d4737] lg:justify-self-end lg:border-l lg:border-[#c9d6d3] lg:pl-10"
		>
			{#each contacts as contact}
				<li class="flex items-center gap-3">
					<Icon name={contact.icon} class="h-4 w-4 shrink-0 text-[#3b6a62]" />
					{#if contact.href}
						<a href={contact.href} class="transition-colors hover:text-[#4b7f6c]">
							{contact.label}
						</a>
					{:else}
						<span>{contact.label}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<main
	class="mx-auto grid max-w-[1400px] items-start gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,340px)_1fr]"
>
	<div class="space-y-6">
		<aside class="card p-6">
			<PanelHeading title="Skills" icon="skills" />
			<div class="mt-5 flex flex-wrap gap-2">
				{#each skills as skill}
					<span
						class="rounded-sm bg-[#e4edea] px-3 py-1.5 text-xs font-medium leading-none text-[#1d4737]"
					>
						{skill}
					</span>
				{/each}
			</div>
			<p class="meta-label mt-6 text-[#5f7d76]">Tools</p>
			<div class="mt-3 flex flex-wrap gap-2">
				{#each tools as tool}
					<span
						class="rounded-sm bg-[#eef2ee] px-2.5 py-1 text-[11px] font-medium leading-none text-[#1d4737]"
					>
						{tool}
					</span>
				{/each}
			</div>
		</aside>

		<aside class="card p-6">
			<PanelHeading title="Education" icon="education" />
			<div class="mt-5 space-y-4">
				{#each education as entry}
					<div>
						<p class="text-sm font-semibold text-[#0f322c]">{entry.degree}</p>
						<p class="mt-0.5 text-[13px] leading-snug text-[#3f5f5b]">{entry.school}</p>
						<p class="mt-0.5 text-xs text-[#5f7d76]">{entry.place} | {entry.years}</p>
					</div>
				{/each}
			</div>
		</aside>

		<aside class="card p-6">
			<PanelHeading title="Languages" icon="languages" />
			<div class="mt-5 space-y-2.5 text-sm">
				{#each languages as language}
					<div class="flex items-baseline justify-between gap-3">
						<span class="text-[#1d4737]">{language.name}</span>
						<span class="text-[#5f7d76]">{language.level}</span>
					</div>
				{/each}
			</div>
		</aside>
	</div>

	<section class="card p-7">
		<PanelHeading title="Work experience" icon="work" />

		<div class="mt-6 space-y-8">
			{#each experience as job}
				<div class="grid gap-4 sm:grid-cols-[140px_1fr]">
					<p class="text-[13px] text-[#5f7d76]">{job.period}</p>
					<div>
						<h2 class="text-base font-semibold text-[#0f322c]">{job.role}</h2>
						<p class="mt-1 text-[13px] text-[#3b6a62]">
							{job.org} <span class="mx-1 text-[#9fb3a9]">|</span><span class="text-[#5f7d76]">
								{job.place}
							</span>
						</p>
						<ul class="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-[1.55] text-[#3f5f5b]">
							{#each job.bullets as bullet}
								<li>{bullet}</li>
							{/each}
						</ul>
					</div>
				</div>
			{/each}
		</div>

		<div class="mt-8 panel-divider"></div>

		<PanelHeading title="Selected projects" icon="projects" divider={false} class="mt-6" />
		<div class="mt-5 grid gap-5 sm:grid-cols-3">
			{#each selectedProjects as card}
				{@const project = card.project}
				<a href={`/work/${project.slug}`} class="group block">
					<enhanced:img
						src={project.cover}
						alt={card.alt}
						class="h-24 w-full rounded-md border border-[#c9d6d3] object-cover"
					/>
					<h3
						class="mt-3 text-sm font-semibold text-[#0f322c] transition-colors group-hover:text-[#4b7f6c]"
					>
						{project.title}
					</h3>
					<p class="mt-1 text-xs text-[#5f7d76]">
						{project.location} | {project.year}
					</p>
					<p class="mt-1.5 text-xs leading-snug text-[#3f5f5b]">
						{card.blurb ?? project.description}
					</p>
				</a>
			{/each}
		</div>
	</section>
</main>
