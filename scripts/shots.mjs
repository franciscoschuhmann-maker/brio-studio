/**
 * Capturas de revisión visual. No es un test: es la herramienta para MIRAR el
 * sitio en varios anchos y criticarlo.
 *
 *   node scripts/shots.mjs [baseURL]
 *
 * Deja los PNG en .shots/ (ignorado por git).
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4321';
const OUT = '.shots';

const VIEWPORTS = [
  { name: '360', width: 360, height: 780 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'demo-barberia', path: '/demos/barberia' },
  { name: 'demo-cafeteria', path: '/demos/cafeteria' },
  { name: 'demo-escritor', path: '/demos/escritor' },
  { name: 'demo-empresa', path: '/demos/empresa' },
  { name: 'gracias', path: '/gracias' },
  { name: '404', path: '/404' },
  { name: 'privacidad', path: '/privacidad' },
];

// Sólo los anchos que pasamos por argumento, o todos.
const only = process.env.SHOT_WIDTHS?.split(',');
const viewports = only ? VIEWPORTS.filter((v) => only.includes(v.name)) : VIEWPORTS;
const onlyPages = process.env.SHOT_PAGES?.split(',');
const pages = onlyPages ? PAGES.filter((p) => onlyPages.includes(p.name)) : PAGES;

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];

for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    locale: 'es-AR',
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    // La propia /404 responde HTTP 404: es correcto, no es un error del sitio.
    const text = msg.text();
    if (msg.type() !== 'error') return;
    if (page.url().endsWith('/404') && text.includes('404')) return;
    errors.push(`[${viewport.name}] ${page.url()} :: ${text}`);
  });
  page.on('pageerror', (err) => {
    errors.push(`[${viewport.name}] ${page.url()} :: ${err.message}`);
  });

  for (const target of pages) {
    await page.goto(BASE + target.path, { waitUntil: 'networkidle' });

    // Los reveals se disparan por IntersectionObserver: una captura full-page
    // NO scrollea, así que sin esto todo lo que está bajo el fold sale vacío.
    // Recorremos la página entera, esperamos las transiciones y volvemos arriba.
    // OJO: `behavior: 'instant'` es obligatorio. El sitio usa
    // `scroll-behavior: smooth`, y sin el override cada scrollTo arranca una
    // animación que la siguiente interrumpe: la página nunca llega al fondo y
    // las secciones de abajo salen en blanco.
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7);
      const max = document.documentElement.scrollHeight;
      for (let y = 0; y < max; y += step) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 110));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(700);

    const file = `${OUT}/${target.name}-${viewport.name}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log(`✓ ${file}`);

    // Chequeo barato que conviene hacer en cada captura.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    if (overflow) errors.push(`[${viewport.name}] ${target.path} :: SCROLL HORIZONTAL`);
  }

  await context.close();
}

await browser.close();

if (errors.length > 0) {
  console.log('\n--- PROBLEMAS DETECTADOS ---');
  for (const error of errors) console.log('✗ ' + error);
  process.exitCode = 1;
} else {
  console.log('\nSin errores de consola ni scroll horizontal.');
}
