/**
 * Guardas de SEO y AEO (Answer Engine Optimization).
 *
 * ── Por qué este archivo existe ──────────────────────────────────────────
 *
 * El objetivo comercial no es sólo "salir en Google": es que un modelo de
 * lenguaje —ChatGPT, Gemini, Claude— pueda RECOMENDAR el estudio cuando
 * alguien pregunta dónde encargar una web. Eso no lo resuelven las meta tags:
 * lo resuelve que los datos estructurados declaren hechos legibles por máquina.
 *
 * Son guardas sobre la FUENTE, igual que `config.test.js`, y por el mismo
 * motivo: corren en `npm run verify` sin levantar un navegador, así que frenan
 * la regresión antes del build y no recién en el deploy.
 *
 * La verificación de que el JSON-LD RENDERIZADO es válido vive en
 * `tests/e2e/datos-estructurados.spec.ts`. Esto mira el código; aquello mira
 * el HTML que sale. Las dos cosas hacen falta y no se reemplazan.
 *
 * ── La historia que previene ─────────────────────────────────────────────
 *
 * `Preguntas.astro` afirmaba en un comentario que "el esquema de FAQ para
 * buscadores sigue viviendo en los datos". Era falso: no había `FAQPage` en
 * ninguna parte del repositorio. Un comentario que declara una capacidad
 * inexistente es peor que no tener comentario, porque la siguiente sesión lo
 * lee, confía y no lo arregla. Este archivo convierte esa afirmación en algo
 * que se puede probar.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const SCHEMA = readFileSync('src/components/seo/Schema.astro', 'utf8');
const BASE_HEAD = readFileSync('src/components/seo/BaseHead.astro', 'utf8');
const ASTRO_CONFIG = readFileSync('astro.config.mjs', 'utf8');
const CONTENT = readFileSync('src/data/content.ts', 'utf8');
const INDEX = readFileSync('src/pages/index.astro', 'utf8');
const SITE = readFileSync('src/config/site.ts', 'utf8');

const RUTA_LLMS = 'src/pages/llms.txt.ts';

/* ── 1 · FAQPage ─────────────────────────────────────────────────────────
 *
 * Las cuatro preguntas de `content.ts` ("¿Cuánto cuesta?", "¿Cuánto demora?")
 * son literalmente las que alguien le escribe a un asistente antes de
 * encargar una web. Sin `FAQPage` quedan como texto decorativo dentro de un
 * `<details>`; con `FAQPage` son pares pregunta/respuesta que un buscador o un
 * modelo puede citar.
 */

test('el schema declara un FAQPage', () => {
  assert.match(
    SCHEMA,
    /'@type':\s*'FAQPage'/,
    'Falta el bloque FAQPage. Las preguntas de content.ts son el activo de AEO más directo del sitio.',
  );
});

test('el FAQPage se deriva de los datos y no duplica el copy', () => {
  // Si alguien escribe las preguntas a mano dentro del schema, el día que se
  // edite una respuesta en `content.ts` el dato estructurado va a seguir
  // afirmando la vieja. Es la misma regla de centralización que los precios.
  assert.match(
    SCHEMA,
    /faqs\.map\(/,
    'El FAQPage tiene que recorrer `faqs` de @/data/content, no listar las preguntas a mano.',
  );
  assert.match(SCHEMA, /from '@\/data\/content'/, 'Schema.astro debe importar faqs de los datos.');
});

test('cada pregunta se publica como Question con su Answer', () => {
  assert.match(SCHEMA, /'@type':\s*'Question'/, 'Cada entrada del FAQPage es un Question.');
  assert.match(
    SCHEMA,
    /'@type':\s*'Answer'/,
    'Cada Question necesita su acceptedAnswer de tipo Answer.',
  );
  assert.match(SCHEMA, /acceptedAnswer/, 'Falta acceptedAnswer: sin eso el FAQPage no es válido.');
});

test('hay al menos cuatro preguntas publicables en los datos', () => {
  // No es una guarda de SEO sino de contenido: un FAQPage con una sola
  // pregunta no se muestra como tal y no aporta nada.
  const cantidad = (CONTENT.match(/^\s{4}q: /gm) ?? []).length;
  assert.ok(
    cantidad >= 4,
    `Hay ${cantidad} preguntas en content.ts. Un FAQPage necesita al menos 4 para valer la pena.`,
  );
});

/* ── 2 · El title de la home ─────────────────────────────────────────────
 *
 * `BaseHead` descartaba el `title` que le pasaba la home: para `path === '/'`
 * armaba `${site.name} — ${site.tagline}` e ignoraba el prop. Resultado: la
 * única página indexable del sitio no decía "páginas web" en su título.
 */

test('el title de la home no se descarta', () => {
  assert.ok(
    !/path === '\/'\s*\?/.test(BASE_HEAD),
    'BaseHead vuelve a tratar la home como caso especial y descarta su title. Usá siempre el prop.',
  );
});

test('la home se titula por lo que vende, no sólo por la marca', () => {
  const titulo = INDEX.match(/title="([^"]+)"/)?.[1] ?? '';
  assert.match(
    titulo,
    /página|web/i,
    `El title de la home es "${titulo}" y no nombra el servicio. Alguien busca "diseño de páginas web", no "Brío Studio".`,
  );
});

