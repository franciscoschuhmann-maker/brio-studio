import { test, expect } from '@playwright/test';

test.describe('Navegación y teclado', () => {
  test('el menú móvil abre, cierra y atrapa el foco', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'El menú hamburguesa sólo existe bajo 1024px.');

    await page.goto('/');

    const toggle = page.locator('[data-menu-toggle]');
    const panel = page.locator('[data-menu-panel]');

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();

    /*
     * El foco entra al panel al abrir.
     *
     * Antes esta prueba exigía que cayera en "Soluciones", que era el primer
     * elemento enfocable cuando el panel era una cortina de enlaces sueltos. La
     * hoja de la dirección 1b abre con una barra que tiene la marca y un botón
     * "Cerrar", así que el primero es ése, y está bien que lo sea: es el patrón
     * habitual de una hoja y es lo primero que se ve al abrirla.
     *
     * Lo que esta prueba cuida no era CUÁL elemento, era que el foco no se
     * quede afuera del panel. Eso es lo que se verifica ahora, y además que el
     * primer parador sea algo con nombre accesible.
     */
    const enfocado = page.locator('[data-menu-panel] :focus');
    await expect(enfocado).toHaveCount(1);
    await expect(enfocado).toHaveAccessibleName(/cerrar|soluciones/i);

    // Y las opciones siguen alcanzables con el teclado desde ahí.
    await page.keyboard.press('Tab');
    // El rótulo sale de `nav.primary`, no escrito acá: cuando se renombró
    // "Soluciones" a "Servicios y precios" esta prueba falló por el nombre y
    // no por el foco, que es lo que de verdad está midiendo.
    const { nav } = await import('../../src/config/site.ts');
    await expect(panel.getByRole('link', { name: nav.primary[0]!.label })).toBeFocused();

    // Escape cierra y devuelve el foco al botón.
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('el menú móvil se cierra al elegir una sección', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'El menú hamburguesa sólo existe bajo 1024px.');

    await page.goto('/');
    await page.locator('[data-menu-toggle]').click();
    const { nav: menu } = await import('../../src/config/site.ts');
    await page
      .locator('[data-menu-panel]')
      .getByRole('link', { name: menu.primary[0]!.label })
      .click();

    await expect(page.locator('[data-menu-panel]')).toBeHidden();
  });

  test('el enlace de salto al contenido funciona con teclado', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');

    const salto = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(salto).toBeFocused();
    await expect(salto).toBeVisible();
  });

  test('el foco es visible en los controles principales', async ({ page }) => {
    await page.goto('/');

    const cta = page.getByRole('link', { name: 'Pedir propuesta' }).first();
    await cta.focus();

    const outline = await cta.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { width: cs.outlineWidth, style: cs.outlineStyle };
    });

    expect(outline.style).not.toBe('none');
    expect(parseFloat(outline.width)).toBeGreaterThan(0);
  });

  test('las páginas legales y utilitarias responden', async ({ page }) => {
    for (const [ruta, encabezado] of [
      ['/privacidad', 'Política de privacidad'],
      ['/terminos', 'Términos y condiciones'],
    ] as const) {
      await page.goto(ruta);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(encabezado);
    }
  });

  test('/gracias confirma sólo si de verdad se envió algo', async ({ page }) => {
    // Entrar por la URL directa —un marcador, el botón de atrás, un enlace
    // compartido— no puede afirmar "recibimos tu consulta". La marca `?ok=1`
    // la ponen los dos caminos de envío: el `fetch` y la redirección 303 de
    // la función para navegadores sin JavaScript.
    await page.goto('/gracias?ok=1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Listo, recibimos tu consulta.',
    );

    await page.goto('/gracias');
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(
      'Listo, recibimos tu consulta.',
    );
    await expect(page.locator('[data-detalle]')).toContainText('sin pasar por el formulario');
  });

  test('la 404 responde 404 y ofrece salida', async ({ page }) => {
    const response = await page.goto('/una-ruta-que-no-existe');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página no existe.');
    // Scope a `main`: el logo de la nav también tiene un nombre con "ir al inicio".
    await expect(page.locator('main').getByRole('link', { name: 'Ir al inicio' })).toBeVisible();
  });

  test('gracias y 404 están fuera del índice de buscadores', async ({ page }) => {
    for (const ruta of ['/gracias', '/404']) {
      await page.goto(ruta);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      );
    }
  });

  test('el botón de WhatsApp aparece recién después del hero', async ({ page }) => {
    await page.goto('/');
    const fab = page.locator('[data-whatsapp][data-source="fab"]');

    await expect(fab).not.toHaveAttribute('data-visible', '');

    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }));
    await page.waitForTimeout(400);

    await expect(fab).toHaveAttribute('data-visible', '');
    await expect(fab).toHaveAttribute('rel', /noopener/);
  });
});

/**
 * El encabezado es `fixed` y mide 4.5rem. Como es transparente arriba de todo,
 * un primer contenido mal espaciado SE VE igual y el problema pasa
 * desapercibido: aparece recién al scrollear un pixel, cuando la barra se
 * vuelve opaca y lo tapa.
 *
 * Pasó de verdad: el eyebrow del hero arrancaba en y=54 contra una barra de 73,
 * y el título de las páginas legales en y=64.
 */
test.describe('Despeje del encabezado fijo', () => {
  // Sólo las páginas del estudio. Las demos no llevan este encabezado: usan su
  // propia barra `sticky`, que empuja el contenido en vez de taparlo.
  const rutas = ['/', '/privacidad', '/terminos', '/gracias', '/404'];

  for (const ruta of rutas) {
    test(`el primer contenido de ${ruta} no queda detrás de la barra`, async ({ page }) => {
      await page.goto(ruta);

      const medidas = await page.evaluate(() => {
        const nav = document.querySelector('#site-nav');
        if (!nav) return null;
        const raiz = document.querySelector('main') ?? document.body;
        const primero = raiz.querySelector('h1, h2, p, .eyebrow');
        if (!primero) return null;
        return {
          barra: nav.getBoundingClientRect().bottom,
          contenido: primero.getBoundingClientRect().top,
        };
      });

      expect(medidas, `no encontré barra ni contenido en ${ruta}`).not.toBeNull();
      expect(
        medidas!.contenido,
        `el contenido arranca en ${medidas!.contenido} y la barra termina en ${medidas!.barra}`,
      ).toBeGreaterThanOrEqual(medidas!.barra);
    });
  }
});
