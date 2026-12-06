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
    .getByRole('link', { name: 'Pedir propuesta' })
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);

  expect(parseFloat(duracion)).toBeLessThan(0.05);
});

test('los trabajos siguen completos sin animación', async ({ page }) => {
  await page.goto('/');
  await page.locator('#trabajos').scrollIntoViewIfNeeded();

  const images = page.locator('#trabajos .trabajo img');
  /* La cuenta sale de los datos: el capítulo creció de 4 a 6 al entrar los
     primeros trabajos publicados, y lo que se garantiza acá no es cuántas
     capturas hay sino que ninguna dependa de una animación para existir. */
  const { worlds } = await import('../../src/data/worlds.ts');
  const { publicados } = await import('../../src/data/publicados.ts');
  await expect(images).toHaveCount(worlds.length + publicados.length);
  const duration = await images.first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(duration)).toBeLessThan(0.05);
});

test('las demos también respetan la preferencia', async ({ page }) => {
  await page.goto('/demos/escritor');

  const duracion = await page
    .getByRole('link', { name: /Volver al estudio/ })
    .evaluate((el) => getComputedStyle(el).transitionDuration);

  expect(parseFloat(duracion)).toBeLessThan(0.05);
});
