import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'pruebas/e2e',
  fullyParallel: true,
  timeout: 30_000,
  expect: { timeout: 4_000 },
  use: { baseURL: 'http://localhost:4173', actionTimeout: 4_000 },
  webServer: { command: 'pnpm exec vite build && pnpm exec vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'celular', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'escritorio', use: { viewport: { width: 1366, height: 768 } } },
  ],
});
