/**
 * Que la marca sea la MISMA en los cuatro lugares donde se dibuja.
 *
 * ── El defecto que origina este archivo ──────────────────────────────────
 *
 * El logo vive en cuatro sitios y cada uno lo necesita de otra forma:
 * `Marca.astro` como SVG inline, `public/favicon.svg` como archivo estático,
 * y `scripts/gen-assets.mjs` como PNG para la tarjeta social y el icono de
 * iOS.
 *
 * Mientras cada uno tuvo su propia copia, el rediseño cambió los dos que se
 * ven y dejó el generador con la identidad ANTERIOR: el corchete de
 * composición, en `#de4326` sobre `#0d0f12`, con una bajada que el sitio ya
 * no decía. Estuvo así todo un rediseño y nadie lo notó, porque esos PNG no
 * se miran nunca. Se miran cuando alguien comparte el enlace por WhatsApp.
 *
 * Un `git grep` no lo habría encontrado: no había nada roto que buscar, había
 * algo viejo que seguía compilando perfecto.
 *
 * Se corre con `node --test tests/unit` (sin dependencias).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const MARCA = readFileSync('src/data/marca.ts', 'utf8');
const FAVICON = readFileSync('public/favicon.svg', 'utf8');
const GEN = readFileSync('scripts/gen-assets.mjs', 'utf8');
const GLOBAL = readFileSync('src/styles/global.css', 'utf8');
const HEAD = readFileSync('src/components/seo/BaseHead.astro', 'utf8');

/** El `d` canónico del isotipo, leído de la fuente única. */
const ISOTIPO = MARCA.match(/d:\s*'(M0 0H54\.5[^']+)'/)?.[1];

test('el dibujo canónico del isotipo existe y es un solo path', () => {
  assert.ok(ISOTIPO, 'no se pudo leer ISOTIPO.d de src/data/marca.ts');
  /*
   * Cuatro subcaminos: dos cuerpos y dos contraformas. Si alguien los parte
   * en varios `<path>`, `fill-rule: nonzero` deja de poder restar y la B se
   * llena. `marca.spec.ts` lo comprueba dibujándolo; acá se comprueba la
   * forma del dato, que es lo que un optimizador de SVG tocaría primero.
   */
  assert.equal((ISOTIPO.match(/Z/g) ?? []).length, 4, 'el isotipo tiene que tener 4 subcaminos');
});

test('el favicon dibuja exactamente la misma B', () => {
  assert.ok(
    FAVICON.includes(ISOTIPO),
    'public/favicon.svg no usa el path de src/data/marca.ts. Es un archivo estático y no ' +
      'puede importar: si cambió el dibujo, hay que copiarlo a mano acá también.',
  );
  assert.match(
    FAVICON,
    /fill-rule="nonzero"/,
    'sin fill-rule nonzero las contraformas se rellenan y la B queda maciza',
  );
});

test('el generador de PNG no tiene el dibujo escrito adentro', () => {
  /*
   * Ésta es LA prueba. El generador tiene que importar el dibujo, no copiarlo:
   * una copia es exactamente lo que quedó viejo la vez pasada.
   */
  assert.ok(
    /from '\.\.\/src\/data\/marca\.ts'/.test(GEN),
    'scripts/gen-assets.mjs tiene que importar el dibujo de src/data/marca.ts',
  );
  assert.ok(
    !/d="M\d/.test(GEN),
    'hay un path escrito a mano en gen-assets.mjs: esa copia se va a quedar vieja',
  );
});

test('el generador no tiene colores de marca escritos a mano', () => {
  /*
   * Se miran las LÍNEAS DE CÓDIGO, no los comentarios.
   *
   * La primera versión de esta prueba falló por su propia documentación: el
   * comentario de cabecera de `gen-assets.mjs` nombra `#de4326` y `#0d0f12`
   * justamente para contar cuáles eran los colores que quedaron viejos. Esa
   * prosa es lo que evita que el defecto vuelva; prohibirla sería cambiar una
   * trampa por otra.
   */
  const codigo = GEN.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const hexes = [...codigo.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0]);
  assert.deepEqual(
    hexes,
    [],
    `gen-assets.mjs no puede traer hex sueltos (${hexes.join(', ')}): los colores salen de COLORES`,
  );
});

