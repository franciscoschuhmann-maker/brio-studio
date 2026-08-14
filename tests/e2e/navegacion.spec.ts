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

    // El primer enlace del panel recibe el foco al abrir.
    await expect(panel.getByRole('link', { name: 'Soluciones' })).toBeFocused();

    // Escape cierra y devuelve el foco al botón.
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('el menú móvil se cierra al elegir una sección', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'El menú hamburguesa sólo existe bajo 1024px.');

    await page.goto('/');
    await page.locator('[data-menu-toggle]').click();
    await page.locator('[data-menu-panel]').getByRole('link', { name: 'Precios' }).click();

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

    const cta = page.getByRole('link', { name: 'Solicitar cotización' }).first();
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
      ['/gracias', 'Listo, recibimos tu consulta.'],
    ] as const) {
      await page.goto(ruta);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(encabezado);
    }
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
        'noindex, nofollow',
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
