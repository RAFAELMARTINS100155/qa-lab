import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { WEB_URL } from './e2e/support/ambiente';

// O bddgen lê os .feature e gera os testes em .features-gen/ (pasta fora do Git)
const pastaBdd = defineBddConfig({
    features: 'e2e/bdd/*.feature',
    steps: ['e2e/bdd/fixtures.ts', 'e2e/bdd/*.steps.ts'],
});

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
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'bdd', testDir: pastaBdd },
    ],
});