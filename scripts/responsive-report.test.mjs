import assert from 'node:assert/strict';
import test from 'node:test';
import { assessResponse } from './responsive-report.mjs';

const EXPECTED_WIDTHS = [360, 390, 640, 768, 1024, 1280, 1920];
const EXPECTED_NAV = ['Work', 'CV', 'About', 'Contact'];
const EXPECTED_ACTIVE = {
	'/': [],
	'/cv': ['CV'],
	'/about': ['About'],
	'/contact': ['Contact'],
	'/work': ['Work'],
	'/work/shusha-hotel-complex': ['Work']
};

const expectedActive = (path) =>
	EXPECTED_ACTIVE[path] ?? (path.startsWith('/work/') ? ['Work'] : []);

const cleanResults = (path) =>
	EXPECTED_WIDTHS.map((width) => ({
		width,
		status: 200,
		vw: width,
		scrollWidth: width,
		overflowing: [],
		brokenImages: [],
		visibleNav: [...EXPECTED_NAV],
		activeNav: [...expectedActive(path)],
		images: [],
		iframes: [],
		documents: []
	}));

const cleanReport = (path = '/') => ({
	status: 200,
	results: cleanResults(path),
	pageErrors: [],
	consoleErrors: []
});

test('empty results fail', () => {
	const problems = assessResponse('/', {
		status: 200,
		results: [],
		pageErrors: [],
		consoleErrors: []
	});
	assert.ok(problems.some((problem) => problem.includes('expected 7 viewport results')));
});

test('seven clean viewport results pass', () => {
	assert.deepEqual(assessResponse('/', cleanReport('/')), []);
	assert.deepEqual(
		assessResponse('/work/shusha-hotel-complex', cleanReport('/work/shusha-hotel-complex')),
		[]
	);
});

test('missing or error navigation status fails', () => {
	const missing = cleanReport('/');
	delete missing.status;
	assert.ok(assessResponse('/', missing).some((problem) => problem.includes('navigation status')));
	const notFound = cleanReport('/');
	notFound.status = 404;
	assert.ok(
		assessResponse('/', notFound).some((problem) => problem.includes('navigation status 404'))
	);
});

test('per-viewport navigation status is validated', () => {
	const report = cleanReport('/');
	report.results[0].status = 404;
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('@360 navigation status 404')));
});

test('status boundaries accept 399 and reject 400 and 199', () => {
	const ok = cleanReport('/');
	ok.status = 399;
	assert.deepEqual(assessResponse('/', ok), []);

	const teapot = cleanReport('/');
	teapot.status = 400;
	assert.ok(
		assessResponse('/', teapot).some((problem) => problem.includes('navigation status 400'))
	);

	const tooLow = cleanReport('/');
	tooLow.status = 199;
	assert.ok(
		assessResponse('/', tooLow).some((problem) => problem.includes('navigation status 199'))
	);
});

test('missing error arrays fail', () => {
	const report = cleanReport('/');
	delete report.pageErrors;
	delete report.consoleErrors;
	const problems = assessResponse('/', report);
	assert.ok(problems.includes('missing pageErrors'));
	assert.ok(problems.includes('missing consoleErrors'));
});

test('console errors fail', () => {
	const report = cleanReport('/');
	report.consoleErrors = ['Failed to load resource: /missing.js'];
	const problems = assessResponse('/', report);
	assert.ok(problems.includes('console: Failed to load resource: /missing.js'));
});

test('page errors fail', () => {
	const report = cleanReport('/');
	report.pageErrors = ['TypeError: boom'];
	const problems = assessResponse('/', report);
	assert.ok(problems.includes('pageerror: TypeError: boom'));
});

test('broken viewport entries fail', () => {
	const report = cleanReport('/');
	report.results[0].brokenImages = ['/missing.jpg'];
	report.results[1].activeNav = ['CV'];
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('broken images')));
	assert.ok(problems.some((problem) => problem.includes('current nav')));
});

test('duplicate viewport widths are rejected', () => {
	const report = cleanReport('/');
	const first = report.results[0];
	report.results = EXPECTED_WIDTHS.map(() => ({
		...first,
		visibleNav: [...EXPECTED_NAV],
		activeNav: []
	}));
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('duplicate viewport 360')));
	for (const width of [390, 640, 768, 1024, 1280, 1920]) {
		assert.ok(problems.some((problem) => problem.includes(`missing viewport ${width}`)));
	}
});

test('missing viewport widths are rejected', () => {
	const report = cleanReport('/');
	report.results.pop();
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('expected 7 viewport results, got 6')));
	assert.ok(problems.some((problem) => problem.includes('missing viewport 1920')));
});

test('unexpected viewport widths are rejected', () => {
	const report = cleanReport('/');
	report.results[0].width = 400;
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('unexpected viewport 400')));
	assert.ok(problems.some((problem) => problem.includes('missing viewport 360')));
});

