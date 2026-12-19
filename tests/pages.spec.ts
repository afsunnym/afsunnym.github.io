import { expect, test } from '@playwright/test';
import { isHttpError } from '@sveltejs/kit';
import { createServer } from 'vite';
import { spreadsOf } from '../src/lib/spreads';

const projectSlugs = [
	'upon-music-center',
	'ministry-of-taxes',
	'shusha-hotel-complex',
	'zagulba-resort',
	'amirjan-settlement',
	'diriyah-gate-ii',
	'azikh-village',
	'15-min-city',
	'spma-social-mixing'
];

const categories = [
	{ name: 'Architecture', count: 4 },
	{ name: 'Urban design', count: 3 },
	{ name: 'Spatial data science', count: 2 }
];

type ProjectCase = {
	slug: string;
	title: string;
	pdfPage: number | null;
	book: number[][];
	technical: number[];
	facts: string[];
	figures: number;
	links: number;
};

const projectCases: ProjectCase[] = [
	{
		slug: 'upon-music-center',
		title: 'UPON Music Center',
		pdfPage: 4,
		book: [
			[6, 7],
			[8, 9]
		],
		technical: [8, 9],
		facts: ['Location', 'Year', 'Context', 'Tutor', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: 'ministry-of-taxes',
		title: 'Ministry of Taxes — Podium Fit-out',
		pdfPage: 10,
		book: [[12, 13]],
		technical: [12, 13],
		facts: ['Location', 'Year', 'Practice / context', 'Role', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: 'shusha-hotel-complex',
		title: 'Shusha Hotel Complex',
		pdfPage: 14,
		book: [
			[14, 15],
			[18, 19],
			[20, 21],
			[22, 23]
		],
		technical: [20, 21, 22, 23],
		facts: ['Location', 'Year', 'Practice / context', 'Role', 'Outcome', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: 'zagulba-resort',
		title: 'Zagulba Resort',
		pdfPage: 24,
		book: [
			[26, 27],
			[28, 29],
			[30, 31],
			[32, 33]
		],
		technical: [27],
		facts: ['Location', 'Year', 'Practice / context', 'Role', 'Outcome', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: 'amirjan-settlement',
		title: 'Regeneration of Amirjan Settlement',
		pdfPage: 34,
		book: [[36, 37]],
		technical: [36],
		facts: ['Location', 'Year', 'Practice / context', 'Outcome'],
		figures: 0,
		links: 0
	},
	{
		slug: 'diriyah-gate-ii',
		title: 'Diriyah Gate II',
		pdfPage: 38,
		book: [],
		technical: [],
		facts: ['Location', 'Year', 'Practice / context', 'Role', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: 'azikh-village',
		title: 'Azikh Village',
		pdfPage: 40,
		book: [[42, 43]],
		technical: [],
		facts: ['Location', 'Year', 'Practice / context', 'Role', 'Team'],
		figures: 0,
		links: 0
	},
	{
		slug: '15-min-city',
		title: 'Sustainable Mobility in a 15-Minute City',
		pdfPage: null,
		book: [],
		technical: [],
		facts: ['Year'],
		figures: 0,
		links: 0
	},
	{
		slug: 'spma-social-mixing',
		title: 'Social Mixing in São Paulo: Entropy of Economic and Functional Diversity',
		pdfPage: null,
		book: [],
		technical: [],
		facts: ['Location', 'Year', 'Practice / context'],
		figures: 10,
		links: 3
	}
];

test('/work lists each category with its project count and links all nine projects', async ({
	page,
	request
}) => {
	const response = await page.goto('/work', { waitUntil: 'load' });
	expect(response?.status()).toBe(200);

	const sections = page.locator('main section');
	await expect(sections).toHaveCount(categories.length);
	for (const [index, category] of categories.entries()) {
		const section = sections.nth(index);
		const heading = section.getByRole('heading', { name: category.name, exact: true });
		await expect(heading).toBeVisible();
		await expect(heading).toHaveText(category.name);
		await expect(section.getByText(`${category.count} projects`, { exact: true })).toBeVisible();
	}

	for (const slug of projectSlugs) {
		const link = page.locator(`main a[href="/work/${slug}"]`);
		await expect(link).toHaveCount(1);
		await expect(link).toBeVisible();
	}
	const projectLinks = page.locator('main a[href^="/work/"]');
	await expect(projectLinks).toHaveCount(projectSlugs.length);
	const hrefs = await projectLinks.evaluateAll((links) =>
		links.map((link) => link.getAttribute('href'))
	);
	expect(hrefs.sort()).toEqual(projectSlugs.map((slug) => `/work/${slug}`).sort());

	for (const slug of projectSlugs) {
		const target = `/work/${slug}`;
		const targetResponse = await request.get(target);
		expect(targetResponse.status(), target).toBe(200);
		expect(targetResponse.ok(), target).toBe(true);
	}
});

const internalLinkPages = [
	{
		path: '/',
		expected: [
			{ selector: '#top a[href="/work"]', href: '/work' },
			{ selector: '#top a[href="/cv"]', href: '/cv' },
			{
				selector: '#work a[href="/work/shusha-hotel-complex"]',
				href: '/work/shusha-hotel-complex'
			},
			{ selector: '#about a[href="/about"]', href: '/about' }
		]
	},
	{
		path: '/about',
		expected: [
			{ selector: 'main a[href="/cv"]', href: '/cv' },
			{ selector: 'main a[href="/work"]', href: '/work' }
		]
	}
];

for (const { path, expected } of internalLinkPages) {
	test(`${path} renders its expected internal links and every internal target responds 200`, async ({
		page,
		request
	}) => {
		const response = await page.goto(path, { waitUntil: 'load' });
		expect(response?.status()).toBe(200);

		for (const entry of expected) {
			const link = page.locator(entry.selector);
			await expect(link, `${path}: ${entry.selector}`).toHaveCount(1);
			await expect(link).toBeVisible();
			await expect(link).toHaveAttribute('href', entry.href);
		}

		const internalHrefs = await page
			.locator('a[href^="/"]')
			.evaluateAll((links) => links.map((link) => link.getAttribute('href')));
		const targets = [...new Set(internalHrefs.filter((href): href is string => Boolean(href)))];
		expect(targets.length).toBeGreaterThan(0);
		for (const target of targets) {
			const targetResponse = await request.get(target);
			expect(targetResponse.status(), `${path}: ${target}`).toBe(200);
			expect(targetResponse.ok(), `${path}: ${target}`).toBe(true);
		}
	});
}

for (const expected of projectCases) {
	test(`/work/${expected.slug} renders its facts, PDF page, sheets and media`, async ({
		page,
		request
	}) => {
		const response = await page.goto(`/work/${expected.slug}`, { waitUntil: 'load' });
		expect(response?.status()).toBe(200);
		await expect(page.locator('h1')).toHaveText(expected.title);

		const factLabels = (await page.locator('dl dt').allTextContents()).map((label) => label.trim());
		const factValues = (await page.locator('dl dd').allTextContents()).map((value) => value.trim());
		expect(factLabels).toEqual(expected.facts);
		expect(factValues).toHaveLength(expected.facts.length);
		for (const value of factValues) {
			expect(value).not.toBe('');
		}
		if (expected.slug === '15-min-city') {
			expect(factLabels).not.toContain('Tutor');
		}

		if (expected.pdfPage !== null) {
			const portfolioHref = `/afsun-mehmani-portfolio.pdf#page=${expected.pdfPage}`;
			const portfolioLink = page.locator(`a[href="${portfolioHref}"]`);
			await expect(portfolioLink).toHaveCount(1);
			await expect(portfolioLink).toHaveText(`Portfolio PDF, page ${expected.pdfPage}`);

			const spreads = expected.book;
			const bookSection = page.locator('main section').filter({
				has: page.getByRole('heading', { name: 'Portfolio pages', exact: true })
			});
			if (spreads.length === 0) {
				await expect(bookSection).toHaveCount(0);
			} else {
				await expect(bookSection).toHaveCount(1);
				await expect(
					bookSection.getByText(`${spreads.flat().length} pages`, { exact: true })
				).toBeVisible();

				const previousSpread = bookSection.getByRole('button', { name: 'Previous spread' });
				const nextSpread = bookSection.getByRole('button', { name: 'Next spread' });
				await expect(previousSpread).toBeDisabled();
				for (const [spreadIndex, spread] of spreads.entries()) {
					await expect(bookSection.locator('figure')).toHaveCount(spread.length);
					for (const [cell, pageNumber] of spread.entries()) {
						const section = expected.technical.includes(pageNumber)
							? 'Technical drawings'
							: 'Design';
						await expect(bookSection.locator('figcaption').nth(cell)).toHaveText(
							new RegExp(`^${section} · page ${pageNumber} — `)
						);
						const image = bookSection.locator('figure img').nth(cell);
						await expect(image).toHaveAttribute('src', new RegExp(`page-0*${pageNumber}\\.jpg$`));
						await expect(image).toHaveJSProperty('complete', true);
						expect(
							await image.evaluate((node) => (node as HTMLImageElement).naturalWidth)
						).toBeGreaterThan(0);
					}
					await expect(
						bookSection.getByText(`${spreadIndex + 1} / ${spreads.length}`, { exact: true })
					).toBeVisible();
					if (spreadIndex === spreads.length - 1) {
						await expect(nextSpread).toBeDisabled();
					} else {
						await nextSpread.click();
					}
				}
				if (spreads.length > 1) {
					await previousSpread.click();
					await expect(
						bookSection.getByText(`${spreads.length - 1} / ${spreads.length}`, { exact: true })
					).toBeVisible();
					await expect(nextSpread).toBeEnabled();
				}
			}
		} else {
			await expect(page.locator('a[href*="afsun-mehmani-portfolio.pdf"]')).toHaveCount(0);
			await expect(page.getByRole('heading', { name: 'Portfolio pages', exact: true })).toHaveCount(
				0
			);
		}

		if (expected.slug === '15-min-city') {
			const iframe = page.locator('iframe');
			await expect(iframe).toHaveCount(1);
			await expect(iframe).toHaveAttribute('src', '/projects/15-min-city/model.html');
			const protocol = page.locator('a[href="/projects/15-min-city/15-min-city_protocol.pdf"]');
			await expect(protocol).toHaveCount(1);
			await expect(protocol).toHaveText('ODD protocol (PDF)');
			expect((await request.get('/projects/15-min-city/model.html')).ok()).toBe(true);
			expect((await request.get('/projects/15-min-city/15-min-city_protocol.pdf')).ok()).toBe(true);
		} else {
			await expect(page.locator('iframe')).toHaveCount(0);
		}

		if (expected.figures > 0) {
			const figuresSection = page.locator('main section').filter({
				has: page.getByRole('heading', { name: 'Figures', exact: true })
			});
			await expect(figuresSection).toHaveCount(1);
			await expect(
				figuresSection.getByText(`${expected.figures} figures`, { exact: true })
			).toBeVisible();
			const figureImages = figuresSection.locator('figure img');
			await expect(figuresSection.locator('figure')).toHaveCount(expected.figures);
			await expect(figureImages).toHaveCount(expected.figures);
			const sources = await figureImages.evaluateAll((images) =>
				images.map((image) => image.getAttribute('src'))
			);
			for (const source of sources) {
				expect(source).toMatch(/^\/projects\/spma-social-mixing\/img\//);
			}
		} else {
			await expect(page.getByRole('heading', { name: 'Figures', exact: true })).toHaveCount(0);
		}

		const externalLinks = page.locator('main a[href^="https://"]');
		await expect(externalLinks).toHaveCount(expected.links);
	});
}

test('/cv links the CV, portfolio PDF and three selected projects', async ({ page, request }) => {
	const response = await page.goto('/cv', { waitUntil: 'load' });
	expect(response?.status()).toBe(200);

	const downloads = [
		{ href: '/afsun-mehmani-cv.pdf', label: 'Download CV' },
		{ href: '/afsun-mehmani-portfolio.pdf', label: 'Download portfolio' }
	];
	for (const { href, label } of downloads) {
		const link = page.locator(`a[href="${href}"]`);
		await expect(link).toHaveCount(1);
		await expect(link).toBeVisible();
		await expect(link).toHaveText(label);
		const download = await request.get(href);
		expect(download.status(), href).toBe(200);
		expect(download.ok(), href).toBe(true);
	}

	const selectedProjects = [
		'/work/shusha-hotel-complex',
		'/work/zagulba-resort',
		'/work/spma-social-mixing'
	];
	for (const href of selectedProjects) {
		const link = page.locator(`main a[href="${href}"]`);
		await expect(link).toHaveCount(1);
		await expect(link).toBeVisible();
		const target = await request.get(href);
		expect(target.status(), href).toBe(200);
		expect(target.ok(), href).toBe(true);
	}
	await expect(page.locator('main a[href^="/work/"]')).toHaveCount(selectedProjects.length);
});

test('work slug route load returns known projects and throws 404 for an unknown slug', async () => {
	const server = await createServer({
		logLevel: 'silent',
		server: { middlewareMode: true }
	});
	try {
		const route = await server.ssrLoadModule('/src/routes/work/[slug]/+page.ts');
		expect(typeof route.load).toBe('function');
		for (const expected of projectCases) {
			const result = await route.load({ params: { slug: expected.slug } });
			expect(result.project.slug).toBe(expected.slug);
			expect(result.project.pdfPage).toBe(expected.pdfPage);
		}
		let thrown: unknown;
		try {
			await route.load({ params: { slug: 'does-not-exist' } });
		} catch (error) {
			thrown = error;
		}
		expect(isHttpError(thrown, 404)).toBe(true);
		expect(thrown).toMatchObject({
			status: 404,
			body: { status: 404, message: 'Project not found' }
		});
	} finally {
		await server.close();
	}
});

test('spread pairing follows the printed portfolio: even left, odd right, gaps kept', () => {
	expect(spreadsOf([{ page: 5 }, { page: 6 }])).toEqual([[{ page: 5 }], [{ page: 6 }]]);
	expect(spreadsOf([{ page: 4 }, { page: 5 }])).toEqual([[{ page: 4 }, { page: 5 }]]);
	expect(spreadsOf([{ page: 6 }, { page: 7 }, { page: 9 }])).toEqual([
		[{ page: 6 }, { page: 7 }],
		[{ page: 9 }]
	]);
	expect(spreadsOf([{ page: 4 }, { page: 6 }, { page: 7 }])).toEqual([
		[{ page: 4 }],
		[{ page: 6 }, { page: 7 }]
	]);
});

test('project page reader turns with the arrow keys and stops at both ends', async ({ page }) => {
	await page.goto('/work/shusha-hotel-complex');
	const book = page.locator('main section').filter({
		has: page.getByRole('heading', { name: 'Portfolio pages', exact: true })
	});
	await book.scrollIntoViewIfNeeded();
	await expect(book.getByText('1 / 4', { exact: true })).toBeVisible();

	await page.keyboard.press('ArrowLeft');
	await expect(book.getByText('1 / 4', { exact: true })).toBeVisible();

	await page.keyboard.press('ArrowRight');
	await expect(book.getByText('2 / 4', { exact: true })).toBeVisible();

	await page.keyboard.press('a');
	await expect(book.getByText('2 / 4', { exact: true })).toBeVisible();

	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(book.getByText('4 / 4', { exact: true })).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(book.getByText('4 / 4', { exact: true })).toBeVisible();

	await page.keyboard.press('ArrowLeft');
	await expect(book.getByText('3 / 4', { exact: true })).toBeVisible();

	await page.evaluate(() => window.scrollTo(0, 0));
	await page.keyboard.press('ArrowRight');
	await book.scrollIntoViewIfNeeded();
	await expect(book.getByText('3 / 4', { exact: true })).toBeVisible();
});

test('project page reader shows one page per turn on a phone and a spread wider up', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await page.goto('/work/shusha-hotel-complex');
	const book = page.locator('main section').filter({
		has: page.getByRole('heading', { name: 'Portfolio pages', exact: true })
	});
	await expect(book.getByText('1 / 8', { exact: true })).toBeVisible();
	await expect(book.locator('figure')).toHaveCount(1);
	await expect(book.locator('figcaption')).toHaveText(/^Design · page 14 — /);

	await book.getByRole('button', { name: 'Next spread' }).click();
	await expect(book.getByText('2 / 8', { exact: true })).toBeVisible();
	await expect(book.locator('figcaption')).toHaveText(/^Design · page 15 — /);

	await page.setViewportSize({ width: 900, height: 900 });
	await expect(book.getByText('1 / 4', { exact: true })).toBeVisible();
	await expect(book.locator('figure')).toHaveCount(2);
	await expect(book.locator('figcaption').first()).toHaveText(/^Design · page 14 — /);
});

test('a project with a single spread shows both pages and both boundaries disabled', async ({
	page
}) => {
	await page.goto('/work/ministry-of-taxes');
	const book = page.locator('main section').filter({
		has: page.getByRole('heading', { name: 'Portfolio pages', exact: true })
	});
	await expect(book.getByText('1 / 1', { exact: true })).toBeVisible();
	await expect(book.locator('figure')).toHaveCount(2);
	await expect(book.getByRole('button', { name: 'Previous spread' })).toBeDisabled();
	await expect(book.getByRole('button', { name: 'Next spread' })).toBeDisabled();
});

test('an unpaired page fills the spread on its own', async ({ page }) => {
	const server = await createServer({
		logLevel: 'silent',
		server: { middlewareMode: true }
	});
	try {
		const reader = await server.ssrLoadModule('/src/lib/components/SpreadBook.svelte');
		const { render } = await server.ssrLoadModule('svelte/server');
		const { body } = render(reader.default, {
			props: {
				sheets: [
					{
						src: '/projects/shusha-hotel-complex/page-09.jpg',
						alt: 'Lone page',
						page: 9,
						section: 'Design'
					}
				]
			}
		});
		await page.setContent(`<main>${body}</main>`);
		const book = page.locator('main');
		await expect(book.locator('figure')).toHaveCount(1);
		await expect(book.locator('figcaption')).toHaveText('Design · page 9 — Lone page');
		await expect(book.getByText('1 / 1')).toBeVisible();
		await expect(book.getByRole('button', { name: 'Previous spread' })).toBeDisabled();
		await expect(book.getByRole('button', { name: 'Next spread' })).toBeDisabled();
		await expect(book.locator('div.grid')).not.toHaveClass(/sm:grid-cols-2/);
	} finally {
		await server.close();
	}
});
