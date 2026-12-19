import { expect, test } from '@playwright/test';
import {
	buildPages,
	expectedActiveNav,
	measurePage,
	navLabels,
	scanPage,
	siteRoutes,
	viewports
} from './responsive-shared.mjs';
import { assessResponse } from '../scripts/responsive-report.mjs';
import { checkAssetUrls, collectAssetUrls } from '../scripts/responsive-assets.mjs';

const pages = buildPages();

type PageReport = {
	width: number;
	status: number | null;
	vw: number;
	scrollWidth: number;
	overflowing: string[];
	brokenImages: string[];
	visibleNav: string[];
	activeNav: string[];
	images: string[];
	iframes: string[];
	documents: string[];
	links: string[];
};

type ScanResult = {
	status: number | null;
	results: PageReport[];
	pageErrors: string[];
	consoleErrors: string[];
};

for (const path of pages) {
	test(`${path} fits every viewport without overflow or broken images`, async ({
		page,
		request
	}) => {
		const scan = (await scanPage(page, path, viewports, navLabels)) as ScanResult;

		expect(assessResponse(path, scan), `${path}: report problems`).toEqual([]);
		for (const report of scan.results) {
			expect(report.vw, `${path} @${report.width}: measured viewport width`).toBe(report.width);
			expect(report.scrollWidth, `${path} @${report.width}: horizontal scroll`).toBeLessThanOrEqual(
				report.width + 1
			);
			expect(report.visibleNav, `${path} @${report.width}: nav links visible`).toEqual(navLabels);
			expect(report.activeNav, `${path} @${report.width}: current nav link`).toEqual(
				expectedActiveNav(path)
			);
		}

		const origin = new URL(page.url()).origin;
		const urls = collectAssetUrls(scan.results) as string[];
		const assetProblems = await checkAssetUrls(urls, {
			origin,
			fetcher: async (url: string) => {
				const response = await request.get(url, { maxRedirects: 0 });
				return { ok: response.ok(), status: response.status(), url: response.url() };
			}
		});
		expect(assetProblems, `${path}: asset checks`).toEqual([]);
	});
}

test('build contains every expected route', async ({ request }) => {
	const built = new Set(buildPages());
	for (const route of siteRoutes) {
		expect(built.has(route), `build route ${route}`).toBe(true);
		const response = await request.get(route);
		expect(response.status(), `${route} responds`).toBe(200);
	}
});

test('measurePage reports overflow, broken images and missing nav links', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 900 });
	await page.goto('/');
	await page.setContent(`
		<header><a href="/work">Work</a></header>
		<main>
			<div id="wide" style="width: 1200px; height: 20px">wide</div>
			<img src="/missing-image-for-measure-page.png" alt="" />
		</main>
	`);
	const report = (await page.evaluate(measurePage, {
		labels: navLabels,
		width: 360
	})) as PageReport;
	expect(report.overflowing.length).toBeGreaterThan(0);
	expect(report.brokenImages.length).toBeGreaterThan(0);
	expect(report.visibleNav).not.toEqual(navLabels);
});

test('nested project pages resolve gallery images and the portfolio PDF from the site root', async ({
	page,
	request
}) => {
	await page.goto('/work/upon-music-center', { waitUntil: 'load' });
	const origin = new URL(page.url()).origin;
	const assets = await page.evaluate(async () => {
		const image = document.querySelector('img[src*="/projects/"]');
		const pdf = document.querySelector('a[href*="afsun-mehmani-portfolio.pdf"]');
		if (image instanceof HTMLImageElement) {
			image.scrollIntoView();
			await image.decode().catch(() => {});
		}
		return {
			image:
				image instanceof HTMLImageElement
					? new URL(image.getAttribute('src') ?? '', location.href).href
					: null,
			pdf:
				pdf instanceof HTMLAnchorElement
					? new URL(pdf.getAttribute('href') ?? '', location.href).href
					: null
		};
	});
	expect(assets.image).toMatch(
		new RegExp(
			`^${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/projects/upon-music-center/page-\\d+\\.jpg$`
		)
	);
	expect(assets.pdf).toMatch(
		new RegExp(
			`^${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/afsun-mehmani-portfolio\\.pdf#page=\\d+$`
		)
	);
	for (const url of [assets.image!, assets.pdf!]) {
		const target = new URL(url);
		target.hash = '';
		expect(target.origin).toBe(origin);
		expect(target.protocol).toBe('http:');
		expect(target.pathname.startsWith('/work/')).toBe(false);
		const response = await request.get(target.href, { maxRedirects: 0 });
		expect(response.ok(), `${url} responds ok`).toBe(true);
	}
});

test('unknown project slug returns 404', async ({ request }) => {
	expect((await request.get('/work/shusha-hotel-complex')).status()).toBe(200);
	expect((await request.get('/work/does-not-exist')).status()).toBe(404);
});

test('documents and model assets are served', async ({ request }) => {
	const assets = [
		'/afsun-mehmani-cv.pdf',
		'/afsun-mehmani-portfolio.pdf',
		'/projects/15-min-city/model.html',
		'/projects/15-min-city/15-min-city_protocol.pdf'
	];
	for (const asset of assets) {
		const response = await request.get(asset, { maxRedirects: 0 });
		expect(response.ok(), asset).toBe(true);
	}
});
