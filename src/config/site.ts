/**
 * Configuración comercial centralizada.
 *
 * REGLA: ningún componente debe hardcodear precios, teléfonos, mails, URLs ni
 * IDs de medición. Todo sale de acá. Si algún día vuelve a faltar un dato, se
 * agrega `PENDIENTES` de nuevo con un placeholder evidente y se lo lista en
 * `docs/PROJECT_STATE.md`.
 *
 * Al 2026-08-15 no queda ninguno: todos los datos son reales. La constante
 * `PENDIENTES` se borró en vez de dejarla vacía, porque una lista vacía se
 * revisa y no dice nada, mientras que su ausencia es una afirmación.
 */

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
/**
 * Reseñas de clientes reales.
 *
 * ── Vacío A PROPÓSITO, y no es un olvido ─────────────────────────────────
 *
 * La sección de testimonios existe, está maquetada y funciona. Lo que no hay
 * todavía son clientes que hayan escrito una reseña, así que el arreglo NO es
 * poner tres frases de ejemplo con nombres inventados: es no renderizar la
 * sección hasta que haya algo verdadero que mostrar.
 *
 * Un testimonio falso es la mentira más cara de una página como ésta. Quien
 * consulta y después descubre que "María, dueña de café" no existe, no vuelve.
 * Y hay una prueba que recorre la home buscando clientes, métricas y logos
 * inventados, así que esto además rompería el build.
 *
 * Para publicarla: agregar objetos acá. La sección aparece sola.
 * Cada uno necesita permiso explícito de quien lo escribió.
 */
export interface Testimonio {
  /** Lo que la persona escribió, textual. Sin editar para que suene mejor. */
  cita: string;
  /** Nombre real de quien lo dijo. */
  autor: string;
  /** Qué hace, en sus palabras. Da contexto sin inflar nada. */
  detalle: string;
}

export const testimonios: readonly Testimonio[] = [];

export const DECIDIDO_SIN_USAR = [
  'contact.instagram — sin cuenta por ahora, por decisión',
  'analytics.gtmId — sin medición al lanzar, por decisión',
  'testimonios — vacío hasta tener reseñas reales con permiso, por decisión',
] as const;

export const site = {
  /**
   * El nombre comercial, CON tilde: "brío" es una palabra del castellano y se
   * acentúa. Es el mismo que dibuja el logotipo, así que la imagen y el texto
   * dicen por fin lo mismo.
   *
   * El dominio —`briostudio.com.ar`— va sin tilde y así se queda: es una
   * dirección, no el nombre. Lo mismo la casilla.
   */
  name: 'Brío Studio',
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
  /** Formato internacional sin signos ni espacios: lo exige `wa.me`. */
  whatsapp: '5491158707302',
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
  /* El espacio entre "19" y "h" es duro (U+00A0). Es una unidad de medida y no
     se separa del número; sin él, en celular la línea cortaba dejando "h."
     huérfana en un renglón propio. */
  responseWindow: 'Respondemos de lunes a viernes, de 9 a 19 h.',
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
  nombre: 'Francisco Schuhmann' as string | null,
  /** Dos o tres palabras. No es un cargo ni un título: es qué hace. */
  rol: 'diseño y desarrollo' as string | null,
} as const;

