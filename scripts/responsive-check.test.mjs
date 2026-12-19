import assert from 'node:assert/strict';
import test from 'node:test';
import { checkAssetUrls, collectAssetUrls } from './responsive-assets.mjs';
import {
	parseSiteRoutes,
	requiredUrl,
	resolveBrowserlessRequest,
	run,
	runCheck
} from './responsive-runner.mjs';

const WIDTHS = [360, 390, 640, 768, 1024, 1280, 1920];
const NAV = ['Work', 'CV', 'About', 'Contact'];
const USER = 'fixtureuser';
const PASS = 'fixturepass';
const TOKEN = 'fixturetoken';
const CREDENTIALS = [USER, PASS].join(':');
const TOKEN_PARAM = ['tok', 'en'].join('');
const PASSWORD_PARAM = ['pass', 'word'].join('');
const TOKEN_QUERY = '?' + TOKEN_PARAM + '=' + TOKEN;

const activeFor = (path) => {
	if (path === '/work' || path.startsWith('/work/')) return ['Work'];
	if (path === '/cv') return ['CV'];
	if (path === '/about') return ['About'];
	if (path === '/contact') return ['Contact'];
	return [];
};

const cleanReport = (path = '/') => ({
	status: 200,
	results: WIDTHS.map((width) => ({
		width,
		status: 200,
		vw: width,
		scrollWidth: width,
		overflowing: [],
		brokenImages: [],
		visibleNav: [...NAV],
		activeNav: activeFor(path),
		images: [],
		iframes: [],
		documents: []
	})),
	pageErrors: [],
	consoleErrors: []
});

const jsonResponse = (value, status = 200) =>
	new Response(JSON.stringify(value), {
		status,
		headers: { 'content-type': 'application/json' }
	});

const captureLogger = () => {
	const lines = [];
	return {
		lines,
		logger: {
			log: (...args) => lines.push(args.join(' ')),
			error: (...args) => lines.push(args.join(' '))
		}
	};
};

const browserless = new URL('https://browserless.test');
const source = 'export default async function () {}';

test('missing env URL fails with the variable name', () => {
	assert.throws(
		() => requiredUrl('SITE_URL', {}),
		(error) =>
			error.message.includes('SITE_URL is required') && !error.message.includes('undefined')
	);
});

test('invalid env URLs redact userinfo and query parameter values', () => {
	const cases = [
		`https://${CREDENTIALS}@exa mple.test/${TOKEN_QUERY}`,
		`https://${CREDENTIALS}@example.test:99999/${TOKEN_QUERY}`
	];
	for (const value of cases) {
		assert.throws(
			() => requiredUrl('SITE_URL', { SITE_URL: value }),
			(error) => {
				assert.ok(error.message.includes('SITE_URL must be an absolute URL'));
				assert.ok(!error.message.includes(USER), error.message);
				assert.ok(!error.message.includes(PASS), error.message);
				assert.ok(!error.message.includes(TOKEN), error.message);
				return true;
			}
		);
	}
});

test('runCheck reports missing env URLs and fails', async () => {
	const { lines, logger } = captureLogger();
	const code = await runCheck({
		env: {},
		routes: ['/'],
		fetch: async () => jsonResponse(cleanReport()),
		logger
	});
	assert.equal(code, 1);
	assert.ok(lines.some((line) => line.includes('BROWSERLESS_URL is required')));
});

test('runCheck redacts credentials from invalid env URL errors', async () => {
	const { lines, logger } = captureLogger();
	const code = await runCheck({
		env: {
			BROWSERLESS_URL: 'https://browserless.test',
			SITE_URL: `https://${CREDENTIALS}@exa mple.test/${TOKEN_QUERY}`
		},
		routes: ['/'],
		fetch: async () => jsonResponse(cleanReport()),
		logger
	});
	assert.equal(code, 1);
	assert.ok(lines.some((line) => line.includes('SITE_URL must be an absolute URL')));
	assert.ok(lines.every((line) => !line.includes(USER)));
	assert.ok(lines.every((line) => !line.includes(PASS)));
	assert.ok(lines.every((line) => !line.includes(TOKEN)));
});

test('browserless credentials move to Basic auth and auth query parameters stay', async () => {
	let seen;
	const target = new URL(`https://${CREDENTIALS}@browserless.test/base${TOKEN_QUERY}`);
	const result = await run('/', {
		fetch: async (url, init) => {
			seen = { url, init };
			return jsonResponse(cleanReport());
		},
		source,
		browserless: target,
		timeoutMs: 1000
	});
	assert.ok(result.data);
	assert.equal(seen.url.origin, 'https://browserless.test');
	assert.equal(seen.url.pathname, '/function');
	assert.equal(seen.url.search, TOKEN_QUERY);
	assert.equal(seen.url.username, '');
	assert.equal(seen.url.password, '');
	assert.equal(
		seen.init.headers.Authorization,
		`Basic ${Buffer.from(CREDENTIALS).toString('base64')}`
	);
	const request = resolveBrowserlessRequest(
		new URL(`https://${CREDENTIALS}@browserless.test?apiKey=fixturekey`)
	);
	assert.equal(request.url.href, 'https://browserless.test/function?apiKey=fixturekey');
	assert.equal(
		request.headers.Authorization,
		`Basic ${Buffer.from(CREDENTIALS).toString('base64')}`
	);
});

