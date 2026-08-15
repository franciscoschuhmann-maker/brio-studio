/**
 * Capturas para la revisión de ritmo cromático y responsive.
 *
 * Uso: node scripts/shots-ritmo.mjs <antes|despues> [base]
 *
 * Deja en `.shots/ritmo/<etapa>/`:
 *   - la home completa en cuatro anchos
 *   - las transiciones entre capítulos, que es donde se juzga el ritmo
 *
 * La pasada de scroll es obligatoria: los reveals usan IntersectionObserver y
 * una captura `fullPage` NO scrollea, así que sin ella todo lo que está bajo
 * el fold sale en blanco.
 */
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const etapa = process.argv[2] ?? 'antes';
const BASE = process.argv[3] ?? 'http://localhost:4399';
const DIR = `.shots/ritmo/${etapa}`;
mkdirSync(DIR, { recursive: true });

/** Los anchos que pidió la revisión, más dos intermedios conflictivos. */
export const ANCHOS = [
  ['1440', { viewport: { width: 1440, height: 900 } }],
  ['1280', { viewport: { width: 1280, height: 800 } }],
  ['1024', { viewport: { width: 1024, height: 768 } }],
  ['900', { viewport: { width: 900, height: 900 } }],
  ['768', { viewport: { width: 768, height: 1024 } }],
  ['600', { viewport: { width: 600, height: 900 } }],
  ['412', devices['Pixel 7']],
  ['390', { viewport: { width: 390, height: 844 } }],
  ['360', { viewport: { width: 360, height: 800 } }],
];

const COMPLETAS = ['1440', '768', '390', '360'];

async function revelar(page) {
  await page.evaluate(async () => {
    const paso = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 70));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

/** Encuadra un punto de la página y captura el viewport. */
async function recorte(page, nombre, buscar) {
  const y = await page.evaluate(buscar);
  if (y === null) return;
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${DIR}/${nombre}.png` });
}

const navegador = await chromium.launch();

for (const [nombre, cfg] of ANCHOS) {
  const ctx = await navegador.newContext(cfg);
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.waitForTimeout(700);
  await revelar(page);
  await page.waitForTimeout(300);

  if (COMPLETAS.includes(nombre)) {
    await page.screenshot({ path: `${DIR}/home-${nombre}.png`, fullPage: true });
  }

  // Sólo los recortes de detalle en los anchos que se miran de cerca.
  if (nombre === '1440' || nombre === '390') {
    const s = nombre === '1440' ? '' : '-movil';
    await recorte(page, `soluciones-proceso${s}`, () => {
      const e = document.querySelector('#proceso');
      return e ? e.getBoundingClientRect().top + window.scrollY - 220 : null;
    });
    await recorte(page, `proceso${s}`, () => {
      const e = document.querySelector('#proceso');
      return e ? e.getBoundingClientRect().top + window.scrollY - 40 : null;
    });
    await recorte(page, `precios-casos${s}`, () => {
      const e = document.querySelector('#portfolio');
      return e ? e.getBoundingClientRect().top + window.scrollY - 320 : null;
    });
    await recorte(page, `entrada-casos${s}`, () => {
      const e = document.querySelector('#portfolio');
      return e ? e.getBoundingClientRect().top + window.scrollY - 40 : null;
    });
    await recorte(page, `casos${s}`, () => {
      const e = document.querySelector('.caso--fila');
      return e ? e.getBoundingClientRect().top + window.scrollY - 380 : null;
    });
    await recorte(page, `contacto${s}`, () => {
      const e = document.querySelector('#contacto');
      return e ? e.getBoundingClientRect().top + window.scrollY - 40 : null;
    });
    await recorte(page, `footer${s}`, () => document.documentElement.scrollHeight);
  }

  await ctx.close();
}

await navegador.close();
console.log(`capturas de "${etapa}" en ${DIR}`);
