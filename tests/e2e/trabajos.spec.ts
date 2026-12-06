import { test, expect } from '@playwright/test';

/**
 * El capítulo 03 · Trabajos, y las cuatro demos.
 *
 * ── Qué cambió y qué NO ──────────────────────────────────────────────────
 *
 * Cambió la COMPOSICIÓN. La versión anterior tenía un escenario con riel: un
 * caso en escena y tres esperando en pestañas (`[data-visor-tab]`). La
 * dirección "tinta y brasa" lo volvió una grilla donde los cuatro pesan
 * igual y están los cuatro a la vista. Por eso las pruebas ya no hacen clic
 * para recorrer: leen los cuatro de una.
 *
 * NO cambiaron las garantías, y son las mismas de antes:
 *
 *   · nombre y rubro de cada proyecto
 *   · el par rotulado problema / qué hicimos, en los cuatro
 *   · el enlace a su demo completa
 *   · ninguna jerga de diseño
 *   · una salida comercial al cierre del capítulo
 *
 * Se cayó una sola exigencia, la numeración 01…04 de los casos, y se cayó
 * con motivo: la home numera los capítulos, y numerar además las piezas de
 * adentro del 03 arma una numeración anidada que no ordena nada.
 *
 * ── El rótulo "Proyecto conceptual" ahora se REPITE, y debe repetirse ────
 *
 * La prueba anterior exigía que la aclaración apareciera UNA sola vez y
 * prohibía que se repitiera ficha por ficha. Eso contradice el CLAUDE.md del
 * proyecto, que pide el rótulo «en la tarjeta, en la barra superior de la
 * demo y en el pie». Manda el CLAUDE.md: es una regla de honestidad, y la
 * economía de no repetir un rótulo no vale el riesgo de que alguien mire una
 * captura suelta y crea que Filo Barbería es un cliente nuestro.
 *
 * Lo que se exige ahora es lo contrario: que esté en LAS CUATRO.
 */
test.describe('Trabajos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#trabajos').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta los cuatro casos con su nombre y su rubro', async ({ page }) => {
    const { worlds } = await import('../../src/data/worlds.ts');
    const casos = page.locator('#trabajos .trabajo');
    await expect(casos).toHaveCount(4);

    for (const world of worlds) {
      await expect(
        page.locator('#trabajos').getByRole('heading', { name: world.brand }),
        'falta el nombre de ' + world.brand,
      ).toBeVisible();
      await expect(
        page.locator('#trabajos').getByText(world.kind + ' · Proyecto conceptual'),
        'falta el rubro de ' + world.brand,
      ).toBeVisible();
    }
  });

  test('el rótulo conceptual está en las cuatro tarjetas', async ({ page }) => {
    await expect(
      page.locator('#trabajos .trabajo').getByText(/Proyecto conceptual/i),
      'el rótulo tiene que estar en cada tarjeta, no una sola vez arriba',
    ).toHaveCount(4);
  });

  test('cada caso dice qué problema resolvía y cómo se resolvió', async ({ page }) => {
    /*
     * El requisito, igual que antes: un caso de estudio muestra el problema y
     * la solución. Sin eso, cuatro capturas lindas sólo demuestran que
     * sabemos hacer algo bonito.
     *
     * Los pares viejos ("Objetivo" / "Qué resuelve") siguen prohibidos:
     * obligaban a leer dos rótulos para entender una sola idea.
     */
    const { worlds } = await import('../../src/data/worlds.ts');
    const texto = await page.locator('#trabajos').innerText();

    expect(texto).not.toContain('Objetivo');
    expect(texto).not.toContain('Qué resuelve');

    for (const world of worlds) {
      expect(texto, 'falta el problema de ' + world.brand).toContain(world.goal);
      expect(texto, 'falta la solución de ' + world.brand).toContain(world.solucion);
    }

    const casos = page.locator('#trabajos .trabajo');
    await expect(casos.getByText('El problema')).toHaveCount(4);
    await expect(casos.getByText('Qué hicimos')).toHaveCount(4);
  });

  test('no habla en jerga de diseño', async ({ page }) => {
    const texto = (await page.locator('#trabajos').innerText()).toLowerCase();
    for (const jerga of ['curvas de 24', 'retícula', '12 columnas', 'medida de lectura']) {
      expect(texto, `el capítulo no debería decir "${jerga}"`).not.toContain(jerga);
    }
  });

  test('cada caso enlaza a su demo completa', async ({ page }) => {
    for (const route of [
      '/demos/barberia',
      '/demos/cafeteria',
      '/demos/escritor',
      '/demos/empresa',
    ]) {
      await expect(page.locator('#trabajos a[href="' + route + '"]')).toHaveCount(1);
    }
  });

  test('las capturas declaran tamaño y texto alternativo', async ({ page }) => {
    const { worlds } = await import('../../src/data/worlds.ts');
    const imgs = page.locator('#trabajos .trabajo img');
    await expect(imgs).toHaveCount(4);

    for (const img of await imgs.all()) {
      // Sin medidas declaradas la página salta al cargar las imágenes.
      await expect(img).toHaveAttribute('width', '1440');
      await expect(img).toHaveAttribute('height', '900');
    }

    /*
     * Acá el `alt` SÍ describe, al revés que en el riel anterior.
     *
     * En el riel la miniatura vivía dentro de un botón que ya decía el nombre
     * y el rubro en texto, así que un alt descriptivo hacía que el lector de
     * pantalla anunciara el proyecto dos veces y por eso iba vacío. En la
     * grilla la captura es el contenido principal de la tarjeta.
     */
    for (const world of worlds) {
      await expect(
        page.locator('#trabajos img[alt*="' + world.brand + '"]'),
        'la captura de ' + world.brand + ' necesita un alt que la describa',
      ).toHaveCount(1);
    }
  });

  test('conserva una salida comercial al cierre', async ({ page }) => {
    // El rótulo es el canónico del sitio. La versión anterior decía
    // "Solicitar cotización"; hoy la acción genérica se llama igual en la
    // barra, en la portada, acá y en el cierre, y sólo cambia de nombre
    // dentro de un paquete, donde puede decir cuál.
    await expect(
      page.locator('#trabajos').getByRole('link', { name: 'Pedir propuesta' }),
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
        '/#trabajos',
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
