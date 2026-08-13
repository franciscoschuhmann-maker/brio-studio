/**
 * Preservación de UTMs.
 *
 * Google Ads manda a la landing con ?utm_source=...&gclid=... Si el usuario
 * navega a otra página o abre WhatsApp, esos parámetros se pierden y el lead
 * queda sin origen. Acá los guardamos una sola vez por sesión y los volvemos a
 * inyectar en los enlaces internos y en el mensaje de WhatsApp.
 *
 * No se guardan datos personales: sólo parámetros de campaña de la propia URL.
 * Se usa sessionStorage (se borra al cerrar la pestaña), no cookies.
 */

const KEY = 'lp:utm';
const TRACKED = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
] as const;

export type UtmBag = Partial<Record<(typeof TRACKED)[number], string>>;

function read(): UtmBag {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as UtmBag) : {};
  } catch {
    return {};
  }
}

function capture(): UtmBag {
  const params = new URLSearchParams(window.location.search);
  const stored = read();
  const found: UtmBag = {};

  for (const key of TRACKED) {
    const value = params.get(key);
    // Recortamos por las dudas: un parámetro absurdo no debería viajar entero.
    if (value) found[key] = value.slice(0, 200);
  }

  // La primera atribución gana: no pisamos el origen original de la sesión.
  const merged: UtmBag = { ...found, ...stored };

  if (Object.keys(merged).length > 0) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(merged));
    } catch {
      /* modo privado o storage lleno: seguimos sin persistir */
    }
  }

  return merged;
}

export function getUtms(): UtmBag {
  return read();
}

/** Devuelve las UTMs como texto legible para pegar en un mensaje. */
export function utmsAsText(): string {
  const bag = read();
  const entries = Object.entries(bag);
  if (entries.length === 0) return '';
  return entries.map(([k, v]) => `${k}=${v}`).join(' · ');
}

/** Agrega las UTMs guardadas a los enlaces internos que aún no las tengan. */
function decorateInternalLinks(bag: UtmBag): void {
  const entries = Object.entries(bag);
  if (entries.length === 0) return;

  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
    // Los anclas puros no necesitan parámetros.
    if (link.getAttribute('href')?.startsWith('/#')) continue;
    try {
      const url = new URL(link.href);
      for (const [key, value] of entries) {
        if (!url.searchParams.has(key)) url.searchParams.set(key, value);
      }
      link.href = url.toString();
    } catch {
      /* href raro: lo dejamos como está */
    }
  }
}

function init(): void {
  const bag = capture();
  decorateInternalLinks(bag);
}

init();
document.addEventListener('astro:page-load', init);
