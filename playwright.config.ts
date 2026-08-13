import { defineConfig, devices } from '@playwright/test';

/**
 * Los tests corren contra el build estático servido por `astro preview`, no
 * contra el dev server: es lo que efectivamente se publica en Cloudflare.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 30_000,

  use: {
    baseURL: 'http://localhost:4321',
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'escritorio',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],

  // `astro preview` se demoniza en Astro 7 y Playwright lo da por muerto.
  // scripts/serve-dist.mjs sirve el mismo dist/ pero se queda en primer plano.
  webServer: {
    command: 'npm run build && node scripts/serve-dist.mjs 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
