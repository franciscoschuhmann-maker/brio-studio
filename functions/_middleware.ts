/**
 * Una sola versión canónica del sitio, resuelta en el borde.
 *
 * ── El problema ──────────────────────────────────────────────────────────
 *
 * Cloudflare Pages sirve el deployment de producción en TRES hosts a la vez, y
 * los tres devolvían 200 con el sitio entero:
 *
 *   https://briostudio.com.ar           ← el que queremos
 *   https://www.briostudio.com.ar       ← porque está como Custom domain
 *   https://landing-proyecto.pages.dev  ← siempre; no se puede desactivar
 *
 * Agregar `www` como Custom domain NO crea un redirect: crea un segundo sitio
 * idéntico. Y ninguno de los tres lleva `x-robots-tag: noindex`, porque los
 * tres son la rama de producción. Quedaban tres copias indexables del mismo
 * contenido compitiendo entre sí.
 *
 * ── Por qué acá y no en `_redirects` ─────────────────────────────────────
 *
 * El primer intento fue un `public/_redirects` con el host en el origen:
 *
 *   https://www.briostudio.com.ar/* https://briostudio.com.ar/:splat 301
 *
 * El archivo se sube —wrangler lo reporta— y no hace nada. `_redirects` de
 * Pages sólo acepta RUTAS en el origen, no hosts, y descarta en silencio las
 * líneas que no entiende. Verificado contra producción: seguía devolviendo 200
 * en `www` en vez de 301.
 *
 * La alternativa sin código es una Redirect Rule en el panel de Cloudflare, que
 * corre antes que Pages y no gasta invocaciones. Es más barata. Se eligió el
 * middleware porque queda versionado con el sitio: si mañana se recrea el
 * proyecto, el redirect viaja en el repositorio en vez de ser un paso manual
 * que alguien tiene que acordarse de repetir.
 *
 * ── Cuidados ─────────────────────────────────────────────────────────────
 *
 * Esto corre en TODAS las peticiones, incluidos los assets y `/api/consulta`.
 * Por eso hace una sola cosa y delega en `next()` de inmediato: cualquier error
 * acá voltea el sitio entero, no una ruta.
 *
 * `HOST_CANONICO` está escrito y no sale de la config del sitio a propósito:
 * las Functions no comparten el bundle con Astro, y una importación desde
 * `src/` acoplaría el borde al build del cliente.
 */
const HOST_CANONICO = 'briostudio.com.ar';

/** Hosts que sirven el mismo contenido y tienen que ceder al canónico. */
const HOSTS_DUPLICADOS = new Set(['www.briostudio.com.ar', 'landing-proyecto.pages.dev']);

/*
 * Contexto tipado a mano, igual que en `api/consulta.ts` y por el mismo motivo:
 * no vale la pena traer `@cloudflare/workers-types` como dependencia por los
 * dos únicos archivos del borde. `next()` devuelve la respuesta que Pages
 * hubiera dado sin nosotros.
 */
interface Contexto {
  request: Request;
  next: () => Promise<Response>;
}

export const onRequest = async (context: Contexto): Promise<Response> => {
  const url = new URL(context.request.url);

  if (HOSTS_DUPLICADOS.has(url.hostname)) {
    url.hostname = HOST_CANONICO;
    /*
     * 301 y no 302: es permanente de verdad, y así se consolida la autoridad en
     * un solo host. Los navegadores lo cachean con ganas, así que para dar
     * marcha atrás no alcanza con revertir esto: hay que esperar el caché.
     *
     * Se conservan ruta, query y fragmento, porque `URL` sólo cambia el host.
     * Un enlace viejo a www.briostudio.com.ar/demos/barberia cae en la demo y
     * no en la home.
     */
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
};
