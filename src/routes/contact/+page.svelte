<script lang="ts">
	import PageEyebrow from '#lib/components/PageEyebrow.svelte';
	import PanelHeading from '#lib/components/PanelHeading.svelte';
	import TitleRule from '#lib/components/TitleRule.svelte';
	import DocumentLinks from '#lib/components/DocumentLinks.svelte';
	import { contactDetails } from '#lib/data/contacts.js';
	import { profile } from '#lib/data/profile-fields.js';

	const contacts = [
		{ heading: 'Email', ...contactDetails.email },
		{ heading: 'Location', ...contactDetails.location },
		{ heading: 'LinkedIn', ...contactDetails.linkedin },
		{ heading: 'GitHub', ...contactDetails.github }
	];
</script>

<svelte:head>
	<title>Contact — {profile.name}</title>
	<meta
		name="description"
		content={`Contact ${profile.name}, architect and urban designer: email, LinkedIn and GitHub.`}
	/>
</svelte:head>

<section class="mx-auto max-w-[1400px] px-4 pb-6 pt-10 sm:px-6">
	<div class="sm:px-12">
		<PageEyebrow label="Contact" icon="mail" />
		<div class="mt-5">
			<TitleRule>
				<h1 class="page-title">Get in touch</h1>
			</TitleRule>
		</div>
		<p class="mt-5 max-w-2xl text-base leading-[1.6] text-[#3f5f5b]">
			For research, design and collaboration enquiries, email is best.
		</p>
	</div>
</section>

<main
	class="mx-auto grid max-w-[1400px] items-start gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1fr_minmax(0,340px)]"
>
	<section class="card p-7">
		<PanelHeading title="Details" />
		<dl class="mt-6 grid gap-5 sm:grid-cols-2">
			{#each contacts as contact}
				<div>
					<dt class="meta-label text-[#5f7f77]">
						{contact.heading}
					</dt>
					<dd class="mt-1 text-[15px] text-[#1d4737]">
						{#if contact.href}
							<a href={contact.href} class="transition-colors hover:text-[#4b7f6c]">
								{contact.label}
							</a>
						{:else}
							{contact.label}
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	</section>

	<aside class="card p-6">
		<PanelHeading title="Documents" />
		<DocumentLinks />
		<div class="mt-6 panel-divider"></div>
		<a href="/cv" class="mt-5 inline-flex items-center gap-3 text-link"> View full CV </a>
	</aside>
</main>
