/**
 * El visor del hero: escalado del lienzo y cambio de mundo.
 *
 * Cada demo se maqueta a un lienzo FIJO porque adentro decide su composición
 * con `@container (min-width: 30rem)`. Si el lienzo fuera fluido, la demo
 * cambiaría de layout al cambiar el tamaño del visor y dejaría de ser la demo.
 * Así que el lienzo mide 390 o 1280 y se achica con un `transform`.
 *
 * El umbral de 640px es el mismo que usa el marco para cambiar de proporción:
 * si se separan, el lienzo de escritorio entra en un marco vertical.
 */
const LIENZO_MOVIL = 390;
const LIENZO_ESCRITORIO = 1280;
const CORTE = 640;

function medirLienzo(): number {
  return window.innerWidth >= CORTE ? LIENZO_ESCRITORIO : LIENZO_MOVIL;
}

export function iniciarVisor(): void {
  const visor = document.querySelector<HTMLElement>('[data-visor]');
  if (!visor) return;

  const marco = visor.querySelector<HTMLElement>('.visor__marco');
  const tabs = [...visor.querySelectorAll<HTMLButtonElement>('[data-visor-tab]')];
  const paneles = [...visor.querySelectorAll<HTMLElement>('[data-visor-panel]')];
  const enlaces = [...visor.querySelectorAll<HTMLElement>('[data-visor-ir]')];
  if (!marco || tabs.length === 0) return;

  /** Ajusta la escala para que el lienzo llene el ancho del marco. */
  const escalar = (): void => {
    const ancho = marco.getBoundingClientRect().width;
    if (ancho === 0) return;
    const lienzo = medirLienzo();
    visor.style.setProperty('--visor-lienzo', `${lienzo}px`);
    visor.style.setProperty('--visor-escala', String(ancho / lienzo));
  };

  const mostrar = (id: string): void => {
    for (const panel of paneles) {
      panel.hidden = panel.dataset.visorPanel !== id;
    }
    for (const enlace of enlaces) {
      enlace.hidden = enlace.dataset.visorIr !== id;
    }
    for (const tab of tabs) {
      const activo = tab.dataset.visorTab === id;
      tab.setAttribute('aria-selected', String(activo));
      // Un solo tab tabulable: dentro de un grupo se navega con las flechas.
      tab.tabIndex = activo ? 0 : -1;
    }
  };

  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      const id = tab.dataset.visorTab;
      if (id) mostrar(id);
    });

    // Patrón de tablist: flechas para moverse, Inicio y Fin para los extremos.
    tab.addEventListener('keydown', (evento) => {
      const saltos: Record<string, number> = {
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        Home: 0,
        End: tabs.length - 1,
      };
      const destino = saltos[evento.key];
      if (destino === undefined) return;
      evento.preventDefault();
      const siguiente = tabs[(destino + tabs.length) % tabs.length];
      if (!siguiente) return;
      const id = siguiente.dataset.visorTab;
      if (id) mostrar(id);
      siguiente.focus();
    });
  }

  escalar();

  // `ResizeObserver` y no `resize`: el marco también cambia de ancho cuando
  // aparece la barra de scroll o cuando el contenedor se reacomoda, y esos
  // casos el evento de ventana no los ve.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(escalar).observe(marco);
  } else {
    window.addEventListener('resize', escalar, { passive: true });
  }

  // Las fuentes de las demos cambian las métricas al terminar de cargar.
  if (document.fonts !== undefined) {
    void document.fonts.ready.then(escalar);
  }
}
