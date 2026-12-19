<script lang="ts">
	import '@fontsource-variable/league-spartan';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteNav from '#lib/components/SiteNav.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-page font-sans text-ink-800 antialiased">
	<SiteNav />
	{@render children()}
	<SiteFooter />
</div>
