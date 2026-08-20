/**
 * Guarda sobre la numeración de capítulos.
 *
 * El defecto que previene ya pasó una vez: los números estaban escritos a mano
 * en cada sección y Reseñas —que no se renderiza mientras no haya reseñas
 * reales— se llevaba el 05. La página publicada mostraba 04 y después 06.
 *
 * Se corre con `node --test tests/unit` (sin dependencias).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

function archivosFuente(dir = 'src', acc = []) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) archivosFuente(ruta, acc);
    else if (['.astro', '.ts'].includes(extname(nombre))) acc.push(ruta);
  }
  return acc;
}

test('ninguna sección escribe su número de capítulo a mano', () => {
  const culpables = archivosFuente()
    .filter((ruta) => /numero=["']\d/.test(readFileSync(ruta, 'utf8')))
    .map((ruta) => ruta.replace(/\\/g, '/'));

  assert.deepEqual(
    culpables,
    [],
    'El número tiene que salir de capitulo() en src/config/capitulos.ts.\n' +
      'Escrito a mano vuelve a saltarse cuando una sección deja de renderizarse.',
  );
});

test('la secuencia visible no tiene huecos', () => {
  const fuente = readFileSync('src/config/capitulos.ts', 'utf8');

  // El orden declarado, tal como lo lee el módulo.
  const bloque = fuente.slice(fuente.indexOf('const ORDEN'), fuente.indexOf('] as const'));
  const orden = [...bloque.matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  assert.ok(orden.length >= 7, 'No se pudo leer el orden de capítulos');

  // Reseñas es el único condicional, y hoy está vacío.
  const sinResenas = readFileSync('src/config/site.ts', 'utf8').includes(
    'export const testimonios: readonly Testimonio[] = []',
  );
  const visibles = orden.filter((c) => c !== 'resenas' || !sinResenas);

  const numeros = visibles.map((_, i) => String(i + 1).padStart(2, '0'));
  numeros.forEach((n, i) => {
    if (i === 0) return;
    assert.equal(
      Number(n) - Number(numeros[i - 1]),
      1,
      `Hueco en la numeración entre ${numeros[i - 1]} y ${n}`,
    );
  });
});
