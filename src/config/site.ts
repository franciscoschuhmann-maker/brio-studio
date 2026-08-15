/**
 * Configuración comercial centralizada.
 *
 * REGLA: ningún componente debe hardcodear precios, teléfonos, mails, URLs ni
 * IDs de medición. Todo sale de acá. Si un dato todavía no está definido, se
 * marca en `PENDIENTES` y se usa un placeholder evidente.
 *
 * Los pendientes también están listados en `docs/PROJECT_STATE.md`.
 */

/** Datos que el cliente todavía no definió. Revisar antes de publicar. */
export const PENDIENTES = [
  'contact.whatsapp — número real de WhatsApp',
  'legal.razonSocial / legal.cuit — datos fiscales',
  'persona.nombre / persona.rol — quién responde las consultas; sin esto el bloque de presencia humana no se muestra',
] as const;

/**
 * Cosas que NO están pendientes: se decidieron así.
 *
 * Van escritas porque un `null` sin explicación se lee como un olvido, y la
 * próxima sesión lo "arregla". Estas dos ausencias son deliberadas.
 *
 * - Instagram: el estudio no abre cuenta en esta etapa. El enlace del pie y el
 *   `sameAs` del JSON-LD no se renderizan.
 * - Google Tag Manager: no se activa medición al lanzar. Sin ID no se inyecta
 *   ningún script y la política de privacidad declara que no hay cookies de
 *   análisis. Las dos cosas están atadas al mismo dato.
 */
export const DECIDIDO_SIN_USAR = [
  'contact.instagram — sin cuenta por ahora, por decisión',
  'analytics.gtmId — sin medición al lanzar, por decisión',
] as const;

export const site = {
  name: 'Brio Studio',
  /** Para la marca en la navegación: "BRIO" solo, sin "STUDIO". */
  shortName: 'Brio',
  /** Dominio real. Se usa para canonical, OG y sitemap. */
  url: 'https://briostudio.com.ar',
  locale: 'es-AR',
  lang: 'es',
  country: 'AR',
  timezone: 'America/Argentina/Buenos_Aires',
  description:
    'Diseñamos sitios web para empresas, negocios, profesionales y marcas personales que necesitan ser encontrados, entendidos y elegidos.',
  tagline: 'Sitios web que muestran tu trabajo y traen consultas.',
} as const;

export const contact = {
  /** PENDIENTE: número real, formato internacional sin signos. */
  whatsapp: '5490000000000',
  /** Casilla que recibe las consultas del formulario y las respuestas. */
  email: 'briostudiocontacto@gmail.com',
  /**
   * `null` a propósito: el estudio no abre Instagram en esta etapa. Ver
   * `DECIDIDO_SIN_USAR`. Mientras sea `null`, el pie no muestra el enlace y el
   * JSON-LD no declara `sameAs`. Un placeholder acá publicaba un enlace a una
   * cuenta que no es nuestra, que es peor que no tener enlace.
   */
  instagram: null as string | null,
  instagramUrl: null as string | null,
  /** Horario declarado de respuesta, no una promesa de SLA. */
  responseWindow: 'Respondemos de lunes a viernes, de 9 a 19 h.',
} as const;

/**
 * Quién está detrás del estudio.
 *
 * Era la señal de confianza que faltaba: para un servicio de este precio, no
 * saber quién va a leer tu consulta pesa.
 *
 * `nombre` en `null` significa "todavía no hay dato real", y entonces el bloque
 * **no se renderiza**. No hay placeholder que se pueda escapar a producción, y
 * tampoco hay que inventar una biografía para que el sitio se vea completo.
 * Cuando el dato exista, se completa acá y aparece solo.
 */
export const persona = {
  /** PENDIENTE: nombre que se quiere mostrar. Con esto alcanza para activarlo. */
  nombre: null as string | null,
  /** Cómo describirse en dos o tres palabras: "diseño y desarrollo", por ejemplo. */
  rol: null as string | null,
} as const;

export const legal = {
  /** PENDIENTE: razón social. */
  razonSocial: 'Brio Studio',
  /** PENDIENTE: CUIT. */
  cuit: '00-00000000-0',
  jurisdiccion: 'Ciudad Autónoma de Buenos Aires, Argentina',
  /**
   * Fecha de la última versión de la política y los términos. La muestran las
   * dos páginas legales.
   *
   * Se mueve CADA VEZ que cambia lo que esos textos dicen. El 15/08 se sumó la
   * declaración de Resend y la transferencia internacional: dejar la fecha
   * anterior habría mostrado condiciones nuevas con sello de viejas, y lo que
   * se está pidiendo ahí es un consentimiento.
   */
  vigenciaDesde: '2026-08-15',
} as const;

export const analytics = {
  /**
   * `null` por decisión: no se activa medición al lanzar. Ver
   * `DECIDIDO_SIN_USAR`.
   *
   * Mientras sea `null`, NO se inyecta ningún script de tracking, y la política
   * de privacidad declara que el sitio no instala cookies de análisis. Las dos
   * cosas leen este mismo dato, así que el día que se cargue un contenedor real
   * (formato GTM-XXXXXXX) la política se actualiza sola.
   */
  gtmId: null as string | null,
  /** Nombres de eventos que el dataLayer va a emitir cuando GTM esté activo. */
  events: {
    formSubmit: 'lead_form_submit',
    whatsappClick: 'lead_whatsapp_click',
    demoView: 'demo_view',
    pricingView: 'pricing_view',
  },
  /** Parámetros que se preservan entre páginas y se adjuntan al lead. */
  utmParams: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'],
} as const;

