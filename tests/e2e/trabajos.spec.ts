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
 *
 * ── Y desde que hay trabajos publicados, también lo inverso ──────────────
 *
 * El capítulo tiene dos grupos: `[data-grupo="publicados"]`, que son sitios
 * reales en producción, y `[data-grupo="conceptuales"]`, que son las cuatro
 * demos. La regla de honestidad corre para los dos lados y vale igual:
 * ponerle "Proyecto conceptual" a un sitio que existe es tan falso como
 * sacárselo a uno que no.
 *
 * Por eso las pruebas de acá abajo están ACOTADAS a su grupo. Sin acotar,
 * un `toHaveCount(4)` sobre `#trabajos .trabajo` se convierte en una cuenta
 * de cuántas tarjetas hay en total, que no es lo que nadie quiso garantizar,
 * y pasa a romperse cada vez que se publica un trabajo nuevo.
 */
const CONCEPTUALES = '#trabajos [data-grupo="conceptuales"]';
const PUBLICADOS = '#trabajos [data-grupo="publicados"]';

test.describe('Trabajos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#trabajos').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta los cuatro casos con su nombre y su rubro', async ({ page }) => {
    const { worlds } = await import('../../src/data/worlds.ts');
    const casos = page.locator(CONCEPTUALES + ' .trabajo');
    await expect(casos).toHaveCount(4);

    for (const world of worlds) {
      await expect(
        page.locator(CONCEPTUALES).getByRole('heading', { name: world.brand }),
        'falta el nombre de ' + world.brand,
      ).toBeVisible();
      await expect(
        page.locator(CONCEPTUALES).getByText(world.kind + ' · Proyecto conceptual'),
        'falta el rubro de ' + world.brand,
      ).toBeVisible();
    }
  });

  test('el rótulo conceptual está en las cuatro tarjetas', async ({ page }) => {
    await expect(
      page.locator(CONCEPTUALES + ' .trabajo').getByText(/Proyecto conceptual/i),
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

    const casos = page.locator(CONCEPTUALES + ' .trabajo');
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
    await expect(imgs).toHaveCount(6);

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

/**
 * Los trabajos publicados.
 *
 * Son la mitad del capítulo que NO se puede regenerar desde este repositorio:
 * viven en producción, en dominios ajenos, y la captura envejece sola. Lo que
 * se puede garantizar desde acá es que el sitio no mienta sobre ellos.
 */
test.describe('Trabajos publicados', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#trabajos').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  });

  test('presenta cada sitio con su nombre, su rubro y su dominio', async ({ page }) => {
    const { publicados } = await import('../../src/data/publicados.ts');
    await expect(page.locator(PUBLICADOS + ' .trabajo')).toHaveCount(publicados.length);

    for (const trabajo of publicados) {
      await expect(
        page.locator(PUBLICADOS).getByRole('heading', { name: trabajo.brand }),
        'falta el nombre de ' + trabajo.brand,
      ).toBeVisible();
      /*
       * El dominio, visible y completo.
       *
       * Es lo único de la tarjeta que alguien puede VERIFICAR sin confiar en
       * nosotros: lo escribe en la barra y comprueba que el sitio existe y
       * que es el de la captura. Sin él, una tarjeta "publicada" vale lo
       * mismo que una conceptual sin rótulo.
       */
      await expect(
        page.locator(PUBLICADOS).getByText(trabajo.host, { exact: true }),
        'falta el dominio de ' + trabajo.brand,
      ).toBeVisible();
    }
  });

  test('ningún trabajo publicado se declara conceptual', async ({ page }) => {
    /*
     * La regla de honestidad para el otro lado.
     *
     * El rótulo "Proyecto conceptual" es obligatorio en las cuatro demos
     * justamente porque esas marcas no existen. Ponérselo a un sitio que SÍ
     * existe no es prudencia: es decirle a un cliente real que su trabajo es
     * un ejercicio, en la página que lo usa como referencia.
     */
    await expect(
      page.locator(PUBLICADOS).getByText(/conceptual|fictici/i),
      'estos sitios existen: el rótulo de proyecto conceptual no va acá',
    ).toHaveCount(0);
  });

  test('cada tarjeta enlaza al sitio real y se abre aparte', async ({ page }) => {
    const { publicados } = await import('../../src/data/publicados.ts');

    for (const trabajo of publicados) {
      const enlace = page.locator(PUBLICADOS + ' a[href="' + trabajo.url + '"]');
      await expect(enlace, 'falta el enlace a ' + trabajo.url).toHaveCount(1);
      await expect(enlace).toHaveAttribute('target', '_blank');
      /*
       * `noreferrer` además de `noopener`.
       *
       * Las demos son de este mismo sitio y les alcanza con `noopener`. Acá
       * el destino es de otro: sin `noreferrer` le estamos contando a un
       * servidor ajeno desde qué página salió cada visita.
       */
      await expect(enlace).toHaveAttribute('rel', /noopener/);
      await expect(enlace).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('las capturas existen de verdad', async ({ page }) => {
    /*
     * `naturalWidth` y no la presencia del `<img>`.
     *
     * Las capturas de los publicados las genera un script distinto al de las
     * demos, contra sitios que pueden no responder. Si alguna no se generó,
     * el `<img>` está igual en el HTML y lo que se publica es un recuadro
     * roto en el capítulo que tiene que convencer.
     */
    const rotas = await page.evaluate((sel) => {
      const imgs = [...document.querySelectorAll<HTMLImageElement>(sel + ' .trabajo img')];
      return imgs.filter((img) => img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
    }, PUBLICADOS);

    expect(rotas, 'capturas que no cargan').toEqual([]);
  });

  test('lo publicado va antes que lo conceptual', async ({ page }) => {
    /*
     * El orden es el argumento. Una demo conceptual prueba que sabemos
     * diseñar; un sitio entregado prueba que sabemos terminar. Quien está
     * evaluando contratarnos tiene que ver lo segundo primero.
     */
    const orden = await page.evaluate(() =>
      [...document.querySelectorAll('#trabajos [data-grupo]')].map(
        (el) => el.getAttribute('data-grupo') ?? '',
      ),
    );
    expect(orden).toEqual(['publicados', 'conceptuales']);
  });

  test('no se le atribuyen métricas a ningún cliente', async ({ page }) => {
    const texto = (await page.locator(PUBLICADOS).innerText()).toLowerCase();
    for (const prohibido of [
      '%',
      'aumenta',
      'duplic',
      'triplic',
      'más ventas',
      'más consultas',
      'roi',
      'conversión',
    ]) {
      expect(texto, `no se midió nada: el capítulo no puede decir "${prohibido}"`).not.toContain(
        prohibido,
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
