import * as shared from '../tests/responsive-shared.mjs';
import { assessResponse } from './responsive-report.mjs';
import {
	checkAssetUrls,
	collectAssetUrls,
	raceWithSignal,
	redactText
} from './responsive-assets.mjs';

const MAX_RESPONSE_BYTES = 1_000_000;
const TIMEOUT_MS = 90_000;

export function requiredUrl(name, env) {
	const value = env[name];
	if (typeof value !== 'string' || value.trim() === '') {
		throw new Error(
			`${name} is required, e.g. ${name}=https://example.com npm run check:responsive`
		);
	}
	try {
		return new URL(value);
	} catch {
		throw new Error(`${name} must be an absolute URL, got ${redactText(value)}`);
	}
}

export function resolveBrowserlessRequest(browserless) {
	const url = new URL(browserless);
	const headers = { 'Content-Type': 'application/javascript' };
	if (url.username !== '' || url.password !== '') {
		const username = decodeURIComponent(url.username);
		const password = decodeURIComponent(url.password);
		headers.Authorization = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
	}
	const endpoint = new URL('/function', url.origin);
	endpoint.search = url.search;
	return { url: endpoint, headers };
}

export function parseSiteRoutes(raw, defaults) {
	if (typeof raw === 'string' && raw.trim() !== '') {
		return raw
			.split(',')
			.map((route) => route.trim())
			.filter(Boolean);
	}
	return defaults;
}

function buildScanSource(path, options = {}) {
	const measure = options.measurePage ?? shared.measurePage;
	const scan = options.scanPage ?? shared.scanPage;
	const url = new URL(path, options.site).href;
	return `const measurePage = ${measure.toString()};
const scanPage = ${scan.toString()};
export default async function ({ page }) {
\treturn scanPage(page, ${JSON.stringify(url)}, ${JSON.stringify(shared.viewports)}, ${JSON.stringify(shared.navLabels)});
}`;
}

async function cancelIgnoringErrors(stream) {
	try {
		await stream?.cancel?.();
	} catch {
		// ignore cancellation failures
	}
}

async function readBoundedBody(response) {
	const declared = response?.headers?.get?.('content-length');
	if (declared !== null) {
		const length = Number(declared);
		if (Number.isFinite(length) && length > MAX_RESPONSE_BYTES) {
			await cancelIgnoringErrors(response.body);
			return { tooLarge: true, bytes: length, body: '' };
		}
	}
	const body = response?.body;
	if (!body) return { tooLarge: false, bytes: 0, body: '' };
	const reader = body.getReader();
	const chunks = [];
	let total = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		total += value.byteLength;
		if (total > MAX_RESPONSE_BYTES) {
			await cancelIgnoringErrors(reader);
			return { tooLarge: true, bytes: total, body: '' };
		}
		chunks.push(value);
	}
	return { tooLarge: false, bytes: total, body: new TextDecoder().decode(Buffer.concat(chunks)) };
}

export async function run(path, options = {}) {
	const fetchImpl = options.fetch ?? globalThis.fetch;
	const timeoutMs = options.timeoutMs ?? TIMEOUT_MS;

	let request;
	let source;
	try {
		request = resolveBrowserlessRequest(options.browserless);
		source = options.source ?? buildScanSource(path, options);
	} catch (error) {
		return { path, error: redactText(error?.message ?? error) };
	}

	const timeoutSignal = AbortSignal.timeout(timeoutMs);
	let response;
	try {
		response = await raceWithSignal(
			fetchImpl(request.url, {
				method: 'POST',
				headers: request.headers,
				body: source,
				signal: timeoutSignal
			}),
			timeoutSignal
		);
	} catch (error) {
		if (timeoutSignal.aborted) return { path, error: `timed out after ${timeoutMs}ms` };
		return { path, error: redactText(error?.message ?? error) };
	}

	const prefix = response.ok ? '' : `HTTP ${response.status} `;
	let read;
	try {
		read = await readBoundedBody(response);
	} catch (error) {
		return { path, error: prefix + redactText(error?.message ?? error) };
	}
	if (read.tooLarge)
		return {
			path,
			error: `${prefix}response body ${read.bytes} bytes exceeds ${MAX_RESPONSE_BYTES}`
		};
	if (!response.ok) return { path, error: `${prefix}${read.body.slice(0, 200)}`.trimEnd() };
	try {
		return { path, data: JSON.parse(read.body) };
	} catch {
		return { path, error: 'response is not valid JSON' };
	}
}

export async function runCheck(options = {}) {
	const env = options.env ?? process.env;
	const logger = options.logger ?? console;
	const fetchImpl = options.fetch ?? globalThis.fetch;

	let browserless;
	let site;
	try {
		browserless = requiredUrl('BROWSERLESS_URL', env);
		site = requiredUrl('SITE_URL', env);
	} catch (error) {
		logger.error(redactText(error?.message ?? error));
		return 1;
	}
	const siteOrigin = site.origin;

	const routes = Array.isArray(options.routes)
		? options.routes
		: parseSiteRoutes(env.SITE_ROUTES, shared.siteRoutes);
	if (routes.length === 0) {
		logger.error('no routes to check: set SITE_ROUTES or provide the site routes manifest');
		return 1;
	}

	const runOptions = {
		fetch: fetchImpl,
		browserless,
		site: siteOrigin,
		scanPage: options.scanPage,
		measurePage: options.measurePage,
		source: options.source,
		timeoutMs: options.timeoutMs
	};
	const reports = await Promise.all(routes.map((path) => run(path, runOptions)));

	const assetFetcher = async (url, { signal }) => {
		const response = await fetchImpl(url, { signal });
		await cancelIgnoringErrors(response.body);
		return response;
	};

	let failures = 0;
	for (const report of reports) {
		if (report.error) {
			failures += 1;
			logger.log('FAIL', report.path, report.error);
			continue;
		}
		const problems = assessResponse(report.path, report.data);
		const results = report.data?.results;
		const assetUrls = collectAssetUrls(results);
		const assetProblems = await checkAssetUrls(assetUrls, {
			origin: siteOrigin,
			fetcher: assetFetcher
		});
		problems.push(...assetProblems);
		if (problems.length) {
			failures += 1;
			logger.log('FAIL', report.path);
			for (const problem of problems) logger.log('   ', problem);
		} else {
			logger.log('PASS', report.path, `${results.length} viewports`);
		}
	}
	if (failures) {
		logger.log(`${failures} page(s) failed`);
		return 1;
	}
	logger.log('all pages fit at every viewport');
	return 0;
}
