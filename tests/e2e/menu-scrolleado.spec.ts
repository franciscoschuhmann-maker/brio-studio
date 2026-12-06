import { test, expect } from '@playwright/test';

/**
 * ══════════════════════════════════════════════════════════════════════════
 * REGRESIÓN: el menú abierto DESPUÉS de scrollear.
 *
 * El bug, reportado desde un iPhone 13 y reproducido acá antes de tocar nada:
 * arriba de todo el menú funcionaba; scrolleando y volviendo a abrirlo, el
 * icono cambiaba a X, `aria-expanded` pasaba a `true` y **no se veía ninguna
 * opción**.
 *
 * La causa: el panel vivía DENTRO del `<header>`, y al pasar de 24px de scroll
 * el header recibe `backdrop-blur-md`. `backdrop-filter` crea un bloque
 * contenedor para los descendientes `position: fixed`, así que el panel dejaba
 * de posicionarse contra el viewport y pasaba a hacerlo contra el header. Con
 * `top: 4.5rem; bottom: 0` dentro de una caja de 4.5rem, la altura resultante
 * era cero.
 *
 * Medido antes del arreglo, a 390×844:
 *
 *   scrollY 0     → panel 772px  ✓ visible
 *   scrollY 1057  → panel   1px  ✗ invisible
 *   scrollY 9231  → panel   1px  ✗ invisible
 *
 * Estas pruebas fallan con ese bug. No se tocan para que pasen.
 * ══════════════════════════════════════════════════════════════════════════
 */

/** Puntos de la página que cubren el recorrido real de una visita. */
const PUNTOS = ['#servicios', '#trabajos', '#contacto'] as const;

test.describe('Menú móvil abierto desde cualquier posición', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'El menú hamburguesa sólo existe bajo 1024px.');
  });

  for (const destino of PUNTOS) {
    test(`se abre completo estando en ${destino}`, async ({ page }) => {
      await page.goto('/');

      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        // Sin esto el fallo es "Cannot read properties of null", que no dice
        // nada. Pasó al renombrar los capítulos y costó más de lo que debía.
        if (!el) throw new Error(`no existe la sección ${sel}`);
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 100,
          behavior: 'instant' as ScrollBehavior,
        });
      }, destino);
      await page.waitForTimeout(300);

      const scrollAntes = await page.evaluate(() => Math.round(window.scrollY));
      expect(scrollAntes, 'la prueba necesita estar scrolleada de verdad').toBeGreaterThan(200);

      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('[data-menu-panel]')).toBeVisible();

      const medidas = await page.evaluate(() => {
        const panel = document.querySelector('[data-menu-panel]')!;
        const caja = panel.getBoundingClientRect();
        const enlaces = [...panel.querySelectorAll('a')];
        const dentro = (el: Element) => {
          const c = el.getBoundingClientRect();
          return c.top >= -1 && c.bottom <= window.innerHeight + 1;
        };
        return {
          alto: Math.round(caja.height),
          primera: enlaces[0] ? dentro(enlaces[0]!) : false,
          ultima: enlaces.at(-1) ? dentro(enlaces.at(-1)!) : false,
          bloqueado: getComputedStyle(document.body).position === 'fixed',
        };
      });

      /* El corazón de la regresión: con el bug esto valía 1. */
      expect(
        medidas.alto,
        'el panel colapsó: revisá si algún ancestro crea bloque contenedor',
      ).toBeGreaterThan(200);
      expect(medidas.primera, 'la primera opción quedó fuera del viewport').toBe(true);
      expect(medidas.ultima, 'la última opción quedó fuera del viewport').toBe(true);
      expect(medidas.bloqueado, 'el fondo tiene que quedar bloqueado').toBe(true);

      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('[data-menu-panel]')).toBeHidden();

      const scrollDespues = await page.evaluate(() => Math.round(window.scrollY));
      expect(scrollDespues, 'cerrar el menú no puede mover al visitante de lugar').toBe(
        scrollAntes,
      );
    });
  }

  test('navegar desde el menú cierra, restaura el documento y encuadra el destino', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() =>
      window.scrollTo({ top: 2500, behavior: 'instant' as ScrollBehavior }),
    );
    await page.waitForTimeout(300);

    await page.locator('[data-menu-toggle]').click();
    await expect(page.locator('[data-menu-panel]')).toBeVisible();

    await page.locator('[data-menu-panel] a[href*="#contacto"]').first().click();
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => {
      const destino = document.querySelector('#contacto')!;
      return {
        panelCerrado: (document.querySelector('[data-menu-panel]') as HTMLElement).hidden,
        bodySuelto: getComputedStyle(document.body).position !== 'fixed',
        fondoInteractivo: !document.getElementById('contenido')?.hasAttribute('inert'),
        y: Math.round(destino.getBoundingClientRect().top),
        alturaNav: Math.round(document.querySelector('[data-nav]')!.getBoundingClientRect().height),
      };
    });

    expect(r.panelCerrado, 'el panel tiene que cerrarse al navegar').toBe(true);
    /* Si el body queda fijo, el sistema de anclas mide contra un documento
       congelado y el salto cae en cualquier lado. */
    expect(r.bodySuelto, 'el bloqueo del fondo tiene que soltarse antes de navegar').toBe(true);
    expect(r.fondoInteractivo, 'el contenido tiene que volver a ser interactuable').toBe(true);
    expect(r.y, 'el destino quedó tapado por la barra').toBeGreaterThanOrEqual(-2);
    expect(r.y, 'el destino quedó demasiado abajo').toBeLessThan(r.alturaNav + 140);
  });

  test('el botón queda visible y accesible con el panel abierto', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() =>
      window.scrollTo({ top: 2500, behavior: 'instant' as ScrollBehavior }),
    );
    await page.waitForTimeout(300);

    const toggle = page.locator('[data-menu-toggle]');
    const antes = await toggle.boundingBox();

    await toggle.click();
    await expect(page.locator('[data-menu-panel]')).toBeVisible();

    const durante = await toggle.boundingBox();
    /* No puede moverse al abrir: el pulgar ya está apoyado ahí para cerrarlo. */
    expect(Math.round(durante!.x)).toBe(Math.round(antes!.x));
    expect(Math.round(durante!.y)).toBe(Math.round(antes!.y));
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  test('Escape cierra, devuelve el foco y conserva la posición', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() =>
      window.scrollTo({ top: 2500, behavior: 'instant' as ScrollBehavior }),
    );
    await page.waitForTimeout(300);
    const antes = await page.evaluate(() => Math.round(window.scrollY));

    const toggle = page.locator('[data-menu-toggle]');
    await toggle.click();
    await page.keyboard.press('Escape');

    await expect(page.locator('[data-menu-panel]')).toBeHidden();
    await expect(toggle).toBeFocused();
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(antes);
  });
});

