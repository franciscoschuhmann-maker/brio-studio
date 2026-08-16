/**
 * Puerta de salida a producción.
 *
 *   node scripts/listo-para-produccion.mjs
 *
 * Nada impedía publicar el sitio con `estudioweb.example` y un WhatsApp de
 * ceros. Los datos están bien centralizados en `src/config/site.ts`, pero
 * "centralizado" no es lo mismo que "completo": alguien tiene que darse cuenta
 * antes de apretar el botón, y eso no puede depender de la memoria.
 *
 * Este script recorre el sitio CONSTRUIDO —no la config— y falla si encuentra
 * un dato de mentira. Sobre `dist/`, porque es lo que efectivamente se sube.
 *
 * Para la preview NO se corre: ahí los placeholders son aceptables y están
 * declarados. Se corre antes del merge a producción.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const RAIZ = 'dist';

/**
 * Cada patrón es un dato inventado que no puede sobrevivir a producción.
 * El `que` explica qué hay que reemplazar, para que el error sea accionable y
 * no un "algo está mal".
 */
const PROHIBIDOS = [
  { patron: /estudioweb\.example/g, que: 'site.url — el dominio real' },
  { patron: /5490000000000/g, que: 'contact.whatsapp — el número real' },
  { patron: /hola@estudioweb\.example/g, que: 'contact.email — la casilla real' },
  { patron: /instagram\.com\/estudioweb/g, que: 'contact.instagram — el usuario real' },
  { patron: /00-00000000-0/g, que: 'legal.cuit — el CUIT real' },
  { patron: /\bTODO:|\bFIXME\b|\bPLACEHOLDER\b/g, que: 'un marcador olvidado en el código' },
];

/**
 * `Estudio Web` va aparte: es un nombre plausible, no un dato roto. Si el
 * estudio se llamara así de verdad, esto sería un falso positivo. Se avisa,
 * no se bloquea.
 */
const SOSPECHOSOS = [{ patron: /Estudio Web/g, que: 'site.name — ¿es el nombre definitivo?' }];

const EXTENSIONES = new Set(['.html', '.xml', '.txt', '.json', '.js', '.css']);

function archivos(dir, acc = []) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) archivos(ruta, acc);
    else if (EXTENSIONES.has(extname(nombre))) acc.push(ruta);
  }
  return acc;
}

let lista;
try {
  lista = archivos(RAIZ);
} catch {
  console.error(`No existe ${RAIZ}/. Corré primero "npm run build".`);
  process.exit(2);
}

const hallazgos = new Map();
const avisos = new Map();

for (const ruta of lista) {
  const texto = readFileSync(ruta, 'utf8');

  for (const { patron, que } of PROHIBIDOS) {
    const veces = (texto.match(patron) ?? []).length;
    if (veces === 0) continue;
    const actual = hallazgos.get(que) ?? { veces: 0, archivos: new Set() };
    actual.veces += veces;
    actual.archivos.add(ruta);
    hallazgos.set(que, actual);
  }

  for (const { patron, que } of SOSPECHOSOS) {
    const veces = (texto.match(patron) ?? []).length;
    if (veces === 0) continue;
    const actual = avisos.get(que) ?? { veces: 0, archivos: new Set() };
    actual.veces += veces;
    actual.archivos.add(ruta);
    avisos.set(que, actual);
  }
}

console.log(`${lista.length} archivos revisados en ${RAIZ}/.\n`);

if (hallazgos.size === 0) {
  console.log('✓ No queda ningún dato de mentira en el sitio construido.');
} else {
  console.log('--- FALTAN DATOS REALES: NO PUBLICAR EN PRODUCCIÓN ---\n');
  for (const [que, { veces, archivos: donde }] of hallazgos) {
    console.log(`✗ ${que}`);
    console.log(`   ${veces} apariciones en ${donde.size} archivos\n`);
  }
  console.log('Todos se completan en src/config/site.ts y se propagan solos.');
}

if (avisos.size > 0) {
  console.log('\n--- REVISAR (puede ser correcto) ---');
  for (const [que, { veces }] of avisos) console.log(`· ${que} — ${veces} apariciones`);
}

process.exitCode = hallazgos.size > 0 ? 1 : 0;
