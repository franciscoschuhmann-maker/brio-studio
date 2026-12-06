/**
 * El dibujo de la marca, en un solo lugar.
 *
 * ── Por qué existe este archivo ──────────────────────────────────────────
 *
 * El logo se dibuja en cuatro lugares distintos y cada uno lo necesita de una
 * forma: `Marca.astro` como SVG inline, `public/favicon.svg` como archivo
 * estático, `scripts/gen-assets.mjs` como PNG para la tarjeta social y el
 * icono de iOS.
 *
 * Mientras cada uno tuvo su propia copia del `d`, pasó exactamente lo que
 * tenía que pasar: `gen-assets.mjs` quedó con el logo ANTERIOR —el corchete
 * de composición, en `#de4326` sobre `#0d0f12`— y nadie se enteró, porque
 * esos PNG no se miran nunca. Se miran cuando alguien comparte el enlace por
 * WhatsApp, que es justo cuando ya no se puede arreglar.
 *
 * Así que el dibujo vive acá y los demás lo importan. El favicon sigue siendo
 * un archivo estático por necesidad —lo pide el navegador antes de que exista
 * JavaScript— pero hay una prueba unitaria que compara su `d` con éste.
 *
 * ── Qué NO tocar ─────────────────────────────────────────────────────────
 *
 * El isotipo es UN solo `<path>` con cuatro subcaminos: dos cuerpos y dos
 * contraformas. Los cuerpos giran en un sentido y los triángulos en el
 * contrario, y eso —vía `fill-rule: nonzero`— es lo único que hace los
 * huecos. Invertir un subcamino o pasar a `evenodd` no rompe el código:
 * rompe el DIBUJO, y lo puede hacer un optimizador de SVG sin avisar.
 * `marca.spec.ts` lo dibuja en un canvas y pregunta si un punto que debe
 * estar hueco está relleno.
 */

/** El isotipo: la B. Relación 0.8214, medida sobre el original de 230 × 280. */
export const ISOTIPO = {
  viewBox: '0 0 82.14 100',
  d: 'M0 0H54.5A24.28 24.28 0 0 1 54.5 48.56H0ZM0 41.26H52.05A29.34 29.34 0 0 1 52.05 100H0ZM46.48 17.02L0 44.87L46.48 44.87ZM45.68 60.47L0 86.6L45.68 86.6Z',
} as const;

/**
 * El logotipo: "Brío Studio" dibujado, no tipeado.
 *
 * Que sea un path y no un `<text>` es lo que permite usarlo donde no hay
 * fuentes: `sharp` renderiza el SVG con las tipografías del sistema operativo
 * de quien corra el script, y Geist no está instalada en ninguno.
 *
 * El viewBox mide 109.63 de alto con la mayúscula en 100: los 9.63 de más son
 * el descendente de la "y" y el acento de la "í".
 */
