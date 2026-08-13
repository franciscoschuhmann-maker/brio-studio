import { test, expect } from '@playwright/test';

/**
 * Se emula la preferencia con `page.emulateMedia` en lugar de
 * `test.use({ reducedMotion })`: con los `use` de los proyectos definidos en
 * playwright.config.ts, el `test.use` no llegaba a aplicarse y matchMedia
 * seguía devolviendo false, así que los tests pasaban por la rama equivocada.
 *
 * Se emula ANTES del goto para que los scripts lean la preferencia correcta
 * ya en su primera ejecución.
 */
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('la preferencia llega al navegador', async ({ page }) => {
  await page.goto('/');
  const matches = await page.evaluate(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  expect(matches).toBe(true);
});

test('el contenido aparece completo sin necesidad de animarse', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(400);

  // Sin scrollear: todo debería estar resuelto ya.
  const pendientes = await page.evaluate(
    () => document.querySelectorAll('.reveal:not(.is-visible)').length,
  );
  expect(pendientes).toBe(0);
});

test('el scroll deja de ser suave', async ({ page }) => {
  await page.goto('/');
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(behavior).toBe('auto');
});

test('las transiciones quedan en cero', async ({ page }) => {
  await page.goto('/');

  const duracion = await page
    .getByRole('link', { name: 'Quiero mi página' })
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);

  expect(parseFloat(duracion)).toBeLessThan(0.05);
});

test('el switcher sigue cambiando de panel', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-switcher]').scrollIntoViewIfNeeded();

  await page.getByRole('tab', { name: 'Gastronomía' }).click();
  await expect(page.locator('[data-panel="cafeteria"]')).toBeVisible();
  await expect(page.locator('[data-panel="barberia"]')).toBeHidden();
});

test('las demos también respetan la preferencia', async ({ page }) => {
  await page.goto('/demos/escritor');

  const duracion = await page
    .getByRole('link', { name: /Volver al estudio/ })
    .evaluate((el) => getComputedStyle(el).transitionDuration);

  expect(parseFloat(duracion)).toBeLessThan(0.05);
});
