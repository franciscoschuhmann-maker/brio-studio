import { testimonios } from './site';

/**
 * La numeración de los capítulos de la home.
 *
 * ── El defecto que corrige ───────────────────────────────────────────────
 *
 * Los números estaban escritos a mano en cada sección: Portfolio traía "03",
 * Proceso "04", Reseñas "05", Preguntas "06". Pero Reseñas NO se renderiza
 * —`testimonios` está vacío a propósito hasta tener reseñas reales con
 * permiso—, así que en la página publicada se leía 04 y después 06.
 *
 * Un número ordinal es una afirmación: dice "esto es el cuarto de una serie".
 * Cuando la serie tiene un agujero, el lector no piensa "faltará una sección
 * oculta", piensa que la página está rota. Y tenía razón: la numeración
 * afirmaba algo falso.
 *
 * Acá los números se DERIVAN del orden real y de qué se muestra, así que la
 * secuencia visible no puede tener huecos. Cuando existan reseñas, Reseñas
 * toma su número y las tres secciones que le siguen corren una posición solas.
 * Ése es el comportamiento correcto: el número describe la página, no al revés.
 */
const ORDEN = [
  'hero',
  'quienes',
  'portfolio',
  'proceso',
  'resenas',
  'preguntas',
  'precios',
  'contacto',
] as const;

export type Capitulo = (typeof ORDEN)[number];

/** Reseñas es el único capítulo condicional: existe sólo si hay reseñas. */
function seMuestra(c: Capitulo): boolean {
  return c !== 'resenas' || testimonios.length > 0;
}

const NUMEROS: Record<Capitulo, string> = (() => {
  const mapa = {} as Record<Capitulo, string>;
  let n = 0;
  for (const c of ORDEN) {
    if (seMuestra(c)) mapa[c] = String(++n).padStart(2, '0');
  }
  return mapa;
})();

/**
 * El número de un capítulo, con cero adelante.
 *
 * El hero cuenta en la serie aunque no muestre su número: es el capítulo 01 y
 * lo que le sigue tiene que ser 02, no 01 otra vez.
 */
export function capitulo(c: Capitulo): string {
  return NUMEROS[c];
}

/** Para las pruebas: la secuencia tal como se ve en la página publicada. */
export function secuenciaVisible(): readonly string[] {
  return ORDEN.filter(seMuestra).map((c) => NUMEROS[c]);
}
