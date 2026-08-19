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

/*
 * El tema se pasa por argumento: `node scripts/audit-contraste.mjs URL oscuro`.
 *
 * Sin esto la auditoría medía siempre el tema claro, y el oscuro —que es la
 * dirección aprobada y el que ve cualquiera con el sistema en modo noche—
 * quedaba sin medir. Los dos tienen que cumplir AA.
 */
const TEMA = process.argv[3] === 'oscuro' ? 'oscuro' : 'claro';

const browser = await chromium.launch();
const fallas = [];
let medidos = 0;

for (const vp of ANCHOS) {
  const page = await browser.newPage({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    colorScheme: TEMA === 'oscuro' ? 'dark' : 'light',
  });

  /* Se fija la preferencia ANTES de navegar: el script del head la lee de
     localStorage y aplica el tema en el primer paint, sin destello. */
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('brio-tema', t);
    } catch {
      /* Modo privado: queda el que decida `prefers-color-scheme`. */
    }
  }, TEMA);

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

        /*
         * El lienzo del visor queda afuera, y hay que explicar por qué antes
         * de que parezca una excepción de conveniencia.
         *
         * Adentro corre el markup real de una demo, escalado con `transform`
         * a 0.49 en escritorio. Un texto de 14px se pinta en 7: la mediana del
         * rango cae entre trazos y esta auditoría lee el fondo, no la letra.
         * Reportaba 1.15 sobre una cadena de color que es correcta —marrón
         * #3a2a21 sobre crema #efe5d6, unos 9:1— o sea, un falso positivo del
         * método de muestreo, no un defecto del sitio.
         *
         * Que sea un falso positivo NO significa que ese texto sea legible: a
         * 7px no lo es. Por eso el lienzo va con `aria-hidden` y funciona como
         * lo que es, la ilustración de una página, con el enlace al sitio de
         * verdad al lado. Antes ese mismo lugar tenía una captura `<img>`, que
         * esta auditoría tampoco medía. La demo se audita en su propia ruta,
         * a tamaño real, y ahí sí tiene que pasar.
         */
        if (el.closest('[data-visor-lienzo]')) continue;

        const estilo = getComputedStyle(el);
        if (estilo.visibility === 'hidden' || estilo.display === 'none') continue;
        if (Number(estilo.opacity) < 0.99) continue;

        /*
         * Texto sólo para lectores de pantalla.
         *
         * `.sr-only` recorta con `clip-path` y deja la caja en 1×1, pero el
         * RANGO del nodo de texto sigue midiendo lo que mediría el texto si se
         * viera: un `h3` así reportaba 24px y un contraste de 2.77 que nadie
         * puede ver, porque está clipeado.
         *
         * No tiene requisito de contraste: no se pinta. Se detecta por la caja
         * del elemento —no por la clase— así que sirve para cualquier técnica
         * de ocultamiento accesible, no sólo para la de Tailwind.
         */
        const cajaEl = el.getBoundingClientRect();
        if (cajaEl.width <= 1 || cajaEl.height <= 1) continue;
        if (estilo.clipPath && estilo.clipPath !== 'none' && cajaEl.width < 8) continue;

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
      /*
       * Segunda pasada: controles que sólo tienen un ícono.
       *
       * La pasada de texto no los ve, porque su etiqueta es `sr-only`. Y son
       * justamente los que más duelen cuando fallan: el botón del menú móvil
       * estuvo con 1.03 de contraste — invisible — y era la única puerta a la
       * navegación en celular.
       *
       * WCAG 1.4.11 pide 3:1 para componentes de interfaz no textuales.
       */
      for (const control of document.querySelectorAll('a, button, [role="button"]')) {
        const estilo = getComputedStyle(control);
        if (estilo.visibility === 'hidden' || estilo.display === 'none') continue;
        if (Number(estilo.opacity) < 0.99) continue;

        const svg = control.querySelector('svg');
        if (!svg) continue;

        // Si el control tiene texto visible, ya lo cubrió la pasada anterior.
        const visible = Array.from(control.childNodes).some(
          (n) =>
            n.nodeType === Node.TEXT_NODE &&
            n.textContent.trim().length > 1 &&
            !(n.parentElement?.classList.contains('sr-only') ?? false),
        );
        const textoInterno = control.textContent.trim();
        const soloLector = control.querySelector('.sr-only')?.textContent?.trim() ?? '';
        if (visible || (textoInterno.length > 1 && textoInterno !== soloLector)) continue;

        const caja = svg.getBoundingClientRect();
        if (caja.width < 4 || caja.height < 4) continue;

        items.push({
          texto: (soloLector || control.getAttribute('aria-label') || '(ícono)').slice(0, 44),
          icono: true,
          minimo: 3,
          selector:
            control.tagName.toLowerCase() +
            (control.className ? '.' + String(control.className).split(/\s+/)[0] : ''),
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

      let ratio;
      if (c.icono) {
        /*
         * Para un ícono no hay `color` que componer: el trazo puede venir de
         * `stroke`, de `fill` o de varios a la vez. Se comparan los dos
         * extremos de la caja contra la mediana y se toma el mayor. Si el
         * ícono es invisible, los extremos son casi la mediana y da ~1.
         *
         * Los percentiles 2 y 98 y no el mínimo y el máximo absolutos, porque
         * un solo píxel de antialiasing inflaría el resultado.
         */
        const oscuro = px[Math.floor(px.length * 0.02)];
        const claro = px[Math.floor(px.length * 0.98)];
        ratio = Math.max(contraste(oscuro, fondo), contraste(claro, fondo));
      } else {
        const efectivo = c.alfa < 1 ? sobre(c.color, c.alfa, fondo) : c.color;
        ratio = contraste(efectivo, fondo);
      }

      medidos += 1;
      if (ratio < c.minimo) {
        fallas.push({ ruta, ancho: vp.nombre, ratio, ...c });
      }
    }
  }

  await page.close();
}

await browser.close();

console.log(`${medidos} elementos medidos sobre píxeles reales (texto e íconos).\n`);

if (fallas.length === 0) {
  console.log('✓ Nada por debajo del mínimo WCAG AA: texto 4.5, texto grande 3, íconos 3.');
} else {
  // Un mismo texto repetido en dos anchos es un solo problema.
  const vistos = new Set();
  console.log('--- POR DEBAJO DEL MÍNIMO ---');
  for (const f of fallas.sort((a, b) => a.ratio - b.ratio)) {
    const clave = f.ruta + f.selector + f.texto;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const tamaño = f.icono ? 'ícono' : `${f.px}px`;
    console.log(
      `✗ ${f.ratio.toFixed(2)} < ${f.minimo}  ${f.ruta}  ${f.selector}  ${tamaño}  "${f.texto}"`,
    );
  }
}

process.exitCode = fallas.length > 0 ? 1 : 0;