export const legal = {
  /**
   * Quién responde legalmente. Es una **persona humana**, no una sociedad.
   *
   * Antes este campo se llamaba `razonSocial`, que es el nombre registrado de
   * una sociedad comercial. Acá no hay sociedad: Brio Studio es un nombre de
   * fantasía y el responsable es una persona física. Usar el término jurídico
   * equivocado en una política de privacidad sugiere una figura legal que no
   * existe, y eso es exactamente el tipo de afirmación que este proyecto evita.
   *
   * `site.name` sigue siendo la marca comercial y no cambia.
   */
  responsableLegal: 'Francisco Ismael Schuhmann',
  cuit: '20-43083645-6',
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

  /**
   * Google Ads. Etiqueta global del anunciante, formato `AW-XXXXXXXXXX`.
   *
   * Es independiente de `gtmId`: hoy hay Ads y no hay contenedor de GTM. Si
   * algún día se carga GTM, la etiqueta de Ads debería pasar a vivir adentro
   * del contenedor y esto volver a `null`, para no cargar gtag dos veces.
   *
   * IMPORTANTE: esto instala cookies de publicidad (`_gcl_*`). La política de
   * privacidad lo lee —igual que lee `gtmId`— y cambia sola lo que declara.
   * Las dos cosas salen del mismo dato a propósito: si el ID viviera escrito a
   * mano en un componente, la política podría quedar afirmando que el sitio no
   * instala cookies mientras las instala.
   */
  adsId: 'AW-18393942596' as string | null,

  /**
   * Etiqueta de conversión de "Envío de formulario para clientes potenciales".
   *
   * `send_to` es el par etiqueta/acción que Google Ads entrega al crear la
   * conversión; sin él el evento llega pero no se atribuye a ninguna acción.
   *
   * Se dispara ÚNICAMENTE cuando `/api/consulta` confirma `ok: true`. Ni al
   * cargar la página, ni al hacer clic en Enviar, ni con un error de
   * validación, ni si el endpoint falla.
   */
  adsConversion: {
    sendTo: 'AW-18393942596/SW55CKeo9eIcEMSU9cJE',
    value: 1.0,
    currency: 'ARS',
  },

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
   * Lo que entra en el precio, en tres entradas cortas.
   *
   * El dominio NO entra: su costo lo paga el cliente y se registra a su nombre,
   * como ya decían los términos. Prometerlo acá era una contradicción.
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
    /*
     * Los dos paquetes dejan de valer lo mismo.
     *
     * Hasta acá había un precio único de $200.000 para los dos. Se separan
     * porque el alcance real no es comparable: una web de empresa suma
     * servicios, casos, equipo, ubicación y una estructura preparada para
     * campañas, y eso es más trabajo que una marca personal.
     *
     * NADIE debe volver a escribir estos importes en un componente. Hay una
     * prueba que los lee de acá y recorre `src/` buscándolos, así que un
     * precio hardcodeado rompe el build en vez de quedar desactualizado en
     * silencio el día que vuelvan a moverse.
     */
    priceFrom: 300000,
    priceNote: 'El número final depende del alcance y la cantidad de secciones.',
    incluye: ['Diseño y desarrollo', 'Adaptada a celular', 'Publicada y con hosting'],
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
    priceFrom: 200000,
    priceNote: 'El número final depende del alcance y la cantidad de secciones.',
    incluye: ['Diseño y desarrollo', 'Adaptada a celular', 'Publicada y con hosting'],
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
  /*
   * Las anclas siguen a los capítulos de la home.
   *
   * `#soluciones` y `#portfolio` se cayeron con la dirección "tinta y brasa":
   * esas dos secciones dejaron de existir y la navegación apuntaba a ids
   * inexistentes, así que dos de los cuatro enlaces no hacían nada. Hay
   * pruebas de anclas que lo atrapan, y por eso están.
   *
   * `#servicios` envuelve a `#precios`: el capítulo es uno solo —qué se
   * ofrece y cuánto cuesta— y partirlo en dos entradas habría puesto dos
   * enlaces al mismo destino. El id `#precios` sigue existiendo adentro
   * porque lo usan enlaces viejos y los botones de los paquetes.
   */
  primary: [
    { label: 'Servicios y precios', href: '/#servicios' },
    { label: 'Trabajos', href: '/#trabajos' },
    { label: 'Proceso', href: '/#proceso' },
    { label: 'Preguntas', href: '/#faq' },
  ],
  cta: { label: 'Pedir propuesta', href: '/#contacto' },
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
