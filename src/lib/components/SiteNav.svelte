<script lang="ts">
	import { page } from '$app/state';
	import { profile } from '#lib/data/profile-fields.js';

	const links = [
		{ href: '/work', label: 'Work' },
		{ href: '/cv', label: 'CV' },
		{ href: '/about', label: 'About' },
		{ href: '/contact', label: 'Contact' }
	];

	const current = $derived(page.url.pathname);
</script>

{#snippet navLinks()}
	{#each links as link}
		{@const active =
			link.href === '/work'
				? current === '/work' || current.startsWith('/work/')
				: link.href === current}
		<a
			href={link.href}
			aria-current={active ? 'page' : undefined}
			class="border-b-2 pb-0.5 transition-colors hover:text-[#4b7f6c]"
			class:border-[#1d4737]={active}
			class:border-transparent={!active}
			class:text-[#0f322c]={active}
		>
			{link.label}
		</a>
	{/each}
{/snippet}

<header class="mx-auto max-w-[1400px] px-4 pt-4 sm:px-6 sm:pt-6">
	<nav
		class="rounded-md border border-[#c9d6d3] bg-white/70 px-4 py-4 shadow-[0_1px_2px_rgba(22,56,45,0.04)] backdrop-blur sm:px-6"
	>
		<div class="flex items-center justify-between gap-4">
			<div class="flex items-center gap-4">
				<a
					href="/"
					class="whitespace-nowrap text-lg font-bold uppercase tracking-[0.08em] text-[#0f322c]"
				>
					{profile.name}
				</a>
				<span class="hidden h-5 w-px bg-[#c9d4cd] md:block"></span>
				<span class="hidden whitespace-nowrap text-sm text-[#5f7f77] md:block">
					{profile.role}
				</span>
			</div>
			<div class="hidden items-center gap-8 text-sm font-medium text-[#1d4737] md:flex">
				{@render navLinks()}
			</div>
		</div>
		<div
			class="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-[#e4eae6] pt-3 text-sm font-medium text-[#1d4737] md:hidden"
		>
			{@render navLinks()}
		</div>
	</nav>
</header>
