import { asset } from '$app/paths';

export function staticAsset(path: string): string {
	return asset(`/${path}` as Parameters<typeof asset>[0]);
}

export const cvPdf = staticAsset('afsun-mehmani-cv.pdf');
export const portfolioPdf = staticAsset('afsun-mehmani-portfolio.pdf');
