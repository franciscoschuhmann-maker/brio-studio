/**
 * Procesa las imágenes generadas para las demos conceptuales.
 *
 *   node scripts/procesar-assets-locales.mjs
 *
 * ── Por qué existe, separado de fetch-assets.mjs ─────────────────────────
 *
 * `fetch-assets.mjs` baja de Unsplash y su licencia es la Unsplash License.
 * Estas imágenes NO son de ahí: se generaron específicamente para los cuatro
 * proyectos conceptuales de Brio Studio. Mezclarlas en el mismo script haría
 * que mañana alguien auditara la procedencia y concluyera que son de Unsplash,
 * que es exactamente lo contrario de lo que este proyecto documenta.
 *
 * Dos orígenes distintos, dos scripts distintos, dos entradas distintas en
 * `docs/ASSETS.md`.
 *
 * ── Cómo se usa ──────────────────────────────────────────────────────────
 *
 * 1. Dejar los archivos originales en `assets-originales/`, con estos nombres
 *    exactos (la extensión puede ser .jpg, .jpeg, .png o .webp):
 *
 *      mora-desayuno      café + croissant + pastelería
 *      mora-interior      interior cálido del local
 *      mora-tostada       tostada de palta + café
 *      mora-torta         porción de torta + café
 *      filo-salon         interior oscuro de la barbería
 *      filo-corte         corte con tijera
 *      filo-afeitado      afeitado clásico
 *      elena-retrato      retrato editorial de la autora
 *      nodal-estructura2  estructura metálica
 *      nodal-equipo       equipo técnico revisando una estructura
 *
 * 2. Correr este script. Genera WebP y AVIF en los anchos declarados y deja
 *    todo en `public/demos/<demo>/`.
 *
 * Es idempotente: si el destino ya existe y es más nuevo que el original, no
 * lo vuelve a generar.
 */
import { mkdir, writeFile, readdir, stat } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import sharp from 'sharp';

const ORIGENES = 'assets-originales';

/**
 * Qué se genera por imagen.
 *
 * Los anchos no son iguales para todas: una foto que se muestra a sangre
 * completa necesita 1600, y una que vive en una columna de un tercio no pasa
 * de 900. Pedir 1600 para una miniatura es peso que nadie ve.
 */
const PIEZAS = [
  { archivo: 'mora-desayuno', demo: 'mora', nombre: 'desayuno', anchos: [400, 720, 1100] },
  { archivo: 'mora-interior', demo: 'mora', nombre: 'interior', anchos: [400, 960, 1600] },
  { archivo: 'mora-tostada', demo: 'mora', nombre: 'tostada', anchos: [400, 720, 1100] },
  { archivo: 'mora-torta', demo: 'mora', nombre: 'torta', anchos: [400, 720, 1100] },

  { archivo: 'filo-salon', demo: 'filo', nombre: 'salon2', anchos: [400, 960, 1600] },
  { archivo: 'filo-corte', demo: 'filo', nombre: 'corte', anchos: [400, 720, 1100] },
  { archivo: 'filo-afeitado', demo: 'filo', nombre: 'afeitado', anchos: [400, 720, 1100] },

  { archivo: 'elena-retrato', demo: 'elena', nombre: 'retrato', anchos: [400, 640, 900] },

  { archivo: 'nodal-estructura2', demo: 'nodal', nombre: 'viga', anchos: [400, 720, 1200] },
  { archivo: 'nodal-equipo', demo: 'nodal', nombre: 'equipo', anchos: [400, 720, 1200] },
];

const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];

async function buscarOriginal(nombre) {
  let entradas;
  try {
    entradas = await readdir(ORIGENES);
  } catch {
    return null;
  }
  for (const e of entradas) {
    if (
      basename(e, extname(e)).toLowerCase() === nombre &&
      EXTENSIONES.includes(extname(e).toLowerCase())
    ) {
      return join(ORIGENES, e);
    }
  }
  return null;
}

const masNuevo = async (destino, origen) => {
  try {
    const [d, o] = await Promise.all([stat(destino), stat(origen)]);
    return d.mtimeMs >= o.mtimeMs;
  } catch {
    return false;
  }
};

let generados = 0;
let bytes = 0;
const faltantes = [];

for (const p of PIEZAS) {
  const origen = await buscarOriginal(p.archivo);
  if (!origen) {
    faltantes.push(p.archivo);
    continue;
  }

  for (const ancho of p.anchos) {
    // AVIF y WebP: el navegador elige. AVIF pesa bastante menos con la misma
    // calidad percibida, pero WebP queda como piso porque el soporte es total.
    for (const [ext, opciones] of [
      ['avif', { quality: 52, effort: 5 }],
      ['webp', { quality: 74, effort: 6 }],
    ]) {
      const destino = `public/demos/${p.demo}/${p.nombre}-${ancho}.${ext}`;
      if (await masNuevo(destino, origen)) continue;

      await mkdir(`public/demos/${p.demo}`, { recursive: true });
      const buf = await sharp(origen)
        .resize(ancho, null, { withoutEnlargement: true })
        [ext](opciones)
        .toBuffer();

      await writeFile(destino, buf);
      generados += 1;
      bytes += buf.length;
      console.log(`✓ ${destino} (${(buf.length / 1024).toFixed(0)} KB)`);
    }
  }
}

if (faltantes.length > 0) {
  console.log(`\nFaltan en ${ORIGENES}/ (con cualquiera de ${EXTENSIONES.join(', ')}):`);
  for (const f of faltantes) console.log(`  · ${f}`);
}

console.log(
  generados === 0
    ? '\nNo se generó nada.'
    : `\n${generados} archivos · ${(bytes / 1024).toFixed(0)} KB en total`,
);
