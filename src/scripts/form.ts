/**
 * Formulario de consulta.
 *
 * Validación propia (no la nativa) para poder escribir mensajes en castellano,
 * asociarlos con `aria-describedby` y mover el foco al primer campo con error.
 * `novalidate` en el <form> desactiva los globos del navegador.
 *
 * Flujo: valida → POST a /api/consulta → si el servidor confirma, /gracias.
 *
 * Lo que este archivo YA NO hace, y es el cambio importante: antes abría
 * WhatsApp con `window.open` y redirigía a /gracias SIEMPRE. Como el
 * `window.open` ocurre después de un `await`, deja de contar como gesto del
 * usuario y los navegadores lo bloquean seguido. La persona terminaba en una
 * pantalla que decía "recibimos tu consulta" sin que se hubiera enviado nada.
 *
 * Ahora, si el envío falla, se queda en la página, lo dice, y ofrece las vías
 * directas como enlaces que la persona toca (un click real nunca se bloquea).
 */
import { getUtms } from './utm';
import { validarLead, type CamposLead } from '@/lib/lead';
import { analytics } from '@/config/site';

const ENDPOINT = '/api/consulta';

/**
 * Conversión de Google Ads: se manda UNA sola vez por carga de página.
 *
 * El botón ya se deshabilita al enviar y `enviando` bloquea reentradas, pero
 * esta bandera es independiente a propósito: cubre cualquier camino que en el
 * futuro llame a la función de nuevo —un reintento, un segundo formulario en
 * la misma página, un doble evento `submit`— sin depender de que ese otro
 * código se acuerde de mirar el estado del botón.
 */
let conversionEnviada = false;

/** Cuánto se espera a que gtag confirme antes de navegar igual. */
const ESPERA_CONVERSION = 800;

/**
 * Registra la conversión y ejecuta `despues` cuando terminó.
 *
 * El detalle que importa: el éxito del formulario navega a `/gracias`
 * inmediatamente, y una navegación puede matar el pedido de la conversión en
 * vuelo. Se pierden conversiones REALES, y el síntoma —"Ads registra menos
 * consultas de las que llegan por mail"— es dificilísimo de diagnosticar
 * después.
 *
 * Por eso se usa `event_callback`, que es el mecanismo que Google documenta
 * justo para esto: gtag avisa cuando el evento salió y recién ahí se navega.
 * `event_timeout` es el seguro: si la etiqueta está bloqueada por un adblocker
 * o tarda, se navega igual a los 800ms. La persona NUNCA se queda esperando
 * por una herramienta de medición.
 *
 * `despues` se llama exactamente una vez, venga del callback o del timeout.
 */
function registrarConversion(despues: () => void): void {
  const conf = analytics.adsConversion;
  const gtag = window.gtag;

  /* Sin etiqueta —adblocker, o `adsId` en null— no se espera nada. */
  if (conversionEnviada || typeof gtag !== 'function' || !analytics.adsId) {
    despues();
    return;
  }

  conversionEnviada = true;

  let sigue = false;
  const continuar = (): void => {
    if (sigue) return;
    sigue = true;
    despues();
  };

  const reloj = window.setTimeout(continuar, ESPERA_CONVERSION);

  gtag('event', 'conversion', {
    send_to: conf.sendTo,
    value: conf.value,
    currency: conf.currency,
    event_callback: () => {
      window.clearTimeout(reloj);
      continuar();
    },
    event_timeout: ESPERA_CONVERSION,
  });
}

const CAMPOS = ['nombre', 'contacto'] as const;

function slot(name: string): HTMLElement | null {
  return document.getElementById(`e-${name}`);
}

function setError(form: HTMLFormElement, name: string, message: string | null): void {
  const input = form.elements.namedItem(name);
  const destino = slot(name);
  if (!(input instanceof HTMLInputElement) || !destino) return;

  if (message) {
    input.setAttribute('aria-invalid', 'true');
    destino.textContent = message;
  } else {
    input.removeAttribute('aria-invalid');
    destino.textContent = '';
  }
}

function leerCampos(form: HTMLFormElement): Partial<CamposLead> {
  const data = new FormData(form);
  const get = (k: string): string => String(data.get(k) ?? '');
  return {
    nombre: get('nombre'),
    contacto: get('contacto'),
    necesidad: get('necesidad'),
    mensaje: get('mensaje'),
    website: get('website'),
    duracion: get('duracion'),
    origen: get('origen'),
  };
}

