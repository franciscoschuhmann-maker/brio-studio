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
            /*
             * `alt=""` vale en dos casos, y los dos son decorativa de verdad:
             *
             * 1. La imagen está dentro de algo marcado `aria-hidden`.
             * 2. La imagen vive dentro de un control que YA tiene texto propio
             *    —el riel del portfolio: cada miniatura está adentro de un
             *    botón que dice el nombre y el rubro del proyecto—. Ahí un alt
             *    descriptivo haría que el lector de pantalla anuncie el
             *    proyecto dos veces, que es peor que no ponerlo.
             *
             * Sigue fallando con una imagen de contenido sin alt, que es lo que
             * esta prueba existe para atrapar.
             */
            if (img.closest('[aria-hidden="true"]')) return false;
            if (img.getAttribute('aria-hidden') === 'true') return false;

            const control = img.closest('button, a');
            const tieneTexto = (control?.textContent ?? '').trim().length > 0;
            return !tieneTexto;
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
      /*
       * El id admite guiones.
       *
       * Esto decía `[a-z]+-\d+` y alcanzaba mientras los únicos ids eran los
       * de los cuatro mundos, que son una palabra: `barberia`, `cafeteria`.
       * El primer trabajo publicado con nombre de dos palabras
       * —`paula-alaimo-720.webp`— lo rompió, y no porque estuviera mal: la
       * prueba estaba describiendo los nombres que HABÍA en vez de la regla
       * que importa, que es WebP y con los tres anchos.
       */
      expect(await img.getAttribute('src')).toMatch(/\/portfolio\/[a-z][a-z-]*-\d+\.webp$/);
      const srcset = (await img.getAttribute('srcset')) ?? '';
      expect(srcset, 'cada captura necesita 720w y 1440w').toContain('720w');
      expect(srcset).toContain('1440w');
    }
  });

  test('el dominio de la maqueta coincide con la demo que muestra', async ({ page }) => {
    await page.goto('/');

    /*
     * Un defecto que ya apareció TRES veces en este proyecto, siempre igual
     * de distinto:
     *
     *   1. el dominio estaba escrito a mano en dos componentes, y al cambiar
     *      qué demo protagonizaba el hero la barra seguía diciendo el de la
     *      anterior;
     *   2. después se armaba a partir del nombre de la marca, y "Nodal
     *      Ingeniería" daba `nodal-ingeniería.example`, con acento;
     *   3. con el rediseño, el dominio pasó a salir de `demoDomain` —bien—
     *      pero la CAPTURA de la maqueta quedó fija en "cafeteria". Dos
     *      fuentes para el mismo dato otra vez, sólo que al revés.
     *
     * Por eso la prueba no comprueba un valor: comprueba que el dominio y la
     * captura hablen del MISMO mundo, sea cual sea el que protagonice.
     *
     * Ya no hay riel que recorrer: la portada muestra una sola maqueta.
     */
    const dominio = (await page.locator('.maqueta__dominio').innerText()).trim();
    const captura = (await page.locator('.maqueta__captura').getAttribute('src')) ?? '';

    const mundo = worlds.find((w) => w.demoDomain === dominio);
    expect(mundo, `"${dominio}" no es el dominio de ninguna demo`).toBeDefined();
    expect(captura, `la barra dice ${dominio} y la pantalla muestra ${captura}`).toContain(
      '/portfolio/' + mundo!.id + '-',
    );

    // Y el srcset tiene que apuntar al mismo mundo, no sólo el src.
    const srcset = (await page.locator('.maqueta__captura').getAttribute('srcset')) ?? '';
    for (const otro of worlds.filter((w) => w.id !== mundo!.id)) {
      expect(srcset, `el srcset mezcla ${otro.id} con ${mundo!.id}`).not.toContain(
        '/portfolio/' + otro.id + '-',
      );
    }
  });
});
