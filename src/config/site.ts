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
  'site.name — nombre comercial definitivo del estudio',
  'site.url — dominio real (hoy: placeholder)',
  'contact.whatsapp — número real de WhatsApp',
  'contact.email — casilla real',
  'contact.instagram — usuario real',
  'legal.razonSocial / legal.cuit — datos fiscales',
  'analytics.gtmId — contenedor de Google Tag Manager',
  'forms.endpoint — endpoint del formulario (si se decide backend)',
] as const;

export const site = {
  /** PENDIENTE: nombre comercial definitivo. */
  name: 'Estudio Web',
  shortName: 'Estudio Web',
  /** PENDIENTE: dominio real. Se usa para canonical, OG y sitemap. */
  url: 'https://estudioweb.example',
  locale: 'es-AR',
  lang: 'es',
  country: 'AR',
  timezone: 'America/Argentina/Buenos_Aires',
  description:
    'Diseñamos webs y landing pages para negocios, profesionales, autores, creadores, marcas personales y proyectos de cualquier rubro.',
  tagline: 'Una web que haga justicia a lo que ofrecés.',
} as const;

export const contact = {
  /** PENDIENTE: número real, formato internacional sin signos. */
  whatsapp: '5490000000000',
  /** PENDIENTE: casilla real. */
  email: 'hola@estudioweb.example',
  /** PENDIENTE: usuario real. */
  instagram: 'estudioweb',
  instagramUrl: 'https://instagram.com/estudioweb',
  /** Horario declarado de respuesta, no una promesa de SLA. */
  responseWindow: 'Respondemos de lunes a viernes, de 9 a 19 h.',
} as const;

export const legal = {
  /** PENDIENTE: razón social. */
  razonSocial: 'Estudio Web',
  /** PENDIENTE: CUIT. */
  cuit: '00-00000000-0',
  jurisdiccion: 'Ciudad Autónoma de Buenos Aires, Argentina',
  vigenciaDesde: '2026-08-13',
} as const;

export const analytics = {
  /**
   * PENDIENTE: contenedor real (formato GTM-XXXXXXX).
   * Mientras sea `null`, NO se inyecta ningún script de tracking. Esto es
   * deliberado: sin ID real, cargar GTM sólo agrega peso y riesgo legal.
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
   * PENDIENTE: endpoint HTTPS que reciba el POST del formulario.
   * Mientras sea `null`, el formulario valida y deriva a WhatsApp con el
   * mensaje ya armado. No se guarda nada del lado del cliente.
   */
  endpoint: null as string | null,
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

export type ServiceId = 'presencia' | 'conversion';

export interface Service {
  id: ServiceId;
  name: string;
  /** Para qué sirve, en una línea. */
  purpose: string;
  /** Descripción larga, orientada al objetivo y no al rubro. */
  description: string;
  priceFrom: number;
  priceNote: string;
  /** A quién le sirve. Deliberadamente transversal. */
  para: string[];
  includes: string[];
  timeline: string;
  cta: string;
}

export const services: readonly Service[] = [
  {
    id: 'presencia',
    name: 'Web Presencia',
    purpose: 'Presentar una actividad, identidad, trayectoria, negocio o proyecto.',
    description:
      'Es la web que ordena todo lo que hacés en un solo lugar y lo muestra bien. Sirve para que alguien que te busca entienda quién sos, qué ofrecés y cómo contactarte, sin depender de que tu Instagram esté al día.',
    priceFrom: 250000,
    priceNote:
      'Precio orientativo. El número final depende del alcance y la cantidad de secciones.',
    para: [
      'Comercios y negocios locales',
      'Profesionales y estudios',
      'Empresas',
      'Autores y artistas',
      'Creadores y marcas personales',
      'Proyectos culturales',
    ],
    includes: [
      'Diseño propio, no una plantilla recoloreada',
      'Estructura pensada para tu actividad',
      'Secciones de presentación, servicios u obra',
      'Galería o portfolio',
      'Ubicación, horarios y mapa cuando corresponde',
      'WhatsApp y formulario de contacto',
      'Enlaces a redes y newsletter',
      'Preguntas frecuentes',
      'SEO técnico y metadatos',
      'Optimización de velocidad e imágenes',
      'Accesibilidad y navegación por teclado',
      'Carga rápida en celular',
    ],
    timeline: 'Entre 2 y 3 semanas desde que tenemos el contenido.',
    cta: 'Quiero mi Web Presencia',
  },
  {
    id: 'conversion',
    name: 'Landing de Conversión',
    purpose: 'Concentrar la atención en una sola acción concreta.',
    description:
      'Es una página con un solo objetivo: que la persona haga algo. Reservar, escribir, anotarse, comprar, descargar. Todo lo que no empuje a esa acción, se saca. Es la pieza que se pone abajo de una campaña.',
    priceFrom: 350000,
    priceNote:
      'Precio orientativo. Incluye una variante de contenido; más variantes se cotizan aparte.',
    para: [
      'Campañas de Google Ads',
      'Lanzamientos de libros o discos',
      'Inscripción a cursos y eventos',
      'Preventas y promociones',
      'Captación de consultas',
      'Descarga de recursos',
    ],
    includes: [
      'Una sola acción principal, sin ruido',
      'Propuesta, beneficios y objeciones trabajadas',
      'Copy orientado a conversión',
      'Formulario y WhatsApp',
      'Página de agradecimiento',
      'Estructura lista para Google Tag Manager',
      'Eventos de conversión definidos',
      'UTMs preservadas de punta a punta',
      'Preparada para Google Ads',
      'Optimización agresiva de velocidad',
      'Accesibilidad y contraste verificados',
      'Medición de formulario y de WhatsApp',
    ],
    timeline: 'Entre 1 y 2 semanas desde que tenemos el contenido.',
    cta: 'Quiero mi Landing',
  },
] as const;

export const nav = {
  primary: [
    { label: 'Servicios', href: '/#servicios' },
    { label: 'Ejemplos', href: '/#portfolio' },
    { label: 'Proceso', href: '/#proceso' },
    { label: 'Precios', href: '/#precios' },
    { label: 'Preguntas', href: '/#faq' },
  ],
  cta: { label: 'Quiero mi página', href: '/#contacto' },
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
