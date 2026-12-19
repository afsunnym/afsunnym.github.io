import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const viewports = [360, 390, 640, 768, 1024, 1280, 1920];
export const navLabels = ['Work', 'CV', 'About', 'Contact'];
export const siteRoutes = [
	'/',
	'/cv',
	'/about',
	'/contact',
	'/work',
	'/work/upon-music-center',
	'/work/ministry-of-taxes',
	'/work/shusha-hotel-complex',
	'/work/zagulba-resort',
	'/work/amirjan-settlement',
	'/work/diriyah-gate-ii',
	'/work/azikh-village',
	'/work/15-min-city',
	'/work/spma-social-mixing'
];

const defaultBuildDir = fileURLToPath(new URL('../build', import.meta.url));

export function expectedActiveNav(path) {
	if (path === '/work' || path.startsWith('/work/')) return [navLabels[0]];
	if (path === '/cv') return [navLabels[1]];
	if (path === '/about') return [navLabels[2]];
	if (path === '/contact') return [navLabels[3]];
	return [];
}

export function buildPages(buildDir = defaultBuildDir) {
	let rootEntries;
	try {
		rootEntries = readdirSync(buildDir, { withFileTypes: true });
	} catch {
		throw new Error(`build directory not found at ${buildDir}; run npm run build first`);
	}
	const staticDir = path.resolve(buildDir, '..', 'static');
	const routes = [];
	const fromStatic = (file) => existsSync(path.join(staticDir, path.relative(buildDir, file)));
	const walk = (directory, prefix) => {
		for (const entry of readdirSync(directory, { withFileTypes: true })) {
			const file = path.join(directory, entry.name);
			if (entry.isDirectory()) {
				if (prefix === '' && entry.name === '_app') continue;
				walk(file, `${prefix}/${entry.name}`);
				continue;
			}
			if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
			if (fromStatic(file)) continue;
			const stem = entry.name.slice(0, -'.html'.length);
			if (stem === '404') continue;
			if (stem === 'index') routes.push(prefix || '/');
			else routes.push(`${prefix}/${stem}`);
		}
	};
	for (const entry of rootEntries) {
		const file = path.join(buildDir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name === '_app') continue;
			walk(file, `/${entry.name}`);
		} else if (entry.isFile() && entry.name.endsWith('.html')) {
			if (fromStatic(file)) continue;
			const stem = entry.name.slice(0, -'.html'.length);
			if (stem === '404') continue;
			routes.push(stem === 'index' ? '/' : `/${stem}`);
		}
	}
	return [...new Set(routes)].sort();
}

export async function measurePage({ labels, width }) {
	await document.fonts.ready;
	for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
		window.scrollTo(0, y);
		await new Promise((resolve) => requestAnimationFrame(() => resolve()));
	}
	window.scrollTo(0, 0);
	await Promise.all(
		Array.from(document.images).map(async (img) => {
			if (!img.complete) {
				await new Promise((resolve) => {
					img.addEventListener('load', resolve, { once: true });
					img.addEventListener('error', resolve, { once: true });
				});
			}
			await img.decode?.().catch(() => {});
		})
	);
	await new Promise((resolve) => requestAnimationFrame(() => resolve()));
	const vw = window.innerWidth;
	const bound = typeof width === 'number' ? width : vw;
	const overflowing = [];
	for (const element of Array.from(document.querySelectorAll('body *'))) {
		const rect = element.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) continue;
		if (rect.right <= bound + 1 && rect.left >= -1) continue;
		if (getComputedStyle(element).position === 'fixed') continue;
		overflowing.push(
			`${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)}.${Math.round(rect.right)}`
		);
	}
	const brokenImages = Array.from(document.images)
		.filter((img) => img.naturalWidth === 0)
		.map((img) => img.currentSrc || img.getAttribute('src'));
	const visibleNav = labels.filter((label) =>
		Array.from(document.querySelectorAll('header a')).some(
			(link) => (link.textContent || '').trim() === label && link.getClientRects().length > 0
		)
	);
	const activeNav = labels.filter((label) =>
		Array.from(document.querySelectorAll('header a[aria-current="page"]')).some(
			(link) => (link.textContent || '').trim() === label
		)
	);
	const images = Array.from(document.images)
		.map((img) => img.currentSrc || img.src)
		.filter(Boolean);
	const iframes = Array.from(document.querySelectorAll('iframe[src]'))
		.map((frame) => new URL(frame.getAttribute('src'), location.href))
		.filter((url) => url.origin === location.origin)
		.map((url) => url.href);
	const documents = Array.from(document.querySelectorAll('a[href]'))
		.map((link) => new URL(link.getAttribute('href'), location.href))
		.filter((url) => url.origin === location.origin && /\.pdf$/i.test(url.pathname))
		.map((url) => url.href);
	const links = Array.from(document.querySelectorAll('a[href]'))
		.map((link) => new URL(link.getAttribute('href'), location.href))
		.filter((url) => url.origin === location.origin && /^https?:$/.test(url.protocol))
		.map((url) => url.href);
	return {
		scrollWidth: document.documentElement.scrollWidth,
		vw,
		overflowing: overflowing.slice(0, 6),
		brokenImages,
		visibleNav,
		activeNav,
		images,
		iframes,
		documents,
		links
	};
}

export async function scanPage(page, url, widths, labels) {
	const pageErrors = [];
	const consoleErrors = [];
	page.on('pageerror', (error) => pageErrors.push(String(error)));
	page.on('console', (message) => {
		if (message.type() === 'error') consoleErrors.push(message.text());
	});
	const results = [];
	for (const width of widths) {
		if (typeof page.setViewportSize === 'function')
			await page.setViewportSize({ width, height: 900 });
		else await page.setViewport({ width, height: 900 });
		const response = await page.goto(url, { waitUntil: 'load', timeout: 15000 });
		const status = response
			? typeof response.status === 'function'
				? response.status()
				: response.status
			: null;
		const report = await page.evaluate(measurePage, { labels, width });
		results.push({ width, status, ...report });
	}
	return {
		status: results.length ? results[results.length - 1].status : null,
		results,
		pageErrors,
		consoleErrors
	};
}