test.describe('CTA sobre superficie oscura', () => {
  /**
   * Regresión de contraste que NO se detecta midiendo sólo texto.
   *
   * Mientras la barra flota sobre el hero no tiene fondo propio, así que el CTA
   * quedaba en carbon-900 sobre un hero que también es carbon-900: el botón
   * contra el fondo medía **1.00**. El texto pasaba AA de sobra —16.61— y aun
   * así no se veía un botón, sólo una frase en negrita sobre la mancha oscura.
   */
  test('el botón se distingue del fondo, no sólo su texto', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(400);

    const r = await page.evaluate(() => {
      const nav = document.querySelector('[data-nav]')!;
      const cta = [...nav.querySelectorAll('a')].find((a) =>
        /Pedir propuesta|Solicitar cotizaci|Cotizar/i.test(a.textContent ?? ''),
      );
      if (!cta) return null;
      const cs = getComputedStyle(cta);
      const canal = (c: string) => (c.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
      const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = ([r, g, b]: number[]) => 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
      const ratio = (a: number[], b: number[]) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x! + 0.05) / (y! + 0.05);
      };
      // `.portada` con el rediseño; `.hero` en las páginas que todavía
      // abren con la portada de la versión anterior.
      const abre = document.querySelector('.portada, .hero')!;
      const hero = canal(getComputedStyle(abre).backgroundColor);
      return {
        tono: (nav as HTMLElement).dataset.navTone,
        botonVsFondo: ratio(canal(cs.backgroundColor), hero),
        textoVsBoton: ratio(canal(cs.color), canal(cs.backgroundColor)),
      };
    });

    expect(r, 'no se encontró el CTA de la barra').not.toBeNull();
    expect(r!.tono, 'la prueba mide el caso de la barra flotando sobre el hero').toBe('sobre-hero');

    /* 3:1 es el mínimo de WCAG 1.4.11 para que un componente se distinga de lo
       que lo rodea. Con el bug, esto valía 1.00. */
    expect(r!.botonVsFondo, 'el botón se confunde con el fondo').toBeGreaterThanOrEqual(3);
    expect(r!.textoVsBoton, 'el texto del botón no se lee').toBeGreaterThanOrEqual(4.5);
  });
});
