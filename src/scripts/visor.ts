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

  /*
   * El escenario del portfolio o el marco del visor viejo, lo que exista.
   *
   * La escala se calcula contra el ancho del contenedor que RECORTA, no contra
   * el marco entero: en el portfolio el marco incluye la barra del navegador y
   * medir ahí daba una escala unos píxeles grande.
   */
  const marco = visor.querySelector<HTMLElement>('.portfolio__escenario, .visor__marco');
  const tabs = [...visor.querySelectorAll<HTMLButtonElement>('[data-visor-tab]')];
  const paneles = [...visor.querySelectorAll<HTMLElement>('[data-visor-panel]')];
  const enlaces = [...visor.querySelectorAll<HTMLElement>('[data-visor-ir]')];
  /*
   * La ficha del proyecto: rubro, nombre, qué resuelve y el enlace a la demo.
   *
   * En el hero no existía —el visor era sólo el marco y una línea al pie—, y
   * en el capítulo de portfolio sí: ahí el escenario muestra el trabajo grande
   * y al lado tiene que decir de quién es. Se cambia con el mismo mecanismo en
   * vez de escribir un segundo conmutador que haga lo mismo.
   */
  const fichas = [...visor.querySelectorAll<HTMLElement>('[data-visor-ficha]')];
  if (!marco || tabs.length === 0) return;

  /** Ajusta la escala para que el lienzo llene el ancho del marco. */
  const escalar = (): void => {
    const ancho = marco.getBoundingClientRect().width;
    if (ancho === 0) return;
    const lienzo = medirLienzo();
    visor.style.setProperty('--visor-lienzo', `${lienzo}px`);
    visor.style.setProperty('--visor-escala', String(ancho / lienzo));
  };

  /*
   * Las fichas llegan del servidor TODAS visibles, para que sin JavaScript se
   * vean los cuatro proyectos. Apenas hay JS se pasa al modo escenario, y esta
   * primera pasada es la que lo hace.
   */
  const mostrar = (id: string): void => {
    for (const panel of paneles) {
      panel.hidden = panel.dataset.visorPanel !== id;
    }
    for (const enlace of enlaces) {
      enlace.hidden = enlace.dataset.visorIr !== id;
    }
    for (const ficha of fichas) {
      ficha.hidden = ficha.dataset.visorFicha !== id;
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

  /*
   * Pasa a modo escenario.
   *
   * Las fichas llegan visibles desde el servidor para que sin JavaScript se
   * vean los cuatro proyectos; acá se oculta todo menos el que está en escena.
   * El id sale de la pestaña que el servidor marcó como seleccionada, así que
   * no hay un valor inicial duplicado entre el componente y este archivo.
   */
  const inicial = tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.dataset.visorTab;
  if (inicial) mostrar(inicial);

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
