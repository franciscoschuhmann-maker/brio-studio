/**
 * Nav: fondo al hacer scroll + menú móvil accesible.
 *
 * Accesibilidad cubierta acá:
 * - `aria-expanded` refleja el estado real.
 * - Escape cierra y devuelve el foco al botón.
 * - El foco queda atrapado dentro del panel mientras está abierto.
 * - Al cerrar se restaura el scroll del body.
 * - Sin JS el panel queda `hidden`, pero la navegación por anclas del footer
 *   y el contenido completo siguen accesibles.
 */

export {}; // Marca el archivo como módulo: sin esto su scope sería global.

function init(): void {
  const header = document.querySelector<HTMLElement>('[data-nav]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const panel = document.querySelector<HTMLElement>('[data-menu-panel]');
  if (!header || !toggle || !panel) return;

  const iconOpen = toggle.querySelector<SVGPathElement>('[data-icon-open]');
  const iconClose = toggle.querySelector<SVGPathElement>('[data-icon-close]');
  const label = toggle.querySelector<HTMLElement>('.sr-only');

  let open = false;

  const focusables = (): HTMLElement[] =>
    Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
      (el) => el.offsetParent !== null,
    );

  function setOpen(next: boolean): void {
    open = next;
    toggle!.setAttribute('aria-expanded', String(next));
    panel!.hidden = !next;
    iconOpen?.classList.toggle('hidden', next);
    iconClose?.classList.toggle('hidden', !next);
    if (label) label.textContent = next ? 'Cerrar menú' : 'Abrir menú';
    document.body.style.overflow = next ? 'hidden' : '';
    if (next) focusables()[0]?.focus();
  }

  toggle.addEventListener('click', () => setOpen(!open));

  // Cualquier enlace del panel cierra el menú: en una SPA-menos como esta el
  // salto a un ancla no recarga la página y el panel quedaría abierto encima.
  for (const link of panel.querySelectorAll<HTMLElement>('[data-menu-link]')) {
    link.addEventListener('click', () => setOpen(false));
  }

  document.addEventListener('keydown', (event) => {
    if (!open) return;

    if (event.key === 'Escape') {
      setOpen(false);
      toggle.focus();
      return;
    }

    if (event.key !== 'Tab') return;

    const items = focusables();
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Al pasar a escritorio el panel deja de tener sentido.
  const desktop = window.matchMedia('(min-width: 1024px)');
  desktop.addEventListener('change', (event) => {
    if (event.matches && open) setOpen(false);
  });

  // Fondo de la nav: sólo aparece cuando ya hay contenido detrás.
  const SCROLLED = 'bg-surface/88 backdrop-blur-md border-border';
  let ticking = false;

  function syncScroll(): void {
    const scrolled = window.scrollY > 12;
    for (const cls of SCROLLED.split(' ')) header!.classList.toggle(cls, scrolled);
    header!.classList.toggle('border-transparent', !scrolled);
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncScroll);
    },
    { passive: true },
  );

  syncScroll();
}

init();
document.addEventListener('astro:page-load', init);
