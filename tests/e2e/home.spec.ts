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
      'Sitios web que muestran tu trabajo y traen consultas.',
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
    await expect(page.getByRole('heading', { name: /Pedí tu propuesta/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /El precio lo sabés/ })).toBeVisible();

    await context.close();
  });

  test('el hero se ve sin esperar a que corra JavaScript', async ({ page }) => {
    await page.goto('/');

    // El hero no puede usar `reveal`: esa clase arranca en opacity 0 y el
    // contenido crítico quedaría invisible hasta que cargue el observer.
    const hero = page.locator('main section').first();
    await expect(hero.locator('.reveal')).toHaveCount(0);

    // Y su opacidad real es 1 apenas se puede consultar el DOM.
    for (const locator of [
      page.getByRole('heading', { level: 1 }),
      hero.getByRole('link', { name: 'Pedir propuesta' }),
    ]) {
      const opacidad = await locator.evaluate((el) => getComputedStyle(el).opacity);
      expect(Number.parseFloat(opacidad)).toBe(1);
    }
  });

  test('la maqueta de la portada no se desborda en ningún ancho', async ({ page }) => {
    /*
     * Cambió qué se mide, no por qué se mide.
     *
     * La portada anterior tenía un mosaico de celdas `.demo-cut` con texto
     * real adentro, y lo que se vigilaba era que ese texto no quedara
     * recortado por el borde de su celda. La portada nueva tiene una sola
     * maqueta de navegador, y adentro no hay texto: son barras grises que
     * representan una página mientras se construye.
     *
     * El riesgo cambió de forma pero no desapareció. La maqueta lleva
     * animaciones que mueven elementos con `transform` —el barrido, el cursor
     * y el tipeo— y basta un porcentaje mal calculado para que algo se salga
     * del marco. Eso no se ve en una captura a 1440 y aparece en un celular.
     *
     * Se mide que ningún descendiente de la maqueta sobresalga de su caja,
     * en los cinco anchos del rango.
     */
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      // La maqueta tarda 12 s en completar su ciclo: se mira a mitad de
      // camino, que es cuando los elementos animados están más corridos.
      await page.waitForTimeout(1200);

      const desbordes = await page.evaluate(() => {
        const problemas: string[] = [];
        const maqueta = document.querySelector('.maqueta');
        if (!maqueta) return ['no se encontró la maqueta de la portada'];

        const marco = maqueta.getBoundingClientRect();

        /*
         * Los carriles de animación quedan fuera de la medición, y no es una
         * excepción de conveniencia: su trabajo ES viajar fuera de cuadro.
         *
         * `.maqueta__pista` es una capa del tamaño de la maqueta que lleva el
         * cursor en una esquina; moverla en porcentajes propios es lo que
         * hace que el cursor recorra la pantalla. Medida como contenido, se
         * "sale" 810px, y eso es exactamente lo que tiene que hacer. Lo que
         * importa es dónde termina el CURSOR, y eso se comprueba abajo.
         *
         * `.maqueta__barrido` es el mismo caso: la línea que baja.
         */
        const CARRILES = ['maqueta__pista', 'maqueta__barrido'];

        for (const hijo of maqueta.querySelectorAll('*')) {
          // `classList` y no `className`: en un <svg> `className` es un
          // SVGAnimatedString y no tiene `includes`.
          if (CARRILES.some((c) => hijo.classList.contains(c))) continue;
          if (CARRILES.some((c) => hijo.closest('.' + c))) continue;
          const caja = hijo.getBoundingClientRect();
          if (caja.width === 0 || caja.height === 0) continue;
          // 1px de tolerancia por redondeo de subpíxel.
          const fuera = [
            caja.bottom - marco.bottom,
            caja.right - marco.right,
            marco.top - caja.top,
            marco.left - caja.left,
          ].map(Math.round);
          const exceso = Math.max(...fuera);
          if (exceso > 1) {
            problemas.push(`${[...hijo.classList].join('.')} se sale ${exceso}px`);
          }
        }
        return problemas;
      });

      expect(desbordes, `desbordes a ${width}px`).toEqual([]);

      /*
       * El cursor animado SÍ tiene que quedar adentro.
       *
       * Viaja montado en `.maqueta__pista`, que se mueve en porcentajes de su
       * propio tamaño. Un porcentaje mal calculado no se nota en el carril
       * —que es invisible— pero deja el cursor flotando fuera del navegador
       * dibujado. Ya pasó una vez: la primera versión lo movía "84%" creyendo
       * que era del contenedor y se corría 20px.
       */
      const cursorAdentro = await page.evaluate(() => {
        const maqueta = document.querySelector('.maqueta');
        const cursor = document.querySelector('.maqueta__cursor');
        if (!maqueta || !cursor) return 'falta el cursor o la maqueta';

        /*
         * Hasta 390px el cursor está oculto A PROPÓSITO: la maqueta mide ahí
         * unos 320px y un puntero de 24px sobre eso no se lee como un
         * puntero, se lee como una mancha. La regla está en Portada.astro.
         *
         * Se comprueba que esté oculto de la manera correcta —`display:
         * none`, el carril entero— y no que se le haya escapado el tamaño a
         * cero por otro motivo, que es lo que una caja vacía también parece.
         */
        const pista = cursor.closest('.maqueta__pista');
        if (pista && getComputedStyle(pista).display === 'none') return 'adentro';

        const m = maqueta.getBoundingClientRect();
        const c = cursor.getBoundingClientRect();
        const fuera = Math.round(
          Math.max(c.left - m.right, m.left - c.right, c.top - m.bottom, m.top - c.bottom),
        );
        return fuera > 0 ? `el cursor quedó ${fuera}px fuera de la maqueta` : 'adentro';
      });
      expect(cursorAdentro, `el cursor a ${width}px`).toBe('adentro');
    }
  });

  test('los CTAs principales apuntan a las secciones correctas', async ({ page }) => {
    await page.goto('/');

    const portada = page.locator('main section').first();
    await expect(portada.getByRole('link', { name: 'Pedir propuesta' })).toHaveAttribute(
      'href',
      '/#contacto',
    );
    await expect(portada.getByRole('link', { name: 'Ver trabajos' })).toHaveAttribute(
      'href',
      '/#trabajos',
    );

    /*
     * DOS acciones en la portada, jerarquizadas.
     *
     * Lo que esta prueba cuida es lo de siempre: que haya UNA sola acción
     * PRINCIPAL. La segunda existe y es deliberada, pero tiene que leerse
     * como secundaria, y eso no es una cuestión de opinión: el botón lleno
     * de brasa es el principal y el de contorno es el otro. Si alguien
     * convierte el segundo en otro botón lleno, la portada pasa a tener dos
     * acciones del mismo peso y nadie sabe cuál apretar.
     */
    const acciones = portada.locator('.portada__acciones a');
    await expect(acciones).toHaveCount(2);
    await expect(acciones.filter({ hasText: 'Pedir propuesta' })).toHaveCount(1);
    await expect(portada.locator('.portada__acciones .brio-btn--brasa')).toHaveCount(1);
    await expect(portada.locator('.portada__acciones .brio-btn--linea')).toHaveCount(1);
  });

  test('la acción genérica se llama siempre igual', async ({ page }) => {
    await page.goto('/');

    /*
     * El sitio tiene UN rótulo para la acción genérica —"Pedir propuesta"— y
     * nombres propios sólo donde el botón vive dentro de un paquete y puede
     * decir cuál ("Cotizar mi web personal"). Eso es más claro que un único
     * rótulo para todo, y es distinto de tener variantes sueltas.
     *
     * Acá se atrapa justamente eso: una variante suelta de la acción
     * genérica. "Solicitar cotización" es el rótulo de la versión anterior y
     * sobrevivió un rato en el cierre de Trabajos mientras el resto del sitio
     * ya decía otra cosa.
     */
    await expect(page.getByRole('link', { name: 'Pedir propuesta' })).not.toHaveCount(0);
    for (const viejo of [
      'Solicitar cotización',
      'Quiero mi propuesta',
      'Quiero mi página',
      'Quiero empezar',
    ]) {
      await expect(
        page.getByRole('link', { name: viejo }),
        `"${viejo}" es otra forma de nombrar la misma acción`,
      ).toHaveCount(0);
    }
  });

  test('los precios salen de la config centralizada', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);

    /*
     * Los importes se leen de `site.ts`, no se escriben acá.
     *
     * Antes estaban fijos en '$ 250.000' y '$ 350.000', así que al cambiar la
     * estrategia de precios la prueba fallaba por desactualizada y no por un
     * defecto. Lo que hay que garantizar es que cada paquete muestre el
     * importe que le corresponde en la config, sea cual sea su valor.
     *
     * Se compara paquete por paquete y no por texto suelto: los dos servicios
     * pueden compartir importe, y en ese caso un `getByText` resuelve a dos
     * nodos y la prueba falla por estricta, no por un defecto. Recorrer los
     * `.paquete` en orden además es MÁS fuerte, porque verifica que el
     * importe esté en el paquete correcto y no sólo presente en la sección.
     */
    const { services, currency } = await import('../../src/config/site.ts');

    const paquetes = page.locator('#precios .paquete');
    await expect(paquetes).toHaveCount(services.length);

    for (const [i, service] of services.entries()) {
      // OJO: Intl es-AR separa el símbolo con un espacio duro (U+00A0).
      const monto = (await paquetes.nth(i).locator('.paquete__monto').innerText()).replace(
        / /g,
        ' ',
      );
      expect(monto, `el precio de ${service.id} no sale de la config`).toBe(
        currency.format(service.priceFrom).replace(/ /g, ' '),
      );
    }
  });

  test('ningún título quedó con la tipografía del tema anterior', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);

    /*
     * Este defecto apareció TRES veces en una sola pasada, siempre igual.
     *
     * `global.css` pinta `font-family` y `color` directamente sobre
     * `h1..h4`, dentro de `@layer base`, para la serif editorial del tema
     * anterior. Una declaración puesta en el ELEMENTO no se vence
     * heredando: por más que la sección declare la familia nueva, el título
     * de adentro se repinta con la vieja. Y cuando además hereda el color
     * del tema, queda tinta sobre tinta y directamente no se ve.
     *
     * Pasó con los títulos de capítulo, después con el `h3` de cada trabajo
     * y después con el nombre de cada paquete. Cada vez se arregló sumando
     * la clase a la lista de `brio.css`, y cada vez la siguiente sección
     * nueva volvió a caer en lo mismo.
     *
     * Por eso el guardián no nombra clases: recorre TODOS los títulos de la
     * home y falla si alguno quedó afuera. Agregar una sección y olvidarse
     * de la lista ahora se ve acá y no en una captura.
     */
    const fuera = await page.evaluate(() =>
      [...document.querySelectorAll('main h1, main h2, main h3, main h4')]
        .map((h) => ({
          clase: [...h.classList].join('.') || h.tagName,
          familia: getComputedStyle(h).fontFamily,
          color: getComputedStyle(h).color,
          fondo: getComputedStyle(h.closest('section') ?? document.body).backgroundColor,
          texto: (h.textContent ?? '').trim().slice(0, 40),
        }))
        .filter((h) => !/Geist/i.test(h.familia)),
    );

    expect(
      fuera,
      'estos títulos siguen con la serif del tema anterior; sumá su clase a la lista de brio.css',
    ).toEqual([]);
  });

  test('todos los botones se distinguen del fondo que tienen debajo', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);
    // El panel de celular es parte del recorrido: en móvil es la puerta.
    const toggle = page.locator('[data-menu-toggle]');
    if (await toggle.isVisible()) {
      await toggle.click();
      await page.waitForTimeout(300);
    }

    /*
     * El defecto que atrapa, cometido escribiendo esta misma pasada.
     *
     * El CTA de la barra se arregló poniéndole brasa-500, que sobre la tinta
     * de la portada da 6.38:1. Después el botón del panel de celular tenía
     * el cobre del tema anterior y pareció obvio igualarlo: el mismo rótulo
     * tiene que ser el mismo color. Pero el panel es PAPEL, no tinta, y
     * brasa-500 sobre papel da 2.78:1. O sea que "igualar el color" dejaba
     * el botón peor que el cobre que estaba reemplazando, que daba 5.15.
     *
     * Lo que se iguala entre contextos es la familia del acento, no el valor
     * hexadecimal: cuál de los brasas va lo decide el fondo de abajo.
     *
     * 3:1 es el mínimo de WCAG 1.4.11 para que un control se distinga de lo
     * que lo rodea; 4.5:1 el de 1.4.3 para su texto.
     */
    const flojos = await page.evaluate(() => {
      const canal = (c: string) => (c.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
      const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = (c: number[]) => 0.2126 * lin(c[0]!) + 0.7152 * lin(c[1]!) + 0.0722 * lin(c[2]!);
      const ratio = (a: number[], b: number[]) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return +((x! + 0.05) / (y! + 0.05)).toFixed(2);
      };

      /** El primer ancestro con fondo opaco: el que de verdad se ve detrás. */
      const fondoReal = (el: Element): number[] => {
        let n: Element | null = el.parentElement;
        while (n) {
          const bg = getComputedStyle(n).backgroundColor;
          const a = bg.match(/[\d.]+/g);
          if (a && (a.length < 4 || Number(a[3]) > 0.9)) return canal(bg);
          n = n.parentElement;
        }
        return [255, 255, 255];
      };

      /*
       * Los elementos fijos quedan afuera, y no por conveniencia.
       *
       * Subir por el árbol encuentra el ancestro opaco, que para el CTA de
       * la barra es el `<body>`: papel. Pero la barra es `fixed` y flota
       * ENCIMA de la portada, que es tinta. Medido contra el body daba
       * 2.78:1 cuando lo que se ve de verdad son 6.38:1.
       *
       * Ese caso tiene su propia prueba en `menu-scrolleado.spec.ts`, que lo
       * mide contra `.portada` explícitamente, que es lo correcto.
       */
      const esFijo = (el: Element) => {
        let n: Element | null = el;
        while (n) {
          if (getComputedStyle(n).position === 'fixed') return true;
          n = n.parentElement;
        }
        return false;
      };

      const malos: string[] = [];
      for (const btn of document.querySelectorAll('.brio-btn, .btn-brio')) {
        const caja = btn.getBoundingClientRect();
        if (caja.width === 0 || caja.height === 0) continue;
        if (esFijo(btn)) continue;
        const cs = getComputedStyle(btn);
        const bg = canal(cs.backgroundColor);
        const esTransparente =
          (cs.backgroundColor.match(/[\d.]+/g) ?? []).length === 4 &&
          Number((cs.backgroundColor.match(/[\d.]+/g) ?? [])[3]) < 0.1;

        const rotulo = (btn.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 28);
        const texto = ratio(canal(cs.color), esTransparente ? fondoReal(btn) : bg);
        if (texto < 4.5) malos.push(`"${rotulo}": su texto da ${texto}:1`);

        // Un botón de contorno no tiene fondo propio que contrastar; lo que
        // lo delimita es el borde, y eso lo mide otra prueba.
        if (!esTransparente) {
          const contra = ratio(bg, fondoReal(btn));
          if (contra < 3) malos.push(`"${rotulo}": el botón da ${contra}:1 contra su fondo`);
        }
      }
      return malos;
    });

    expect(flojos, 'botones por debajo del mínimo').toEqual([]);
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

    // Lo que hay que garantizar es que la home declare que las marcas son
    // inventadas ANTES de que alguien abra una demo, no una frase literal:
    // esa frase se puede mejorar y el requisito de honestidad no cambia.
    expect(texto, 'la home tiene que aclarar que las marcas son ficticias').toMatch(
      /fictici|conceptual/i,
    );
  });

  test('la home no repite el mensaje de la portada ni los precios', async ({ page }) => {
    await page.goto('/');
    const texto = await page.locator('body').innerText();

    // Estas dos secciones se eliminaron por repetir lo que ya estaba dicho.
    expect(texto).not.toContain('Una web tiene que hacer tres trabajos');
    expect(texto).not.toContain('Una referencia clara para empezar');
    // Tampoco vuelven los pares etiqueta/valor del portfolio.
    expect(texto).not.toContain('Decisión de diseño');

    /*
     * ── Dónde puede estar un precio, y dónde no ─────────────────────────
     *
     * La regla anterior era: cada importe aparece UNA vez, dentro de su
     * paquete, y cualquier otra aparición es el hero volviendo a cantar el
     * precio o una sección que lo recita de nuevo.
     *
     * La dirección nueva cambia eso a propósito, y en un solo punto: la
     * PORTADA anuncia el precio de entrada, con "Desde". No es una recaída
     * en la redundancia: "¿cuánto me sale?" es la primera pregunta de quien
     * entra, y hacerla esperar seis capítulos hace que se vaya antes de
     * llegar. Que esté al principio es lo que después permite mirar los
     * cuatro trabajos sin ese ruido de fondo.
     *
     * Lo que se sigue atrapando es un TERCER lugar: un capítulo del medio
     * que recite un importe que no es suyo. Por eso se cuenta aparte lo que
     * dice la portada y lo que dice el resto de la página.
     *
     * OJO: Intl es-AR separa el símbolo con un espacio duro (U+00A0), así
     * que hay que normalizar antes de comparar o nunca encuentra nada.
     */
    const { services, currency } = await import('../../src/config/site.ts');
    const normalizar = (t: string) => t.replace(/\u00a0/g, ' ');

    const importes = services.map((s) => normalizar(currency.format(s.priceFrom)));
    const minimo = normalizar(currency.format(Math.min(...services.map((s) => s.priceFrom))));

    const dePortada = normalizar(await page.locator('.portada').innerText());
    const delResto = normalizar(texto).split(dePortada).join('');

    // Fuera de la portada, cada importe aparece exactamente una vez por
    // paquete que lo usa. Dos servicios pueden compartir precio.
    for (const precio of new Set(importes)) {
      const esperadas = importes.filter((i) => i === precio).length;
      const ocurrencias = delResto.split(precio).length - 1;
      expect(
        ocurrencias,
        `fuera de la portada, "${precio}" debería aparecer ${esperadas} vez/veces`,
      ).toBe(esperadas);
    }

    // Y la portada sólo puede anunciar el MÁS BARATO, una vez. Anunciar el
    // caro como precio de entrada sería mentir por omisión del "desde".
    for (const precio of new Set(importes)) {
      const ocurrencias = dePortada.split(precio).length - 1;
      const tope = precio === minimo ? 1 : 0;
      expect(
        ocurrencias,
        precio === minimo
          ? `la portada anuncia el precio de entrada una sola vez`
          : `la portada no debería nombrar "${precio}": no es el precio de entrada`,
      ).toBe(tope);
    }

    // Y lo dice como precio DESDE, nunca como precio final.
    if (dePortada.includes(minimo)) {
      expect(dePortada.toLowerCase(), 'el precio de la portada necesita el "desde"').toContain(
        'desde',
      );
    }
  });
});