export const forms = {
  /**
   * Función de Cloudflare Pages incluida en este mismo proyecto
   * (`functions/api/consulta.ts`). No es configurable ni opcional: el
   * formulario tiene que tener a dónde postear siempre.
   *
   * A DÓNDE reenvía la consulta sí se configura, pero por variables de entorno
   * del proyecto de Pages, no acá: un secreto nunca va en el repositorio.
   * Están documentadas en `docs/DEPLOY.md`.
   */
  endpoint: '/api/consulta',
  thanksPath: '/gracias',
} as const;

export const currency = {
  code: 'ARS',
  symbol: '$',
  /** Formateador único: nadie debe armar precios a mano. */
  format(amount: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(amount);
  },
} as const;

export type ServiceId = 'empresa' | 'personal';

export interface Service {
  id: ServiceId;
  name: string;
  /** El resultado que obtiene, en una línea. Es el titular de la propuesta. */
  purpose: string;
  /** Para quién es, en una sola línea corta. */
  audience: string;
  /**
   * TRES beneficios como máximo. La versión anterior listaba cinco o seis
   * componentes técnicos ("estructura preparada para campañas") y eso no es
   * lo que se compra.
   */
  benefits: readonly string[];
  /** Descripción larga. Uso interno y schema; no se muestra en la home. */
  description: string;
  priceFrom: number;
  priceNote: string;
  /**
   * Lo que entra en el precio, en cuatro entradas cortas.
   *
   * Se muestra como una línea corrida, no como una lista con tildes: la idea
   * es que se perciba simple y completo, no que parezca una tabla de
   * comparación de planes.
   */
  incluye: readonly string[];
  /** A quién le sirve, desglosado. Uso interno y schema. */
  para: string[];
  includes: string[];
  cta: string;
  formChoice: string;
}

export const services: readonly Service[] = [
  {
    id: 'empresa',
    name: 'Web para empresas y negocios',
    purpose: 'Que quien te compara entienda tu propuesta y te deje una consulta.',
    audience: 'Empresas, pymes, comercios, estudios y servicios profesionales.',
    benefits: [
      'Tu propuesta explicada en una sola pantalla, sin jerga',
      'Un camino claro desde la visita hasta la consulta',
      'Lista para recibir tráfico de campañas',
    ],
    description:
      'Para empresas, pymes, comercios, estudios profesionales y equipos que necesitan presentar su propuesta con claridad.',
    priceFrom: 100000,
    priceNote:
      'Precio de lanzamiento. El número final depende del alcance y la cantidad de secciones.',
    incluye: [
      'Diseño y desarrollo',
      'Adaptada a celular',
      'Publicada y con hosting',
      'Dominio conectado',
    ],
    para: ['Empresas y pymes', 'Comercios y negocios', 'Estudios profesionales'],
    includes: [
      'Presentación y diferenciales',
      'Servicios y casos o portfolio',
      'Equipo, ubicación y horarios cuando corresponde',
      'Formulario y vías de contacto',
      'Estructura preparada para campañas',
    ],
    cta: 'Cotizar una web para mi empresa',
    formChoice: 'Web para mi empresa o negocio',
  },
  {
    id: 'personal',
    name: 'Web para personas y marcas personales',
    purpose: 'Un lugar propio donde tu obra y tu trayectoria se entiendan de una.',
    audience: 'Profesionales, autores, artistas, creadores, docentes y conferencistas.',
    benefits: [
      'Tu trabajo ordenado en un lugar que controlás vos',
      'Trayectoria y novedades listas para prensa y eventos',
      'Contacto directo, sin depender de una red social',
    ],
    description:
      'Para profesionales independientes, autores, artistas, creadores y personas que trabajan con su nombre.',
    priceFrom: 80000,
    priceNote:
      'Precio de lanzamiento. El número final depende del alcance y la cantidad de secciones.',
    incluye: [
      'Diseño y desarrollo',
      'Adaptada a celular',
      'Publicada y con hosting',
      'Dominio conectado',
    ],
    para: ['Profesionales independientes', 'Autores y artistas', 'Creadores y marcas personales'],
    includes: [
      'Biografía y propuesta profesional',
      'Obras, proyectos o portfolio',
      'Trayectoria, prensa y eventos',
      'Enlaces y redes relevantes',
      'Formulario y vías de contacto',
    ],
    cta: 'Cotizar mi web personal',
    formChoice: 'Web personal o marca personal',
  },
] as const;

export const nav = {
  primary: [
    { label: 'Soluciones', href: '/#soluciones' },
    { label: 'Ejemplos', href: '/#portfolio' },
    { label: 'Precios', href: '/#precios' },
    { label: 'Preguntas', href: '/#faq' },
  ],
  cta: { label: 'Solicitar cotización', href: '/#contacto' },
  footer: [
    { label: 'Privacidad', href: '/privacidad' },
    { label: 'Términos y condiciones', href: '/terminos' },
  ],
} as const;

/**
 * Rutas de segmentación previstas para después del MVP.
 * No se construyen todavía; están acá para que la arquitectura las contemple.
 */
export const segmentRoutesPlanned = [
  '/webs-para-negocios',
  '/webs-para-profesionales',
  '/webs-para-escritores',
  '/webs-para-marcas-personales',
  '/landing-pages',
  '/landing-para-google-ads',
] as const;
