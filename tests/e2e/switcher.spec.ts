import { test, expect } from '@playwright/test';

/**
 * Portfolio v2: un caso destacado grande y tres secundarios, cada uno con UNA
 * frase comercial. Se eliminaron los pares "Objetivo" / "Qué resuelve", que
 * obligaban a leer dos etiquetas por caso.
 */
test.describe('Portfolio comercial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#portfolio').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta los cuatro casos', async ({ page }) => {
    const casos = page.locator('#portfolio article');
    await expect(casos).toHaveCount(4);
    await expect(casos.first()).toBeVisible();
    // El primero es el destacado y tiene su propia composición.
    await expect(casos.first()).toHaveClass(/caso--destacado/);
  });

  test('identifica cada proyecto y su tipo', async ({ page }) => {
    for (const brand of ['Filo Barbería', 'Mora Café', 'Elena Vidal', 'Nodal Ingeniería']) {
      await expect(page.locator('#portfolio').getByRole('heading', { name: brand })).toBeVisible();
    }
  });

  test('la aclaración conceptual aparece una sola vez', async ({ page }) => {
    // Se busca por sentido y no por la frase exacta: lo que hay que garantizar
    // es que la aclaración exista UNA vez, arriba, y no se repita en cada
    // tarjeta. El texto puede mejorarse sin romper esta prueba.
    await expect(
      page.locator('#portfolio').getByText(/fictici|conceptual/i),
      'falta la aclaración de que las marcas son ficticias',
    ).toHaveCount(1);
    await expect(
      page.locator('#portfolio article').getByText(/fictici|conceptual/i),
      'la aclaración no debe repetirse tarjeta por tarjeta',
    ).toHaveCount(0);
  });

  test('las capturas tienen tamaño declarado y contenido alternativo', async ({ page }) => {
    const images = page.locator('#portfolio img');
    await expect(images).toHaveCount(4);
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute('width', '1440');
      await expect(image).toHaveAttribute('height', '900');
      await expect(image).toHaveAttribute('alt', /Página conceptual de/);
    }
  });

  test('cada caso se explica con una sola frase comercial', async ({ page }) => {
    const texto = await page.locator('#portfolio').innerText();

    // Los pares etiqueta/valor no pueden volver.
    expect(texto).not.toContain('Objetivo');
    expect(texto).not.toContain('Qué resuelve');

    expect(texto).toContain('Turnos y precios visibles para convertir visitas en reservas.');
    expect(texto).toContain('Claridad técnica para generar solicitudes de propuesta.');
  });

  test('el portfolio no habla en jerga de diseño', async ({ page }) => {
    const texto = (await page.locator('#portfolio').innerText()).toLowerCase();
    for (const jerga of ['curvas de 24', 'retícula', '12 columnas', 'medida de lectura']) {
      expect(texto, `el portfolio no debería decir "${jerga}"`).not.toContain(jerga);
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

  test('conserva una salida comercial al cierre', async ({ page }) => {
    await expect(
      page.locator('#portfolio').getByRole('link', { name: 'Solicitar cotización' }),
    ).toHaveAttribute('href', '/#contacto');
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
        'noindex, follow',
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
