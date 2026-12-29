import { defineConfig, devices } from '@playwright/test';
import { WEB_URL } from './e2e/support/ambiente';

export default defineConfig({
    testDir: './e2e',
    workers: 1,
    forbidOnly: !!process.env.CI,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: WEB_URL,
        headless: true,
        video: 'off',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
