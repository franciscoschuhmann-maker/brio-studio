/**
 * Auditoría de contraste sobre el sitio construido.
 *
 *   node scripts/audit-contraste.mjs [baseURL]
 *
 * No lee el CSS y tampoco deduce el fondo subiendo por los ancestros: eso
 * miente cada vez que el texto va sobre una foto, sobre un degradado o sobre
 * una capa con `z-index` negativo (el hero de las cuatro demos, sin ir más
 * lejos).
 *
 * Lo que hace es mirar los PÍXELES realmente pintados. Para cada nodo de texto
 * toma su caja, y como los trazos de las letras ocupan una minoría de esa caja,
 * la MEDIANA de sus píxeles es el fondo. Después compone el color del texto
 * sobre ese fondo y mide.
 *
 * Existe porque estimar "eso debe andar" mirando un `rgb(... / 0.55)` en la
 * hoja es exactamente como se cuelan los textos ilegibles, y porque un
 * reemplazo masivo puede pisar un color sin que nadie lo note.
 */
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4321';

const RUTAS = [
  '/',
  '/demos/barberia',
  '/demos/cafeteria',
  '/demos/escritor',
  '/demos/empresa',
  '/gracias',
  '/privacidad',
  '/terminos',
];

const ANCHOS = [
  { nombre: '1440', width: 1440, height: 900 },
  { nombre: '390', width: 390, height: 844 },
];

const canal = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const luminancia = ([r, g, b]) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
const contraste = (a, b) => {
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const sobre = (frente, alfa, fondo) => frente.map((c, i) => c * alfa + fondo[i] * (1 - alfa));

const browser = await chromium.launch();
const fallas = [];
let medidos = 0;

for (const vp of ANCHOS) {
  const page = await browser.newPage({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
  });

  for (const ruta of RUTAS) {
    await page.goto(BASE + ruta, { waitUntil: 'networkidle' });

    // Los reveals dependen de IntersectionObserver: sin recorrer la página,
    // media web queda en opacity 0 y no se puede medir nada.
    await page.evaluate(async () => {
      const paso = Math.round(window.innerHeight * 0.7);
      for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(500);

    const candidatos = await page.evaluate(() => {
      const parse = (css) => {
        const n = css.match(/[\d.]+/g)?.map(Number) ?? [];
        return { rgb: n.slice(0, 3), a: n.length > 3 ? n[3] : 1 };
      };

      const items = [];
      const paso = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let nodo = paso.nextNode(); nodo; nodo = paso.nextNode()) {
        const texto = nodo.textContent.trim();
        if (texto.length < 2) continue;

        const el = nodo.parentElement;
        if (!el || el.closest('script, style, noscript, template')) continue;

        const estilo = getComputedStyle(el);
        if (estilo.visibility === 'hidden' || estilo.display === 'none') continue;
        if (Number(estilo.opacity) < 0.99) continue;

        // Sólo el rango del propio nodo de texto: el rect del elemento incluye
        // padding y hermanos, y eso ensucia la mediana.
        const rango = document.createRange();
        rango.selectNodeContents(nodo);
        const caja = rango.getBoundingClientRect();
        if (caja.width < 4 || caja.height < 4) continue;

        const px = parseFloat(estilo.fontSize);
        const peso = Number(estilo.fontWeight) || 400;
        // WCAG: "texto grande" = 18.66px en negrita, o 24px en cualquier peso.
        const grande = px >= 24 || (px >= 18.66 && peso >= 700);

        const { rgb, a } = parse(estilo.color);
        items.push({
          texto: texto.slice(0, 44),
          color: rgb,
          alfa: a,
          px,
          minimo: grande ? 3 : 4.5,
          selector:
            el.tagName.toLowerCase() +
            (el.className ? '.' + String(el.className).split(/\s+/)[0] : ''),
          caja: {
            x: Math.round(caja.x + window.scrollX),
            y: Math.round(caja.y + window.scrollY),
            w: Math.round(caja.width),
            h: Math.round(caja.height),
          },
        });
      }
      return items;
    });

    const png = await page.screenshot({ fullPage: true });
    const sharp = (await import('sharp')).default;
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });

    for (const c of candidatos) {
      const { x, y, w, h } = c.caja;
      if (x < 0 || y < 0 || x + w > info.width || y + h > info.height) continue;

      // Mediana por luminancia: el fondo domina la caja de un texto.
      const px = [];
      for (let j = y; j < y + h; j++) {
        for (let i = x; i < x + w; i++) {
          const k = (j * info.width + i) * info.channels;
          px.push([data[k], data[k + 1], data[k + 2]]);
        }
      }
      if (px.length === 0) continue;
      px.sort((a, b) => luminancia(a) - luminancia(b));
      const fondo = px[Math.floor(px.length / 2)];

      const efectivo = c.alfa < 1 ? sobre(c.color, c.alfa, fondo) : c.color;
      const ratio = contraste(efectivo, fondo);

      medidos += 1;
      if (ratio < c.minimo) {
        fallas.push({ ruta, ancho: vp.nombre, ratio, ...c });
      }
    }
  }

  await page.close();
}

await browser.close();

console.log(`${medidos} nodos de texto medidos sobre píxeles reales.\n`);

if (fallas.length === 0) {
  console.log('✓ Ningún texto queda por debajo del mínimo WCAG AA.');
} else {
  // Un mismo texto repetido en dos anchos es un solo problema.
  const vistos = new Set();
  console.log('--- POR DEBAJO DEL MÍNIMO ---');
  for (const f of fallas.sort((a, b) => a.ratio - b.ratio)) {
    const clave = f.ruta + f.selector + f.texto;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    console.log(
      `✗ ${f.ratio.toFixed(2)} < ${f.minimo}  ${f.ruta}  ${f.selector}  ${f.px}px  "${f.texto}"`,
    );
  }
}

process.exitCode = fallas.length > 0 ? 1 : 0;
