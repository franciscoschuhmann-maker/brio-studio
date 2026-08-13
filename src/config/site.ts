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
    'Diseñamos sitios web para empresas, negocios, profesionales y marcas personales que necesitan ser encontrados, entendidos y elegidos.',
  tagline: 'Que te encuentren. Que te entiendan. Que te elijan.',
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

export type ServiceId = 'empresa' | 'personal';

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
  cta: string;
  formChoice: string;
}

export const services: readonly Service[] = [
  {
    id: 'empresa',
    name: 'Web para empresas y negocios',
    purpose: 'Una web clara para explicar qué hacés y convertir visitas en consultas.',
    description:
      'Para empresas, pymes, comercios, estudios profesionales y equipos que necesitan presentar su propuesta con claridad.',
    priceFrom: 350000,
    priceNote:
      'Precio orientativo. El número final depende del alcance y la cantidad de secciones.',
    para: ['Empresas y pymes', 'Comercios y negocios', 'Estudios profesionales'],
    includes: [
      'Presentación y diferenciales',
      'Servicios y casos o portfolio',
      'Equipo, ubicación y horarios cuando corresponde',
      'Formulario y vías de contacto',
      'Estructura preparada para campañas',
    ],
    cta: 'Quiero una web para mi negocio',
    formChoice: 'Web para mi empresa o negocio',
  },
  {
    id: 'personal',
    name: 'Web para personas y marcas personales',
    purpose: 'Un lugar propio para ordenar tu trabajo, tu voz y tus proyectos.',
    description:
      'Para profesionales independientes, autores, artistas, creadores y personas que trabajan con su nombre.',
    priceFrom: 250000,
    priceNote:
      'Precio orientativo. El número final depende del alcance y la cantidad de secciones.',
    para: ['Profesionales independientes', 'Autores y artistas', 'Creadores y marcas personales'],
    includes: [
      'Biografía y propuesta profesional',
      'Obras, proyectos o portfolio',
      'Trayectoria, prensa y eventos',
      'Enlaces y redes relevantes',
      'Formulario y vías de contacto',
    ],
    cta: 'Quiero una web para mi marca personal',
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
  cta: { label: 'Quiero mi propuesta', href: '/#contacto' },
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