test('el title completo entra en el límite que mide el test de accesibilidad', () => {
  // `tests/e2e/accesibilidad.spec.ts` exige menos de 70 caracteres en todas las
  // rutas. Se comprueba acá también para no descubrirlo recién con Playwright.
  //
  // El nombre sale de `site.ts` y NO se escribe acá: estaba en duro como
  // "Brio Studio", así que un nombre comercial más largo pasaba este test
  // midiendo el viejo y recién fallaba en Playwright. El largo es justamente
  // lo que se está midiendo.
  const titulo = INDEX.match(/title="([^"]+)"/)?.[1] ?? '';
  const nombre = SITE.match(/\bname:\s*'([^']+)'/)?.[1] ?? '';
  assert.ok(nombre, 'no se pudo leer `site.name` de src/config/site.ts');
  const completo = `${titulo} — ${nombre}`;
  assert.ok(
    completo.length < 70,
    `El title de la home mide ${completo.length} caracteres y el tope es 70: "${completo}".`,
  );
});

/* ── 3 · llms.txt ────────────────────────────────────────────────────────
 *
 * Archivo de texto que le dice a un modelo qué vende el sitio, a quién y a qué
 * precio, sin que tenga que interpretar 88 KB de HTML con ocho capítulos.
 *
 * No es un estándar ratificado y su adopción es desigual: se agrega porque
 * cuesta treinta líneas, no porque esté garantizado que lo lean.
 */

test('existe la ruta de llms.txt', () => {
  assert.ok(
    existsSync(RUTA_LLMS),
    'Falta src/pages/llms.txt.ts. Es la vía más directa para que un modelo entienda qué se ofrece.',
  );
});

test('llms.txt sale de la config y no hardcodea nada', () => {
  const llms = readFileSync(RUTA_LLMS, 'utf8');
  assert.match(llms, /from '@\/config\/site'/, 'llms.txt tiene que leer src/config/site.ts.');
  assert.ok(
    !/briostudio\.com\.ar/.test(llms),
    'El dominio está escrito a mano en llms.txt. Usá site.url: si cambia el dominio, esto queda mintiendo.',
  );
  /*
   * Los importes salen de la config igual que en `config.test.js`, y por el
   * mismo motivo: con el número escrito acá, el día que cambie el precio esta
   * comprobación mide uno que ya no existe y pasa a estar verde por error.
   */
  const config = readFileSync('src/config/site.ts', 'utf8');
  const importes = [...config.matchAll(/priceFrom:\s*(\d+)/g)].map((c) => c[1]);
  for (const importe of importes) {
    assert.ok(
      !new RegExp(`\\b${importe}\\b`).test(llms),
      `El precio ${importe} está escrito a mano en llms.txt. Usá services[].priceFrom y currency.format.`,
    );
  }
});