function init(): void {
  const form = document.querySelector<HTMLFormElement>('[data-lead-form]');
  if (!form) return;
  if (form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  // Desde acá y no desde el HTML: así, sin JavaScript, valida el navegador con
  // sus propios mensajes en vez de no validar nada.
  form.noValidate = true;

  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const alternativas = form.querySelector<HTMLElement>('[data-form-fallback]');
  const boton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const utmField = form.querySelector<HTMLInputElement>('[data-utm-field]');
  const duracionField = form.querySelector<HTMLInputElement>('[data-duracion-field]');

  if (utmField) utmField.value = JSON.stringify(getUtms());

  /*
   * Se mide una DURACIÓN, no un instante, y con `performance.now()`.
   *
   * Antes viajaba un `Date.now()` del navegador y el servidor lo restaba de SU
   * reloj. Son dos máquinas: con el reloj del visitante un segundo adelantado,
   * la resta daba menos que el umbral y el envío se rechazaba SIEMPRE. Encima
   * los Workers de Cloudflare congelan `Date.now()` en la última operación de
   * E/S, así que el desfasaje era todavía mayor. Verificado contra el
   * deployment: 3564 ms de espera real rechazados por "demasiado rápido".
   *
   * `performance.now()` es monótono y las dos lecturas salen del mismo reloj:
   * el desfasaje entre máquinas deja de existir.
   */
  const inicio = performance.now();
  const marcarDuracion = (): void => {
    if (duracionField) duracionField.value = String(Math.round(performance.now() - inicio));
  };
  // También al vuelo, para el POST nativo de un navegador sin JavaScript de
  // nuestro lado pero con el script ya cargado.
  marcarDuracion();

  document.querySelectorAll<HTMLElement>('[data-project-choice]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const choice = trigger.dataset.projectChoice;
      if (!choice) return;
      const option = Array.from(form.elements).find(
        (element) =>
          element instanceof HTMLInputElement &&
          element.name === 'necesidad' &&
          element.value === choice,
      );
      if (option instanceof HTMLInputElement) option.checked = true;
    });
  });

  // Al corregir un campo con error, el mensaje se va solo. No esperamos al submit.
  for (const name of CAMPOS) {
    const input = form.elements.namedItem(name);
    if (!(input instanceof HTMLInputElement)) continue;
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setError(form, name, null);
    });
  }

  function mostrarAlternativas(mensaje: string): void {
    if (status) status.textContent = mensaje;
    if (alternativas) alternativas.hidden = false;
  }

  let enviando = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    // Doble submit: además de deshabilitar el botón, se corta acá por si el
    // envío llega por Enter mientras el botón está en "Enviando…".
    if (enviando) return;

    // Se actualiza justo antes de leer: es el tiempo que el formulario estuvo
    // realmente en pantalla.
    marcarDuracion();

    const campos = leerCampos(form);
    const errores = validarLead(campos);

    for (const name of CAMPOS) setError(form, name, errores[name] ?? null);

    const fallidos = CAMPOS.filter((name) => errores[name]);
    if (fallidos.length > 0) {
      if (status) {
        status.textContent =
          fallidos.length === 1
            ? 'Revisá el campo marcado y volvé a intentar.'
            : `Revisá los ${fallidos.length} campos marcados y volvé a intentar.`;
      }
      const primero = form.elements.namedItem(fallidos[0]!);
      if (primero instanceof HTMLInputElement) primero.focus();
      return;
    }

    enviando = true;
    if (boton) {
      boton.disabled = true;
      boton.dataset.enviando = 'true';
    }
    if (alternativas) alternativas.hidden = true;
    if (status) status.textContent = 'Enviando…';

    try {
      const respuesta = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(campos),
      });

      const cuerpo: unknown = await respuesta.json().catch(() => null);
      const ok =
        respuesta.ok &&
        typeof cuerpo === 'object' &&
        cuerpo !== null &&
        (cuerpo as { ok?: boolean }).ok === true;

      if (ok) {
        window.dataLayer?.push({
          event: 'lead_form_submit',
          necesidad: String(campos.necesidad ?? ''),
        });

        /*
         * ── La conversión va ACÁ y en ningún otro lado ──────────────────
         *
         * Dentro de este `if`, que es la única rama donde `/api/consulta`
         * respondió 2xx **y** el cuerpo trajo `ok: true`. Las dos condiciones,
         * no una: un 200 con `{ ok: false }` es un fallo.
         *
         * Queda fuera, por construcción:
         *   · cargar la página            — nunca se ejecuta este handler
         *   · tocar "Enviar"              — antes pasa la validación
         *   · un campo inválido           — corta arriba con `return`
         *   · el endpoint falla o 5xx     — `ok` es false, cae al else
         *   · doble clic                  — `enviando` + botón deshabilitado,
         *                                   y `conversionEnviada` por si acaso
         */
        registrarConversion(() => {
          // `?ok=1` es la marca de un envío real. Se usa el mismo mecanismo
          // que la redirección sin JavaScript de la función, para no tener
          // dos. /gracias la lee y así no afirma haber recibido una consulta
          // cuando alguien entró a la URL por su cuenta.
          window.location.assign('/gracias?ok=1');
        });
        return;
      }

      const code = (cuerpo as { code?: string } | null)?.code;
      const mensajeServidor = (cuerpo as { mensaje?: string } | null)?.mensaje;

      if (code === 'invalido') {
        const remotos = (cuerpo as { errores?: Record<string, string> }).errores ?? {};
        for (const name of CAMPOS) setError(form, name, remotos[name] ?? null);
        if (status) status.textContent = 'Revisá los campos marcados y volvé a intentar.';
      } else if (mensajeServidor) {
        if (status) status.textContent = mensajeServidor;
      } else {
        mostrarAlternativas(
          'No pudimos enviar la consulta. Escribinos por WhatsApp o por mail y la resolvemos igual.',
        );
      }
    } catch {
      mostrarAlternativas(
        'No pudimos enviar la consulta: revisá tu conexión. También podés escribirnos directo.',
      );
    } finally {
      enviando = false;
      if (boton) {
        boton.disabled = false;
        delete boton.dataset.enviando;
      }
    }
  });
}

init();
document.addEventListener('astro:page-load', init);
