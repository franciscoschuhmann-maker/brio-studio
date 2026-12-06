import { test, expect } from '@playwright/test';
import { analytics } from '../../src/config/site';

/**
 * Taxonomía de medición: cuatro eventos y ninguno más.
 *
 * Se resuelve con un listener delegado que deduce todo del `href` y de la
 * sección, así que estas pruebas también protegen contra el efecto contrario:
 * que un cambio de estructura deje de medir algo sin que nadie lo note.
 *
 * Mientras `analytics.gtmId` sea null, los eventos se encolan en el dataLayer
 * y no viajan a ningún lado. Eso es lo que se verifica primero.
 */

/** Frena la navegación para poder leer el dataLayer después de cada click. */
async function frenarNavegacion(page: import('@playwright/test').Page): Promise<void> {
  await page.evaluate(() => {
    document.addEventListener('click', (e) => e.preventDefault(), true);
  });
}

const capa = (page: import('@playwright/test').Page) => page.evaluate(() => window.dataLayer ?? []);

test.describe('Medición', () => {
  test('el dataLayer existe aunque no haya GTM activo', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => Array.isArray(window.dataLayer))).toBe(true);
  });

  test('la única medición de terceros es la etiqueta de Google Ads', async ({ page }) => {
    /*
     * Esta prueba decía "sin ID de medición no se carga ningún script de
     * terceros" y valía mientras el sitio no medía nada. Ahora hay una etiqueta
     * de Google Ads cargada a propósito, así que el invariante cambió: no es
     * "ninguna medición", es "ninguna que no sea la declarada".
     *
     * Sigue siendo la misma protección de fondo. Que entre un tracker de más
     * —Analytics, Meta, Hotjar, un chat que espía— es exactamente la clase de
     * cosa que se cuela sin que nadie la note y que la política de privacidad
     * pasaría a no declarar.
     */
    const externos: string[] = [];
    page.on('request', (r) => {
      const url = r.url();
      if (!url.includes('localhost')) externos.push(url);
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    /* GTM sigue apagado: `analytics.gtmId` es null. */
    expect(
      externos.filter((u) => /googletagmanager\.com\/gtm\.js/.test(u)),
      'no debería cargarse GTM sin un contenedor real',
    ).toEqual([]);

    /* La etiqueta de Ads, exactamente una y con el ID de la config. */
    const gtag = externos.filter((u) => /googletagmanager\.com\/gtag\/js/.test(u));
    expect(gtag, 'la etiqueta de Ads tiene que cargarse una sola vez').toHaveLength(1);
    expect(gtag[0]).toContain(`id=${analytics.adsId}`);

    /* Y nada más. `doubleclick` queda permitido porque es el propio dominio de
       medición de Ads, no un tercero distinto. */
    const permitidos = /googletagmanager\.com|doubleclick\.net|google\.com\/ads/;
    const intrusos = externos.filter(
      (u) =>
        /analytics|facebook|hotjar|clarity|segment|mixpanel|tiktok/i.test(u) && !permitidos.test(u),
    );
    expect(intrusos, 'se coló un tracker que nadie declaró').toEqual([]);
  });

  test('un CTA a contacto se registra con su ubicación', async ({ page }) => {
    await page.goto('/');
    await frenarNavegacion(page);

    // `:visible`: en celular el primer enlace a #contacto vive dentro del panel
    // del menú, que está cerrado. Un click forzado sobre algo oculto no
    // dispara nada y la prueba pasaría a no probar nada.
    await page.locator('a[href="/#contacto"]:visible').first().click();

    const eventos = await capa(page);
    const cta = eventos.find((e) => e.event === 'cta_click');
    expect(cta).toBeTruthy();
    expect(cta!.destino).toBe('contacto');
    expect(cta!.ubicacion).toBeTruthy();
  });

  test('abrir una demo desde el portfolio se registra con cuál es', async ({ page }) => {
    await page.goto('/');
    await page.locator('#trabajos').scrollIntoViewIfNeeded();
    await frenarNavegacion(page);

    // La ficha visible es la del proyecto en escena; las otras tres existen
    // en el DOM pero ocultas, y un clic forzado sobre algo oculto no dispara
    // nada: la prueba pasaría sin probar nada.
    await page.locator('#trabajos a[href^="/demos/"]:visible').first().click();

    const eventos = await capa(page);
    const cta = eventos.find((e) => e.event === 'cta_click' && e.destino === 'demo');
    expect(cta, 'no se registró la apertura de la demo').toBeTruthy();
    /*
     * `destino` y `ubicacion` envejecen distinto, a propósito.
     *
     *   · `destino` es del EMBUDO: 'portfolio', 'precios', 'contacto'. Son
     *     las etiquetas que ya viajan a Ads y a GA4, y renombrarlas cortaría
     *     la serie histórica en dos. Por eso `medicion.ts` mapea las anclas
     *     nuevas Y las viejas al mismo balde, y sigue diciendo 'portfolio'.
     *
     *   · `ubicacion` es ESTRUCTURAL: dice desde qué sección se hizo clic y
     *     sale del `id` real del DOM. Acá conservar el nombre viejo sería
     *     peor: el reporte diría "portfolio" y la página dice "Trabajos", y
     *     el que lee el tablero no sabe de qué le hablan.
     *
     * Así que el capítulo se renombró y esta etiqueta lo siguió.
     */
    expect(cta!.ubicacion).toBe('trabajos');
    expect(['barberia', 'cafeteria', 'escritor', 'empresa']).toContain(cta!.demo);
  });

  test('cargar una demo emite demo_view', async ({ page }) => {
    await page.goto('/demos/cafeteria');
    const eventos = await capa(page);
    expect(eventos.find((e) => e.event === 'demo_view')?.demo).toBe('cafeteria');
  });

  test('la home no emite demo_view', async ({ page }) => {
    await page.goto('/');
    const eventos = await capa(page);
    expect(eventos.some((e) => e.event === 'demo_view')).toBe(false);
  });

  test('el envío confirmado emite lead_form_submit una sola vez', async ({ page }) => {
    // El envío navega a /gracias y eso destruye el dataLayer de la página. Los
    // eventos se sacan a Node en el momento en que se emiten, así sobreviven a
    // la navegación.
    const emitidos: Record<string, unknown>[] = [];
    await page.exposeFunction('registrarParaLaPrueba', (evento: Record<string, unknown>) => {
      emitidos.push(evento);
    });
    await page.addInitScript(() => {
      window.dataLayer = window.dataLayer ?? [];
      const original = window.dataLayer.push.bind(window.dataLayer);
      window.dataLayer.push = (...args: Record<string, unknown>[]) => {
        for (const a of args) {
          (
            window as unknown as { registrarParaLaPrueba: (e: unknown) => void }
          ).registrarParaLaPrueba(a);
        }
        return original(...args);
      };
    });

    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );

    await page.goto('/#contacto');
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page).toHaveURL(/\/gracias\?ok=1$/);

    const envios = emitidos.filter((e) => e.event === 'lead_form_submit');
    expect(envios).toHaveLength(1);
  });

  test('un envío que falla NO emite lead_form_submit', async ({ page }) => {
    // El evento marca conversión: si se emitiera igual, las métricas contarían
    // consultas que nunca llegaron.
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 503, json: { ok: false, code: 'sin-destino' } }),
    );

    await page.goto('/#contacto');
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('[data-form-fallback]')).toBeVisible();
    const eventos = await capa(page);
    expect(eventos.some((e) => e.event === 'lead_form_submit')).toBe(false);
  });

  test('no se mide lo que no empuja a la conversión', async ({ page }) => {
    await page.goto('/');
    await frenarNavegacion(page);

    await page.locator('footer a[href="/privacidad"]').first().click({ force: true });

    const eventos = await capa(page);
    expect(eventos.some((e) => e.event === 'cta_click')).toBe(false);
  });
});
