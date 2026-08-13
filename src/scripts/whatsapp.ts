/**
 * Enlaces de WhatsApp: adjuntan las UTMs de la sesión al mensaje y emiten el
 * evento de conversión secundaria. El href renderizado en el servidor ya es
 * válido, así que sin JS el botón sigue funcionando (sólo pierde la atribución).
 *
 * También controla la aparición del botón flotante: no se muestra hasta que el
 * usuario dejó atrás el hero.
 */
import { utmsAsText } from './utm';

function decorate(): void {
  const suffix = utmsAsText();

  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]')) {
    const base = link.dataset.waBase;
    const text = link.dataset.waText;
    if (!base || !text) continue;

    const full = suffix ? `${text}\n\n(origen: ${suffix})` : text;
    link.href = `${base}?text=${encodeURIComponent(full)}`;

    link.addEventListener('click', () => {
      window.dataLayer?.push({
        event: 'lead_whatsapp_click',
        source: link.dataset.source ?? 'unknown',
      });
    });
  }
}

/**
 * Muestra el botón flotante recién cuando el usuario pasó el hero.
 *
 * NO se usa IntersectionObserver acá: la marca de fin de hero tiene 1px y, ante
 * un salto de scroll (un ancla, un deep link, el botón atrás), pasa de "no
 * intersecta por debajo" a "no intersecta por arriba" sin cruzar ningún umbral,
 * así que el observer nunca dispara. Comparar posiciones es determinista.
 */
function watchFab(): void {
  const fab = document.querySelector<HTMLElement>('[data-whatsapp][data-source="fab"]');
  if (!fab) return;

  const anchor = document.querySelector<HTMLElement>('[data-hero-end]');
  if (!anchor) {
    fab.dataset.visible = '';
    return;
  }

  let ticking = false;

  function sync(): void {
    // offsetTop se mide contra el documento, así que no depende del scroll.
    const paso = window.scrollY > anchor!.offsetTop - window.innerHeight * 0.5;
    if (paso) {
      fab!.dataset.visible = '';
    } else {
      delete fab!.dataset.visible;
    }
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    },
    { passive: true },
  );

  sync();
}

function init(): void {
  decorate();
  watchFab();
}

init();
document.addEventListener('astro:page-load', init);
