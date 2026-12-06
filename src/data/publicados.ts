/**
 * Los trabajos PUBLICADOS: sitios reales, de clientes reales, en producción.
 *
 * ── Por qué es un archivo aparte de `worlds.ts` ──────────────────────────
 *
 * Son dos cosas distintas y el sitio no puede confundirlas ni por accidente.
 *
 * `worlds.ts` son los cuatro mundos conceptuales: marcas inventadas por el
 * estudio para demostrar alcance, y cada uno lleva el rótulo "Proyecto
 * conceptual" obligatorio, con pruebas que fallan si falta.
 *
 * Esto es lo contrario: marcas que existen, personas con nombre y apellido y
 * sitios que se pueden abrir ahora mismo. Ponerles "Proyecto conceptual"
 * sería tan falso como ponerle "cliente real" a Filo Barbería. Si los dos
 * vivieran en el mismo array, el rótulo saldría de una bandera booleana y un
 * `if` mal puesto bastaría para publicar una mentira en cualquiera de las dos
 * direcciones. Separados, eso no se puede escribir.
 *
 * ── La regla de honestidad, acá ──────────────────────────────────────────
 *
 * `solucion` describe lo que el sitio HACE y se puede verificar abriéndolo.
 * No hay métricas, no hay testimonios, no hay "aumentamos las ventas un X %":
 * nada de eso se midió y por lo tanto no se dice. La prueba que recorre la
 * home buscando afirmaciones inventadas sigue valiendo igual acá.
 *
 * ── Las capturas ─────────────────────────────────────────────────────────
 *
 * `public/portfolio/{id}-{400,720,1440}.webp`, las genera
 * `scripts/capture-publicados.mjs` desde la URL de acá. Son sitios ajenos al
 * repositorio: cambian sin avisar, así que la captura envejece sola y hay que
 * regenerarla cada tanto.
 */

export interface Publicado {
  /** Prefijo de los archivos en `public/portfolio/`. */
  id: string;
  /** Cómo se llama el sitio o la persona. Tal cual figura en el propio sitio. */
  brand: string;
  /** Qué es, en lenguaje de quien contrata. */
  kind: string;
  /** La URL, con protocolo: el enlace sale de acá y la captura también. */
  url: string;
  /** El dominio como se muestra en la tarjeta, sin protocolo ni `www.`. */
  host: string;
  /**
   * Qué necesitaba resolver el sitio.
   *
   * Es la situación que el sitio atiende, no una cita del cliente ni un
   * resultado medido. Si algún día hay números, serán números medidos.
   */
  problema: string;
  /** Qué se hizo, verificable abriendo el sitio. */
  solucion: string;
}

export const publicados: readonly Publicado[] = [
  {
    id: 'paula-alaimo',
    brand: 'Paula Alaimo',
    kind: 'Escritora y locutora nacional',
    url: 'https://paulaalaimo.com.ar/',
    host: 'paulaalaimo.com.ar',
    problema:
      'Cuatro novelas repartidas entre dos editoriales, entrevistas en medios y propuestas de encuentros para clubes de lectura y bibliotecas, sin una sola dirección propia donde un lector, un periodista o un espacio cultural encontrara todo junto.',
    solucion:
      'La novedad editorial abre la página y el resto de la obra aparece ordenada por año, con su editorial. Abajo, la prensa reciente y un pedido de encuentros que funciona como formulario de contacto para bibliotecas y clubes de lectura.',
  },
  {
    id: 'claroscuras',
    brand: 'Claroscuras',
    kind: 'Escritor · catálogo de obra',
    url: 'https://www.claroscuras.com/',
    host: 'claroscuras.com',
    problema:
      'Siete novelas de un mismo autor, cada una con su propia historia, sin un lugar donde se leyeran como una obra y no como siete títulos sueltos en las fichas de una tienda.',
    solucion:
      'Las siete numeradas en un índice, cada una con su sinopsis completa, bajo una portada que da el tono del conjunto antes de nombrar un solo libro. Después, quién escribe y cómo contactarlo.',
  },
] as const;
