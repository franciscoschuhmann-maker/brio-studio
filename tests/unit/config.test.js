/**
 * Guardas sobre la centralización comercial.
 *
 * La regla del proyecto es que precios, contacto, dominio e IDs de medición
 * viven SÓLO en src/config/site.ts. Estos tests fallan si alguien los vuelve a
 * escribir a mano dentro de un componente, que es exactamente el error que
 * hace que un cambio de precio se olvide en tres lugares.
 *
 * Se corre con `node --test tests/unit` (sin dependencias).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CONFIG = readFileSync('src/config/site.ts', 'utf8');
const ASTRO_CONFIG = readFileSync('astro.config.mjs', 'utf8');

/** Todos los .astro y .ts de src, salvo la propia config. */
function archivosFuente(dir = 'src', acc = []) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) {
      archivosFuente(ruta, acc);
    } else if (['.astro', '.ts'].includes(extname(nombre))) {
      const normalizada = ruta.replace(/\\/g, '/');
      if (normalizada !== 'src/config/site.ts') acc.push(normalizada);
    }
  }
  return acc;
}

const FUENTES = archivosFuente().map((ruta) => ({
  ruta,
  texto: readFileSync(ruta, 'utf8'),
}));

test('los precios sólo se definen en la config', () => {
  /*
   * Los importes se LEEN de la config, no se escriben en la prueba.
   *
   * Antes buscaba `250000` y `350000` a mano. Cuando la estrategia de precios
   * cambió, la prueba siguió verde midiendo dos números que ya no existían en
   * ninguna parte: dejó de atrapar lo único que le importa, que es un precio
   * escrito a mano en un componente. Derivándolos de la config, el guard
   * sigue a los precios sin que nadie se acuerde de actualizarlo.
   *
   * Se buscan las dos formas en que alguien los escribiría: el entero
   * (`300000`) y el formato que ve la gente (`300.000`).
   */
  const importes = [...CONFIG.matchAll(/priceFrom:\s*(\d+)/g)].map(
    (coincidencia) => coincidencia[1],
  );
  assert.ok(importes.length > 0, 'No se encontró ningún priceFrom en src/config/site.ts.');

  const patrones = importes.flatMap((importe) => [
    new RegExp(`\\b${importe}\\b`),
    new RegExp(importe.replace(/\B(?=(\d{3})+$)/g, '\\.')),
  ]);

  const infractores = FUENTES.filter(({ texto }) =>
    patrones.some((patron) => patron.test(texto)),
  ).map(({ ruta }) => ruta);

  assert.deepEqual(
    infractores,
    [],
    `Hay precios hardcodeados fuera de src/config/site.ts (${importes.join(', ')}). Usá services[].priceFrom con currency.format.`,
  );
});

test('el número de WhatsApp sólo se define en la config', () => {
  const infractores = FUENTES.filter(({ texto }) => /wa\.me\/\d/.test(texto)).map(
    ({ ruta }) => ruta,
  );
  assert.deepEqual(
    infractores,
    [],
    'Hay un número de WhatsApp literal fuera de la config. Usá contact.whatsapp.',
  );
});

test('el dominio no está escrito a mano en ningún componente', () => {
  const infractores = FUENTES.filter(({ texto }) => texto.includes('estudioweb.example')).map(
    ({ ruta }) => ruta,
  );
  assert.deepEqual(infractores, [], 'Hay un dominio literal fuera de la config. Usá site.url.');
});

test('el tracking está apagado mientras no haya un ID real', () => {
  // Sigue en null, ahora por decisión: no se activa medición al lanzar. La
  // política de privacidad lee este mismo dato para declarar que no hay
  // cookies de análisis, así que activarlo sin actualizarla sería mentir.
  assert.match(
    CONFIG,
    /gtmId:\s*null as string \| null/,
    'analytics.gtmId debe seguir en null: la política de privacidad depende de él.',
  );
});

/*
 * Ya no quedan pendientes, así que `PENDIENTES` se borró.
 *
 * La prueba que contaba sus entradas se reemplaza por la que de verdad importa
 * y que aquélla sólo aproximaba: que en la config no haya ningún valor de
 * relleno. Contar pendientes medía la lista; esto mide los datos.
 *
 * Es la misma comprobación que hace `npm run listo-produccion`, pero sobre la
 * fuente en vez de sobre `dist/`, así falla en `npm run verify` y no recién al
 * momento de publicar. Los patrones son valores rotos, no plausibles: un
 * teléfono de ceros no es un teléfono.
 */
