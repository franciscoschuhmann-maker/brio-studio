/**
 * Los cuatro "mundos" que demuestran el alcance del estudio.
 *
 * Cada mundo tiene su propia dirección de arte. Esto NO es un tema de color:
 * cambian tipografía, densidad, radios, composición y ritmo. La regla que
 * ordena todo el proyecto es "servicio general, diseño específico", y este
 * archivo es donde esa regla se vuelve concreta.
 *
 * Todas las marcas son ficticias y están rotuladas como proyecto conceptual.
 */

export type WorldId = 'barberia' | 'cafeteria' | 'escritor' | 'empresa';

export interface World {
  id: WorldId;
  /** Etiqueta corta para las pestañas del hero. */
  tab: string;
  /** Nombre ficticio del proyecto conceptual. */
  brand: string;
  /** Qué rubro representa, en lenguaje del cliente. */
  kind: string;
  /** Objetivo comercial real de ese tipo de página. */
  goal: string;
  /**
   * Qué problema del cliente resuelve la página, en su idioma.
   *
   * Es lo que se muestra en la home. `rationale` y `contrasts` hablan de
   * decisiones de diseño ("curvas de 24px", "retícula de 12 columnas") y eso
   * le sirve al estudio, no a quien está evaluando contratarnos.
   */
  solves: string;
  /**
   * Frase comercial de una línea para la home. Reemplaza el par
   * `Objetivo` + `Qué resuelve`, que obligaba a leer dos etiquetas por caso.
   */
  headline: string;
  /**
   * Cómo se resolvió, en el idioma de quien contrata.
   *
   * NO es `rationale`. `rationale` habla de retículas, columnas y medidas de
   * lectura: eso le sirve al estudio y no a un dueño de pyme evaluando si nos
   * contrata. Hay una prueba que recorre el portfolio buscando esa jerga y
   * falla si aparece, y con razón: el público de esta página no es de diseño.
   */
  solucion: string;
  /** Qué decisión de diseño se tomó y por qué. Uso interno y demos. */
  rationale: string;
  /** Las 3 diferencias estructurales frente a los otros mundos. Uso interno. */
  contrasts: readonly string[];
  /**
   * Dominio ficticio para la barra de las maquetas de navegador.
   *
   * Vive acá y no en el componente porque estaba escrito a mano en el hero y en
   * el portfolio: al cambiar qué demo protagoniza el hero, la barra seguía
   * diciendo el dominio de la anterior. Va en `.example`, que la RFC 2606
   * reserva justamente para ejemplos y no se puede registrar.
   */
  demoDomain: `${string}.example`;
  demoPath: `/demos/${WorldId}`;
}

export const worlds: readonly World[] = [
  {
    id: 'barberia',
    tab: 'Negocio local',
    brand: 'Filo Barbería',
    kind: 'Barbería de barrio',
    goal: 'Que reserven un turno sin tener que escribir para preguntar el precio.',
    solves: 'Precios y turnos visibles para reducir preguntas y facilitar reservas.',
    headline: 'Turnos y precios visibles para convertir visitas en reservas.',
    solucion:
      'Pusimos la lista de servicios con su precio y el botón de turno en la primera pantalla, antes que cualquier otra cosa. Quien entra sabe cuánto sale y reserva sin tener que escribir para preguntar.',
    rationale:
      'Todo lo que decide una reserva va arriba: servicios con precio, horarios y el botón de turno. Tipografía condensada, esquinas rectas y mucha densidad, porque el rubro se comunica con precisión y no con suavidad.',
    contrasts: [
      'Precios visibles en la primera pantalla',
      'Esquinas rectas y retícula compacta',
      'Display condensado en mayúsculas',
    ],
    demoDomain: 'filo-barberia.example',
    demoPath: '/demos/barberia',
  },
  {
    id: 'cafeteria',
    tab: 'Gastronomía',
    brand: 'Mora Café',
    kind: 'Cafetería de especialidad',
    goal: 'Que se den una idea del lugar y vengan, o pidan para llevar.',
    solves: 'Carta, ubicación y pedidos accesibles sin obligar al cliente a buscar.',
    headline: 'Una experiencia cálida que lleva de la carta al local.',
    solucion:
      'Le dimos el espacio a las fotos del lugar y a lo que se sirve, que es lo que decide si alguien se acerca. La carta se lee como una carta y no como una lista de precios.',
    rationale:
      'Acá manda el ambiente. Espacios amplios, curvas generosas y una serif cálida en los textos de producto. El menú se lee como una carta, no como una tabla de precios.',
    contrasts: [
      'Espaciado amplio y curvas de 24px',
      'Serif cálida para el producto',
      'El menú antes que los servicios',
    ],
    demoDomain: 'mora-cafe.example',
    demoPath: '/demos/cafeteria',
  },
  {
    id: 'escritor',
    tab: 'Autor / marca personal',
    brand: 'Elena Vidal',
    kind: 'Escritora',
    goal: 'Que conozcan la obra, la lean y se anoten al newsletter.',
    solves: 'Obra, trayectoria y novedades ordenadas para lectores, prensa y eventos.',
    headline: 'Una identidad editorial que convierte obra y trayectoria en comunidad.',
    solucion:
      'Arranca con un fragmento real de su obra y no con una biografía. Primero se lee cómo escribe; recién después aparece dónde conseguir el libro y cómo seguirla.',
    rationale:
      'Una web de autora no es una web de empresa recoloreada. Columna única, medida de lectura corta, serif editorial y un fragmento real de la obra como protagonista. La venta del libro va después de la voz, nunca antes.',
    contrasts: [
      'Columna única con medida de lectura',
      'Serif editorial en todo el cuerpo',
      'Fragmento de obra como protagonista',
    ],
    demoDomain: 'elenavidal.example',
    demoPath: '/demos/escritor',
  },
  {
    id: 'empresa',
    tab: 'Empresa / profesional',
    brand: 'Nodal Ingeniería',
    kind: 'Estudio de ingeniería',
    goal: 'Que una empresa que compara proveedores nos deje una consulta.',
    solves: 'Servicios técnicos explicados con claridad para generar solicitudes de propuesta.',
    headline: 'Claridad técnica para generar solicitudes de propuesta.',
    solucion:
      'Ordenamos servicios, proceso y contacto en el orden en que los busca alguien que está pidiendo presupuestos a varios proveedores. Nada de sorpresas: acá la confianza se gana siendo claro.',
    rationale:
      'Confianza se construye con claridad: retícula estricta, jerarquía predecible, servicios y proceso explicados sin adornos. Nada de sorpresas visuales en un rubro donde la sorpresa es un riesgo.',
    contrasts: [
      'Retícula estricta de 12 columnas',
      'Proceso y alcance por delante',
      'Sans neutra, cero decoración',
    ],
    demoDomain: 'nodal-ingenieria.example',
    demoPath: '/demos/empresa',
  },
] as const;

export function getWorld(id: WorldId): World {
  const found = worlds.find((world) => world.id === id);
  if (!found) throw new Error(`Mundo desconocido: ${id}`);
  return found;
}
