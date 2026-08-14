/**
 * Descarga y optimiza la fotografía de las cuatro demos.
 *
 *   node scripts/fetch-assets.mjs
 *
 * Todas las fotos son de Unsplash. La Unsplash License permite uso comercial y
 * no comercial sin pedir permiso, y permite alojarlas localmente, que es lo que
 * hacemos: no hay hotlinks ni base64.
 *
 * El origen, el ID y la licencia de cada imagen quedan en docs/ASSETS.md.
 * Este script es idempotente: si el WebP ya existe, no vuelve a bajar nada.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

const UNSPLASH = 'https://images.unsplash.com/photo-';

/**
 * Cada entrada define los anchos que se generan. El `alt` vive en el componente
 * porque depende del contexto, no del archivo.
 */
const ASSETS = [
  // ── Filo Barbería ──────────────────────────────────────────────────
  { demo: 'filo', nombre: 'hero', id: '1503951914875-452162b0f3f1', anchos: [400, 960, 1600] },
  { demo: 'filo', nombre: 'salon', id: '1585747860715-2ba37e788b70', anchos: [400, 720, 1200] },

  // ── Mora Café ──────────────────────────────────────────────────────
  { demo: 'mora', nombre: 'hero', id: '1495474472287-4d71bcdd2085', anchos: [400, 960, 1600] },
  { demo: 'mora', nombre: 'grano', id: '1447933601403-0c6688de566e', anchos: [400, 560, 900] },
  { demo: 'mora', nombre: 'salon', id: '1501339847302-ac426a4a7cbb', anchos: [400, 720, 1200] },

  // ── Elena Vidal ────────────────────────────────────────────────────
  { demo: 'elena', nombre: 'hero', id: '1519791883288-dc8bd696e667', anchos: [400, 720, 1200] },
  {
    demo: 'elena',
    nombre: 'biblioteca',
    id: '1481627834876-b7833e8f5570',
    anchos: [400, 720, 1200],
  },
  { demo: 'elena', nombre: 'lectura', id: '1544716278-ca5e3f4abd8c', anchos: [400, 560, 900] },

  // ── Nodal Ingeniería ───────────────────────────────────────────────
  { demo: 'nodal', nombre: 'hero', id: '1487958449943-2429e8be8625', anchos: [400, 960, 1600] },
  { demo: 'nodal', nombre: 'obra', id: '1504307651254-35680f356dfd', anchos: [400, 720, 1200] },
  { demo: 'nodal', nombre: 'logistica', id: '1587293852726-70cdb56c2866', anchos: [400, 560, 900] },
  {
    demo: 'nodal',
    nombre: 'estructura',
    id: '1508450859948-4e04fabaa4ea',
    anchos: [400, 560, 900],
  },
];

const existe = async (ruta) =>
  access(ruta)
    .then(() => true)
    .catch(() => false);

let bajadas = 0;
let total = 0;

for (const asset of ASSETS) {
  for (const ancho of asset.anchos) {
    const destino = `public/demos/${asset.demo}/${asset.nombre}-${ancho}.webp`;
    if (await existe(destino)) continue;

    await mkdir(dirname(destino), { recursive: true });

    // Se pide a Unsplash el doble del ancho final y se reescala localmente:
    // así el recorte y la compresión los controlamos nosotros.
    const url = `${UNSPLASH}${asset.id}?w=${ancho * 2}&q=80&fm=jpg`;
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      console.error(`✗ ${asset.demo}/${asset.nombre} ${ancho}: HTTP ${respuesta.status}`);
      continue;
    }

    const origen = Buffer.from(await respuesta.arrayBuffer());
    const webp = await sharp(origen)
      .resize(ancho, null, { withoutEnlargement: true })
      .webp({ quality: 74, effort: 6 })
      .toBuffer();

    await writeFile(destino, webp);
    bajadas += 1;
    total += webp.length;
    console.log(`✓ ${destino} (${(webp.length / 1024).toFixed(0)} KB)`);
  }
}

console.log(
  bajadas === 0
    ? 'Todo al día: no hizo falta descargar nada.'
    : `\n${bajadas} archivos nuevos · ${(total / 1024).toFixed(0)} KB en total`,
);
