/**
 * Interruptor de tema.
 *
 * El tema YA está aplicado cuando este módulo corre: lo puso el script inline
 * del `<head>` antes del primer paint. Acá sólo se maneja el cambio manual y
 * se mantiene el botón sincronizado.
 *
 * Tres estados de origen, y el orden importa:
 *   1. Lo que la persona eligió (localStorage) — gana siempre.
 *   2. Lo que dice el sistema operativo (`prefers-color-scheme`).
 *   3. Claro, como piso.
 */
const CLAVE = 'brio-tema';
const raiz = document.documentElement;

function esOscuro(): boolean {
  return raiz.getAttribute('data-tema') === 'oscuro';
}

function sincronizarBoton(boton: HTMLElement): void {
  const oscuro = esOscuro();
  boton.setAttribute('aria-pressed', String(oscuro));

  /*
   * La etiqueta dice qué VA A PASAR al tocarlo, no en qué estado está. Un
   * botón que anuncia su estado obliga a deducir la acción; uno que anuncia la
   * acción se entiende de una.
   */
  const etiqueta = oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
  boton.setAttribute('aria-label', etiqueta);
  boton.setAttribute('title', etiqueta);

  const sol = boton.querySelector<SVGElement>('[data-icono-claro]');
  const luna = boton.querySelector<SVGElement>('[data-icono-oscuro]');
  sol?.classList.toggle('hidden', !oscuro);
  luna?.classList.toggle('hidden', oscuro);
}

export function iniciarTema(): void {
  const botones = Array.from(document.querySelectorAll<HTMLElement>('[data-tema-toggle]'));
  if (botones.length === 0) return;

  for (const boton of botones) sincronizarBoton(boton);

  for (const boton of botones) {
    boton.addEventListener('click', () => {
      const siguiente = esOscuro() ? 'claro' : 'oscuro';

      /*
       * La clase de transición se pone sólo alrededor del cambio manual, y se
       * saca cuando termina. Si viviera puesta, cada hover del sitio
       * arrastraría 220ms de transición de color y todo se sentiría pastoso.
       */
      raiz.classList.add('cambiando-tema');

      if (siguiente === 'oscuro') raiz.setAttribute('data-tema', 'oscuro');
      else raiz.removeAttribute('data-tema');

      try {
        localStorage.setItem(CLAVE, siguiente);
      } catch {
        /* Modo privado: el tema vale para esta sesión y no se recuerda. Es
           preferible a que el botón no haga nada. */
      }

      for (const b of botones) sincronizarBoton(b);

      /* Y la barra del navegador acompaña al tema, no al sistema. */
      actualizarThemeColor();

      window.setTimeout(() => raiz.classList.remove('cambiando-tema'), 260);
    });
  }

  /*
   * Si la persona nunca eligió, el sitio sigue al sistema EN VIVO: cambiar el
   * tema del sistema operativo con la página abierta se refleja al instante.
   * En cuanto elige, su decisión manda y esto deja de escucharse.
   */
  const consulta = window.matchMedia('(prefers-color-scheme: dark)');
  consulta.addEventListener('change', (evento) => {
    let guardado: string | null = null;
    try {
      guardado = localStorage.getItem(CLAVE);
    } catch {
      /* Sin acceso a localStorage se asume que no hay preferencia guardada. */
    }
    if (guardado === 'claro' || guardado === 'oscuro') return;

    if (evento.matches) raiz.setAttribute('data-tema', 'oscuro');
    else raiz.removeAttribute('data-tema');
    for (const b of botones) sincronizarBoton(b);
    actualizarThemeColor();
  });

  actualizarThemeColor();
}

/**
 * `theme-color` pinta la barra del navegador en móvil.
 *
 * Las dos etiquetas del `<head>` responden a `prefers-color-scheme`, así que
 * si alguien elige un tema distinto al del sistema la barra queda del color
 * equivocado. Acá se fuerza una sola etiqueta sin `media`, que gana.
 */
function actualizarThemeColor(): void {
  const color = esOscuro() ? '#1c1714' : '#faf7f1';
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = color;
}
