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
  const infractores = FUENTES.filter(({ texto }) => /\b250000\b|\b350000\b/.test(texto)).map(
    ({ ruta }) => ruta,
  );
  assert.deepEqual(
    infractores,
    [],
    'Hay precios hardcodeados fuera de src/config/site.ts. Usá services[].priceFrom.',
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

test('la lista de pendientes sigue declarada y no quedó vacía', () => {
  assert.match(CONFIG, /export const PENDIENTES/);
  const pendientes = CONFIG.match(/PENDIENTES = \[([\s\S]*?)\] as const/)?.[1] ?? '';
  const cuantos = pendientes.split('\n').filter((l) => l.trim().startsWith("'")).length;
  // Antes exigía 5 o más, que era la cantidad que había el día que se escribió.
  // Eso convierte cerrar un pendiente en una falla, que es justo al revés de lo
  // que queremos. Lo que hay que detectar es la lista VACÍA: si ya no queda
  // nada, la constante y su sección en los docs tienen que desaparecer juntas.
  assert.ok(
    cuantos >= 1,
    'PENDIENTES quedó vacío: si ya no hay pendientes, borralo también de docs/PROJECT_STATE.md.',
  );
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
