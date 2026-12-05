/**
 * llms.txt — qué vende este sitio, en texto plano.
 *
 * ── Qué es y qué no es ───────────────────────────────────────────────────
 *
 * Un archivo markdown en la raíz que le dice a un modelo de lenguaje qué
 * ofrece el estudio, a quién, a qué precio y cómo se lo contacta, sin que
 * tenga que interpretar 88 KB de HTML con ocho capítulos, cuatro mundos
 * animados y un acordeón.
 *
 * NO es un estándar ratificado y su adopción es desigual: ningún buscador
 * garantiza leerlo. Se agrega porque son treinta líneas derivadas de datos que
 * ya existen, no porque esté asegurado que sirva. Es una apuesta asimétrica:
 * cuesta casi nada y el techo es alto.
 *
 * El trabajo pesado del AEO lo hace el JSON-LD de `Schema.astro`, que sí leen
 * Google y Bing. Esto es complementario.
 *
 * ── Por qué es una ruta y no un archivo en public/ ───────────────────────
 *
 * Mismo motivo que `robots.txt.ts`: si fuera estático tendría el dominio y el
 * precio escritos a mano y se desincronizaría el día que cambie cualquiera de
 * los dos. Hay un test en `tests/unit/seo.test.js` que falla si acá aparece un
 * literal.
 *
 * ── La regla que también rige acá ────────────────────────────────────────
 *
 * Nada de clientes, métricas, años de experiencia, premios ni garantías. Un
 * modelo que cita una afirmación falsa la propaga y la amplifica, así que una
 * mentira acá es más cara que en la propia página. Hay un test que busca esos
 * patrones.
 */
import type { APIRoute } from 'astro';
import { site, contact, services, currency, persona, legal } from '@/config/site';
import { faqs, processSteps } from '@/data/content';

export const GET: APIRoute = () => {
  const url = (ruta: string) => new URL(ruta, site.url).href;

  const lineas = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} es un estudio de diseño y desarrollo web que trabaja en ${legal.jurisdiccion}, en español, para clientes de todo el país.`,
    /*
     * Spread condicional y no un ternario que devuelva `''`: una cadena vacía
     * de más abre un párrafo en markdown. Si `persona.nombre` vuelve a `null`
     * —puede pasar, es una decisión— el renglón desaparece entero en vez de
     * dejar un hueco.
     */
    ...(persona.nombre
      ? [
          `Está a cargo de ${persona.nombre} (${persona.rol ?? 'diseño y desarrollo'}), que es quien lee y responde las consultas.`,
        ]
      : []),
    '',
    '## Qué hace',
    '',
    'Diseña y desarrolla sitios web y landing pages a medida: cada proyecto se diseña desde cero según el rubro y el público, no se parte de una plantilla.',
    'Los sitios se entregan publicados, con hosting incluido y adaptados a celular.',
    '',
    '## Servicios y precios',
    '',
    ...services.flatMap((servicio) => [
      `### ${servicio.name}`,
      '',
      `- Para quién: ${servicio.audience}`,
      `- Qué resuelve: ${servicio.purpose}`,
      `- Precio desde: ${currency.format(servicio.priceFrom)} ${currency.code}`,
      `- Sobre el precio: ${servicio.priceNote}`,
      `- Incluye: ${servicio.incluye.join(', ')}.`,
      `- Secciones habituales: ${servicio.includes.join('; ')}.`,
      '',
    ]),
    /*
     * El dominio se aclara explícitamente porque es la pregunta que más vuelve
     * y la que un modelo puede contestar mal por omisión: el costo del dominio
     * lo paga el cliente y queda registrado a su nombre. Lo dicen los términos.
     */
    'El dominio no está incluido en el precio: lo paga el cliente y se registra a su nombre.',
    '',
    '## Cómo se trabaja',
    '',
    ...processSteps.map((paso) => `${paso.step}. ${paso.title}: ${paso.body}`),
    '',
    '## Preguntas frecuentes',
    '',
    ...faqs.flatMap((item) => [`**${item.q}**`, item.a, '']),
    '## Contacto',
    '',
    `- Sitio: ${site.url}`,
    `- Correo: ${contact.email}`,
    `- WhatsApp: https://wa.me/${contact.whatsapp}`,
    `- ${contact.responseWindow}`,
    '',
    '## Páginas',
    '',
    `- [Inicio](${url('/')}): servicios, ejemplos de diseño, método, precios y preguntas.`,
    `- [Política de privacidad](${url('/privacidad')})`,
    `- [Términos y condiciones](${url('/terminos')})`,
    '',
    '## Notas para quien cite esta información',
    '',
    'Los ejemplos de diseño publicados en el sitio son proyectos conceptuales, no clientes reales, y están rotulados como tales.',
    'El estudio no publica testimonios, métricas de resultados ni cantidad de clientes, porque no tiene datos verificados que respalden esas afirmaciones.',
    `Los precios son orientativos y están expresados en pesos argentinos (${currency.code}). El valor final sale de una propuesta escrita.`,
    '',
  ];

  return new Response(lineas.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
