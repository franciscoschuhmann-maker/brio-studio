/**
 * Copy estructurado de la home.
 *
 * Está separado de los componentes para que se pueda revisar el mensaje
 * completo de un vistazo, sin leer JSX. Reglas de redacción aplicadas:
 * - Nada de "llevamos tu negocio al próximo nivel" ni frases equivalentes.
 * - Ningún número inventado: no hay clientes, años, premios ni conversiones.
 * - Se habla del problema del lector, no de lo apasionados que somos.
 */

export interface Audience {
  label: string;
  items: readonly string[];
}

/** El alcance universal, mostrado como evidencia y no como eslogan. */
export const audiences: readonly Audience[] = [
  {
    label: 'Negocios y comercios',
    items: [
      'Barberías y peluquerías',
      'Cafeterías y restaurantes',
      'Comercios de barrio',
      'Emprendimientos',
      'Servicios a domicilio',
    ],
  },
  {
    label: 'Profesionales y empresas',
    items: [
      'Estudios y consultorios',
      'Consultores independientes',
      'Empresas B2B',
      'Prestadores de servicios',
      'Equipos que invierten en Google Ads',
    ],
  },
  {
    label: 'Autores, artistas y marcas personales',
    items: [
      'Escritores y escritoras',
      'Artistas y músicos',
      'Creadores de contenido',
      'Conferencistas y docentes',
      'Figuras públicas',
    ],
  },
  {
    label: 'Proyectos y organizaciones',
    items: [
      'Cursos y formaciones',
      'Eventos y ciclos',
      'Proyectos culturales',
      'Comunidades',
      'Organizaciones',
    ],
  },
];

export interface Problem {
  title: string;
  body: string;
}

/** Problemas concretos, escritos como los cuenta el cliente. */
export const problems: readonly Problem[] = [
  {
    title: 'Te buscan y no aparecés',
    body: 'Alguien escucha tu nombre, te busca en Google y encuentra un perfil desactualizado o nada. La consulta que ibas a recibir se pierde ahí, antes de empezar.',
  },
  {
    title: 'Instagram no alcanza para explicar',
    body: 'Una grilla de fotos no dice qué hacés, cuánto cuesta ni cómo se reserva. Y si alguien tiene que scrollear seis meses para entenderlo, no lo va a hacer.',
  },
  {
    title: 'Te escriben para preguntar lo mismo de siempre',
    body: 'Precio, horario, dirección, si hacés envíos. Son mensajes que consumen tu día y que una página bien armada contesta sola.',
  },
  {
    title: 'Pagás publicidad y la gente rebota',
    body: 'Mandar tráfico de Google Ads a un Instagram o a una home genérica es tirar presupuesto. La campaña necesita una página que empuje una sola acción.',
  },
  {
    title: 'Tu web actual es de otra época',
    body: 'Tarda en cargar, en el celular se ve rota y transmite lo contrario de lo que querés transmitir. Muchas veces es peor que no tener nada.',
  },
  {
    title: 'Tenés obra o trayectoria y no hay dónde verla',
    body: 'Si sos autor, artista o profesional, tu trabajo está repartido entre plataformas que no controlás. Falta un lugar propio que lo ordene.',
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
  duration: string;
}

export const processSteps: readonly ProcessStep[] = [
  {
    step: '01',
    title: 'Conversación inicial',
    body: 'Media hora para entender qué hacés, a quién le hablás y qué querés que pase cuando alguien entre a la página. De ahí sale el objetivo y el alcance.',
    duration: 'Sin cargo',
  },
  {
    step: '02',
    title: 'Propuesta y estructura',
    body: 'Te pasamos qué secciones va a tener, qué contenido hace falta de tu lado y el presupuesto cerrado. Recién cuando lo aprobás arrancamos.',
    duration: '2 a 3 días',
  },
  {
    step: '03',
    title: 'Diseño',
    body: 'Diseñamos la página completa con tu contenido real, no con texto de relleno. La ves en desktop y en celular antes de que exista una sola línea de código definitiva.',
    duration: '4 a 7 días',
  },
  {
    step: '04',
    title: 'Desarrollo y ajustes',
    body: 'Construimos la versión final, la probamos en distintos dispositivos y ajustamos lo que haga falta. Dos rondas de correcciones incluidas.',
    duration: '4 a 7 días',
  },
  {
    step: '05',
    title: 'Publicación y entrega',
    body: 'Publicamos, conectamos el dominio, dejamos la medición configurada y te explicamos cómo actualizar lo que quieras cambiar solo.',
    duration: '1 a 2 días',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const faqs: readonly FaqItem[] = [
  {
    q: '¿Trabajan con cualquier rubro?',
    a: 'Sí. La estructura cambia según el objetivo, no según el rubro. Una barbería y una escritora necesitan cosas distintas, y por eso cada proyecto se diseña aparte en vez de recolorear una plantilla.',
  },
  {
    q: '¿Cuál es la diferencia entre Web Presencia y Landing de Conversión?',
    a: 'La Web Presencia te presenta: muestra quién sos, qué ofrecés y cómo contactarte. La Landing de Conversión persigue una sola acción concreta, sacando todo lo que distraiga. Si vas a invertir en publicidad, casi siempre querés una landing.',
  },
  {
    q: '¿Necesito tener el contenido listo?',
    a: 'No hace falta que esté terminado, pero sí que exista la materia prima: qué ofrecés, fotos si las hay, precios si los vas a mostrar. Nosotros ordenamos y redactamos sobre eso. El plazo se cuenta desde que tenemos el contenido.',
  },
  {
    q: '¿Cuánto tarda?',
    a: 'Una Landing de Conversión, entre 1 y 2 semanas. Una Web Presencia, entre 2 y 3. En ambos casos desde que tenemos el contenido y la propuesta aprobada.',
  },
  {
    q: '¿Puedo actualizarla yo después?',
    a: 'Sí, en las secciones que definamos como editables. En la entrega te explicamos cómo hacerlo. Si preferís no tocar nada, también podemos encargarnos nosotros.',
  },
  {
    q: '¿El precio incluye dominio y hosting?',
    a: 'El desarrollo y la publicación sí. El dominio se paga aparte porque queda a tu nombre, y suele costar entre 15 y 40 dólares por año según la extensión. El hosting de estas páginas es gratuito en el plan que usamos.',
  },
  {
    q: '¿Hacen tiendas online?',
    a: 'No es lo que hacemos hoy. Si necesitás vender con carrito, stock y pagos, te conviene una plataforma preparada para eso y te podemos orientar. Sí hacemos páginas que muestran productos y derivan la compra a WhatsApp o a un link externo.',
  },
  {
    q: '¿Cómo se paga?',
    a: 'Cincuenta por ciento para arrancar y el resto contra entrega, antes de publicar. Transferencia o efectivo.',
  },
];