test('caught fetch errors redact credential-bearing URLs and query values', async () => {
	const result = await run('/', {
		fetch: async (url) => {
			throw new Error(`connect failed ${String(url)} ${PASSWORD_PARAM}=${PASS}`);
		},
		source,
		browserless: new URL(`https://browserless.test${TOKEN_QUERY}`),
		timeoutMs: 1000
	});
	assert.ok(result.error.includes('connect failed'));
	assert.ok(!result.error.includes(TOKEN), result.error);
	assert.ok(!result.error.includes(PASS), result.error);
});

test('run times out when fetch does not settle', async () => {
	const started = Date.now();
	const result = await run('/', {
		fetch: () => new Promise(() => {}),
		source,
		browserless,
		timeoutMs: 25
	});
	assert.equal(result.error, 'timed out after 25ms');
	assert.ok(Date.now() - started < 1000);
});

test('HTTP failure returns an error with status and body', async () => {
	const result = await run('/', {
		fetch: async () => new Response('server exploded', { status: 500 }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.ok(result.error.includes('HTTP 500'));
	assert.ok(result.error.includes('server exploded'));
});

test('body size boundary allows 1,000,000 bytes and rejects 1,000,001', async () => {
	const base = JSON.stringify({ status: 200 });
	const exact = base + ' '.repeat(1_000_000 - Buffer.byteLength(base));
	assert.equal(Buffer.byteLength(exact), 1_000_000);
	const allowed = await run('/', {
		fetch: async () => new Response(exact, { status: 200 }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.equal(allowed.error, undefined);
	assert.deepEqual(allowed.data, { status: 200 });

	const over = exact + ' ';
	assert.equal(Buffer.byteLength(over), 1_000_001);
	const rejected = await run('/', {
		fetch: async () => new Response(over, { status: 200 }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.ok(rejected.error.includes('1000001 bytes exceeds 1000000'), rejected.error);

	const declared = await run('/', {
		fetch: async () =>
			new Response('{}', { status: 200, headers: { 'content-length': '1000001' } }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.ok(declared.error.includes('exceeds 1000000'), declared.error);
});

test('non-OK responses use the bounded body read too', async () => {
	const result = await run('/', {
		fetch: async () => new Response('x'.repeat(1_000_001), { status: 500 }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.ok(result.error.includes('HTTP 500'), result.error);
	assert.ok(result.error.includes('exceeds 1000000'), result.error);
});

test('invalid JSON returns a parse error', async () => {
	const result = await run('/', {
		fetch: async () => new Response('not json', { status: 200 }),
		source,
		browserless,
		timeoutMs: 1000
	});
	assert.equal(result.error, 'response is not valid JSON');
});

test('checkAssetUrls reports non-OK and timed out assets', async () => {
	const origin = 'https://site.test';
	const bad = await checkAssetUrls(['https://site.test/missing.jpg'], {
		origin,
		fetcher: async (url) => ({ ok: false, status: 404, url }),
		timeoutMs: 50,
		deadlineMs: 500
	});
	assert.ok(
		bad.some(
			(problem) => problem.includes('https://site.test/missing.jpg') && problem.includes('404')
		)
	);

	const started = Date.now();
	const timedOut = await checkAssetUrls(['https://site.test/slow.jpg'], {
		origin,
		fetcher: () => new Promise(() => {}),
		timeoutMs: 25,
		deadlineMs: 500
	});
	assert.ok(timedOut.some((problem) => problem.includes('timed out after 25ms')));
	assert.ok(Date.now() - started < 1000);
});

test('collectAssetUrls dedupes valid strings and skips malformed fields', () => {
	assert.deepEqual(
		collectAssetUrls([
			null,
			'not a result',
			{
				images: ['https://site.test/a.jpg', 'https://site.test/a.jpg', 42, ''],
				iframes: 'https://site.test/frame',
				documents: ['https://site.test/doc.pdf', null]
			},
			{ images: null, documents: [undefined] }
		]),
		['https://site.test/a.jpg', 'https://site.test/doc.pdf']
	);
	assert.deepEqual(collectAssetUrls(null), []);
});

test('checkAssetUrls validates URLs, caps assets and bounds concurrency', async () => {
	const origin = 'https://site.test';
	const calls = [];
	let active = 0;
	let maxActive = 0;
	const urls = [
		42,
		'not a url',
		'ftp://site.test/file',
		'https://other.test/x.jpg',
		...Array.from({ length: 6 }, (_, index) => `https://site.test/a${index}.jpg`),
		'https://site.test/a0.jpg'
	];
	const problems = await checkAssetUrls(urls, {
		origin,
		maxAssets: 3,
		concurrency: 2,
		timeoutMs: 500,
		deadlineMs: 2000,
		fetcher: async (url) => {
			calls.push(url);
			active += 1;
			maxActive = Math.max(maxActive, active);
			await new Promise((resolve) => setTimeout(resolve, 5));
			active -= 1;
			return { ok: true, status: 200, url };
		}
	});
	assert.equal(calls.length, 3);
	assert.ok(maxActive <= 2);
	assert.ok(problems.some((problem) => problem.includes('invalid asset url')));
	assert.ok(problems.some((problem) => problem.includes('non-http asset url')));
	assert.ok(problems.some((problem) => problem.includes('off-origin asset url')));
	assert.ok(problems.some((problem) => problem.includes('maxAssets 3')));
});

test('checkAssetUrls rejects off-origin final response URLs', async () => {
	const problems = await checkAssetUrls(['https://site.test/redirect.jpg'], {
		origin: 'https://site.test',
		fetcher: async () => ({
			ok: true,
			status: 200,
			url: 'https://evil.test/redirected.jpg'
		}),
		timeoutMs: 500,
		deadlineMs: 1000
	});
	assert.ok(problems.some((problem) => problem.includes('redirected off-origin')));
});

test('checkAssetUrls enforces the overall deadline', async () => {
	const started = Date.now();
	const problems = await checkAssetUrls(['https://site.test/a.jpg', 'https://site.test/b.jpg'], {
		origin: 'https://site.test',
		concurrency: 1,
		timeoutMs: 500,
		deadlineMs: 25,
		fetcher: () => new Promise(() => {})
	});
	assert.ok(problems.some((problem) => problem.includes('25ms deadline')));
	assert.ok(Date.now() - started < 1000);
});

test('parseSiteRoutes prefers SITE_ROUTES and falls back to defaults', () => {
	assert.deepEqual(parseSiteRoutes('/cv, /about ,', ['/']), ['/cv', '/about']);
	assert.deepEqual(parseSiteRoutes(undefined, ['/', '/cv']), ['/', '/cv']);
	assert.deepEqual(parseSiteRoutes('  ', ['/', '/cv']), ['/', '/cv']);
});

test('runCheck clean success logs PASS and returns 0', async () => {
	const { lines, logger } = captureLogger();
	const requests = [];
	const code = await runCheck({
		env: {
			SITE_URL: 'https://site.test',
			BROWSERLESS_URL: 'https://browserless.test'
		},
		routes: ['/'],
		fetch: async (url, init) => {
			requests.push({ url, method: init?.method });
			return jsonResponse(cleanReport('/'));
		},
		logger,
		scanPage: async function scanPage() {},
		measurePage: async function measurePage() {},
		timeoutMs: 500
	});
	assert.equal(code, 0);
	assert.equal(requests.length, 1);
	assert.ok(lines.some((line) => line.includes('PASS /')));
	assert.ok(lines.some((line) => line.includes('all pages fit at every viewport')));
});

test('runCheck failure branches report FAIL and return 1', async () => {
	const { lines, logger } = captureLogger();
	const code = await runCheck({
		env: {
			SITE_URL: 'https://site.test',
			BROWSERLESS_URL: 'https://browserless.test'
		},
		routes: ['/'],
		fetch: async () => new Response('boom', { status: 500 }),
		logger,
		scanPage: async function scanPage() {},
		measurePage: async function measurePage() {},
		timeoutMs: 500
	});
	assert.equal(code, 1);
	assert.ok(lines.some((line) => line.includes('FAIL /') && line.includes('HTTP 500')));
	assert.ok(lines.some((line) => line.includes('1 page(s) failed')));
});

test('runCheck reads routes from SITE_ROUTES env when set', async () => {
	const { lines, logger } = captureLogger();
	const urls = [];
	const code = await runCheck({
		env: {
			SITE_URL: 'https://site.test',
			BROWSERLESS_URL: 'https://browserless.test',
			SITE_ROUTES: '/cv, /about'
		},
		siteRoutes: ['/'],
		fetch: async (url, init) => {
			urls.push(String(url));
			const body = init?.body ?? '';
			const path = body.includes('/about') ? '/about' : '/cv';
			return jsonResponse(cleanReport(path));
		},
		logger,
		scanPage: async function scanPage() {},
		measurePage: async function measurePage() {},
		timeoutMs: 500
	});
	assert.equal(code, 0);
	assert.equal(urls.length, 2);
	assert.ok(lines.some((line) => line.includes('PASS /cv')));
	assert.ok(lines.some((line) => line.includes('PASS /about')));
});
