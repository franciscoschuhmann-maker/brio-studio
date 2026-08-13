/**
 * Switcher de mundos del hero.
 *
 * Patrón `tablist` del APG: flechas mueven entre pestañas, Home/End van a los
 * extremos, y sólo la pestaña activa es tabulable (roving tabindex).
 *
 * La transición entre paneles es un cross-fade corto sobre opacity/transform.
 * Con `prefers-reduced-motion` el cambio es instantáneo, sin fade.
 */

export {}; // Marca el archivo como módulo: sin esto su scope sería global.

const URLS: Record<string, string> = {
  barberia: 'filo-barberia.example',
  cafeteria: 'mora-cafe.example',
  escritor: 'elenavidal.example',
  empresa: 'nodal-ingenieria.example',
};

/**
 * Anchos de DISEÑO de las maquetas. No son breakpoints del sitio: son el lienzo
 * al que se maquetan las previews antes de escalarlas dentro del marco.
 */
const DESIGN = {
  // 1280×800 es un viewport de notebook real y da altura suficiente para que
  // las maquetas respiren. Con 16:9 el contenido se desbordaba del lienzo.
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 780 },
} as const;

type Mode = keyof typeof DESIGN;

function init(): void {
  const root = document.querySelector<HTMLElement>('[data-switcher]');
  if (!root) return;

  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tab]'));
  const frame = root.querySelector<HTMLElement>('[data-frame]');
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const urlLabel = root.querySelector<HTMLElement>('[data-url]');
  const viewportButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-viewport]'));
  if (tabs.length === 0 || !frame || !stage) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let mode: Mode = 'desktop';

  /**
   * Escala las maquetas al ancho real del escenario. Se llama al inicio, al
   * cambiar de modo y ante cualquier resize (vía ResizeObserver, no listener
   * de window: sólo nos interesa el ancho de este contenedor).
   */
  function applyScale(): void {
    const design = DESIGN[mode];
    const available = stage!.clientWidth;
    if (available === 0) return;

    const scale = available / design.width;
    stage!.style.aspectRatio = `${design.width} / ${design.height}`;

    for (const scaler of root!.querySelectorAll<HTMLElement>('[data-scaler]')) {
      scaler.style.width = `${design.width}px`;
      scaler.style.height = `${design.height}px`;
      scaler.style.transform = `scale(${scale})`;
    }
  }

  // Ojo: `'ResizeObserver' in window` estrecha el tipo de `window` a never en la
  // rama else. Preguntamos por typeof, que no dispara ese estrechamiento.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(applyScale).observe(stage);
  } else {
    window.addEventListener('resize', applyScale, { passive: true });
  }
  applyScale();

  function show(id: string): void {
    for (const tab of tabs) {
      const active = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }

    for (const panel of root!.querySelectorAll<HTMLElement>('[data-panel]')) {
      const active = panel.dataset.panel === id;
      panel.hidden = !active;
      if (!active) continue;

      if (!reduced.matches) {
        // Reinicia la animación de entrada del panel recién mostrado.
        panel.animate(
          [
            { opacity: 0, transform: 'scale(0.985)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        );
      }
    }

    for (const note of root!.querySelectorAll<HTMLElement>('[data-note]')) {
      note.hidden = note.dataset.note !== id;
    }

    if (urlLabel && URLS[id]) urlLabel.textContent = URLS[id];

    window.dataLayer?.push({ event: 'demo_view', demo: id });
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => show(tab.dataset.tab!));

    tab.addEventListener('keydown', (event) => {
      const keys: Record<string, number> = {
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: tabs.length - 1,
      };
      const target = keys[event.key];
      if (target === undefined) return;

      event.preventDefault();
      const next = tabs[(target + tabs.length) % tabs.length];
      if (!next) return;
      next.focus();
      show(next.dataset.tab!);
    });
  }

  // Vista escritorio / celular: cambia el ancho del marco Y el lienzo de
  // diseño. La maqueta vuelve a maquetarse a 390px, así que se ven las
  // decisiones reales de mobile (nav colapsada, columnas apiladas), no un
  // escritorio achicado.
  for (const button of viewportButtons) {
    button.addEventListener('click', () => {
      mode = button.dataset.viewport === 'mobile' ? 'mobile' : 'desktop';
      for (const other of viewportButtons) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      frame.style.maxWidth = mode === 'mobile' ? '23rem' : '';
      frame.style.marginInline = mode === 'mobile' ? 'auto' : '';
      applyScale();
    });
  }
}

init();
document.addEventListener('astro:page-load', init);
