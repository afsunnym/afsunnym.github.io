<script lang="ts">
	import { contactDetails } from '#lib/data/contacts.js';
	import { profile } from '#lib/data/profile-fields.js';

	const links = [
		contactDetails.email,
		{ ...contactDetails.linkedin, label: 'LinkedIn' },
		{ ...contactDetails.github, label: 'GitHub' }
	];
</script>

<footer class="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6">
	<div class="flex flex-col gap-4 px-4 sm:flex-row sm:items-center sm:gap-8 sm:px-12">
		<span class="flex items-center gap-4 sm:flex-1">
			<span class="whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-ink-900">
				{profile.name}
			</span>
			<span class="hidden h-px flex-1 bg-ink-900/40 sm:block" aria-hidden="true"></span>
		</span>
		<div class="flex flex-wrap items-center gap-5 text-[13px] text-ink-500">
			{#each links as link}
				<a href={link.href} class="transition-colors hover:text-ink-700">{link.label}</a>
			{/each}
		</div>
	</div>
</footer>
