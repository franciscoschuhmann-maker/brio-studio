import { test, expect } from '@playwright/test';

/**
 * El interruptor de tema, y dónde NO va.
 *
 * ── Qué cambió ───────────────────────────────────────────────────────────
 *
 * El sitio tiene tema claro/oscuro conmutable desde la barra. La home de la
 * dirección "tinta y brasa" no participa: sus nueve capítulos tienen color
 * propio, igual que las cuatro demos, donde cada mundo tiene su dirección de
 * arte y cambiarle el tema sería dejar de ser ese mundo. `/gracias` tampoco,
 * desde que es la confirmación de esa misma home y no una página legal.
 *
 * El interruptor seguía ahí igual, tocándolo no pasaba nada, y un control que
 * no responde no es un detalle: enseña que la página está rota.
 *
 * ── Y lo que no se veía ──────────────────────────────────────────────────
 *
 * Sacar el botón es la mitad. La otra es que la página sea DETERMINISTA.
 * Antes de esto, todo lo que la paleta nueva no repintaba de forma explícita
 * seguía al tema guardado en `localStorage`: con tema oscuro, el panel del
 * menú de celular quedaba en `rgb(37 29 22)`, un marrón de la dirección
 * anterior que no es ni tinta ni hueso, y nadie lo veía porque hay que
 * entrar primero a una página legal y volver.
 *
 * Por eso la prueba del medio no mira el botón: compara la home consigo
 * misma con y sin preferencia guardada, y exige que sea idéntica.
 */

/** Las páginas del estudio que sí ofrecen el interruptor. */
const CON_TEMA = ['/privacidad', '/terminos'];

/**
 * Las que no, por tener paleta propia.
 *
 * `/gracias` entró con el rediseño de la confirmación. Era la última página
 * del estudio que seguía al tema, y es el escalón siguiente del formulario:
 * se llega un segundo después de apretar "Pedir propuesta" en una home de
 * tinta fija. Con el tema en claro el salto era a crema y con el tema en
 * oscuro a un marrón de la paleta anterior; las dos versiones contaban que
 * la confirmación era de otro sitio.
 *
 * Las demos no están en la lista porque son `bare`: no montan la barra, así
 * que no hay interruptor que contar.
 */
const SIN_TEMA = ['/', '/gracias'];

test.describe('Tema', () => {
  for (const ruta of SIN_TEMA) {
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

  for (const ruta of SIN_TEMA) {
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
            // `.confirma` en /gracias.
            apertura: g('main section'),
            problema: g('#problema'),
            pie: g('footer'),
            // El que estaba mal: vive fuera del header y no lo alcanzaba
            // ninguna de las reglas de la paleta nueva.
            panel: g('[data-menu-panel]'),
            enlaceBarra: g('.nav__link', 'color'),
            titulo: g('h1', 'color'),
          };
        });

      await page.goto(ruta);
      const claro = await medir();

      await page.evaluate(() => localStorage.setItem('brio-tema', 'oscuro'));
      await page.reload({ waitUntil: 'networkidle' });
      const conPreferencia = await medir();

      expect(
        conPreferencia,
        `${ruta} no puede cambiar según lo que el visitante eligió en otra página`,
      ).toEqual(claro);
    });
  }

  test.describe('donde el tema SÍ se puede cambiar', () => {
    for (const ruta of CON_TEMA) {
      test(`${ruta} conserva el interruptor y responde`, async ({ page }) => {
        await page.goto(ruta);

        await expect(page.locator('body')).not.toHaveClass(/tema-fijo/);

        /*
         * La barra monta DOS interruptores: uno en la fila de escritorio y
         * otro en la de celular, cada uno oculto en el ancho del otro. Así
         * que no se cuenta el DOM, se cuenta lo VISIBLE, y se exige que sea
         * exactamente uno: dos a la vez sería un defecto de los breakpoints
         * que un `toHaveCount(2)` sobre el DOM jamás vería.
         */
        const boton = page.locator('[data-tema-toggle]:visible');
        await expect(boton, 'tiene que haber UN interruptor a la vista').toHaveCount(1);

        const antes = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        await boton.click();
        await page.waitForTimeout(250);
        const despues = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

        expect(despues, 'el interruptor no cambió nada').not.toBe(antes);
        await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
      });
    }
  });

  test('el botón y el body nunca se contradicen', async ({ page }) => {
    /*
     * Son dos decisiones que toma `BaseLayout` a partir del MISMO dato
     * (`temaFijo`): poner `tema-fijo` en el body y no renderizar el
     * interruptor. Si alguna vez se separan, el síntoma es o un botón que no
     * responde, o una página sin manera de volver al tema claro.
     */
    for (const ruta of [...SIN_TEMA, ...CON_TEMA, '/404']) {
      await page.goto(ruta);
      const estado = await page.evaluate(() => ({
        fijo: document.body.classList.contains('tema-fijo'),
        botones: document.querySelectorAll('[data-tema-toggle]').length,
      }));
      expect(
        estado.fijo ? estado.botones === 0 : estado.botones > 0,
        `${ruta}: tema-fijo=${estado.fijo} pero hay ${estado.botones} interruptores`,
      ).toBe(true);
    }
  });
});
