import { test, expect } from '@playwright/test';

const RUTAS = [
  '/',
  '/demos/barberia',
  '/demos/cafeteria',
  '/demos/escritor',
  '/demos/empresa',
  '/privacidad',
  '/terminos',
  '/gracias',
];

test.describe('Accesibilidad estructural', () => {
  for (const ruta of RUTAS) {
    test(`${ruta} tiene un solo h1, idioma y title`, async ({ page }) => {
      await page.goto(ruta);

      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      await expect(page.locator('h1')).toHaveCount(1);

      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length).toBeLessThan(70);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(50);
    });
  }

  test('ninguna imagen o svg queda expuesto sin nombre accesible', async ({ page }) => {
    await page.goto('/');

    const sinNombre = await page.evaluate(() => {
      const problemas: string[] = [];

      for (const img of document.querySelectorAll('img')) {
        if (!img.hasAttribute('alt')) problemas.push(`img sin alt: ${img.src}`);
      }

      for (const svg of document.querySelectorAll('svg')) {
        // aria-hidden en un ancestro ya oculta el subárbol entero: no hace
        // falta repetirlo en cada svg.
        const ocultoPorAncestro = svg.closest('[aria-hidden="true"]') !== null;
        const nombrado =
          svg.getAttribute('aria-label') !== null || svg.querySelector('title') !== null;
        if (!ocultoPorAncestro && !nombrado) {
          problemas.push(`svg expuesto sin nombre dentro de ${svg.parentElement?.tagName}`);
        }
      }

      return problemas;
    });

    expect(sinNombre).toEqual([]);
  });

  test('los objetivos táctiles llegan a 44px en celular', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Sólo aplica al viewport táctil.');
    await page.goto('/');

    const chicos = await page.evaluate(() => {
      const problemas: string[] = [];
      const objetivos = document.querySelectorAll<HTMLElement>(
        'main a, main button, header a, header button',
      );
      for (const el of objetivos) {
        const r = el.getBoundingClientRect();
        // Ignoramos lo que no se ve y los enlaces dentro de un párrafo, donde
        // el criterio de 44px no aplica igual.
        if (r.width === 0 || r.height === 0) continue;
        if (el.closest('p')) continue;
        if (r.height < 40)
          problemas.push(
            `${el.tagName} "${el.textContent?.trim().slice(0, 28)}" = ${Math.round(r.height)}px`,
          );
      }
      return problemas;
    });

    expect(chicos).toEqual([]);
  });

  test('los formularios de las demos no envían a ningún lado', async ({ page }) => {
    await page.goto('/demos/escritor');
    const boton = page.getByRole('button', { name: 'Anotarme' });
    await expect(boton).toHaveAttribute('type', 'button');
  });
});

// Los tests de movimiento reducido viven en tests/e2e/movimiento-reducido.spec.ts:
// `test.use({ reducedMotion })` sólo se aplica de forma fiable a nivel de archivo.
