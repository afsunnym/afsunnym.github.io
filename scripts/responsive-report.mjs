import { expectedActiveNav, navLabels, viewports } from '../tests/responsive-shared.mjs';
import { assetFields } from './responsive-assets.mjs';

function isOkStatus(status) {
	return typeof status === 'number' && status >= 200 && status < 400;
}

export function assessResponse(path, data) {
	if (!data || typeof data !== 'object' || Array.isArray(data)) return ['report is not an object'];
	const problems = [];
	if (!isOkStatus(data.status)) problems.push(`navigation status ${data.status ?? 'missing'}`);
	if (!Array.isArray(data.pageErrors)) problems.push('missing pageErrors');
	else for (const error of data.pageErrors) problems.push('pageerror: ' + error);
	if (!Array.isArray(data.consoleErrors)) problems.push('missing consoleErrors');
	else for (const error of data.consoleErrors) problems.push('console: ' + error);
	if (!Array.isArray(data.results)) {
		problems.push('missing results array');
		return problems;
	}
	if (data.results.length !== viewports.length)
		problems.push(`expected ${viewports.length} viewport results, got ${data.results.length}`);

	const widthCounts = new Map();
	const expected = expectedActiveNav(path);
	for (const result of data.results) {
		if (!result || typeof result !== 'object' || Array.isArray(result)) {
			problems.push('invalid viewport result');
			continue;
		}
		if (typeof result.width === 'number') {
			widthCounts.set(result.width, (widthCounts.get(result.width) ?? 0) + 1);
		}
		if (!isOkStatus(result.status))
			problems.push(`@${result.width} navigation status ${result.status ?? 'missing'}`);

		if (!Array.isArray(result.overflowing))
			problems.push(`@${result.width} missing or invalid overflowing`);
		else if (result.overflowing.length)
			problems.push(`@${result.width} overflow: ${result.overflowing.map(String).join(' | ')}`);

		if (!Array.isArray(result.brokenImages))
			problems.push(`@${result.width} missing or invalid brokenImages`);
		else if (result.brokenImages.length)
			problems.push(
				`@${result.width} broken images: ${result.brokenImages.map(String).join(', ')}`
			);

		for (const field of assetFields) {
			const value = result[field];
			if (!Array.isArray(value)) problems.push(`@${result.width} missing or invalid ${field}`);
			else if (value.some((entry) => typeof entry !== 'string'))
				problems.push(`@${result.width} invalid ${field} entries`);
		}

		if (
			!Array.isArray(result.visibleNav) ||
			JSON.stringify(result.visibleNav) !== JSON.stringify(navLabels)
		)
			problems.push(
				`@${result.width} visible nav: ${String(result.visibleNav)} expected ${navLabels.join(',')}`
			);
		if (
			!Array.isArray(result.activeNav) ||
			JSON.stringify(result.activeNav) !== JSON.stringify(expected)
		)
			problems.push(
				`@${result.width} current nav: ${String(result.activeNav) || 'none'} expected ${expected.join(',') || 'none'}`
			);

		if (typeof result.vw !== 'number' || typeof result.scrollWidth !== 'number') {
			problems.push(`@${result.width} missing scroll measurements`);
			continue;
		}
		if (typeof result.width === 'number' && Math.abs(result.vw - result.width) > 1)
			problems.push(
				`@${result.width} vw ${result.vw} differs from viewport ${result.width} by more than 1px`
			);
		if (result.scrollWidth > result.vw + 1)
			problems.push(`@${result.width} scrollWidth ${result.scrollWidth} > ${result.vw}`);
	}
	for (const width of viewports) {
		const count = widthCounts.get(width) ?? 0;
		if (count === 0) problems.push(`missing viewport ${width}`);
		else if (count > 1) problems.push(`duplicate viewport ${width}`);
	}
	for (const width of widthCounts.keys()) {
		if (!viewports.includes(width)) problems.push(`unexpected viewport ${width}`);
	}
	return problems;
}