test('no queda ningún valor de relleno en la config', () => {
  const placeholders = [
    [/estudioweb\.example/, 'el dominio o el mail de ejemplo'],
    [/\b5490000000000\b/, 'el WhatsApp de ceros'],
    [/00-00000000-0/, 'el CUIT de ceros'],
    [/\bTODO\b|\bFIXME\b|\bPLACEHOLDER\b/, 'un marcador olvidado'],
    [/PENDIENTE:/, 'un comentario PENDIENTE sin resolver'],
  ];

  const encontrados = placeholders
    .filter(([patron]) => patron.test(CONFIG))
    .map(([, que]) => `src/config/site.ts todavía tiene ${que}`);

  assert.deepEqual(encontrados, [], encontrados.join('\n'));
});

test('los datos comerciales que se publican son reales', () => {
  // Cada uno se verificó a mano contra su fuente: el dominio en Cloudflare, el
  // WhatsApp y el mail en uso, el CUIT del responsable. Si alguno vuelve a
  // moverse a un valor de fantasía, esto lo frena antes del build.
  const obligatorios = [
    [/url: 'https:\/\/briostudio\.com\.ar'/, 'site.url'],
    [/whatsapp: '54\d{10,13}'/, 'contact.whatsapp'],
    [/email: '[^']+@[^']+\.[a-z]{2,}'/, 'contact.email'],
    [/responsableLegal: '\S+ \S+/, 'legal.responsableLegal'],
    [/cuit: '\d{2}-\d{8}-\d'/, 'legal.cuit'],
  ];

  for (const [patron, campo] of obligatorios) {
    assert.match(CONFIG, patron, `${campo} no tiene un valor real.`);
  }
});

test('el responsable legal no se declara como sociedad', () => {
  // Brio Studio es un nombre de fantasía: no hay sociedad inscripta. Llamar
  // "razón social" a lo que es una persona humana sugiere una figura jurídica
  // que no existe, y las dos páginas legales leen este campo.
  // El patrón mira la DECLARACIÓN del campo (`razonSocial:`), no la palabra
  // suelta: el comentario que explica por qué se renombró la menciona, y ese
  // comentario es justamente lo que evita que alguien lo revierta sin contexto.
  assert.ok(
    !/razonSocial\s*:/.test(CONFIG),
    'legal.razonSocial volvió: el responsable es una persona humana, usá responsableLegal.',
  );
  assert.match(CONFIG, /responsableLegal:/);
});

test('lo que se decidió no usar está declarado y separado de los pendientes', () => {
  // Un `null` sin explicación se lee como olvido y la próxima sesión lo
  // "arregla" inventando un dato. Instagram y GTM están en null a propósito.
  assert.match(CONFIG, /export const DECIDIDO_SIN_USAR/);
  const decidido = CONFIG.match(/DECIDIDO_SIN_USAR = \[([\s\S]*?)\] as const/)?.[1] ?? '';
  const pendientes = CONFIG.match(/PENDIENTES = \[([\s\S]*?)\] as const/)?.[1] ?? '';

  for (const clave of ['contact.instagram', 'analytics.gtmId']) {
    assert.ok(decidido.includes(clave), `${clave} tiene que estar en DECIDIDO_SIN_USAR.`);
    assert.ok(
      !pendientes.includes(clave),
      `${clave} no puede figurar como pendiente: se decidió no usarlo.`,
    );
  }
});

test('las dos soluciones comerciales están definidas por tipo de cliente', () => {
  assert.match(CONFIG, /id: 'empresa'/);
  assert.match(CONFIG, /id: 'personal'/);
  const cantidad = (CONFIG.match(/^\s{4}id: '/gm) ?? []).length;
  assert.equal(cantidad, 2, 'La oferta comercial debe tener exactamente 2 caminos.');
});

test('los cuatro mundos existen y apuntan a su demo', () => {
  const worlds = readFileSync('src/data/worlds.ts', 'utf8');
  for (const id of ['barberia', 'cafeteria', 'escritor', 'empresa']) {
    assert.match(worlds, new RegExp(`id: '${id}'`), `falta el mundo ${id}`);
    assert.match(worlds, new RegExp(`demoPath: '/demos/${id}'`), `falta la ruta de ${id}`);
  }
});

test('cada demo declara que es un proyecto conceptual', () => {
  for (const id of ['barberia', 'cafeteria', 'escritor', 'empresa']) {
    const pagina = readFileSync(`src/pages/demos/${id}.astro`, 'utf8');
    assert.match(pagina, /proyecto conceptual/i, `la demo ${id} no se declara conceptual`);
    assert.match(pagina, /world="/, `la demo ${id} no usa DemoLayout`);
  }
});

test('el sitemap excluye todas las rutas no indexables', () => {
  assert.match(ASTRO_CONFIG, /page\.includes\('\/gracias'\)/);
  assert.match(ASTRO_CONFIG, /page\.includes\('\/demos\/'\)/);
});
