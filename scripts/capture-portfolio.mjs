/**
 * Capturas de las cuatro demos para el portfolio de la home.
 *
 *   node scripts/capture-portfolio.mjs
 *
 * No son fotografías: son las propias demos, construidas y servidas. Hay que
 * regenerarlas cada vez que se toca una demo, o la home miente sobre lo que
 * hay del otro lado del enlace.
 *
 * Dos decisiones:
 *
 * 1. Se oculta la barra "proyecto conceptual" del estudio. En un mosaico de
 *    cuatro tarjetas esa barra aparece cuatro veces y tapa justamente lo que la
 *    tarjeta tiene que mostrar. La aclaración no se pierde: vive en el
 *    encabezado de la sección, en el `alt` y en la propia demo al abrirla.
 *
 * 2. Salida en WebP y en dos anchos, como el resto de las imágenes del sitio.
 *    Antes eran PNG de 1440 px: 345 KB para cuatro miniaturas.
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const base = process.env.PORTFOLIO_BASE_URL ?? 'http://127.0.0.1:4322';
const ids = ['barberia', 'cafeteria', 'escritor', 'empresa'];
const salida = resolve('public/portfolio');
/**
 * Tres anchos, no dos.
 *
 * Con sólo 720 y 1440, en un celular —donde la tarjeta mide unos 350 px— el
 * navegador no tenía nada mejor que la de 720 y se bajaba el doble de lo
 * necesario. Se midió: era entre un 93 % y un 107 % de exceso en TODAS las
 * capturas de la home.
 */
const ANCHOS = [400, 720, 1440];

await mkdir(salida, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

let total = 0;

for (const id of ids) {
  await page.goto(`${base}/demos/${id}`, { waitUntil: 'networkidle' });

  // La barra del estudio y su relleno salen sólo de la captura, no del sitio.
  await page.addStyleTag({
    content: '[data-demo-bar] { display: none !important; }',
  });

  // Los reveals dependen de IntersectionObserver. Sin la pasada de scroll, todo
  // lo que está bajo el fold sale en blanco. `instant` es obligatorio.
  await page.evaluate(async () => {
    const paso = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(600);

  const png = await page.screenshot({ type: 'png' });

  for (const ancho of ANCHOS) {
    const webp = await sharp(png)
      .resize(ancho, null, { withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toBuffer();
    const destino = resolve(salida, `${id}-${ancho}.webp`);
    await writeFile(destino, webp);
    total += webp.length;
    console.log(`✓ portfolio/${id}-${ancho}.webp (${(webp.length / 1024).toFixed(0)} KB)`);
  }
}

await browser.close();
console.log(`\n${ids.length * ANCHOS.length} archivos · ${(total / 1024).toFixed(0)} KB en total`);
