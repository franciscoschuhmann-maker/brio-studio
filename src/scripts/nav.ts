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

  /** Clases del header cuando ya no flota sobre el hero. */
  const SCROLLED = 'bg-surface/92 backdrop-blur-md border-border';

  /**
   * Duración de la salida del panel, en sincronía con el CSS.
   *
   * El valor está acá y en `global.css`, y tienen que coincidir: si el JS
   * ocultara antes, el panel desaparecería de golpe a mitad del desvanecido;
   * si ocultara mucho después, quedaría un rato invisible pero ocupando el
   * DOM. No hay forma de leer una duración de CSS sin acoplarse a un selector,
   * así que se duplica el número y se avisa acá.
   */
  const SALIDA = 150;
  const REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** Temporizador de la salida, para poder cancelarlo si se reabre a mitad. */
  let cierre: number | undefined;

  /* El velo y el botón "Cerrar" de la hoja. Los dos son opcionales: si un
     layout no los trae, el menú sigue funcionando con el botón de la barra. */
  const velo = document.querySelector<HTMLElement>('[data-menu-velo]');
  const botonCerrar = document.querySelector<HTMLElement>('[data-menu-cerrar]');

  const focusables = (): HTMLElement[] =>
    Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
      (el) => el.offsetParent !== null,
    );

  /**
   * Posición del documento en el momento de abrir, para poder devolverla exacta.
   *
   * `document.body.style.overflow = 'hidden'` NO alcanza. En iOS Safari el
   * scroll lo maneja el viewport visual y el fondo se sigue moviendo detrás del
   * panel. La técnica que sí funciona es sacar el body del flujo con
   * `position: fixed` y compensar con un `top` negativo igual al scroll: el
   * documento queda congelado exactamente donde estaba.
   *
   * El costo es que el navegador lleva el scroll a 0 mientras el body está
   * fijo, así que al cerrar hay que devolverlo a mano. Por eso se guarda acá.
   */
  let scrollGuardado = 0;

  /*
   * Ya NO se mide el header para posicionar el panel.
   *
   * En la versión anterior el panel era una cortina que colgaba justo debajo
   * de la barra, así que había que medirla y escribirle `top` y `height` por
   * estilo inline. La dirección 1b lo convirtió en una hoja anclada al borde
   * INFERIOR, y esos dos estilos inline le ganaban al CSS: la hoja seguía
   * apareciendo pegada arriba, con la página visible debajo.
   *
   * Ahora la posición vive entera en el CSS (`bottom: 0` y un `max-height` en
   * `dvh`), que además se adapta solo al girar el teléfono sin escuchar
   * `resize`.
   */

  function bloquearFondo(bloquear: boolean): void {
    const body = document.body;

    if (bloquear) {
      scrollGuardado = window.scrollY;
      body.style.position = 'fixed';
      body.style.top = `-${scrollGuardado}px`;
      body.style.left = '0';
      body.style.right = '0';
      /* Sin esto el body colapsa al ancho de su contenido al fijarse, y la
         página entera se estrecha por un instante: eso es layout shift. */
      body.style.width = '100%';
      return;
    }

    body.style.position = '';
    body.style.top = '';
    body.style.left = '';
    body.style.right = '';
    body.style.width = '';

    /*
     * `instant` y no un scroll suave: acá no se está navegando a ningún lado,
     * se está DESHACIENDO un efecto colateral del bloqueo. Cualquier animación
     * se vería como un salto.
     */
    window.scrollTo({ top: scrollGuardado, behavior: 'instant' as ScrollBehavior });
  }

  /**
   * @param devolverFoco Al cerrar, si el foco vuelve al botón.
   *   Cerrando con el botón o con Escape, sí: es donde estaba la persona.
   *   Cerrando porque tocó un enlace, NO: está navegando a otra sección, y
   *   mandarla al principio de la página sería deshacer lo que pidió.
   */
  function setOpen(next: boolean, devolverFoco = true): void {
    open = next;

    /*
     * Al abrir, el header se fija en su estado sólido: fondo de papel, borde y
     * tono sobre claro. Es el único estado coherente cuando hay un panel de
     * papel debajo, sin importar desde qué altura se abrió.
     *
     * Al cerrar se recalcula contra la posición ya restaurada.
     */
    if (next) {
      for (const cls of SCROLLED.split(' ')) header!.classList.add(cls);
      header!.classList.remove('border-transparent');
      header!.dataset.navTone = 'sobre-papel';
    }
    toggle!.setAttribute('aria-expanded', String(next));

    /*
     * El atributo `hidden` y la animación se coordinan acá.
     *
     * Abrir: se quita `hidden`, se fuerza un reflow leyendo `offsetHeight` y
     * recién entonces se pide el estado final. Sin esa lectura el navegador
     * agrupa los dos cambios en el mismo frame y no hay transición: el panel
     * aparecería de golpe igual que antes.
     *
     * Cerrar: se saca el estado abierto para que corra la salida y se oculta
     * DESPUÉS. El temporizador se guarda para cancelarlo si alguien vuelve a
     * abrir a mitad de camino; sin eso, ese cierre pendiente ocultaría un panel
     * que ya se había vuelto a abrir.
     *
     * Nada de esto retrasa la navegación: el bloqueo del fondo se suelta y el
     * scroll se restaura de forma síncrona más abajo. Lo único que espera es
     * el momento de poner `hidden`.
     */
    window.clearTimeout(cierre);

    if (next) {
      panel!.hidden = false;
      if (velo) velo.hidden = false;
      void panel!.offsetHeight;
      panel!.dataset.abierto = '';
      if (velo) velo.dataset.abierto = '';
    } else {
      delete panel!.dataset.abierto;
      if (velo) delete velo.dataset.abierto;
      if (REDUCIDO.matches) {
        panel!.hidden = true;
        if (velo) velo.hidden = true;
      } else {
        cierre = window.setTimeout(() => {
          /* Se vuelve a comprobar: entre el pedido y el disparo el panel pudo
             haberse reabierto. */
          if (!open) {
            panel!.hidden = true;
            if (velo) velo.hidden = true;
          }
        }, SALIDA);
      }
    }
    iconOpen?.classList.toggle('hidden', next);
    iconClose?.classList.toggle('hidden', !next);
    if (label) label.textContent = next ? 'Cerrar menú' : 'Abrir menú';
    bloquearFondo(next);

    /*
     * El fondo deja de ser alcanzable con el teclado mientras el panel está
     * abierto. Sin esto, tabulando se sale del panel y se sigue recorriendo una
     * página que no se ve.
     */
    document.getElementById('contenido')?.toggleAttribute('inert', next);

    if (next) focusables()[0]?.focus();
    else {
      syncScroll();
      if (devolverFoco) toggle!.focus();
    }
  }

  toggle.addEventListener('click', () => setOpen(!open));

  /* Tocar el velo cierra: es lo primero que intenta cualquiera con una hoja
     abierta encima de la página. */
  velo?.addEventListener('click', () => setOpen(false));
  botonCerrar?.addEventListener('click', () => setOpen(false));

  // Cualquier enlace del panel cierra el menú: en una SPA-menos como esta el
  // salto a un ancla no recarga la página y el panel quedaría abierto encima.
  for (const link of panel.querySelectorAll<HTMLElement>('[data-menu-link]')) {
    /*
     * `capture: true` para cerrar ANTES de que el sistema de anclas actúe.
     *
     * `anclas.ts` escucha el clic en `document` y mide la posición del destino.
     * Si el body todavía está fijo en ese momento, mide contra un documento
     * congelado y el salto queda en cualquier lado. Cerrando en fase de captura
     * el fondo ya está desbloqueado y la posición restaurada cuando le toca
     * medir.
     *
     * Se cierra sin devolver el foco al botón: la persona está navegando a otra
     * sección, no cerrando el menú.
     */
    link.addEventListener(
      'click',
      () => {
        if (open) setOpen(false, false);
      },
      { capture: true },
    );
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

  /*
   * Fondo y tono de la nav.
   *
   * La nav se superpone al hero: arriba del todo va sin fondo y toma los
   * colores del tema. Apenas hay scroll toma fondo de papel.
   *
   * El tono inicial lo decide el propio hero: si la primera sección no es el
   * hero, la nav arranca directamente en 'sobre-papel'.
   */
  /*
   * ¿La primera sección es el hero?
   *
   * Antes preguntaba si era `surface-inverse` —o sea, si era OSCURA—, porque
   * el tono de la barra se elegía por el color del hero. Desde que el hero
   * sigue al tema esa pregunta no distingue nada: en tema claro el hero dejó
   * de ser inverso y la barra perdía su estado transparente de entrada.
   *
   * Lo que importa no es de qué color es, sino si hay un hero abajo: mientras
   * lo haya, la barra flota sin fondo y hereda los colores del tema.
   */
  /*
   * `.portada` entró en la lista con el rediseño.
   *
   * La home dejó de abrir con `.hero` y abre con `.portada`, así que esta
   * pregunta devolvía `false` y la barra arrancaba en 'sobre-papel': texto
   * piedra sobre el fondo de tinta, a 1.1:1. Invisible, y medido.
   *
   * Se pregunta por las tres porque las legales siguen abriendo con el hero
   * del tema anterior, la home abre con `.portada`, y `/gracias` abre con una
   * sección de tinta que no es ninguna de las dos. `[data-brio-tinta]` es la
   * marca que esa página declara para pedir el chrome de la dirección; sin
   * ella acá, la barra arrancaba 'sobre-papel' sobre un fondo de tinta.
   */
  const hayHero =
    document.querySelector('main section')?.matches('.hero, .portada, [data-brio-tinta]') ?? false;
  let ticking = false;

  function syncScroll(): void {
    /*
     * Con el panel abierto, el header NO se recalcula.
     *
     * El bloqueo del fondo fija el body y el navegador lleva `window.scrollY` a
     * 0. Sin esta guarda, el handler lo lee como "estamos arriba de todo", le
     * saca el fondo de papel al header y lo devuelve a tono claro sobre oscuro.
     * Resultado: la barra queda transparente encima del panel, el contenido
     * congelado se ve a través de ella y la marca blanca queda sobre papel.
     *
     * Es un efecto colateral del bloqueo, no una posición real: mientras el
     * menú está abierto el visitante no se movió a ningún lado.
     */
    if (open) return;

    const scrolled = window.scrollY > 24;
    for (const cls of SCROLLED.split(' ')) header!.classList.toggle(cls, scrolled);
    header!.classList.toggle('border-transparent', !scrolled);
    header!.dataset.navTone = !scrolled && hayHero ? 'sobre-hero' : 'sobre-papel';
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
