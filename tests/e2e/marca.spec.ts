import { test, expect } from '@playwright/test';

/**
 * La marca: el isotipo y el logotipo.
 *
 * ── Por qué existe este archivo ──────────────────────────────────────────
 *
 * La marca se reemplazó entera —isotipo nuevo, logotipo nuevo, de trazo a
 * sólido, de serif a geométrica— y la suite de 311 pruebas pasó sin
 * inmutarse. Eso no es que el cambio estuviera bien: es que nadie estaba
 * mirando. La marca aparece en las tres superficies del sitio y es lo
 * primero que ve cualquiera.
 *
 * ── La trampa que esto protege ───────────────────────────────────────────
 *
 * El isotipo es UN path con cuatro subcaminos: dos cuerpos y dos
 * contraformas triangulares. Los cuerpos giran en un sentido y los
 * triángulos en el contrario, y **eso** —no un `mask`, no dos elementos— es
 * lo que hace los huecos, vía `fill-rule: nonzero`.
 *
 * O sea que invertir un subcamino, o pasar el `fill-rule` a `evenodd`, no
 * rompe nada visible en el código: rompe el DIBUJO. La B se llena y queda
 * una mancha. Un formateador de SVG, un optimizador tipo SVGO o alguien
 * "ordenando" el path pueden hacerlo sin querer.
 *
 * Por eso la prueba central no lee atributos: dibuja el path en un canvas y
 * pregunta si un punto que debe estar HUECO está relleno. Prueba el
 * resultado, no la escritura.
 */

/** Las superficies por las que pasa la marca. */
const SUPERFICIES = [
  { nombre: 'la barra', sel: '[data-nav] .marca, header .marca' },
  { nombre: 'el pie', sel: 'footer .marca' },
];

/**
 * Espera a que la marca termine de entrar.
 *
 * Sin esto, medir el lockup es una carrera: la animación de entrada incluye
 * un `scale(0.94)`, y `getBoundingClientRect` devuelve la caja YA
 * transformada. La prueba pasaba sola y fallaba en la corrida completa, que
 * es la peor clase de prueba: la que depende de cuánto tarda la máquina.
 */
async function marcaQuieta(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const partes = document.querySelectorAll('.marca__glifo, .marca__nombre');
    await Promise.all(
      [...partes].flatMap((p) => p.getAnimations().map((a) => a.finished.catch(() => {}))),
    );
  });
}

/** Relación ancho/alto del isotipo, medida sobre el logo original. */
const RELACION_ISOTIPO = 0.8214;
/** Altura de mayúscula del logotipo sobre el alto del isotipo. */
const RELACION_LOGOTIPO = 0.7357;
/** Separación entre isotipo y logotipo, sobre el alto del isotipo. */
const RELACION_SEPARACION = 0.2393;

/** Contraste WCAG entre dos colores `rgb(...)`. */
function contraste(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/\d+(\.\d+)?/g) ?? ['0', '0', '0']).slice(0, 3).map(Number) as [
      number,
      number,
      number,
    ];
    const canal = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(bl);
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

