/**
 * Capturas de los trabajos PUBLICADOS para el portfolio de la home.
 *
 *   node scripts/capture-publicados.mjs
 *
 * El hermano de `capture-portfolio.mjs`, con una diferencia que importa: esas
 * capturas salen de las demos de este mismo repositorio, servidas en local, y
 * se pueden regenerar en cualquier momento. Éstas salen de sitios ajenos al
 * repositorio, en producción, que pueden cambiar sin que nadie acá se entere.
 *
 * Por eso:
 *
 * 1. Las URLs viven en `src/data/publicados.ts` y se leen de ahí. Si el día de
 *    mañana un sitio cambia de dominio, se cambia en un solo lugar.
 * 2. NO se oculta nada de la página. En las demos se esconde la barra del
 *    estudio porque es chrome nuestro; acá la página es del cliente y se
 *    muestra como es.
 * 3. Si un sitio no responde, el script FALLA en vez de dejar la captura vieja
 *    con nombre nuevo. Una miniatura desactualizada en el portfolio es el
 *    estudio mintiendo sobre lo que entregó.
 *
 * La pasada de scroll es la misma trampa registrada de siempre: `behavior:
 * 'instant'` porque un `scrollTo` suave nunca llega al destino, y hace falta
 * para que lo que depende de IntersectionObserver no salga en blanco.
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

import { publicados } from '../src/data/publicados.ts';

const salida = resolve('public/portfolio');
const ANCHOS = [400, 720, 1440];

await mkdir(salida, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

let total = 0;

for (const trabajo of publicados) {
  const respuesta = await page.goto(trabajo.url, { waitUntil: 'networkidle' });
  if (!respuesta || !respuesta.ok()) {
    await browser.close();
    throw new Error(
      `${trabajo.url} respondió ${respuesta?.status() ?? 'nada'}. No se regenera ninguna captura: ` +
        'una miniatura vieja con nombre nuevo es el estudio mintiendo sobre lo que entregó.',
    );
  }

  await page.evaluate(async () => {
    const paso = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(800);

  const png = await page.screenshot({ type: 'png' });

  for (const ancho of ANCHOS) {
    const webp = await sharp(png)
      .resize(ancho, null, { withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toBuffer();
    const destino = resolve(salida, `${trabajo.id}-${ancho}.webp`);
    await writeFile(destino, webp);
    total += webp.length;
    console.log(`✓ portfolio/${trabajo.id}-${ancho}.webp (${(webp.length / 1024).toFixed(0)} KB)`);
  }
}

await browser.close();
console.log(
  `\n${publicados.length * ANCHOS.length} archivos · ${(total / 1024).toFixed(0)} KB en total`,
);
