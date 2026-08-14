/**
 * Compatibilidad para capturar las maquetas si la home vuelve a usar switcher.
 *
 *   node scripts/shot-panels.mjs
 *
 * En la arquitectura actual termina sin error porque el portfolio usa capturas.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const IDS = ['barberia', 'cafeteria', 'escritor', 'empresa'];

mkdirSync('.shots', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  locale: 'es-AR',
});

await page.goto(BASE, { waitUntil: 'networkidle' });

if ((await page.locator('[data-switcher]').count()) === 0) {
  console.log('Sin switcher interactivo: el portfolio usa cuatro capturas estáticas.');
  await browser.close();
  process.exit(0);
}

// Dispara todos los reveals y vuelve al switcher.
await page.evaluate(async () => {
  const step = Math.round(window.innerHeight * 0.7);
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 100));
  }
  document
    .querySelector('[data-switcher]')
    ?.scrollIntoView({ block: 'center', behavior: 'instant' });
});
await page.waitForTimeout(700);

for (const mode of ['desktop', 'mobile']) {
  await page.click(`[data-viewport="${mode}"]`);
  await page.waitForTimeout(400);

  for (const id of IDS) {
    await page.click(`[data-tab="${id}"]`);
    await page.waitForTimeout(450);
    const file = `.shots/panel-${id}-${mode}.png`;
    await page.locator('[data-frame]').screenshot({ path: file });
    console.log(`✓ ${file}`);
  }
}

await browser.close();
