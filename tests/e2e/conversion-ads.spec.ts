import { test, expect, type Page } from '@playwright/test';

/**
 * ══════════════════════════════════════════════════════════════════════════
 * Conversión de Google Ads.
 *
 * Una conversión mal disparada no rompe la página: rompe las DECISIONES DE
 * PLATA que se toman con ese número. Si cada visita cuenta como consulta, el
 * costo por conversión que muestra Ads es ficción y la campaña se optimiza
 * hacia el lado equivocado sin que nada parezca estar fallando.
 *
 * Por eso lo que se prueba acá no es tanto que la conversión SE DISPARE, sino
 * sobre todo que NO se dispare: al cargar la página, al tocar Enviar, con un
 * campo inválido y cuando el endpoint falla.
 *
 * La etiqueta real de Google nunca se carga en estas pruebas: se reemplaza
 * `window.gtag` por un espía antes de que corra cualquier script de la página.
 * Así no se pega a la red de Google desde CI ni se ensucian las estadísticas
 * de la cuenta con envíos de prueba.
 * ══════════════════════════════════════════════════════════════════════════
 */

const SEND_TO = 'AW-18393942596/SW55CKeo9eIcEMSU9cJE';

type Conversion = { send_to?: string; value?: number; currency?: string };

/**
 * Instala el espía ANTES de cualquier script de la página.
 *
 * `addInitScript` corre en cada documento nuevo antes que el código del sitio,
 * así que el `window.gtag = gtag` de la etiqueta real no llega a pisarlo: el
 * componente comprueba `__brioGtagCargado` y se va sin tocar nada.
 */
async function espiarGtag(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __conversiones: Conversion[];
      __eventos: string[];
      __brioGtagCargado?: boolean;
      gtag: (...args: unknown[]) => void;
      dataLayer: unknown[];
    };
    w.__conversiones = [];
    w.__eventos = [];
    w.dataLayer = w.dataLayer || [];
    w.__brioGtagCargado = true;

    w.gtag = (...args: unknown[]) => {
      const [tipo, nombre, datos] = args as [string, string, Conversion & Record<string, unknown>];
      w.__eventos.push(`${tipo}:${nombre ?? ''}`);
      if (tipo === 'event' && nombre === 'conversion') {
        const registro = {
          send_to: datos?.send_to,
          value: datos?.value,
          currency: datos?.currency,
        };
        w.__conversiones.push(registro);

        /*
         * Y se guarda además en sessionStorage.
         *
         * El éxito navega a /gracias, y con la navegación se pierde todo lo que
         * viva en `window`. Leer la conversión "justo antes" de que eso pase es
         * una carrera que a veces se gana y a veces no: una prueba intermitente
         * es peor que no tenerla. sessionStorage es del origen, no del
         * documento, así que sobrevive al salto y se lee tranquilo al llegar.
         */
        const previas = JSON.parse(sessionStorage.getItem('__conv') ?? '[]') as unknown[];
        previas.push(registro);
        sessionStorage.setItem('__conv', JSON.stringify(previas));

        /* La etiqueta real llama al callback cuando el evento salió. Se imita
           para que el flujo de navegación siga igual que en producción. */
        const cb = datos?.['event_callback'];
        if (typeof cb === 'function') (cb as () => void)();
      }
    };
  });
}

const contar = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { __conversiones: unknown[] }).__conversiones.length);

/** Conversiones acumuladas en el origen, sobrevivan o no a una navegación. */
const registradas = (page: Page): Promise<Conversion[]> =>
  page.evaluate(() => JSON.parse(sessionStorage.getItem('__conv') ?? '[]') as Conversion[]);

