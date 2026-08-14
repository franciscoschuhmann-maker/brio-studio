import { test, expect } from '@playwright/test';

/**
 * El formulario v2 tiene CUATRO campos y sólo DOS obligatorios.
 * Se quitaron "nombre del negocio", "¿a qué te dedicás?" y "¿ya tenés página?":
 * eran un relevamiento, no un primer contacto. Estos tests protegen esa
 * decisión: si alguien vuelve a agregar campos obligatorios, fallan.
 */
test.describe('Formulario de consulta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contacto');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  });

  test('pide cuatro campos y ninguno más', async ({ page }) => {
    const form = page.locator('[data-lead-form]');

    for (const id of ['f-nombre', 'f-contacto', 'f-mensaje']) {
      await expect(page.locator(`label[for="${id}"]`), `falta el label de #${id}`).toHaveCount(1);
    }
    await expect(form.locator('legend')).toHaveText('¿Qué tipo de proyecto es?');

    // El honeypot no cuenta: está oculto y es el único extra permitido.
    const visibles = form.locator(
      'input:not([type="hidden"]):not([type="radio"]):not(#f-website), textarea',
    );
    await expect(visibles).toHaveCount(3);

    // Los campos que se sacaron no pueden volver.
    for (const id of ['f-proyecto', 'f-rubro']) {
      await expect(page.locator(`#${id}`), `#${id} debería estar eliminado`).toHaveCount(0);
    }
    await expect(form.locator('[name="tieneWeb"]')).toHaveCount(0);
  });

  test('sólo el nombre y el contacto son obligatorios', async ({ page }) => {
    const form = page.locator('[data-lead-form]');
    await expect(form.locator('[required]')).toHaveCount(2);
    await expect(page.locator('#f-nombre')).toHaveAttribute('required', '');
    await expect(page.locator('#f-contacto')).toHaveAttribute('required', '');
  });

  test('bloquea el envío vacío y marca el primer campo', async ({ page }) => {
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeVisible();
    await expect(page.locator('#f-nombre')).toBeFocused();
    await expect(page.locator('[data-form-status]')).toContainText('camp');
    await expect(page).toHaveURL(/#contacto$/);
  });

  test('el error se limpia al corregir el campo', async ({ page }) => {
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#f-nombre').fill('Francisco');
    await expect(page.locator('#f-nombre')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeHidden();
  });

  test('rechaza un contacto que no es ni mail ni teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('no-es-nada');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('#f-contacto')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-contacto')).toContainText('mail válido o un teléfono');
  });

  test('acepta mail y también teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    for (const valor of ['hola@ejemplo.com', '1155667788']) {
      await page.locator('#f-contacto').fill(valor);
      await page.locator('#f-nombre').click();
      await expect(page.locator('#f-contacto')).not.toHaveAttribute('aria-invalid', 'true');
    }
  });

  test('un envío válido deriva a WhatsApp y termina en /gracias', async ({ page, context }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.locator('[data-lead-form] button[type="submit"]').click(),
    ]);

    const url = decodeURIComponent(popup.url()).replace(/\+/g, ' ');
    expect(url).toMatch(/wa\.me|api\.whatsapp\.com/);
    expect(url).toContain('Nombre: Francisco');
    expect(url).toContain('Contacto: hola@ejemplo.com');
    expect(url).toContain('Proyecto: Web para mi empresa o negocio');

    await expect(page).toHaveURL(/\/gracias/);
  });

  test('preserva las UTMs de la campaña en el mensaje', async ({ page, context }) => {
    await page.goto('/?utm_source=google&utm_campaign=empresas&gclid=abc123');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.locator('[data-lead-form] button[type="submit"]').click(),
    ]);

    const url = decodeURIComponent(popup.url()).replace(/\+/g, ' ');
    expect(url).toContain('utm_source=google');
    expect(url).toContain('utm_campaign=empresas');
    expect(url).toContain('gclid=abc123');
  });

  test('el honeypot descarta bots sin abrir WhatsApp', async ({ page, context }) => {
    let abrioPopup = false;
    context.on('page', () => {
      abrioPopup = true;
    });

    await page.locator('#f-nombre').fill('Bot');
    await page.locator('#f-contacto').fill('bot@spam.com');
    await page.locator('#f-website').fill('http://spam.example', { force: true });

    await page.locator('[data-lead-form] button[type="submit"]').click();
    await expect(page).toHaveURL(/\/gracias/);
    expect(abrioPopup).toBe(false);
  });

  test('la solución elegida en los paquetes llega preseleccionada', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Cotizar mi web personal' }).click();
    await expect(page.getByLabel('Web personal o marca personal')).toBeChecked();
  });

  test('no se guarda nada del lead en el navegador', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const guardado = await page.evaluate(() => ({
      local: { ...localStorage },
      session: { ...sessionStorage },
    }));

    const serializado = JSON.stringify(guardado);
    expect(serializado).not.toContain('Francisco');
    expect(serializado).not.toContain('hola@ejemplo.com');
    expect(Object.keys(guardado.local)).toHaveLength(0);
  });
});
