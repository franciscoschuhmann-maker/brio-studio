/**
 * Captura una región concreta a resolución real, para criticar detalle.
 *
 *   node scripts/shot-region.mjs <path> <selector> <ancho> [salida]
 *
 * Ejemplo: node scripts/shot-region.mjs / "[data-switcher]" 1440 switcher
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [, , path = '/', selector = 'body', width = '1440', out = 'region'] = process.argv;
const BASE = process.env.BASE ?? 'http://localhost:4321';

mkdirSync('.shots', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(width), height: 1000 },
  deviceScaleFactor: 1,
  locale: 'es-AR',
});

await page.goto(BASE + path, { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  const step = Math.round(window.innerHeight * 0.7);
  const max = document.documentElement.scrollHeight;
  for (let y = 0; y < max; y += step) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 110));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
});
await page.waitForTimeout(500);

// En una captura de sección, los elementos fijos tapan el contenido que se
// quiere revisar. Se ocultan sólo para la imagen; la página no se modifica.
await page.locator('[data-nav], [data-source="fab"]').evaluateAll((elements) => {
  for (const element of elements) element.setAttribute('hidden', '');
});

const file = `.shots/${out}-${width}.png`;
await page.locator(selector).first().screenshot({ path: file });
console.log(`✓ ${file}`);

await browser.close();
