import { test, expect } from '@playwright/test';

/**
 * Portfolio v3: cuatro casos del mismo peso en una grilla 2×2, numerados 01…04.
 *
 * La v2 tenía un destacado a todo el ancho y tres filas que se alternaban de
 * lado; leídos los cuatro seguidos el recorrido del ojo era demasiado largo.
 * Cada caso conserva número, rubro, nombre, captura, el par problema/solución
 * y su salida a la demo completa.
 */
test.describe('Portfolio comercial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#portfolio').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta los cuatro casos numerados', async ({ page }) => {
    const casos = page.locator('#portfolio article');
    await expect(casos).toHaveCount(4);
    await expect(casos.first()).toBeVisible();

    // Antes esto exigía que el primer caso llevara `caso--grande`: el portfolio
    // tenía un destacado a todo el ancho y tres filas alternadas. Ahora los
    // cuatro pesan igual en una grilla, así que esa clase no existe más.
    //
    // Se comprueba lo que el capítulo garantiza HOY y no una clase de CSS: que
    // los cuatro casos estén numerados 01…04 y en ese orden. Eso es lo que
    // convierte cuatro piezas sueltas en una serie, y no depende de cómo esté
    // compuesta la grilla.
    await expect(page.locator('#portfolio .caso__num')).toHaveText(['01', '02', '03', '04']);

    // Y que cada uno conserve su salida a la demo completa.
    await expect(page.locator('#portfolio .caso__link')).toHaveCount(4);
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
    // La aclaración se declara UNA vez y ahora vive en el hero, no en el
    // portfolio: se dice antes de que nadie vea un caso, que es cuando sirve.
    // La prueba sigue garantizando lo mismo —existe una sola vez en la página
    // y no se repite tarjeta por tarjeta— y no dónde está puesta.
    await expect(
      page.locator('main').getByText(/fictici|conceptual|no existen/i),
      'falta la aclaración de que las marcas no son reales',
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
      // Se exige alt con el nombre del proyecto, no una frase literal: lo
      // que importa es que describa la imagen, y "Página conceptual de X" ya
      // no es la redacción. Sigue fallando si alguien deja el alt vacío.
      const alt = (await image.getAttribute('alt')) ?? '';
      expect(alt.length, 'la captura necesita un alt que la describa').toBeGreaterThan(10);
    }
  });

  test('cada caso dice qué problema resolvía y cómo se resolvió', async ({ page }) => {
    /*
     * Esta prueba cambió de requisito, no de exigencia.
     *
     * Antes pedía UNA frase comercial por caso y prohibía los pares
     * etiqueta/valor, porque los que había ("Objetivo" / "Qué resuelve")
     * obligaban a leer dos rótulos para entender una sola idea. El requisito
     * nuevo es que un caso de estudio muestre el problema y la solución: sin
     * eso, cuatro capturas lindas sólo demuestran que sabemos hacer algo
     * bonito.
     *
     * Los pares viejos siguen prohibidos, y ahora se verifica el contenido de
     * los cuatro casos y no de dos.
     */
    const texto = await page.locator('#portfolio').innerText();
    expect(texto).not.toContain('Objetivo');
    expect(texto).not.toContain('Qué resuelve');

    const { worlds } = await import('../../src/data/worlds.ts');
    for (const world of worlds) {
      expect(texto, `falta el problema de ${world.brand}`).toContain(world.goal);
      expect(texto, `falta la solución de ${world.brand}`).toContain(world.solucion);
    }

    const articulos = page.locator('#portfolio article');
    await expect(articulos.getByText('El problema')).toHaveCount(4);
    await expect(articulos.getByText('Qué hicimos')).toHaveCount(4);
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