test.describe('Conversión de Google Ads', () => {
  test.beforeEach(async ({ page }) => {
    await espiarGtag(page);
  });

  test('la etiqueta global se carga UNA sola vez', async ({ page }) => {
    await page.goto('/');
    const etiquetas = await page.evaluate(
      () => document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length,
    );
    expect(etiquetas, 'la etiqueta gtag tiene que estar exactamente una vez').toBe(1);
  });

  test('cargar la página NO genera conversión', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(600);
    /* Se recorre la home entera: ninguna sección puede disparar nada. */
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 800) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        await new Promise((r) => setTimeout(r, 30));
      }
    });
    expect(await contar(page)).toBe(0);
  });

  test('visitar /gracias directamente NO genera conversión', async ({ page }) => {
    /* Alguien puede entrar a la URL a mano o tenerla en el historial. La
       conversión vive en el envío, no en la página de agradecimiento. */
    await page.goto('/gracias');
    await page.waitForTimeout(400);
    expect(await contar(page)).toBe(0);

    await page.goto('/gracias?ok=1');
    await page.waitForTimeout(400);
    expect(await contar(page), 'ni siquiera con ?ok=1 puesto a mano').toBe(0);
  });

  test('un formulario inválido NO genera conversión', async ({ page }) => {
    await page.goto('/');
    let hubopost = false;
    await page.route('**/api/consulta', (route) => {
      hubopost = true;
      return route.fulfill({ status: 200, json: { ok: true } });
    });

    /* Vacío: falla la validación del cliente y no llega a postear. */
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await page.waitForTimeout(500);
    expect(hubopost, 'un formulario vacío no debería postear').toBe(false);
    expect(await contar(page)).toBe(0);

    /* Nombre sin contacto: sigue siendo inválido. */
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await page.waitForTimeout(500);
    expect(await contar(page)).toBe(0);
    await expect(page).not.toHaveURL(/\/gracias/);
  });

  test('si /api/consulta falla, NO genera conversión', async ({ page }) => {
    await page.goto('/');
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 503, json: { ok: false, code: 'sin-destino' } }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await page.waitForTimeout(900);

    expect(await contar(page), 'un 503 no es una consulta recibida').toBe(0);
    await expect(page).not.toHaveURL(/\/gracias/);
  });

  test('un 200 con ok:false tampoco genera conversión', async ({ page }) => {
    /* El caso traicionero: el HTTP salió bien pero el cuerpo dice que no. Si
       la compuerta mirara sólo `response.ok`, esto contaría como conversión. */
    await page.goto('/');
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 200, json: { ok: false, code: 'entrega-fallida' } }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await page.waitForTimeout(900);

    expect(await contar(page)).toBe(0);
    await expect(page).not.toHaveURL(/\/gracias/);
  });

  test('la red caída NO genera conversión', async ({ page }) => {
    await page.goto('/');
    await page.route('**/api/consulta', (route) => route.abort('failed'));

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await page.waitForTimeout(900);

    expect(await contar(page)).toBe(0);
  });

  test('un envío exitoso genera EXACTAMENTE una conversión, con sus datos', async ({ page }) => {
    await page.goto('/');
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    /* El flujo normal tiene que seguir funcionando: la medición no puede
       quedarse con la navegación ni demorarla. */
    await expect(page).toHaveURL(/\/gracias\?ok=1$/);

    const conv = await registradas(page);
    expect(conv.length, 'tiene que haber exactamente una conversión').toBe(1);
    expect(conv[0]!.send_to).toBe(SEND_TO);
    expect(conv[0]!.value).toBe(1);
    expect(conv[0]!.currency).toBe('ARS');
  });

  test('el doble clic NO genera dos conversiones', async ({ page }) => {
    await page.goto('/');
    let posteos = 0;
    await page.route('**/api/consulta', async (route) => {
      posteos += 1;
      /* Respuesta lenta a propósito: abre la ventana real en la que alguien
         impaciente vuelve a tocar el botón. */
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const boton = page.locator('[data-lead-form] button[type="submit"]');
    await boton.click();
    /* Dos clics más sin esperar. `force` porque el botón ya está deshabilitado:
       justamente se quiere comprobar que ni forzándolo entra de nuevo. */
    await boton.click({ force: true, timeout: 2000 }).catch(() => {});
    await boton.click({ force: true, timeout: 2000 }).catch(() => {});

    await expect(page).toHaveURL(/\/gracias\?ok=1$/);

    expect(posteos, 'el botón deshabilitado tiene que evitar el segundo POST').toBe(1);
    const conv = await registradas(page);
    expect(conv.length, 'una sola conversión por más clics que haya').toBe(1);
  });
});
