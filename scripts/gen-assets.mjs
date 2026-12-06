/**
 * Genera los PNG de la marca a partir del dibujo de `src/data/marca.ts`:
 *
 *   node scripts/gen-assets.mjs
 *
 * Se corre a mano cuando cambia la marca y el resultado se versiona en
 * `public/`, para que el build no dependa de sharp.
 *
 * ── Por qué esto estuvo mal durante todo un rediseño ─────────────────────
 *
 * Este script traía el dibujo adentro, escrito a mano: el "corchete de
 * composición" de la identidad anterior, en `#de4326` sobre `#0d0f12`, con la
 * bajada vieja y en Bricolage Grotesque. Cuando la marca cambió, cambiaron
 * `Marca.astro` y `favicon.svg` —que se ven— y esto quedó como estaba.
 *
 * Nadie lo notó porque estos PNG no se miran nunca... hasta que alguien
 * comparte el enlace por WhatsApp. La tarjeta social siguió mostrando la
 * marca vieja y una bajada que el sitio ya no dice.
 *
 * Por eso ahora el dibujo se IMPORTA y los textos salen de `site.ts`. No hay
 * ni una cadena de marca escrita acá que pueda quedar vieja.
 *
 * ── Las tipografías, y por qué el logo es un path ────────────────────────
 *
 * `sharp` rasteriza el SVG con las fuentes del sistema operativo de quien
 * corra el script, y Geist no está instalada en ninguno. Para el logo eso no
 * importa: está dibujado como `<path>` y sale idéntico en cualquier máquina.
 * Para el titular sí: se pide Geist primero y se cae a la sans del sistema.
 * Si regenerás esto y el titular se ve distinto al del sitio, es eso, no un
 * error — mirá el PNG antes de comitearlo.
 *
 * ── Los tres destinos ────────────────────────────────────────────────────
 *
 *   og/default.png        1200×630, la tarjeta de WhatsApp y las redes
 *   apple-touch-icon.png  180×180, el icono de iOS al agregar a la pantalla
 *   favicon-96.png        96×96, el favicon que Google SÍ puede usar
 *
 * El último no es un duplicado del `favicon.svg`. Google documenta que acepta
 * BMP, GIF, ICO, PNG, JPEG, PPM y TIFF: **SVG no está en la lista**. Con sólo
 * el SVG declarado, el buscador no tenía ningún icono que mostrar y seguía
 * usando el que tenía cacheado, que era el anterior. Es un múltiplo de 48
 * porque Google recomienda pasar de 48×48.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';

import { ISOTIPO, LOGOTIPO, COLORES } from '../src/data/marca.ts';
import { site } from '../src/config/site.ts';

const { brasa, tinta, hueso, gris } = COLORES;

/**
 * El isotipo, colocado y escalado.
 *
 * `scale` es el ALTO final en píxeles: el viewBox mide 100 de alto, así que
 * el factor es `alto / 100` y el ancho sale solo por la relación 0.8214.
 */
const isotipo = (x, y, alto, color) => `
  <g transform="translate(${x} ${y}) scale(${alto / 100})" fill="${color}" fill-rule="nonzero">
    <path d="${ISOTIPO.d}"/>
  </g>`;

/** El logotipo. `alto` es el de la mayúscula; el viewBox mide 109.63. */
const logotipo = (x, y, alto, color) => `
  <g transform="translate(${x} ${y}) scale(${alto / 100})" fill="${color}">
    <path d="${LOGOTIPO.d}"/>
  </g>`;

/*
 * La tarjeta social.
 *
 * La composición es la de la portada y no una invención: tinta plena, la
 * marca arriba a la izquierda, el titular grande y la bajada en gris. Sin el
 * círculo de brasa al 13 % que tenía la anterior — el sitio tiene UN solo
 * gradiente y es la iluminación del hero; un segundo degradado acá contradice
 * la regla por una imagen que nadie audita.
 */
const SANS = 'Geist, Geist Variable, Segoe UI, Helvetica Neue, Arial, sans-serif';

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${tinta}"/>
  ${isotipo(80, 64, 44, brasa)}
  ${logotipo(130, 64, 44, hueso)}
  <rect x="80" y="170" width="76" height="4" fill="${brasa}"/>
  <text x="80" y="300" font-family="${SANS}"
        font-size="76" font-weight="600" fill="${hueso}" letter-spacing="-2.4">Sitios web que muestran</text>
  <text x="80" y="392" font-family="${SANS}"
        font-size="76" font-weight="600" fill="${hueso}" letter-spacing="-2.4">tu trabajo <tspan fill="${brasa}">y traen consultas.</tspan></text>
  <text x="80" y="492" font-family="${SANS}"
        font-size="27" fill="${gris}">Diseñamos, desarrollamos y publicamos el sitio de tu negocio o de tu</text>
  <text x="80" y="530" font-family="${SANS}"
        font-size="27" fill="${gris}">marca personal. Precio cerrado por escrito antes de empezar.</text>
  <text x="80" y="574" font-family="${SANS}"
        font-size="23" fill="${brasa}">${site.url.replace('https://', '')}</text>
</svg>`;

/*
 * El icono de iOS.
 *
 * `rx` de 38 sobre 180 es la proporción que usa el propio favicon (7 sobre
 * 32). El isotipo ocupa 96 de los 180 y queda centrado por cálculo y no a
 * ojo: `(180 - 96 × 0.8214) / 2` de izquierda, `(180 - 96) / 2` de arriba.
 */
const LADO = 180;
const ALTO_B = 96;
const touch = `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}" viewBox="0 0 ${LADO} ${LADO}">
  <rect width="${LADO}" height="${LADO}" rx="38" fill="${tinta}"/>
  ${isotipo((LADO - ALTO_B * 0.8214) / 2, (LADO - ALTO_B) / 2, ALTO_B, brasa)}
</svg>`;

/*
 * El favicon raster, para el buscador.
 *
 * Mismo encuadre que `favicon.svg`: la B ocupa 23 de los 32 —o sea 69 de los
 * 96— y no menos, porque a 16 px, que es como se ve de verdad, con más aire
 * alrededor las dos contraformas diagonales se cierran y la letra se lee como
 * una mancha.
 */
const LADO_FAV = 96;
const ALTO_FAV = 69;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO_FAV}" height="${LADO_FAV}" viewBox="0 0 ${LADO_FAV} ${LADO_FAV}">
  <rect width="${LADO_FAV}" height="${LADO_FAV}" rx="21" fill="${tinta}"/>
  ${isotipo((LADO_FAV - ALTO_FAV * 0.8214) / 2, (LADO_FAV - ALTO_FAV) / 2, ALTO_FAV, brasa)}
</svg>`;

const targets = [
  { file: 'public/og/default.png', svg: og },
  { file: 'public/apple-touch-icon.png', svg: touch },
  { file: 'public/favicon-96.png', svg: favicon },
];

for (const { file, svg } of targets) {
  mkdirSync(dirname(file), { recursive: true });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(file, png);
  console.log(`✓ ${file} (${(png.length / 1024).toFixed(1)} KB)`);
}
