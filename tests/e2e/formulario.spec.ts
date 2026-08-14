import { test, expect } from '@playwright/test';

test.describe('Formulario de consulta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contacto');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  });

  test('todos los campos tienen label asociado', async ({ page }) => {
    for (const id of ['f-nombre', 'f-proyecto', 'f-rubro', 'f-contacto', 'f-mensaje']) {
      const label = page.locator(`label[for="${id}"]`);
      await expect(label, `falta el label de #${id}`).toHaveCount(1);
    }
  });

  test('bloquea el envío vacío y marca los campos', async ({ page }) => {
    await page.getByRole('button', { name: 'Quiero mi propuesta' }).click();

    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeVisible();
    await expect(page.locator('#f-nombre')).toBeFocused();

    // El resumen se anuncia por aria-live.
    await expect(page.locator('[data-form-status]')).toContainText('campos marcados');
    // Y no navegó a ningún lado.
    await expect(page).toHaveURL(/#contacto$/);
  });

  test('el error se limpia al corregir el campo', async ({ page }) => {
    await page.getByRole('button', { name: 'Quiero mi propuesta' }).click();
    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#f-nombre').fill('Francisco');
    await expect(page.locator('#f-nombre')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeHidden();
  });

  test('rechaza un contacto que no es ni mail ni teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-proyecto').fill('Estudio Test');
    await page.locator('#f-rubro').fill('Diseño');
    await page.locator('#f-contacto').fill('no-es-nada');

    await page.getByRole('button', { name: 'Quiero mi propuesta' }).click();

    await expect(page.locator('#f-contacto')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-contacto')).toContainText('mail válido o un teléfono');
  });

  test('acepta mail y también teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-proyecto').fill('Estudio Test');
    await page.locator('#f-rubro').fill('Diseño');

    for (const valor of ['hola@ejemplo.com', '1155667788']) {
      await page.locator('#f-contacto').fill(valor);
      await page.locator('#f-rubro').click(); // dispara el blur
      await expect(page.locator('#f-contacto')).not.toHaveAttribute('aria-invalid', 'true');
    }
  });

  test('un envío válido deriva a WhatsApp y termina en /gracias', async ({ page, context }) => {
    // La prueba inspecciona la URL armada, pero nunca debe transmitir el lead.
    // Respondemos localmente para que Chromium conserve la URL aunque la red
    // del entorno bloquee wa.me.
    await context.route(/https:\/\/(?:wa\.me|api\.whatsapp\.com)\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-proyecto').fill('Barbería Test');
    await page.locator('#f-rubro').fill('Barbería');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('button', { name: 'Quiero mi propuesta' }).click(),
    ]);

    // OJO: wa.me redirige a api.whatsapp.com, así que la URL final del popup
    // no contiene "wa.me". Lo que importa es el número y el mensaje armado.
    const url = decodeURIComponent(popup.url()).replace(/\+/g, ' ');
    expect(url).toMatch(/wa\.me|api\.whatsapp\.com/);
    expect(url).toContain('5490000000000');
    expect(url).toContain('Nombre: Francisco');
    expect(url).toContain('Proyecto: Barbería Test');
    expect(url).toContain('Actividad: Barbería');
    expect(url).toContain('Contacto: hola@ejemplo.com');

    await expect(page).toHaveURL(/\/gracias/);
  });

  test('preserva las UTMs de la campaña en el mensaje', async ({ page, context }) => {
    await context.route(/https:\/\/(?:wa\.me|api\.whatsapp\.com)\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }),
    );

    await page.goto('/?utm_source=google&utm_campaign=barberias&gclid=abc123');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-proyecto').fill('Test');
    await page.locator('#f-rubro').fill('Test');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('button', { name: 'Quiero mi propuesta' }).click(),
    ]);

    const url = decodeURIComponent(popup.url()).replace(/\+/g, ' ');
    expect(url).toContain('utm_source=google');
    expect(url).toContain('utm_campaign=barberias');
    expect(url).toContain('gclid=abc123');
  });

  test('el honeypot descarta bots sin abrir WhatsApp', async ({ page, context }) => {
    let abrioPopup = false;
    context.on('page', () => {
      abrioPopup = true;
    });

    await page.locator('#f-nombre').fill('Bot');
    await page.locator('#f-proyecto').fill('Bot');
    await page.locator('#f-rubro').fill('Bot');
    await page.locator('#f-contacto').fill('bot@spam.com');
    await page.locator('#f-website').fill('http://spam.example', { force: true });

    await page.getByRole('button', { name: 'Quiero mi propuesta' }).click();
    await expect(page).toHaveURL(/\/gracias/);

    // Se finge éxito, pero NO se manda el mensaje.
    expect(abrioPopup).toBe(false);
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
    // Sólo puede haber UTMs, y en esta visita no hay ninguna.
    expect(Object.keys(guardado.local)).toHaveLength(0);
  });
});