test('vw mismatching width by more than 1px is rejected', () => {
	const report = cleanReport('/');
	report.results[0].vw = 362;
	const problems = assessResponse('/', report);
	assert.ok(problems.some((problem) => problem.includes('@360 vw 362')));
	const tolerated = cleanReport('/');
	tolerated.results[0].vw = 361;
	tolerated.results[0].scrollWidth = 361;
	assert.deepEqual(assessResponse('/', tolerated), []);
});

test('nonempty overflowing entries fail', () => {
	const report = cleanReport('/');
	report.results[0].overflowing = ['main.wide.1200'];
	const problems = assessResponse('/', report);
	assert.ok(
		problems.some(
			(problem) => problem.includes('@360 overflow') && problem.includes('main.wide.1200')
		)
	);
});

test('scrollWidth over vw + 1 fails and the boundary passes', () => {
	const tooWide = cleanReport('/');
	tooWide.results[0].scrollWidth = 362;
	assert.ok(
		assessResponse('/', tooWide).some((problem) => problem.includes('@360 scrollWidth 362 > 360'))
	);

	const boundary = cleanReport('/');
	boundary.results[0].scrollWidth = 361;
	assert.deepEqual(assessResponse('/', boundary), []);
});

test('visibleNav missing, extra or reordered fails mentioning viewport and visible nav', () => {
	const cases = [
		{ name: 'missing', visibleNav: ['Work', 'CV', 'About'] },
		{ name: 'extra', visibleNav: ['Work', 'CV', 'About', 'Contact', 'Blog'] },
		{ name: 'reordered', visibleNav: ['CV', 'Work', 'About', 'Contact'] }
	];
	for (const entry of cases) {
		const report = cleanReport('/');
		report.results[0].visibleNav = entry.visibleNav;
		const problems = assessResponse('/', report);
		const problem = problems.find((item) => item.includes('@360') && item.includes('visible nav'));
		assert.ok(problem, `expected a visible nav problem for ${entry.name}`);
	}
});

test('malformed reports are rejected without throwing', () => {
	const cases = [
		{
			name: 'null report',
			data: null,
			expected: 'report is not an object'
		},
		{
			name: 'array report',
			data: [],
			expected: 'report is not an object'
		},
		{
			name: 'missing results',
			mutate: (report) => {
				delete report.results;
			},
			expected: 'missing results array'
		},
		{
			name: 'non-array results',
			mutate: (report) => {
				report.results = {};
			},
			expected: 'missing results array'
		},
		{
			name: 'null result entry',
			mutate: (report) => {
				report.results[0] = null;
			},
			expected: 'invalid viewport result'
		},
		{
			name: 'array result entry',
			mutate: (report) => {
				report.results[0] = [];
			},
			expected: 'invalid viewport result'
		},
		{
			name: 'missing overflowing',
			mutate: (report) => {
				delete report.results[0].overflowing;
			},
			expected: '@360 missing or invalid overflowing'
		},
		{
			name: 'non-array overflowing',
			mutate: (report) => {
				report.results[0].overflowing = 'main.wide';
			},
			expected: '@360 missing or invalid overflowing'
		},
		{
			name: 'missing brokenImages',
			mutate: (report) => {
				delete report.results[0].brokenImages;
			},
			expected: '@360 missing or invalid brokenImages'
		},
		{
			name: 'non-array brokenImages',
			mutate: (report) => {
				report.results[0].brokenImages = '/missing.jpg';
			},
			expected: '@360 missing or invalid brokenImages'
		},
		{
			name: 'missing images',
			mutate: (report) => {
				delete report.results[0].images;
			},
			expected: '@360 missing or invalid images'
		},
		{
			name: 'non-array iframes',
			mutate: (report) => {
				report.results[0].iframes = 'https://example.com/frame';
			},
			expected: '@360 missing or invalid iframes'
		},
		{
			name: 'non-array documents',
			mutate: (report) => {
				report.results[0].documents = null;
			},
			expected: '@360 missing or invalid documents'
		},
		{
			name: 'non-string asset entry',
			mutate: (report) => {
				report.results[0].documents = [42];
			},
			expected: '@360 invalid documents entries'
		},
		{
			name: 'missing vw',
			mutate: (report) => {
				delete report.results[0].vw;
			},
			expected: '@360 missing scroll measurements'
		},
		{
			name: 'missing scrollWidth',
			mutate: (report) => {
				delete report.results[0].scrollWidth;
			},
			expected: '@360 missing scroll measurements'
		},
		{
			name: 'non-array visibleNav',
			mutate: (report) => {
				report.results[0].visibleNav = 'Work,CV';
			},
			expected: '@360 visible nav'
		},
		{
			name: 'non-array activeNav',
			mutate: (report) => {
				report.results[0].activeNav = 'Work';
			},
			expected: '@360 current nav'
		}
	];
	for (const entry of cases) {
		let data = entry.data;
		if (entry.mutate) {
			const report = cleanReport('/');
			entry.mutate(report);
			data = report;
		}
		const problems = assessResponse('/', data);
		assert.ok(
			problems.some((problem) => problem.includes(entry.expected)),
			`${entry.name}: ${JSON.stringify(problems)}`
		);
	}
});
