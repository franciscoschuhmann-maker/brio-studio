/**
 * Navegación por anclas: rápida y sin viewport vacío.
 *
 * El problema que resuelve:
 * - `scroll-behavior: smooth` no permite fijar una duración. En una página de
 *   6.000px, saltar del hero a `#contacto` tardaba ~1,5 s.
 * - Durante ese viaje el destino todavía tenía sus `.reveal` en `opacity: 0`,
 *   así que se podía aterrizar en un fondo oscuro vacío y pensar que la página
 *   se rompió. En el CTA hacia contacto era especialmente malo.
 *
 * Qué hace:
 * 1. Revela el destino ANTES de empezar a moverse. El contenido nunca depende
 *    de que el IntersectionObserver llegue a tiempo.
 * 2. Scrollea con una duración acotada (450 ms), no proporcional a la distancia.
 * 3. Con `prefers-reduced-motion` salta de una, sin animación.
 *
 * `scroll-behavior: smooth` se sacó del CSS a propósito: si sigue puesto, pelea
 * con este scroll y la página nunca llega al destino.
 */

const DURACION = 450;
const REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Alto de la nav fija, para no dejar el título tapado al llegar. */
function offsetNav(): number {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  return nav ? nav.getBoundingClientRect().height + 12 : 0;
}

/**
 * Muestra ya mismo todo lo que la sección destino tenga pendiente.
 * Sin esto se aterriza en una sección vacía esperando al observer.
 */
export function revelarDestino(destino: Element): void {
  for (const el of destino.querySelectorAll('.reveal:not(.is-visible)')) {
    el.classList.add('is-visible');
  }
  if (destino.classList.contains('reveal')) destino.classList.add('is-visible');
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function scrollHasta(y: number): void {
  if (REDUCIDO.matches) {
    window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const desde = window.scrollY;
  const delta = y - desde;
  if (Math.abs(delta) < 2) return;

  const inicio = performance.now();

  function paso(ahora: number): void {
    const avance = Math.min((ahora - inicio) / DURACION, 1);
    window.scrollTo({
      top: desde + delta * easeOutCubic(avance),
      behavior: 'instant' as ScrollBehavior,
    });
    if (avance < 1) requestAnimationFrame(paso);
  }

  requestAnimationFrame(paso);
}

/** Resuelve el id de destino de un href interno, o null si no es un ancla. */
function idDestino(href: string | null): string | null {
  if (!href) return null;
  if (href.startsWith('#')) return href.slice(1);
  if (href.startsWith('/#')) return href.slice(2);
  return null;
}

function irA(id: string, actualizarUrl: boolean): boolean {
  const destino = document.getElementById(id);
  if (!destino) return false;

  revelarDestino(destino);

  // Se mide DESPUÉS de revelar: al pasar de opacity 0 a 1 el layout no cambia,
  // pero sí lo haría si algún reveal tuviera transform con desplazamiento.
  const y = window.scrollY + destino.getBoundingClientRect().top - offsetNav();
  scrollHasta(Math.max(0, y));

  if (actualizarUrl) history.pushState(null, '', `#${id}`);
  return true;
}

function init(): void {
  document.addEventListener('click', (evento) => {
    if (evento.defaultPrevented || evento.button !== 0) return;
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;

    const enlace = (evento.target as Element | null)?.closest?.('a');
    if (!(enlace instanceof HTMLAnchorElement) || enlace.target === '_blank') return;

    const id = idDestino(enlace.getAttribute('href'));
    if (!id) return;

    // Un ancla de otra página no se intercepta: que navegue normalmente.
    if (enlace.pathname !== '/' && enlace.pathname !== window.location.pathname) return;

    if (irA(id, true)) evento.preventDefault();
  });

  // Llegada directa con hash en la URL: el navegador ya saltó, pero el destino
  // puede estar invisible. Se revela y se reencuadra bajo la nav.
  if (window.location.hash.length > 1) {
    const id = window.location.hash.slice(1);
    requestAnimationFrame(() => irA(id, false));
  }
}

init();
document.addEventListener('astro:page-load', init);