test.describe('Marca', () => {
  test('el isotipo conserva sus dos contraformas', async ({ page }) => {
    await page.goto('/');

    const resultado = await page.evaluate(() => {
      const svg = document.querySelector('.marca__glifo') as SVGSVGElement | null;
      const path = svg?.querySelector('path');
      const d = path?.getAttribute('d');
      if (!d) return null;

      // La regla de relleno efectiva, venga del atributo o del CSS.
      const regla =
        path.getAttribute('fill-rule') ??
        svg?.getAttribute('fill-rule') ??
        getComputedStyle(path).fillRule;

      const lienzo = document.createElement('canvas');
      const cx = lienzo.getContext('2d');
      const trazo = new Path2D(d);
      const hay = (x: number, y: number) => cx!.isPointInPath(trazo, x, y, regla as CanvasFillRule);

      return {
        regla,
        subcaminos: (d.match(/M/gi) ?? []).length,
        // Dentro de cada contraforma triangular: tienen que estar HUECOS.
        huecoArriba: hay(30, 40),
        huecoAbajo: hay(30, 82),
        // Y el cuerpo tiene que estar lleno, para que la prueba no pase
        // simplemente porque el path no se dibujó.
        cuerpoArriba: hay(10, 8),
        cuerpoAbajo: hay(10, 95),
        panzaDerecha: hay(70, 72),
      };
    });

    expect(resultado, 'no se encontró el isotipo de la marca').not.toBeNull();
    expect(resultado!.subcaminos, 'el isotipo son dos cuerpos y dos contraformas').toBe(4);
    expect(resultado!.regla, 'con `evenodd` los cuerpos superpuestos se perforan').toBe('nonzero');

    expect(resultado!.cuerpoArriba, 'el cuerpo de arriba no se dibujó').toBe(true);
    expect(resultado!.cuerpoAbajo, 'el cuerpo de abajo no se dibujó').toBe(true);
    expect(resultado!.panzaDerecha, 'la panza derecha no se dibujó').toBe(true);

    expect(
      resultado!.huecoArriba,
      'la contraforma de arriba se rellenó: se invirtió un subcamino o cambió el fill-rule',
    ).toBe(false);
    expect(
      resultado!.huecoAbajo,
      'la contraforma de abajo se rellenó: se invirtió un subcamino o cambió el fill-rule',
    ).toBe(false);
  });

  test('el lockup mantiene las proporciones medidas del logo', async ({ page }) => {
    await page.goto('/');
    await marcaQuieta(page);

    const m = await page.evaluate(() => {
      const marca = document.querySelector('.marca');
      const g = marca?.querySelector('.marca__glifo');
      const n = marca?.querySelector('.marca__nombre');
      if (!g || !n) return null;
      const rg = g.getBoundingClientRect();
      const rn = n.getBoundingClientRect();
      return {
        altoIsotipo: rg.height,
        relacionIsotipo: rg.width / rg.height,
        // El SVG del logotipo mide 109.63 con la mayúscula en 100: los 9.63
        // de más son la tilde de la í, que sube por encima de la B.
        mayuscula: rn.height / 1.0963,
        separacion: rn.left - rg.right,
      };
    });

    expect(m, 'no se encontró la marca').not.toBeNull();
    expect(m!.altoIsotipo).toBeGreaterThan(0);
    expect(m!.relacionIsotipo).toBeCloseTo(RELACION_ISOTIPO, 2);
    expect(m!.mayuscula / m!.altoIsotipo).toBeCloseTo(RELACION_LOGOTIPO, 2);
    expect(m!.separacion / m!.altoIsotipo).toBeCloseTo(RELACION_SEPARACION, 2);
  });

  test('el isotipo lleva el naranja de la marca y no el del tema', async ({ page }) => {
    await page.goto('/');

    // El mismo naranja en las dos superficies: es identidad, no acento. Si
    // heredara `currentColor` cambiaría con el fondo, que es justo lo que la
    // versión clara y la oscura del logo demuestran que NO pasa.
    const colores = await page.evaluate(() =>
      [...document.querySelectorAll('.marca__glifo')].map((g) => getComputedStyle(g).color),
    );
    expect(colores.length, 'la marca tiene que estar en la barra y en el pie').toBeGreaterThan(1);
    expect(new Set(colores).size, 'el isotipo cambia de color según dónde esté').toBe(1);

    const marca = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--color-marca').trim(),
    );
    expect(marca, 'falta el token del naranja de la marca').toBeTruthy();
  });

  for (const { nombre, sel } of SUPERFICIES) {
    test(`el logotipo se lee en ${nombre}`, async ({ page }) => {
      await page.goto('/');

      const datos = await page.evaluate((selector) => {
        const marca = document.querySelector(selector);
        const n = marca?.querySelector('.marca__nombre');
        if (!n) return null;

        /*
         * A la vista antes de medir: `elementsFromPoint` trabaja en
         * coordenadas de viewport y fuera de él no devuelve nada, así que el
         * pie daba 1.14:1 contra un fondo inventado.
         *
         * `behavior: 'instant'` por la trampa registrada en CLAUDE.md: el
         * sitio tiene `scroll-behavior: smooth` y un scroll animado todavía
         * no llegó cuando la línea siguiente mide.
         */
        n.scrollIntoView({ block: 'center', behavior: 'instant' });

        const opaco = (el: Element) => {
          const f = getComputedStyle(el).backgroundColor;
          if (!f || f === 'transparent') return null;
          const alfa = f.match(/[\d.]+(?=\)$)/);
          return alfa && Number(alfa[0]) < 0.9 ? null : f;
        };

        /*
         * El fondo contra el que se lee NO es siempre el de un ancestro.
         *
         * La barra es fija y flota sobre la portada, que es su HERMANA en el
         * árbol, no su ancestro. Subir por `parentElement` termina en el
         * `body`, que en la home está en el papel del tema aunque no se vea
         * ni un píxel suyo detrás de la barra: daba 1.02:1 y la prueba
         * acusaba un defecto que no existe. Es la misma trampa que el
         * guardián de contraste de los botones ya tenía registrada.
         *
         * Con la pila de elementos en el punto medio de la marca se lee lo
         * que de verdad hay debajo.
         */
        const r = n.getBoundingClientRect();
        const pila = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const fondo = pila.map(opaco).find(Boolean) ?? 'rgb(255, 255, 255)';

        return {
          color: getComputedStyle(n).color,
          fondo,
          titulo: n.querySelector('title')?.textContent,
        };
      }, sel);

      expect(datos, `no se encontró la marca en ${nombre}`).not.toBeNull();
      expect(
        contraste(datos!.color, datos!.fondo),
        `el logotipo en ${nombre} queda en ${datos!.color} sobre ${datos!.fondo}`,
      ).toBeGreaterThanOrEqual(4.5);

      // El logotipo es un dibujo: sin `<title>` el nombre del estudio
      // desaparece para quien usa un lector de pantalla.
      expect(datos!.titulo?.trim(), `el logotipo de ${nombre} no dice su nombre`).toBeTruthy();
    });
  }

  test('la marca no empuja el contenido al cargar', async ({ page }) => {
    await page.goto('/');

    // El motivo de pasar el logotipo a contornos: con dos familias
    // tipográficas la marca se encogía hasta que cargaban las fuentes y
    // arrastraba la barra entera. Era el 100 % del CLS de la home.
    const sinFuentes = await page.evaluate(() => {
      const m = document.querySelector('.marca')!.getBoundingClientRect();
      return { w: m.width, h: m.height };
    });
    await page.evaluate(() => document.fonts.ready);
    const conFuentes = await page.evaluate(() => {
      const m = document.querySelector('.marca')!.getBoundingClientRect();
      return { w: m.width, h: m.height };
    });

    expect(conFuentes.w, 'la marca cambió de ancho al cargar las fuentes').toBeCloseTo(
      sinFuentes.w,
      1,
    );
    expect(conFuentes.h, 'la marca cambió de alto al cargar las fuentes').toBeCloseTo(
      sinFuentes.h,
      1,
    );
  });
});
