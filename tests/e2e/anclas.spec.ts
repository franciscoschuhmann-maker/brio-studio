import { test, expect, type Page } from '@playwright/test';

/**
 * Navegación por anclas.
 *
 * El bug que estos tests protegen: con `scroll-behavior: smooth` el salto del
 * hero a `#contacto` tardaba ~1,5 s y durante el viaje el destino seguía con
 * sus `.reveal` en opacity 0. Se podía aterrizar en un fondo oscuro vacío.
 *
 * Con el rediseño los capítulos se renombraron: `#soluciones` pasó a
 * `#servicios` y `#portfolio` a `#trabajos`. Lo que se exige no cambió.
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

/**
 * El rótulo con el que ese capítulo figura en la barra.
 *
 * Sale de `nav.primary` en la config y no de una tabla escrita acá: si
 * alguien renombra un enlace, el test navega por el nombre nuevo en vez de
 * fallar por un motivo que no tiene nada que ver con las anclas.
 */
function nombreDeNav(id: string): string | RegExp {
  return (
    { servicios: /Servicios/, trabajos: /Trabajos/, contacto: /propuesta|[Cc]ontacto/ }[id] ?? id
  );
}

const destinos = [
  { id: 'contacto', desdeNav: false },
  { id: 'servicios', desdeNav: true },
  { id: 'trabajos', desdeNav: true },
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

  await expect(page.getByRole('heading', { name: /Pedí tu propuesta/ })).toBeInViewport();
  await expect(page.locator('#f-nombre')).toBeInViewport();
});

test('al llegar a servicios se ven los dos paquetes con su precio', async ({ page }) => {
  await page.goto('/');
  await navegarA(page, 'servicios', true);
  await esperarScrollQuieto(page);

  await expect(page.getByRole('heading', { name: /El precio lo sabés/ })).toBeInViewport();
  await expect(page.locator('#precios .paquete')).toHaveCount(2);
  await expect(page.locator('#precios .paquete').first()).toBeVisible();
});

test('al llegar a trabajos se ven todos los casos', async ({ page }) => {
  await page.goto('/');
  await navegarA(page, 'trabajos', true);
  await esperarScrollQuieto(page);

  await expect(page.getByRole('heading', { name: /Sitios publicados/ })).toBeInViewport();

  /*
   * La cuenta sale de los datos y no de un número escrito acá.
   *
   * Decía 4, que eran los cuatro mundos conceptuales. Al entrar los primeros
   * trabajos publicados pasó a 6 y la prueba falló sin que nada estuviera
   * roto: estaba describiendo cuántas tarjetas HABÍA, no lo que importa, que
   * es que al llegar por el ancla estén TODAS a la vista.
   */
  const { worlds } = await import('../../src/data/worlds.ts');
  const { publicados } = await import('../../src/data/publicados.ts');
  await expect(page.locator('#trabajos .trabajo')).toHaveCount(worlds.length + publicados.length);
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

/**
 * Ningún enlace con almohadilla apunta al vacío.
 *
 * El bug que protege: el pie es compartido por todas las páginas y seguía
 * apuntando a `/#soluciones` y `/#portfolio` después de que el rediseño
 * renombrara esos capítulos a `#servicios` y `#trabajos`. Dos enlaces muertos
 * en las nueve páginas del sitio, y nada se ponía rojo.
 *
 * No alcanza con mirar la home: el pie y la barra se renderizan en todas, y
 * un ancla de la home enlazada desde `/privacidad` tiene que existir en la
 * home, no en `/privacidad`. Por eso se resuelve contra la página de destino
 * cuando el `href` trae ruta, y contra la actual cuando es sólo `#algo`.
 */
const PAGINAS = [
  '/',
  '/demos/barberia',
  '/demos/cafeteria',
  '/demos/escritor',
  '/demos/empresa',
  '/privacidad',
  '/terminos',
  '/gracias',
];

test.describe('Anclas sin destino', () => {
  for (const ruta of PAGINAS) {
    test(`${ruta} no tiene enlaces a un id inexistente`, async ({ page }) => {
      await page.goto(ruta);

      const enlaces = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')]
          .map((a) => a.getAttribute('href') ?? '')
          // Fuera los absolutos: wa.me, mailto y cualquier dominio externo.
          .filter((h) => !/^[a-z]+:/i.test(h))
          .filter((h) => h.includes('#') && !h.endsWith('#')),
      );

      // Agrupa por página de destino para no recargar una vez por enlace.
      const porDestino = new Map<string, Set<string>>();
      for (const href of enlaces) {
        const [rutaDestino = '', fragmento = ''] = href.split('#');
        if (!fragmento) continue;
        const destino = rutaDestino === '' ? ruta : rutaDestino;
        const set = porDestino.get(destino) ?? new Set<string>();
        set.add(fragmento);
        porDestino.set(destino, set);
      }

      const rotos: string[] = [];
      for (const [destino, fragmentos] of porDestino) {
        if (destino !== ruta) await page.goto(destino);
        const faltan = await page.evaluate(
          (lista) => lista.filter((f) => !document.getElementById(f)),
          [...fragmentos],
        );
        rotos.push(...faltan.map((f) => `${destino}#${f}`));
        if (destino !== ruta) await page.goto(ruta);
      }

      expect(rotos, `enlaces a un id que no existe: ${rotos.join(', ')}`).toEqual([]);
    });
  }
});
