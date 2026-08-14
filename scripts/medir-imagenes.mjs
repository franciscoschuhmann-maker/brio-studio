/**
 * Compara, para cada imagen, el ancho SERVIDO contra el ancho realmente
 * pintado.
 *
 *   node scripts/medir-imagenes.mjs [baseURL]
 *
 * Existe porque los `sizes` se habían puesto a ojo y todas las imágenes del
 * sitio se bajaban entre un 60 % y un 290 % más grandes de lo necesario. Eso no
 * se ve mirando la página: se ve midiendo. El caso más caro fueron 133 KB para
 * una imagen que se muestra a 504 px, por declarar 40vw en vez de 35vw.
 *
 * Falla si algo excede el umbral, así que sirve como puerta antes de publicar.
 */
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4322';

/** Exceso tolerado. Un poco de margen es sano: los `sizes` son aproximaciones. */
const UMBRAL = 40;

/**
 * Además del porcentaje, un piso en KB.
 *
 * Un +180 % sobre una imagen de 9 KB desperdicia 5 KB y arreglarlo cuesta una
 * variante más para mantener: no vale. Un +59 % sobre 65 KB sí. Sin este piso
 * la herramienta reporta ruido y se deja de mirar.
 */
const PISO_KB = 20;

const RUTAS = ['/', '/demos/barberia', '/demos/cafeteria', '/demos/escritor', '/demos/empresa'];

const ANCHOS = [1440, 1024, 768, 390];

const browser = await chromium.launch();
const excesos = [];
let medidas = 0;
let transferido = 0;

for (const ancho of ANCHOS) {
  for (const ruta of RUTAS) {
    const page = await browser.newPage({
      viewport: { width: ancho, height: 900 },
      deviceScaleFactor: 1,
    });
    await page.goto(BASE + ruta, { waitUntil: 'networkidle' });

    // Las imágenes son `lazy`: sin recorrer la página no se piden nunca.
    await page.evaluate(async () => {
      const paso = Math.round(window.innerHeight * 0.7);
      for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForTimeout(600);

    const imagenes = await page.evaluate(() =>
      [...document.querySelectorAll('img')].map((img) => {
        const recurso = performance.getEntriesByName(img.currentSrc)[0];
        const archivo = img.currentSrc.split('/').pop() ?? '';
        return {
          archivo,
          // El ancho sale del nombre: `nombre-720.webp`.
          servido: Number((archivo.match(/-(\d+)\.webp/) ?? [])[1] ?? 0),
          pintado: Math.round(img.getBoundingClientRect().width),
          kb: Math.round((recurso?.transferSize ?? 0) / 1024),
        };
      }),
    );

    for (const img of imagenes) {
      if (!img.servido || !img.pintado) continue;
      medidas += 1;
      transferido += img.kb;
      const exceso = Math.round((img.servido / img.pintado - 1) * 100);
      if (exceso > UMBRAL && img.kb >= PISO_KB) {
        excesos.push({ ruta, ancho, exceso, ...img });
      }
    }

    await page.close();
  }
}

await browser.close();

console.log(
  `${medidas} imágenes medidas en ${RUTAS.length} páginas × ${ANCHOS.length} anchos.\n` +
    `${transferido} KB transferidos en total.\n`,
);

if (excesos.length === 0) {
  console.log(
    `✓ Ninguna imagen de ${PISO_KB} KB o más se sirve un ${UMBRAL} % por encima de lo que se pinta.`,
  );
} else {
  console.log(
    `--- SE SIRVEN MÁS GRANDES DE LO QUE SE MUESTRAN (+${UMBRAL} % y ≥${PISO_KB} KB) ---`,
  );
  for (const e of excesos.sort((a, b) => b.kb - a.kb)) {
    console.log(
      `✗ +${String(e.exceso).padStart(4)} %  ${String(e.kb).padStart(4)} KB  ` +
        `sirve ${String(e.servido).padStart(4)} / muestra ${String(e.pintado).padStart(4)}  ` +
        `${e.ancho}px  ${e.ruta}  ${e.archivo}`,
    );
  }
}

process.exitCode = excesos.length > 0 ? 1 : 0;
