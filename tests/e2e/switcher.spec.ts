import { test, expect } from '@playwright/test';

test.describe('Switcher de mundos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-switcher]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('es un tablist accesible y arranca en el primer mundo', async ({ page }) => {
    const tablist = page.getByRole('tablist', { name: 'Ejemplos por tipo de proyecto' });
    await expect(tablist).toBeVisible();

    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(4);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('[data-panel="barberia"]')).toBeVisible();
  });

  test('cambiar de pestaña cambia el panel, la URL falsa y la nota', async ({ page }) => {
    await page.getByRole('tab', { name: 'Autor / marca personal' }).click();

    await expect(page.locator('[data-panel="escritor"]')).toBeVisible();
    await expect(page.locator('[data-panel="barberia"]')).toBeHidden();
    await expect(page.locator('[data-url]')).toHaveText('elenavidal.example');
    await expect(page.locator('[data-note="escritor"]')).toBeVisible();
    await expect(page.locator('[data-note="barberia"]')).toBeHidden();
  });

  test('se navega con las flechas del teclado', async ({ page }) => {
    const primera = page.getByRole('tab').first();
    await primera.focus();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Gastronomía' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Empresa / profesional' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // Home vuelve al principio.
    await page.keyboard.press('Home');
    await expect(primera).toHaveAttribute('aria-selected', 'true');
  });

  test('sólo la pestaña activa es tabulable (roving tabindex)', async ({ page }) => {
    const tabs = await page.getByRole('tab').all();
    const indices = await Promise.all(tabs.map((t) => t.getAttribute('tabindex')));
    expect(indices.filter((i) => i === '0')).toHaveLength(1);
  });

  test('las maquetas se escalan al ancho del marco', async ({ page }) => {
    const escala = await page.locator('[data-panel="barberia"] [data-scaler]').evaluate((el) => {
      const style = (el as HTMLElement).style;
      return { width: style.width, transform: style.transform };
    });

    expect(escala.width).toBe('1280px');
    expect(escala.transform).toMatch(/^scale\(/);
  });

  test('el modo celular re-maqueta a 390px, no achica el escritorio', async ({ page }) => {
    await page.getByRole('button', { name: 'Celular' }).click();
    await page.waitForTimeout(400);

    const ancho = await page
      .locator('[data-panel="barberia"] [data-scaler]')
      .evaluate((el) => (el as HTMLElement).style.width);

    expect(ancho).toBe('390px');
    await expect(page.getByRole('button', { name: 'Celular' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('cada mundo enlaza a su demo completa', async ({ page }) => {
    for (const [tab, ruta] of [
      ['Negocio local', '/demos/barberia'],
      ['Gastronomía', '/demos/cafeteria'],
      ['Autor / marca personal', '/demos/escritor'],
      ['Empresa / profesional', '/demos/empresa'],
    ] as const) {
      await page.getByRole('tab', { name: tab }).click();
      const nota = page.locator(`[data-note]:not([hidden])`);
      await expect(nota.getByRole('link', { name: /Ver el ejemplo completo/ })).toHaveAttribute(
        'href',
        ruta,
      );
    }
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
    // El h1 es el portador visible de la decisión tipográfica de cada mundo.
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

    // Barbería y empresa NO pueden compartir el mismo display: son mundos
    // distintos y esa es la promesa de la sección.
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
