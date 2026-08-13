/**
 * Scroll reveals con IntersectionObserver.
 *
 * Reglas:
 * - Si el usuario pidió movimiento reducido, no se observa nada y todo queda
 *   visible de entrada (el CSS ya lo garantiza; acá evitamos hasta el trabajo).
 * - Sólo se anima `opacity` y `transform`: nada que dispare layout.
 * - Cada elemento se desobserva al revelarse. No hay listeners de scroll.
 */

export {}; // Marca el archivo como módulo: sin esto su scope sería global.

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

function revealAll(): void {
  for (const el of document.querySelectorAll<HTMLElement>('.reveal')) {
    el.classList.add('is-visible');
  }
}

function init(): void {
  const items = document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)');
  if (items.length === 0) return;

  if (REDUCED.matches || !('IntersectionObserver' in window)) {
    revealAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );

  for (const el of items) observer.observe(el);
}

init();

// Si el usuario cambia la preferencia en caliente, respetamos la decisión.
REDUCED.addEventListener('change', (event) => {
  if (event.matches) revealAll();
});

// Astro con prefetch/View Transitions puede reemplazar el documento.
document.addEventListener('astro:page-load', init);