export const LOGOTIPO = {
  viewBox: '0 0 641.08 109.63',
  d: 'M17.14 108.07L17.14 90.65L40.65 90.65Q47.03 90.65 50.71 86.9Q54.39 83.14 54.39 77.48Q54.39 73.8 52.69 70.82Q50.99 67.85 47.95 66.15Q44.9 64.45 40.65 64.45L17.14 64.45L17.14 47.45L38.81 47.45Q44.19 47.45 47.59 44.76Q50.99 42.07 50.99 36.4Q50.99 31.02 47.59 28.26Q44.19 25.5 38.81 25.5L17.14 25.5L17.14 8.07L43.06 8.07Q52.69 8.07 59.49 11.61Q66.29 15.16 69.76 21.1Q73.23 27.05 73.23 34.14Q73.23 43.63 67.28 49.93Q61.33 56.23 49.72 58.64L50.28 51.13Q63.03 53.54 69.83 60.91Q76.63 68.27 76.63 79.04Q76.63 87.25 72.59 93.77Q68.56 100.28 60.98 104.18Q53.4 108.07 42.78 108.07ZM0 108.07L0 8.07L22.1 8.07L22.1 108.07ZM82.44 108.07L82.44 39.24L104.25 39.24L104.25 108.07ZM104.25 70.25L95.18 63.31Q97.88 51.13 104.32 44.48Q110.76 37.82 121.95 37.82Q126.91 37.82 130.67 39.31Q134.42 40.79 137.25 43.77L124.36 60.2Q123.09 58.64 120.89 57.86Q118.7 57.08 116.15 57.08Q110.62 57.08 107.44 60.34Q104.25 63.6 104.25 70.25ZM139.09 108.07L139.09 39.24L160.91 39.24L160.91 108.07ZM139.8 31.59L132.58 20.96L155.1 0L167.14 16.86ZM202.83 109.63Q192.07 109.63 183.57 104.82Q175.07 100 170.11 91.78Q165.16 83.57 165.16 73.37Q165.16 63.31 170.04 55.24Q174.93 47.17 183.43 42.42Q191.93 37.68 202.83 37.68Q213.46 37.68 222.03 42.35Q230.59 47.03 235.55 55.17Q240.51 63.31 240.51 73.37Q240.51 83.71 235.55 91.86Q230.59 100 222.1 104.82Q213.6 109.63 202.83 109.63ZM202.83 89.8Q207.37 89.8 210.91 87.82Q214.45 85.84 216.36 82.08Q218.27 78.33 218.27 73.51Q218.27 68.84 216.29 65.23Q214.31 61.61 210.84 59.56Q207.37 57.51 202.83 57.51Q198.3 57.51 194.76 59.56Q191.22 61.61 189.24 65.3Q187.25 68.98 187.25 73.51Q187.25 78.33 189.24 82.08Q191.22 85.84 194.76 87.82Q198.3 89.8 202.83 89.8ZM297.45 109.63Q284.99 109.63 276.13 105.67Q267.28 101.7 260.06 93.48L274.5 79.04Q279.32 84.56 285.2 87.61Q291.08 90.65 298.87 90.65Q305.81 90.65 309.7 88.03Q313.6 85.41 313.6 80.88Q313.6 76.91 311.12 74.36Q308.64 71.81 304.39 69.97Q300.14 68.13 295.18 66.5Q290.23 64.87 285.2 62.61Q280.17 60.34 275.99 57.08Q271.81 53.82 269.26 48.73Q266.71 43.63 266.71 36.12Q266.71 26.77 271.18 20.11Q275.64 13.46 283.71 9.99Q291.78 6.52 301.98 6.52Q312.61 6.52 321.25 10.2Q329.89 13.88 335.55 20.11L320.96 34.7Q316.43 30.03 311.83 27.76Q307.22 25.5 301.56 25.5Q295.75 25.5 292.35 27.69Q288.95 29.89 288.95 33.99Q288.95 37.68 291.5 40.01Q294.05 42.35 298.23 44.05Q302.41 45.75 307.44 47.45Q312.46 49.15 317.49 51.35Q322.52 53.54 326.63 57.08Q330.74 60.62 333.36 65.86Q335.98 71.1 335.98 79.04Q335.98 93.34 325.78 101.49Q315.58 109.63 297.45 109.63ZM351.56 108.07L351.56 10.76L373.09 10.76L373.09 108.07ZM335.84 57.51L335.84 39.24L388.67 39.24L388.67 57.51ZM422.38 109.63Q413.03 109.63 405.74 105.67Q398.44 101.7 394.19 94.9Q389.94 88.1 389.94 79.04L389.94 39.24L411.76 39.24L411.76 78.75Q411.76 82.44 413.03 84.99Q414.31 87.54 416.71 88.95Q419.12 90.37 422.38 90.37Q427.2 90.37 430.1 87.25Q433 84.14 433 78.75L433 39.24L454.53 39.24L454.53 79.04Q454.53 88.1 450.5 94.97Q446.46 101.84 439.09 105.74Q431.73 109.63 422.38 109.63ZM491.08 109.49Q481.3 109.49 473.73 104.82Q466.15 100.14 461.83 92.07Q457.51 83.99 457.51 73.65Q457.51 63.31 461.83 55.24Q466.15 47.17 473.73 42.49Q481.3 37.82 491.08 37.82Q498.16 37.82 503.9 40.44Q509.63 43.06 513.39 47.8Q517.14 52.55 517.56 58.78L517.56 87.82Q517 93.91 513.31 98.8Q509.63 103.68 503.9 106.59Q498.16 109.49 491.08 109.49ZM494.9 89.8Q499.58 89.8 502.97 87.82Q506.37 85.84 508.36 82.08Q510.34 78.33 510.34 73.51Q510.34 68.84 508.36 65.23Q506.37 61.61 502.97 59.49Q499.58 57.37 495.04 57.37Q490.51 57.37 487.04 59.49Q483.57 61.61 481.59 65.3Q479.6 68.98 479.6 73.65Q479.6 78.33 481.52 82.01Q483.43 85.69 486.97 87.75Q490.51 89.8 494.9 89.8ZM530.74 108.07L509.49 108.07L509.49 89.52L512.61 72.66L509.07 56.09L509.07 5.24L530.74 5.24ZM539.66 108.07L539.66 39.24L561.47 39.24L561.47 108.07ZM550.57 29.89Q545.61 29.89 542.21 26.35Q538.81 22.8 538.81 17.85Q538.81 12.75 542.21 9.35Q545.61 5.95 550.57 5.95Q555.81 5.95 558.99 9.35Q562.18 12.75 562.18 17.85Q562.18 22.8 558.99 26.35Q555.81 29.89 550.57 29.89ZM603.4 109.63Q592.63 109.63 584.14 104.82Q575.64 100 570.68 91.78Q565.72 83.57 565.72 73.37Q565.72 63.31 570.61 55.24Q575.5 47.17 583.99 42.42Q592.49 37.68 603.4 37.68Q614.02 37.68 622.59 42.35Q631.16 47.03 636.12 55.17Q641.08 63.31 641.08 73.37Q641.08 83.71 636.12 91.86Q631.16 100 622.66 104.82Q614.16 109.63 603.4 109.63ZM603.4 89.8Q607.93 89.8 611.47 87.82Q615.01 85.84 616.93 82.08Q618.84 78.33 618.84 73.51Q618.84 68.84 616.86 65.23Q614.87 61.61 611.4 59.56Q607.93 57.51 603.4 57.51Q598.87 57.51 595.33 59.56Q591.78 61.61 589.8 65.3Q587.82 68.98 587.82 73.51Q587.82 78.33 589.8 82.08Q591.78 85.84 595.33 87.82Q598.87 89.8 603.4 89.8Z',
} as const;

/**
 * Los dos colores de la marca, en hexadecimal literal.
 *
 * Los tokens de verdad viven en el `@theme` de `global.css` y son la fuente;
 * esto es la copia que necesita `sharp`, que genera PNG fuera del navegador y
 * no puede resolver una `var()`. Hay una prueba unitaria que compara los dos
 * valores con los que declara `global.css` y falla si se separan.
 */
export const COLORES = {
  /** `--color-marca` · el naranja del logo, idéntico en claro y en oscuro. */
  brasa: '#fd4614',
  /** `--color-tinta-950` · el fondo de la página. */
  tinta: '#0a0a0c',
  /** `--color-hueso-50` · el texto sobre tinta. */
  hueso: '#f3f0ea',
  /** `--color-gris-400` · el texto secundario sobre tinta. */
  gris: '#a6a6b0',
} as const;
