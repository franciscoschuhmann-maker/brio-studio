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
      'Que te encuentren. Que te entiendan. Que te elijan.',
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
    await expect(page.getByRole('heading', { name: /Contanos tu idea/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Una referencia clara/ })).toBeVisible();

    await context.close();
  });

  test('los CTAs principales apuntan a las secciones correctas', async ({ page }) => {
    await page.goto('/');

    const hero = page.locator('section').first();
    await expect(hero.getByRole('link', { name: 'Quiero mi propuesta' })).toHaveAttribute(
      'href',
      '/#contacto',
    );
    await expect(hero.getByRole('link', { name: 'Ver ejemplos' })).toHaveAttribute(
      'href',
      '/#portfolio',
    );
  });

  test('los precios salen de la config centralizada', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);

    // Los dos precios aparecen en Soluciones y otra vez en Precios.
    await expect(page.getByText('$ 250.000').first()).toBeVisible();
    await expect(page.getByText('$ 350.000').first()).toBeVisible();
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
    expect(texto).toContain('Proyecto conceptual');
    expect(texto).toContain(
      'Todos los casos son proyectos conceptuales creados para mostrar enfoques de diseño distintos.',
    );
  });
});
