import { test, expect } from '@playwright/test';

/** Recorre la página entera para disparar los IntersectionObserver. */
async function revealAll(page: import('@playwright/test').Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      // `behavior: instant` es obligatorio: el sitio usa scroll-behavior smooth
      // y sin el override la página nunca llega al fondo.
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

test.describe('Home', () => {
  test('carga con el h1 correcto y sin errores de consola', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Tu trabajo ya es bueno.Que tu web lo demuestre.',
    );
    expect(errors).toEqual([]);
  });

  test('no genera scroll horizontal', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflows).toBe(false);
  });

  test('todas las secciones se revelan al scrollear', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);
    await page.waitForTimeout(600);

    const stuck = await page.evaluate(
      () => document.querySelectorAll('.reveal:not(.is-visible)').length,
    );
    expect(stuck).toBe(0);
  });

  test('sin JS el contenido sigue visible', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');

    // El copy de cierre vive muy abajo: si los reveals dependieran de JS para
    // existir, este texto sería invisible.
    await expect(page.getByRole('heading', { name: /Contanos tu proyecto/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Dos soluciones, dos públicos/ })).toBeVisible();

    await context.close();
  });

  test('el hero se ve sin esperar a que corra JavaScript', async ({ page }) => {
    await page.goto('/');

    // El hero no puede usar `reveal`: esa clase arranca en opacity 0 y el
    // contenido crítico quedaría invisible hasta que cargue el observer.
    const hero = page.locator('main section').first();
    await expect(hero.locator('.reveal')).toHaveCount(0);

    // Y su opacidad real es 1 apenas se puede consultar el DOM.
    for (const locator of [
      page.getByRole('heading', { level: 1 }),
      hero.getByRole('link', { name: 'Solicitar cotización' }),
    ]) {
      const opacidad = await locator.evaluate((el) => getComputedStyle(el).opacity);
      expect(Number.parseFloat(opacidad)).toBe(1);
    }
  });

  test('las maquetas del hero no recortan su contenido en ningún ancho', async ({ page }) => {
    // La celda más chica de todo el rango aparece a 768px, no en el celular:
    // ahí el hero ya es de dos columnas y la del mosaico queda muy angosta.
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');

      const recortes = await page.evaluate(() => {
        const problemas: string[] = [];
        for (const celda of document.querySelectorAll('.demo-cut')) {
          const limite = celda.getBoundingClientRect().bottom;
          for (const hijo of celda.querySelectorAll('strong, dl, p, small, .barber-price')) {
            const caja = hijo.getBoundingClientRect();
            if (caja.height === 0) continue;
            const exceso = Math.round(caja.bottom - limite);
            // 1px de tolerancia por redondeo de subpíxel.
            if (exceso > 1) {
              problemas.push(`${celda.className.split('--')[1]} recorta ${exceso}px`);
            }
          }
        }
        return problemas;
      });

      expect(recortes, `recortes a ${width}px`).toEqual([]);
    }
  });

  test('los CTAs principales apuntan a las secciones correctas', async ({ page }) => {
    await page.goto('/');

    const hero = page.locator('main section').first();
    await expect(hero.getByRole('link', { name: 'Solicitar cotización' })).toHaveAttribute(
      'href',
      '/#contacto',
    );
    // "Ver trabajos" se eliminó a propósito: mandaba a mirar los trabajos
    // cuando hay uno funcionando 40px más abajo, dentro del propio hero. Lo
    // que hay que garantizar es que el hero tenga UNA sola acción.
    await expect(hero.getByRole('link', { name: 'Ver trabajos' })).toHaveCount(0);
    /*
     * DOS acciones en el hero, no una.
     *
     * La versión anterior exigía exactamente un CTA, con el argumento de que un
     * segundo botón competía con el único que importa. La dirección aprobada
     * trae un par deliberado y jerarquizado: el botón lleno de cobre —solicitar
     * cotización— y un enlace subrayado, sin fondo, hacia los ejemplos.
     *
     * Lo que esta prueba cuida sigue siendo lo mismo: que haya UNA sola acción
     * principal. Por eso comprueba que el botón de cotizar sea único y que la
     * segunda acción no sea otro botón.
     */
    const acciones = page.locator('main section').first().locator('.hero__acciones a');
    await expect(acciones).toHaveCount(2);
    await expect(acciones.filter({ hasText: 'Solicitar cotización' })).toHaveCount(1);
    await expect(page.locator('.hero__acciones .hero__enlace')).toHaveCount(1);
  });

  test('hay una única acción principal en toda la página', async ({ page }) => {
    await page.goto('/');
    // El CTA se repite a propósito en nav, hero, soluciones, portfolio y
    // cierre, pero siempre con el MISMO nombre. Antes convivían "Quiero mi
    // propuesta", "Quiero una web para mi negocio" y otras variantes sueltas.
    await expect(page.getByRole('link', { name: 'Solicitar cotización' })).not.toHaveCount(0);
    for (const viejo of ['Quiero mi propuesta', 'Quiero mi página', 'Quiero empezar']) {
      await expect(page.getByRole('link', { name: viejo })).toHaveCount(0);
    }
  });

  test('los precios salen de la config centralizada', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);

    /*
     * Los importes se leen de `site.ts`, no se escriben acá.
     *
     * Antes estaban fijos en '$ 250.000' y '$ 350.000', así que al cambiar la
     * estrategia de precios la prueba fallaba por desactualizada y no por un
     * defecto. Lo que hay que garantizar es que cada paquete muestre el importe
     * que le corresponde en la config, sea cual sea su valor: eso sigue
     * atrapando el error real, que es escribir un precio a mano en un
     * componente.
     *
     * Se compara paquete por paquete y no por texto suelto: los dos servicios
     * pueden compartir importe, y en ese caso un `getByText` resuelve a dos
     * nodos y la prueba falla por estricta, no por un defecto. Recorrer los
     * `.pliego` en orden además es MÁS fuerte, porque verifica que el importe
     * esté en el paquete correcto y no sólo presente en la sección.
     */
    const { services, currency } = await import('../../src/config/site.ts');

    const pliegos = page.locator('#precios .pliego');
    await expect(pliegos).toHaveCount(services.length);

    for (const [i, service] of services.entries()) {
      // OJO: Intl es-AR separa el símbolo con un espacio duro (U+00A0).
      const monto = (await pliegos.nth(i).locator('.pliego__monto').innerText()).replace(
        /\u00a0/g,
        ' ',
      );
      expect(monto, `el precio de ${service.id} no sale de la config`).toBe(
        currency.format(service.priceFrom).replace(/\u00a0/g, ' '),
      );
    }
  });

  test('no se declaran clientes, testimonios ni métricas inventadas', async ({ page }) => {
    await page.goto('/');
    const texto = (await page.locator('body').innerText()).toLowerCase();

    // OJO: buscamos AFIRMACIONES, no palabras sueltas. El descargo del
    // portfolio dice "no se atribuyen testimonios ni métricas", y eso está bien.
    for (const prohibido of [
      'nuestros clientes',
      'años de experiencia',
      'proyectos realizados',
      'clientes satisfechos',
      'lo que dicen',
      'tasa de conversión',
      'próximo nivel',
      'soluciones digitales innovadoras',
      'resultados garantizados',
      'transformamos ideas',
      'apasionados por el diseño',
      'potenciamos tu presencia',
      'experiencias únicas',
    ]) {
      expect(texto, `la home no debería decir "${prohibido}"`).not.toContain(prohibido);
    }
  });

  test('los ejemplos se declaran conceptuales en la propia home', async ({ page }) => {
    await page.goto('/');
    const texto = await page.locator('body').innerText();

    // Lo que hay que garantizar es que la home declare que las marcas son
    // inventadas ANTES de que alguien abra una demo, no una frase literal:
    // esa frase se puede mejorar y el requisito de honestidad no cambia.
    expect(texto, 'la home tiene que aclarar que las marcas son ficticias').toMatch(
      /fictici|conceptual/i,
    );
  });

  test('la home no repite el mensaje del hero ni los precios', async ({ page }) => {
    await page.goto('/');
    const texto = await page.locator('body').innerText();

    // Estas dos secciones se eliminaron por repetir lo que ya estaba dicho.
    expect(texto).not.toContain('Una web tiene que hacer tres trabajos');
    expect(texto).not.toContain('Una referencia clara para empezar');
    // v2: tampoco vuelven los pares etiqueta/valor del portfolio.
    expect(texto).not.toContain('Decisión de diseño');

    /*
     * Cada importe aparece una sola vez POR PAQUETE que lo usa. Si dos
     * servicios comparten precio, el mismo texto sale dos veces y eso es
     * correcto; contar siempre 1 era asumir que los precios son distintos, y
     * eso nunca fue el requisito.
     *
     * Lo que hay que atrapar es el importe repetido FUERA de su paquete: el
     * hero volviendo a cantar el precio, o una sección que lo recita de nuevo.
     *
     * OJO: Intl es-AR separa el símbolo con un espacio duro (U+00A0), así que
     * hay que normalizar antes de comparar o la búsqueda nunca encuentra nada.
     */
    const plano = texto.replace(/\u00a0/g, ' ');
    const { services, currency } = await import('../../src/config/site.ts');

    const importes = services.map((s) => currency.format(s.priceFrom).replace(/\u00a0/g, ' '));

    for (const precio of new Set(importes)) {
      const esperadas = importes.filter((i) => i === precio).length;
      const ocurrencias = plano.split(precio).length - 1;
      expect(ocurrencias, `"${precio}" debería aparecer ${esperadas} vez/veces`).toBe(esperadas);
    }
  });
});
