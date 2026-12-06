/**
 * Copy estructurado de la home.
 *
 * Está separado de los componentes para que se pueda revisar el mensaje
 * completo de un vistazo, sin leer JSX. Reglas de redacción aplicadas:
 * - Nada de "llevamos tu negocio al próximo nivel" ni frases equivalentes.
 * - Ningún número inventado: no hay clientes, años, premios ni conversiones.
 * - Ningún plazo ni garantía que no podamos sostener.
 * - Se habla del problema del lector, no de lo apasionados que somos.
 */

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
}

/** Tres pasos, una oración por paso. Va como franja compacta, no como sección. */
export const processSteps: readonly ProcessStep[] = [
  {
    step: '01',
    title: 'Nos contás tu idea',
    body: 'Qué hacés, a quién querés llegar y qué necesitás que pase en la página.',
  },
  {
    step: '02',
    title: 'Definimos la propuesta',
    body: 'Alcance, secciones y precio cerrado por escrito antes de empezar.',
  },
  {
    step: '03',
    title: 'Diseñamos y publicamos',
    body: 'Construimos el sitio, lo probamos y lo dejamos online listo para recibir consultas.',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

/** Sólo preguntas que ayudan a decidir. Respuestas breves y concretas. */
export const faqs: readonly FaqItem[] = [
  {
    // OJO: no repetir los importes acá. Viven en `services[].priceFrom` y se
    // muestran una sola vez, dentro de los paquetes. Duplicarlos garantiza que
    // algún día uno de los dos lugares quede desactualizado.
    q: '¿Cuánto cuesta?',
    a: 'Cada paquete muestra su precio de partida más arriba. Son valores orientativos: el número final sale de la propuesta, según el alcance y la cantidad de secciones.',
  },
  {
    q: '¿Cuánto demora?',
    a: 'Depende del alcance y de qué tan listo esté el contenido. El plazo queda definido por escrito en la propuesta, antes de empezar.',
  },
  {
    q: '¿Qué tengo que aportar?',
    a: 'Qué ofrecés, a quién le hablás y las fotos o materiales que ya tengas. No hace falta que el texto esté escrito: ayudamos a ordenarlo y redactarlo.',
  },
  {
    q: '¿Qué pasa después de publicar?',
    a: 'Te entregamos el sitio online y te explicamos cómo actualizar las secciones editables. Si preferís no tocar nada, podemos encargarnos nosotros.',
  },
  {
    /*
     * La pregunta del dominio.
     *
     * Es la que más vuelve y la que peor se contesta por omisión: el hosting
     * está incluido y el dominio no, y esa distinción se perdía entre una
     * línea del paquete y un párrafo de los términos.
     *
     * Entra acá y no en un componente porque desde esta lista la lee la
     * sección de preguntas, el `FAQPage` del JSON-LD y `llms.txt`. Escrita en
     * el markup habría quedado fuera de los dos últimos, que son justamente
     * los que leen los buscadores y los modelos.
     */
    q: '¿El dominio está incluido?',
    a: 'El hosting sí. El dominio se registra a tu nombre, así es tuyo de verdad, y su costo corre por tu cuenta. Si no tenés uno, te guiamos para elegirlo y registrarlo.',
  },
];
