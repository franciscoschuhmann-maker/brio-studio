/**
 * Medición: taxonomía chica y deducida del DOM.
 *
 * Cuatro eventos, más el `page_view` que GTM emite solo. No veinticinco: una
 * taxonomía inflada no se mira nunca y obliga a mantener atributos en medio
 * sitio.
 *
 *   cta_click          Click en algo que empuja hacia la conversión.
 *   lead_form_submit   Envío confirmado por el servidor (lo emite form.ts).
 *   lead_whatsapp_click Click en WhatsApp (lo emite whatsapp.ts).
 *   demo_view          Se abrió una demo conceptual.
 *
 * Se resuelve con UN listener delegado que lee el `href` y la sección que
 * contiene al enlace. Así no hay que sembrar `data-*` por todos los
 * componentes ni acordarse de etiquetar cada botón nuevo: si mañana se agrega
 * un CTA a contacto en cualquier lado, ya queda medido.
 *
 * Mientras `analytics.gtmId` sea null los eventos se encolan en el dataLayer y
 * no viajan a ningún lado. No hay cookies ni pedidos de red.
 */

function seccionDe(el: Element): string {
  const seccion = el.closest('section[id]');
  if (seccion) return seccion.id;
  if (el.closest('header')) return 'nav';
  if (el.closest('footer')) return 'footer';
  return 'otro';
}

function registrar(evento: string, datos: Record<string, unknown>): void {
  window.dataLayer?.push({ event: evento, ...datos });
}

function init(): void {
  if (document.documentElement.dataset.medicionLista === 'true') return;
  document.documentElement.dataset.medicionLista = 'true';

  // Una demo abierta es una señal de interés fuerte: se marca al cargarla.
  const demo = document.querySelector('[data-demo-bar]');
  if (demo) {
    registrar('demo_view', { demo: window.location.pathname.replace('/demos/', '') });
  }

  document.addEventListener(
    'click',
    (evento) => {
      const objetivo = evento.target;
      if (!(objetivo instanceof Element)) return;

      const control = objetivo.closest('a[href], button');
      if (!control) return;

      // WhatsApp tiene su propio evento en whatsapp.ts; no se cuenta dos veces.
      if (control.hasAttribute('data-whatsapp')) return;

      const href = control.getAttribute('href') ?? '';
      const etiqueta = (control.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

      /*
       * Los nombres de destino son del EMBUDO, no del markup.
       *
       * 'precios' y 'portfolio' son las etiquetas que ya viajan a Ads y a GA4;
       * renombrarlas cortaría la serie histórica en dos y haría incomparable
       * cualquier medición de antes del rediseño. Lo que cambia es qué anclas
       * caen en cada una.
       *
       * Por eso la lista de anclas crece en vez de reemplazarse: `#soluciones`
       * y `#portfolio` son de la versión anterior y siguen vivas en enlaces
       * viejos, campañas ya publicadas y marcadores de gente que entró antes.
       * Un clic que llegue por ahí tiene que contarse en el mismo balde.
       */
      let destino: string | null = null;
      if (href.includes('#contacto')) destino = 'contacto';
      else if (
        href.includes('#precios') ||
        href.includes('#servicios') ||
        href.includes('#soluciones')
      )
        destino = 'precios';
      else if (href.startsWith('/demos/')) destino = 'demo';
      else if (href.includes('#trabajos') || href.includes('#portfolio')) destino = 'portfolio';
      else if (control.getAttribute('type') === 'submit') destino = 'envio';

      // Lo que no empuja a la conversión no se mide. Un enlace al aviso legal
      // no dice nada sobre si el sitio vende.
      if (!destino) return;

      registrar('cta_click', {
        destino,
        ubicacion: seccionDe(control),
        etiqueta,
        // Para los enlaces a una demo, el `href` identifica mejor que el texto:
        // el caso destacado envuelve una maqueta y su "etiqueta" termina siendo
        // el dominio de mentira de la barra del navegador.
        ...(destino === 'demo' ? { demo: href.replace('/demos/', '') } : {}),
      });
    },
    // Fase de captura: así se registra aunque el handler del enlace navegue.
    { capture: true },
  );
}

init();
document.addEventListener('astro:page-load', init);
