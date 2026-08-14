import { test, expect } from '@playwright/test';

test.describe('Portfolio comercial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#portfolio').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta los cuatro casos en una retícula visible', async ({ page }) => {
    const cases = page.locator('#portfolio article');
    await expect(cases).toHaveCount(4);
    await expect(cases.first()).toBeVisible();
  });

  test('identifica cada proyecto y su tipo', async ({ page }) => {
    for (const brand of ['Filo Barbería', 'Mora Café', 'Elena Vidal', 'Nodal Ingeniería']) {
      await expect(page.locator('#portfolio').getByRole('heading', { name: brand })).toBeVisible();
    }
    // La aclaración de que son conceptuales va UNA sola vez, arriba de la
    // grilla, en vez de repetirse en cada tarjeta. Exigimos que exista y que
    // no vuelva a duplicarse por caso.
    const aclaracion = page
      .locator('#portfolio')
      .getByText(/Proyectos conceptuales creados para mostrar diferentes tipos de sitios/);
    await expect(aclaracion).toHaveCount(1);
    await expect(aclaracion).toBeVisible();
    await expect(
      page.locator('#portfolio article').getByText(/[Pp]royecto conceptual/),
    ).toHaveCount(0);
  });

  test('las capturas tienen tamaño declarado y contenido alternativo', async ({ page }) => {
    const images = page.locator('#portfolio img');
    await expect(images).toHaveCount(4);
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute('width', '1440');
      await expect(image).toHaveAttribute('height', '900');
      await expect(image).toHaveAttribute('alt', /Vista de la página conceptual/);
    }
  });

  test('cada caso explica el objetivo y qué resuelve para el cliente', async ({ page }) => {
    const first = page.locator('#portfolio article').first();
    await expect(first.getByText('Objetivo')).toBeVisible();
    await expect(first.getByText('Qué resuelve')).toBeVisible();
    await expect(first.getByText(/Que reserven un turno/)).toBeVisible();
    await expect(first.getByText(/Precios y turnos visibles/)).toBeVisible();
  });

  test('el portfolio no habla en jerga de diseño', async ({ page }) => {
    const texto = await page.locator('#portfolio').innerText();
    // Estas expresiones describen decisiones internas y no ayudan a contratar.
    for (const jerga of ['curvas de 24', 'retícula', '12 columnas', 'medida de lectura']) {
      expect(texto.toLowerCase(), `el portfolio no debería decir "${jerga}"`).not.toContain(
        jerga.toLowerCase(),
      );
    }
  });

  test('cada caso enlaza a su demo completa', async ({ page }) => {
    for (const route of [
      '/demos/barberia',
      '/demos/cafeteria',
      '/demos/escritor',
      '/demos/empresa',
    ]) {
      await expect(page.locator(`#portfolio a[href="${route}"]`).first()).toBeVisible();
    }
  });

  test('conserva una aclaración conceptual única y una salida comercial', async ({ page }) => {
    await expect(
      page.getByText('Proyectos conceptuales creados para mostrar diferentes tipos de sitios.'),
    ).toBeVisible();
    await expect(
      page.locator('#portfolio').getByRole('link', { name: 'Quiero mi propuesta' }),
    ).toHaveAttribute('href', '/#contacto');
  });

  test('la solución elegida se refleja en el formulario', async ({ page }) => {
    await page.getByRole('link', { name: 'Quiero mi web personal' }).click();
    await expect(page.getByLabel('Web personal o marca personal')).toBeChecked();
  });
});

test.describe('Demos conceptuales', () => {
  const demos = [
    { ruta: '/demos/barberia', marca: 'Filo Barbería' },
    { ruta: '/demos/cafeteria', marca: 'Mora Café' },
    { ruta: '/demos/escritor', marca: 'Elena Vidal' },
    { ruta: '/demos/empresa', marca: 'Nodal Ingeniería' },
  ];

  for (const demo of demos) {
    test(`${demo.marca} declara que es conceptual y vuelve al estudio`, async ({ page }) => {
      await page.goto(demo.ruta);
      await expect(page.getByText('Proyecto conceptual').first()).toBeVisible();
      await expect(page.getByText(demo.marca).first()).toBeVisible();
      await expect(page.getByRole('link', { name: /Volver al estudio/ })).toHaveAttribute(
        'href',
        '/#portfolio',
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );
    });
  }

  test('el mundo editorial rompe con serif y los demás no', async ({ page }) => {
    const familias: Record<string, string> = {};
    for (const demo of demos) {
      await page.goto(demo.ruta);
      familias[demo.ruta] = await page
        .getByRole('heading', { level: 1 })
        .evaluate((el) => getComputedStyle(el).fontFamily);
    }
    expect(familias['/demos/escritor']).toMatch(/Newsreader/i);
    expect(familias['/demos/barberia']).toMatch(/Bricolage/i);
    expect(familias['/demos/empresa']).toMatch(/Public Sans/i);
    expect(familias['/demos/cafeteria']).toMatch(/Newsreader/i);
    expect(familias['/demos/barberia']).not.toBe(familias['/demos/empresa']);
  });

  test('cada demo usa una paleta de fondo distinta', async ({ page }) => {
    const fondos = new Set<string>();
    for (const demo of demos) {
      await page.goto(demo.ruta);
      const fondo = await page.evaluate(() => {
        const raiz = document.querySelector('main > div:not([data-demo-bar])');
        return raiz ? getComputedStyle(raiz).backgroundColor : '';
      });
      fondos.add(fondo);
    }
    expect(fondos.size).toBe(4);
  });
});
