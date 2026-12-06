import { test, expect } from '@playwright/test';

/**
 * El interruptor de tema, que ya no está en ninguna parte.
 *
 * ── Cómo se llegó acá ────────────────────────────────────────────────────
 *
 * El sitio tenía tema claro/oscuro conmutable desde la barra. La dirección
 * "tinta y brasa" se lo fue comiendo página por página, y cada paso tuvo su
 * motivo:
 *
 *   home y demos  cada capítulo y cada mundo tienen color propio. Un
 *                 interruptor ahí es un botón que no responde, y un control
 *                 que no responde enseña que la página está rota.
 *   /gracias      es el escalón siguiente del formulario. Se llega un
 *                 segundo después de apretar "Pedir propuesta" en una home
 *                 de tinta fija, y el salto a crema contaba que la
 *                 confirmación era de otro sitio.
 *   legales       el interruptor no puede mover sólo el texto: mueve la
 *                 barra, el pie y el globo, que son compartidos y ya tenían
 *                 color fijo. La opción real no era "con tema o sin tema",
 *                 era "con la paleta ANTERIOR o con la del sitio".
 *   /404          quedaba como la única página con interruptor. Un control
 *                 que sobrevive sólo en la pantalla de error es un olvido
 *                 con forma de botón.
 *
 * ── Qué garantiza este archivo ───────────────────────────────────────────
 *
 * Dos cosas, y la segunda es la que de verdad atrapa defectos.
 *
 * 1. Que no quede ningún interruptor suelto.
 * 2. Que cada página sea DETERMINISTA. El sistema de temas sigue entero en
 *    `global.css`: los tokens oscuros, el `data-tema` y el script inline que
 *    lee `localStorage` antes del primer paint. Mientras siga ahí, cualquier
 *    superficie que la paleta nueva no repinte de forma explícita vuelve a
 *    seguir una preferencia guardada que ya nadie puede cambiar desde el
 *    sitio —y que mucha gente tiene guardada de antes—.
 *
 *    Ya pasó una vez, medido: con tema oscuro guardado el panel del menú de
 *    celular quedaba en `rgb(37 29 22)`, un marrón de la dirección anterior
 *    que no es ni tinta ni hueso, y nadie lo veía porque hay que entrar a una
 *    página legal y volver.
 *
 * Por eso la prueba del determinismo compara cada página CONSIGO MISMA, con
 * y sin preferencia guardada, y exige que sea idéntica.
 */

/** Las páginas con el chrome del estudio: barra, pie y globo. */
const PAGINAS = ['/', '/gracias', '/privacidad', '/terminos', '/404'];

/** Las demos. Son `bare`: no montan la barra, así que no hay botón que contar. */
const DEMOS = ['/demos/barberia', '/demos/cafeteria', '/demos/escritor', '/demos/empresa'] as const;

test.describe('Tema', () => {
  for (const ruta of PAGINAS) {
    test(`${ruta} no ofrece un interruptor que no haría nada`, async ({ page }) => {
      await page.goto(ruta);

      await expect(
        page.locator('[data-tema-toggle]'),
        `${ruta} tiene paleta fija: un interruptor acá es un botón que no responde`,
      ).toHaveCount(0);

      // Y lo declara, que es de dónde sale lo demás.
      await expect(page.locator('body')).toHaveClass(/tema-fijo/);
    });
  }

  for (const ruta of PAGINAS) {
    test(`${ruta} se ve igual con tema oscuro guardado`, async ({ page }) => {
      const medir = () =>
        page.evaluate(() => {
          const g = (sel: string, prop: 'backgroundColor' | 'color' = 'backgroundColor') => {
            const el = document.querySelector(sel);
            return el ? getComputedStyle(el)[prop] : 'falta: ' + sel;
          };
          return {
            body: g('body'),
            // La sección que abre, cualquiera sea: `.portada` en la home,
            // `.confirma` en /gracias, `.legal-pagina` en las legales.
            apertura: g('main section'),
            pie: g('footer'),
            // El que estaba mal: vive fuera del header y no lo alcanzaba
            // ninguna de las reglas de la paleta nueva.
            panel: g('[data-menu-panel]'),
            enlaceBarra: g('.nav__link', 'color'),
            titulo: g('h1', 'color'),
            cuerpo: g('main p', 'color'),
          };
        });

      await page.goto(ruta);
      const claro = await medir();

      await page.evaluate(() => localStorage.setItem('brio-tema', 'oscuro'));
      await page.reload({ waitUntil: 'networkidle' });
      const conPreferencia = await medir();

      expect(
        conPreferencia,
        `${ruta} no puede cambiar según lo que el visitante eligió cuando el interruptor existía`,
      ).toEqual(claro);
    });
  }

  test('las demos tampoco montan un interruptor', async ({ page }) => {
    for (const ruta of DEMOS) {
      await page.goto(ruta);
      await expect(page.locator('[data-tema-toggle]'), `${ruta} no debería tener uno`).toHaveCount(
        0,
      );
    }
  });

  test('ninguna página queda sin declarar su paleta fija', async ({ page }) => {
    /*
     * `tema-fijo` y el interruptor son dos decisiones que `BaseLayout` toma a
     * partir del MISMO dato. Si alguna vez se separan, el síntoma es o un
     * botón que no responde, o una página que sigue una preferencia que ya no
     * se puede cambiar.
     *
     * Se comprueba en TODAS, demos incluidas: el día que vuelva a existir una
     * página con tema, esta prueba la nombra y obliga a decidirlo a propósito
     * en vez de que pase por descuido.
     */
    for (const ruta of [...PAGINAS, ...DEMOS]) {
      await page.goto(ruta);
      const estado = await page.evaluate(() => ({
        fijo: document.body.classList.contains('tema-fijo'),
        botones: document.querySelectorAll('[data-tema-toggle]').length,
      }));
      expect(estado.botones, `${ruta} monta ${estado.botones} interruptores`).toBe(0);
      expect(estado.fijo, `${ruta} no declara tema-fijo`).toBe(true);
    }
  });
});