test('los colores de marca.ts son los que declara el @theme', () => {
  /*
   * `sharp` genera PNG fuera del navegador y no puede resolver una `var()`,
   * así que `marca.ts` guarda una copia literal de los hex. Una copia sin
   * guardián es una copia que se separa.
   */
  const pares = [
    ['brasa', '--color-marca'],
    ['tinta', '--color-tinta-950'],
    ['hueso', '--color-hueso-50'],
    ['gris', '--color-gris-400'],
  ];

  for (const [clave, token] of pares) {
    const enMarca = MARCA.match(new RegExp(`${clave}:\\s*'(#[0-9a-fA-F]{6})'`))?.[1];
    const enTema = GLOBAL.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6});`))?.[1];
    assert.ok(enMarca, `falta ${clave} en COLORES`);
    assert.ok(enTema, `falta ${token} en el @theme de global.css`);
    assert.equal(
      enMarca.toLowerCase(),
      enTema.toLowerCase(),
      `COLORES.${clave} dice ${enMarca} y ${token} dice ${enTema}`,
    );
  }
});

test('se declara un favicon en un formato que Google pueda usar', () => {
  /*
   * Google documenta los formatos que acepta para el icono del resultado de
   * búsqueda: BMP, GIF, ICO, PNG, JPEG, PPM y TIFF. **SVG no está.**
   *
   * El sitio declaraba SÓLO el SVG, así que el buscador no tenía ningún icono
   * válido y seguía mostrando el que tenía cacheado de la identidad anterior.
   * Se vio en el resultado real del sitio, no en una auditoría.
   */
  const iconos = [...HEAD.matchAll(/<link\s+rel="icon"[^>]*>/g)].map((m) => m[0]);
  assert.ok(iconos.length > 0, 'no hay ningún <link rel="icon">');

  const raster = iconos.filter((tag) => /\.(png|ico|gif|jpe?g|bmp|tiff?|ppm)"/i.test(tag));
  assert.ok(
    raster.length > 0,
    'sólo hay iconos SVG declarados, y Google no los usa: hace falta un PNG o un ICO',
  );
});

test('hay un favicon.ico servible en la raíz, y es un ICO de verdad', () => {
  /*
   * `/favicon.ico` no se declara en el `<head>` A PROPÓSITO: existe para los
   * clientes que NO leen el HTML y piden la raíz por convención. Declararlo
   * además sería ofrecerle a un navegador moderno un raster chico cuando ya
   * tiene el SVG y el PNG de 96.
   *
   * Por eso esta prueba no mira el `<head>`: mira el ARCHIVO. Un ICO roto no
   * da error en ningún lado —el servidor lo entrega igual y el cliente se
   * queda sin icono en silencio—, así que se verifica la estructura: la
   * cabecera, que cada entrada apunte a un PNG, y que el último byte
   * declarado sea el final del archivo. Esto último es lo que atrapa un
   * offset mal calculado, que es el error típico al escribir el contenedor.
   */
  const ico = readFileSync('public/favicon.ico');

  assert.equal(ico.readUInt16LE(0), 0, 'el campo reservado tiene que ser 0');
  assert.equal(ico.readUInt16LE(2), 1, 'el tipo tiene que ser 1 (icono), no 2 (cursor)');

  const cantidad = ico.readUInt16LE(4);
  assert.ok(cantidad >= 1, 'el ICO no declara ninguna imagen');

  const PNG = '89504e470d0a1a0a';
  let fin = 0;

  for (let i = 0; i < cantidad; i++) {
    const p = 6 + 16 * i;
    const largo = ico.readUInt32LE(p + 8);
    const offset = ico.readUInt32LE(p + 12);
    const lado = ico.readUInt8(p) === 0 ? 256 : ico.readUInt8(p);

    assert.equal(
      ico.subarray(offset, offset + 8).toString('hex'),
      PNG,
      `la entrada de ${lado}px no apunta a un PNG: el offset está mal`,
    );
    fin = Math.max(fin, offset + largo);
  }

  assert.equal(fin, ico.length, 'los offsets no cubren el archivo entero: hay bytes sueltos');
});
