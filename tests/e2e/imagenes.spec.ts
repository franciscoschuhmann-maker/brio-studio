import { test, expect } from '@playwright/test';
import { worlds } from '../../src/data/worlds';

/**
 * Las cuatro demos pasaron de maquetas planas a fotografía real, y las capturas
 * del portfolio pasaron de PNG a WebP con `srcset`.
 *
 * Estas pruebas protegen las reglas que hacen que eso siga siendo cierto: todo
 * alojado localmente, nada de hotlinks ni base64, medidas declaradas para no
 * provocar layout shift, y una sola imagen con prioridad alta por página.
 */

const PAGINAS = [
  { nombre: 'home', ruta: '/' },
  ...worlds.map((w) => ({ nombre: w.brand, ruta: w.demoPath })),
];

for (const pagina of PAGINAS) {
  test.describe(`Imágenes de ${pagina.nombre}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(pagina.ruta);
      // Los reveals dependen de IntersectionObserver y las imágenes son lazy.
      await page.evaluate(async () => {
        const paso = Math.round(window.innerHeight * 0.7);
        for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    test('todas se sirven desde el propio sitio', async ({ page }) => {
      const fuentes = await page.locator('img').evaluateAll((imgs) =>
        imgs.flatMap((img) => [
          img.getAttribute('src') ?? '',
          ...(img.getAttribute('srcset') ?? '')
            .split(',')
            .map((p) => p.trim().split(/\s+/)[0])
            .filter(Boolean),
        ]),
      );

      expect(fuentes.length).toBeGreaterThan(0);
      for (const src of fuentes) {
        expect(src, `"${src}" tiene que ser una ruta local`).toMatch(/^\//);
        expect(src, 'nada de base64 dentro del markup').not.toMatch(/^data:/);
      }
    });

    test('ninguna queda rota', async ({ page }) => {
      /*
       * Se miran las imágenes RENDERIZADAS, no todas las del DOM.
       *
       * La carta de Mora tiene una foto por categoría y sólo un panel visible
       * a la vez: las otras dos están dentro de un contenedor en
       * `display: none`, así que el navegador —correctamente— ni las pide.
       * `naturalWidth === 0` en una imagen que nunca se mostró no es una
       * imagen rota: es una imagen que todavía no hizo falta.
       *
       * Verificado a mano: al cambiar de pestaña cargan y quedan cero rotas.
       * Lo que esta prueba tiene que atrapar es una ruta equivocada en algo
       * que el visitante SÍ está viendo, y eso lo sigue atrapando —de hecho
       * lo hizo en esta misma pasada, con un `desayuno-720` que no existía.
       */
      const rotas = await page.locator('img').evaluateAll((imgs) =>
        imgs
          .filter((img) => {
            const caja = img.getBoundingClientRect();
            if (caja.width === 0 || caja.height === 0) return false;
            return !img.complete || img.naturalWidth === 0;
          })
          .map((img) => img.currentSrc || img.getAttribute('src') || '(sin src)'),
      );
      expect(rotas).toEqual([]);
    });

    test('todas declaran ancho y alto', async ({ page }) => {
      const sinMedidas = await page
        .locator('img')
        .evaluateAll((imgs) =>
          imgs
            .filter((img) => !img.getAttribute('width') || !img.getAttribute('height'))
            .map((img) => img.getAttribute('src')),
        );
      expect(sinMedidas, 'sin width/height explícitos hay layout shift').toEqual([]);
    });

    test('las decorativas se ocultan y las de contenido tienen alt', async ({ page }) => {
      const problemas = await page.locator('img').evaluateAll((imgs) =>
        imgs
          .filter((img) => {
            const alt = img.getAttribute('alt');
            if (alt === null) return true; // Falta el atributo: nunca.
            if (alt !== '') return false; // Tiene texto: bien.
            // alt vacío sólo vale si es decorativa de verdad.
            return (
              !img.closest('[aria-hidden="true"]') && img.getAttribute('aria-hidden') !== 'true'
            );
          })
          .map((img) => img.getAttribute('src')),
      );
      expect(problemas).toEqual([]);
    });

    test('sólo una imagen pide prioridad alta', async ({ page }) => {
      const prioritarias = await page
        .locator('img[fetchpriority="high"]')
        .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src')));
      expect(
        prioritarias.length,
        'más de un fetchpriority=high compite por el mismo ancho de banda',
      ).toBeLessThanOrEqual(1);
    });
  });
}

test.describe('Capturas del portfolio', () => {
  test('la home las usa en WebP y con dos anchos', async ({ page }) => {
    await page.goto('/');
    const capturas = page.locator('img[src*="/portfolio/"]');
    expect(await capturas.count()).toBeGreaterThan(0);

    for (const img of await capturas.all()) {
      expect(await img.getAttribute('src')).toMatch(/\/portfolio\/[a-z]+-\d+\.webp$/);
      const srcset = (await img.getAttribute('srcset')) ?? '';
      expect(srcset, 'cada captura necesita 720w y 1440w').toContain('720w');
      expect(srcset).toContain('1440w');
    }
  });

  test('el dominio de la maqueta coincide con la demo que muestra', async ({ page }) => {
    await page.goto('/');

    // El dominio estaba escrito a mano en dos componentes: al cambiar qué demo
    // protagonizaba el hero, la barra seguía diciendo el de la anterior.
    //
    // La barra falsa de navegador se eliminó —los tres puntitos estilo macOS
    // son la maqueta de agencia de siempre— y el dominio pasó a ser un pie de
    // foto. El desfasaje que esta prueba atrapa sigue siendo posible, así que
    // la prueba sigue: sólo cambió dónde mirar.
    const barras = page.locator('.caso__dominio');
    // Sin esto la prueba pasa en vacío el día que cambie el nombre de la clase.
    expect(await barras.count()).toBeGreaterThan(0);

    for (const barra of await barras.all()) {
      const dominio = (await barra.textContent())?.trim() ?? '';
      const captura =
        (await barra
          .locator('xpath=ancestor::article[1]')
          .locator('img')
          .first()
          .getAttribute('src')) ?? '';

      const mundo = worlds.find((w) => w.demoDomain === dominio);
      expect(mundo, `"${dominio}" no corresponde a ningún mundo`).toBeDefined();
      expect(captura, `la maqueta dice ${dominio} pero muestra ${captura}`).toContain(
        `/portfolio/${mundo!.id}-`,
      );
    }
  });
});
