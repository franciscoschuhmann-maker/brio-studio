/**
 * Copy estructurado de la home.
 *
 * Está separado de los componentes para que se pueda revisar el mensaje
 * completo de un vistazo, sin leer JSX. Reglas de redacción aplicadas:
 * - Nada de "llevamos tu negocio al próximo nivel" ni frases equivalentes.
 * - Ningún número inventado: no hay clientes, años, premios ni conversiones.
 * - Se habla del problema del lector, no de lo apasionados que somos.
 */

export interface Problem {
  title: string;
  body: string;
}

/** Resultados concretos, sin promesas de métricas. */
export const problems: readonly Problem[] = [
  {
    title: 'Te encuentran',
    body: 'Una presencia propia, rápida y preparada para buscadores hace que tu nombre y tu propuesta tengan un lugar claro al que llegar.',
  },
  {
    title: 'Te entienden',
    body: 'Ordenamos el mensaje para que se entienda qué hacés, para quién y por qué vale la pena contactarte.',
  },
  {
    title: 'Te contactan',
    body: 'Cada sección conduce a una acción concreta: consultar, pedir una propuesta, reservar o conocer mejor tu trabajo.',
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
}

export const processSteps: readonly ProcessStep[] = [
  {
    step: '01',
    title: 'Entendemos tu caso',
    body: 'Nos contás qué hacés, a quién necesitás llegar y qué debería pasar en la página.',
  },
  {
    step: '02',
    title: 'Diseñamos y construimos',
    body: 'Definimos el mensaje, la estructura y la interfaz. Después desarrollamos y probamos la versión final.',
  },
  {
    step: '03',
    title: 'Publicamos y acompañamos',
    body: 'Dejamos el sitio online, conectado y listo para recibir visitas y consultas.',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const faqs: readonly FaqItem[] = [
  {
    q: '¿Qué tipo de web necesito?',
    a: 'Si representás a una empresa o negocio, conviene ordenar la propuesta comercial, los servicios y las consultas. Si trabajás con tu nombre, la prioridad suele ser tu trayectoria, obra o portfolio. Si todavía no lo sabés, te orientamos.',
  },
  {
    q: '¿Trabajan con cualquier rubro?',
    a: 'Sí. El método se mantiene, pero la estructura, el tono y la dirección visual cambian según el caso. Los ejemplos muestran cuatro maneras distintas de resolverlo.',
  },
  {
    q: '¿Necesito tener el contenido listo?',
    a: 'No hace falta que esté terminado. Necesitamos la materia prima: qué ofrecés, a quién, y fotos o referencias si existen. Nosotros ayudamos a ordenar y redactar.',
  },
  {
    q: '¿Cuánto tarda?',
    a: 'El plazo depende del alcance y del contenido disponible. Queda definido en la propuesta antes de empezar.',
  },
  {
    q: '¿Puedo actualizarla yo después?',
    a: 'Sí, en las secciones que definamos como editables. En la entrega te explicamos cómo hacerlo. Si preferís no tocar nada, también podemos encargarnos nosotros.',
  },
];
