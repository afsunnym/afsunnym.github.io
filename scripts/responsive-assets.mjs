export const assetFields = ['images', 'iframes', 'documents'];
const DEFAULT_MAX_ASSETS = 50;
const DEFAULT_CONCURRENCY = 4;
const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_DEADLINE_MS = 30_000;

export function redactText(value) {
	let text = String(value);
	text = text.replace(/\b([a-z][a-z0-9+.-]*:\/\/)[^/\s?#@]*@/gi, '$1');
	text = text.replace(/(^|[\s"'(])([^\s"'()/@?#]+)@(?=[^\s"'()]+)/g, '$1');
	text = text.replace(/([?&][^=\s&#]+)=([^&\s#]*)/g, '$1=REDACTED');
	text = text.replace(
		/(\b(?:token|access_token|api_key|apikey|password|passwd|secret)=)([^&\s#'"]*)/gi,
		'$1REDACTED'
	);
	return text;
}

function displayUrl(value) {
	const text = redactText(value);
	return text.length > 200 ? `${text.slice(0, 200)}...` : text;
}

export function raceWithSignal(promise, signal) {
	if (signal.aborted) return Promise.reject(signal.reason);
	return new Promise((resolve, reject) => {
		const onAbort = () => reject(signal.reason);
		signal.addEventListener('abort', onAbort, { once: true });
		Promise.resolve(promise).then(
			(value) => {
				signal.removeEventListener('abort', onAbort);
				resolve(value);
			},
			(error) => {
				signal.removeEventListener('abort', onAbort);
				reject(error);
			}
		);
	});
}

export function collectAssetUrls(results) {
	if (!Array.isArray(results)) return [];
	const urls = new Set();
	for (const result of results) {
		if (!result || typeof result !== 'object' || Array.isArray(result)) continue;
		for (const field of assetFields) {
			const values = result[field];
			if (!Array.isArray(values)) continue;
			for (const value of values) {
				if (typeof value === 'string' && value.trim() !== '') urls.add(value);
			}
		}
	}
	return [...urls];
}

export async function checkAssetUrls(urls, options = {}) {
	const {
		origin,
		fetcher = globalThis.fetch,
		maxAssets: limit = DEFAULT_MAX_ASSETS,
		concurrency: maxConcurrency = DEFAULT_CONCURRENCY,
		timeoutMs: perRequestTimeout = DEFAULT_TIMEOUT_MS,
		deadlineMs: overallDeadline = DEFAULT_DEADLINE_MS
	} = options;
	const problems = [];
	if (!Array.isArray(urls)) return ['assets is not an array'];
	let baseOrigin;
	try {
		baseOrigin = new URL(String(origin)).origin;
	} catch {
		problems.push('asset origin is invalid');
		return problems;
	}

	const distinct = new Map();
	for (const value of urls) {
		let parsed;
		try {
			if (typeof value !== 'string' || value.trim() === '') throw new Error('invalid url');
			parsed = new URL(value);
		} catch {
			problems.push(`invalid asset url: ${displayUrl(value)}`);
			continue;
		}
		if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
			problems.push(`non-http asset url: ${displayUrl(value)}`);
			continue;
		}
		if (parsed.origin !== baseOrigin) {
			problems.push(`off-origin asset url: ${displayUrl(value)}`);
			continue;
		}
		if (distinct.has(parsed.href)) continue;
		distinct.set(parsed.href, value);
	}

	const selected = [...distinct.values()].slice(0, limit);
	if (distinct.size > limit)
		problems.push(
			`${distinct.size - limit} asset(s) exceed maxAssets ${limit}, e.g. ${displayUrl([...distinct.values()][limit])}`
		);
	if (selected.length === 0) return problems;

	const deadlineSignal =
		overallDeadline === 0
			? AbortSignal.abort(new Error('deadline'))
			: AbortSignal.timeout(overallDeadline);

	const checkOne = async (item) => {
		const label = displayUrl(item);
		if (deadlineSignal.aborted) {
			problems.push(`asset ${label} exceeded ${overallDeadline}ms deadline`);
			return;
		}
		const timeoutSignal = AbortSignal.timeout(perRequestTimeout);
		const signal = AbortSignal.any([deadlineSignal, timeoutSignal]);
		try {
			const response = await raceWithSignal(fetcher(item, { signal }), signal);
			if (!response.ok) {
				problems.push(`asset ${label} responds ${response.status}`);
				return;
			}
			if (response.url) {
				let finalUrl;
				try {
					finalUrl = new URL(response.url, baseOrigin);
				} catch {
					problems.push(`asset ${label} returned invalid url ${displayUrl(response.url)}`);
					return;
				}
				if (finalUrl.origin !== baseOrigin)
					problems.push(`asset ${label} redirected off-origin to ${displayUrl(response.url)}`);
			}
		} catch (error) {
			if (timeoutSignal.aborted) {
				problems.push(`asset ${label} timed out after ${perRequestTimeout}ms`);
			} else if (deadlineSignal.aborted) {
				problems.push(`asset ${label} exceeded ${overallDeadline}ms deadline`);
			} else {
				const reason = redactText(error?.message ?? error);
				problems.push(`asset ${label}: ${reason}`);
			}
		}
	};

	for (let index = 0; index < selected.length; index += maxConcurrency) {
		await Promise.all(selected.slice(index, index + maxConcurrency).map(checkOne));
	}
	return problems;
}
