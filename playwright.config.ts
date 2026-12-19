import { defineConfig } from '@playwright/test';

const baseURL = 'http://localhost:4173';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	reporter: 'list',
	use: { baseURL },
	webServer: {
		command: 'npm run preview -- --strictPort',
		url: baseURL,
		reuseExistingServer: false
	}
});