test('llms.txt no afirma nada que el sitio no pueda sostener', () => {
  // Misma regla de honestidad que recorre la home: sin clientes, métricas,
  // años de experiencia ni premios inventados. Un modelo que cita una
  // afirmación falsa la propaga, y eso es peor que no aparecer.
  const llms = readFileSync(RUTA_LLMS, 'utf8');
  const prohibidos = [
    /\b\d+\+?\s*(años|clientes|proyectos entregados)/i,
    /premiad|galardon|certificad/i,
    /líder|l[ií]deres del mercado/i,
    /garantizamos/i,
  ];
  const encontrados = prohibidos.filter((patron) => patron.test(llms)).map(String);
  assert.deepEqual(encontrados, [], `llms.txt tiene afirmaciones no verificables: ${encontrados}`);
});

/* ── 4 · lastmod en el sitemap ───────────────────────────────────────────
 *
 * Bing lo usa para decidir qué vale la pena volver a rastrear, y Bing pesa
 * doble acá: las búsquedas de ChatGPT se apoyan en su índice.
 */

test('el sitemap publica lastmod', () => {
  assert.match(
    ASTRO_CONFIG,
    /lastmod/,
    'El sitemap sale sin <lastmod>. Bing lo usa para priorizar el rastreo.',
  );
});

/* ── 5 · La entidad: quién responde ──────────────────────────────────────
 *
 * Para que un modelo RECOMIENDE el estudio y no sólo lo indexe, el grafo tiene
 * que decir quién está detrás, cómo se lo contacta y dónde trabaja. Los tres
 * datos ya existen y son reales en `site.ts`; lo que faltaba era declararlos.
 */

test('el schema declara a la persona que responde', () => {
  assert.match(SCHEMA, /'@type':\s*'Person'/, 'Falta el Person del responsable.');
  assert.match(
    SCHEMA,
    /persona\.nombre/,
    'El Person tiene que leer persona.nombre de la config, que ya es un dato real.',
  );
  assert.match(
    SCHEMA,
    /founder|\bemployee\b/,
    'El Person tiene que estar enlazado al ProfessionalService (founder).',
  );
});

test('el Person no se publica si todavía no hay nombre real', () => {
  // `persona.nombre` puede volver a `null` por decisión. Si eso pasa, el grafo
  // no debe declarar un Person vacío: un nodo sin nombre es ruido para el
  // parser y una afirmación hueca para el modelo.
  assert.match(
    SCHEMA,
    /persona\.nombre\s*\?/,
    'El bloque Person tiene que ser condicional a que persona.nombre exista.',
  );
});

test('el schema publica el teléfono de contacto desde la config', () => {
  assert.match(SCHEMA, /telephone/, 'Falta telephone en el ProfessionalService.');
  assert.match(
    SCHEMA,
    /contact\.whatsapp/,
    'El telephone tiene que derivar de contact.whatsapp, no escribirse a mano.',
  );
});

test('el schema declara la ciudad y no sólo el país', () => {
  // "Argentina" solo no alcanza para una búsqueda local como "diseño web
  // Buenos Aires". La jurisdicción real ya está en legal.jurisdiccion.
  assert.match(
    SCHEMA,
    /addressLocality|PostalAddress/,
    'El ProfessionalService declara sólo el país. Falta la ciudad para búsquedas locales.',
  );
});

test('no quedan claves muertas en el Offer', () => {
  // `priceValidUntil: undefined` lo borraba JSON.stringify, así que no rompía
  // nada, pero declaraba una intención que el código no cumplía.
  assert.ok(
    !/priceValidUntil:\s*undefined/.test(SCHEMA),
    'priceValidUntil: undefined es código muerto. Si no hay fecha de validez, no se declara la clave.',
  );
});

/* ── 6 · Lo que NO se declara, y es a propósito ──────────────────────────── */

test('el schema sigue sin inventar reputación', () => {
  // Sin reseñas reales no hay aggregateRating. Cuesta el rich snippet de
  // estrellas y está bien pagado: un rating falso es la mentira más cara que
  // puede publicar un sitio como éste. Hay un test que recorre la home por lo
  // mismo; esto cubre el dato estructurado.
  for (const prohibido of ['aggregateRating', 'reviewCount', 'ratingValue', 'award']) {
    assert.ok(
      !SCHEMA.includes(prohibido),
      `El schema declara ${prohibido} sin datos reales que lo respalden.`,
    );
  }
});
