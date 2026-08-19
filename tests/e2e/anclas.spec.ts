import { test, expect, type Page } from '@playwright/test';

/**
 * Navegación por anclas.
 *
 * El bug que estos tests protegen: con `scroll-behavior: smooth` el salto del
 * hero a `#contacto` tardaba ~1,5 s y durante el viaje el destino seguía con
 * sus `.reveal` en opacity 0. Se podía aterrizar en un fondo oscuro vacío.
 */

/** Espera a que el scroll se detenga y devuelve cuánto tardó. */
async function esperarScrollQuieto(page: Page, limite = 4000): Promise<number> {
  const inicio = Date.now();
  let previo = -1;
  let quieto = 0;
  while (Date.now() - inicio < limite) {
    const y = await page.evaluate(() => window.scrollY);
    if (y === previo) {
      if (++quieto >= 2) break;
    } else {
      quieto = 0;
    }
    previo = y;
    await page.waitForTimeout(50);
  }
  return Date.now() - inicio;
}

/**
 * Dispara la navegación hacia un ancla desde el punto real de entrada.
 *
 * En celular los enlaces de la nav viven dentro del menú hamburguesa, así que
 * hay que abrirlo primero: es el recorrido que hace una persona de verdad.
 */
async function navegarA(page: Page, id: string, desdeNav: boolean): Promise<void> {
  if (!desdeNav) {
    await page.locator(`main section a[href="/#${id}"]`).first().click();
    return;
  }

  const toggle = page.locator('[data-menu-toggle]');
  if (await toggle.isVisible()) {
    await toggle.click();
    await page
      .locator('[data-menu-panel]')
      .getByRole('link', { name: nombreDeNav(id) })
      .click();
    return;
  }

  await page.locator(`header a[href="/#${id}"]`).first().click();
}

function nombreDeNav(id: string): string {
  return { soluciones: 'Soluciones', portfolio: 'Ejemplos', precios: 'Precios' }[id] ?? id;
}

const destinos = [
  { id: 'contacto', desdeNav: false },
  { id: 'soluciones', desdeNav: true },
  { id: 'portfolio', desdeNav: true },
];

for (const destino of destinos) {
  test(`el destino #${destino.id} ya está visible apenas se navega`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    await navegarA(page, destino.id, destino.desdeNav);

    // A los 150 ms el scroll todavía está en camino, pero el contenido del
    // destino NO puede estar esperando al IntersectionObserver.
    await page.waitForTimeout(150);
    const ocultos = await page.evaluate((id) => {
      const seccion = document.getElementById(id);
      if (!seccion) return -1;
      return seccion.querySelectorAll('.reveal:not(.is-visible)').length;
    }, destino.id);

    expect(ocultos, `#${destino.id} tiene contenido invisible durante la navegación`).toBe(0);
  });

  test(`llegar a #${destino.id} tarda menos de 900 ms`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    await navegarA(page, destino.id, destino.desdeNav);
    const tardo = await esperarScrollQuieto(page);

    // El scroll propio dura 450 ms; el margen cubre el polling del test.
    expect(tardo, `la navegación a #${destino.id} tardó ${tardo}ms`).toBeLessThan(900);
  });
}

test('al llegar a contacto se ven el título y el formulario', async ({ page }) => {
  await page.goto('/');
  await page.locator('main section a[href="/#contacto"]').first().click();
  await esperarScrollQuieto(page);

  await expect(page.getByRole('heading', { name: /Contanos tu proyecto/ })).toBeInViewport();
  await expect(page.locator('#f-nombre')).toBeInViewport();
});

test('al llegar a soluciones se ven los dos paquetes con su precio', async ({ page }) => {
  await page.goto('/');
  await navegarA(page, 'soluciones', true);
  await esperarScrollQuieto(page);

  await expect(
    page.getByRole('heading', { name: /Dos soluciones, dos públicos/ }),
  ).toBeInViewport();
  await expect(page.locator('#precios article').first()).toBeVisible();
});

test('al llegar a portfolio se ve el caso destacado', async ({ page }) => {
  await page.goto('/');
  await navegarA(page, 'portfolio', true);
  await esperarScrollQuieto(page);

  await expect(
    page.getByRole('heading', { name: /Cuatro páginas, cuatro maneras/ }),
  ).toBeInViewport();
  // `.portfolio__ficha` y no `article` a secas: el escenario renderiza la demo
  // real adentro y esa maqueta trae sus propios <article>.
  await expect(page.locator('#portfolio .portfolio__ficha:visible')).toHaveCount(1);
});

test('entrar directo con hash deja el destino visible', async ({ page }) => {
  await page.goto('/#contacto');
  await page.waitForTimeout(400);

  const ocultos = await page.evaluate(
    () => document.getElementById('contacto')?.querySelectorAll('.reveal:not(.is-visible)').length,
  );
  expect(ocultos).toBe(0);
  await expect(page.locator('#f-nombre')).toBeInViewport();
});

test('el CSS no vuelve a poner scroll-behavior: smooth', async ({ page }) => {
  await page.goto('/');
  // Si vuelve, pelea con el scroll de duración acotada y la página no llega.
  const comportamiento = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(comportamiento).toBe('auto');
});

test.describe('con movimiento reducido', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('la navegación por anclas salta de una', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    await page.locator('main section a[href="/#contacto"]').first().click();
    await page.waitForTimeout(120);

    await expect(page.locator('#f-nombre')).toBeInViewport();
  });
});
