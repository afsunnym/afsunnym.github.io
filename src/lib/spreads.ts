export function spreadsOf<T extends { page: number }>(sheets: T[]): T[][] {
	const byPage = new Map(sheets.map((sheet) => [sheet.page, sheet]));
	const spines = new Set(sheets.map((sheet) => sheet.page - (sheet.page % 2)));
	return [...spines]
		.sort((a, b) => a - b)
		.map((spine) =>
			[byPage.get(spine), byPage.get(spine + 1)].filter((sheet): sheet is T => Boolean(sheet))
		);
}
