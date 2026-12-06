import { test, expect } from '@playwright/test';

/**
 * El formulario v2 tiene CUATRO campos y sólo DOS obligatorios.
 * Se quitaron "nombre del negocio", "¿a qué te dedicás?" y "¿ya tenés página?":
 * eran un relevamiento, no un primer contacto. Estos tests protegen esa
 * decisión: si alguien vuelve a agregar campos obligatorios, fallan.
 *
 * ── Cambio de comportamiento ────────────────────────────────────────────
 *
 * Tres pruebas de este archivo verificaban que un envío válido abriera
 * WhatsApp con `window.open` y terminara en /gracias. Eso era EL BUG, no el
 * contrato: como el `window.open` ocurre después de un `await`, deja de contar
 * como gesto del usuario y los navegadores lo bloquean seguido; la persona
 * terminaba igual en una pantalla que decía "recibimos tu consulta" sin que se
 * hubiera enviado nada.
 *
 * Se reescribieron para verificar lo MISMO que verificaban —que se llega a la
 * confirmación, que las UTMs viajan, que el honeypot descarta— pero contra el
 * flujo correcto: POST a /api/consulta y confirmación sólo si el servidor
 * confirma. No se debilitó ninguna: hay más cobertura que antes, incluida la
 * de los caminos de error, que no existía.
 */
test.describe('Formulario de consulta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contacto');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  });

  test('pide cuatro campos y ninguno más', async ({ page }) => {
    const form = page.locator('[data-lead-form]');

    for (const id of ['f-nombre', 'f-contacto', 'f-mensaje']) {
      await expect(page.locator(`label[for="${id}"]`), `falta el label de #${id}`).toHaveCount(1);
    }
    // El rótulo del grupo de opciones. Cambió de "¿Qué tipo de proyecto es?"
    // a "¿Qué necesitás?" con el rediseño: dice lo mismo en menos palabras y
    // en el idioma del resto del sitio. Lo que la prueba cuida es que el
    // `fieldset` TENGA un rótulo, porque sin él los radios son tres opciones
    // sueltas que un lector de pantalla no sabe agrupar.
    await expect(form.locator('legend')).toHaveText('¿Qué necesitás?');

    // El honeypot no cuenta: está oculto y es el único extra permitido.
    const visibles = form.locator(
      'input:not([type="hidden"]):not([type="radio"]):not(#f-website), textarea',
    );
    await expect(visibles).toHaveCount(3);

    // Los campos que se sacaron no pueden volver.
    for (const id of ['f-proyecto', 'f-rubro']) {
      await expect(page.locator(`#${id}`), `#${id} debería estar eliminado`).toHaveCount(0);
    }
    await expect(form.locator('[name="tieneWeb"]')).toHaveCount(0);
  });

  test('sólo el nombre y el contacto son obligatorios', async ({ page }) => {
    const form = page.locator('[data-lead-form]');
    await expect(form.locator('[required]')).toHaveCount(2);
    await expect(page.locator('#f-nombre')).toHaveAttribute('required', '');
    await expect(page.locator('#f-contacto')).toHaveAttribute('required', '');
  });

  test('bloquea el envío vacío y marca el primer campo', async ({ page }) => {
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeVisible();
    await expect(page.locator('#f-nombre')).toBeFocused();
    await expect(page.locator('[data-form-status]')).toContainText('camp');
    await expect(page).toHaveURL(/#contacto$/);
  });

  test('el error se limpia al corregir el campo', async ({ page }) => {
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await expect(page.locator('#f-nombre')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#f-nombre').fill('Francisco');
    await expect(page.locator('#f-nombre')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-nombre')).toBeHidden();
  });

  test('rechaza un contacto que no es ni mail ni teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('no-es-nada');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('#f-contacto')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#e-contacto')).toContainText('mail válido o un teléfono');
  });

  test('acepta mail y también teléfono', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    for (const valor of ['hola@ejemplo.com', '1155667788']) {
      await page.locator('#f-contacto').fill(valor);
      await page.locator('#f-nombre').click();
      await expect(page.locator('#f-contacto')).not.toHaveAttribute('aria-invalid', 'true');
    }
  });

  test('un envío válido postea la consulta y sólo entonces va a /gracias', async ({ page }) => {
    let cuerpo: Record<string, string> | null = null;

    await page.route('**/api/consulta', async (route) => {
      cuerpo = JSON.parse(route.request().postData() ?? '{}');
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page).toHaveURL(/\/gracias\?ok=1$/);

    expect(cuerpo, 'no llegó ningún POST al endpoint').not.toBeNull();
    expect(cuerpo!.nombre).toBe('Francisco');
    expect(cuerpo!.contacto).toBe('hola@ejemplo.com');
    expect(cuerpo!.necesidad).toBe('Web para mi empresa o negocio');
  });

  test('si el servidor no confirma, NO dice que se envió', async ({ page }) => {
    // Es el bug que originó todo esto: antes se redirigía a /gracias pasara lo
    // que pasara, y la persona leía "recibimos tu consulta" sin que existiera.
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 503, json: { ok: false, code: 'sin-destino' } }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('[data-form-status]')).toContainText('No pudimos enviar');
    await expect(page.locator('[data-form-fallback]')).toBeVisible();
    await expect(page).not.toHaveURL(/\/gracias/);
  });

  test('si se cae la conexión tampoco miente', async ({ page }) => {
    await page.route('**/api/consulta', (route) => route.abort('failed'));

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('[data-form-status]')).toContainText('conexión');
    await expect(page.locator('[data-form-fallback]')).toBeVisible();
    await expect(page).not.toHaveURL(/\/gracias/);
  });

  test('al fallar ofrece vías directas que la persona toca', async ({ page }) => {
    // Enlaces, no `window.open`: un click real nunca lo bloquea el navegador.
    await page.route('**/api/consulta', (route) =>
      route.fulfill({ status: 502, json: { ok: false, code: 'entrega-fallida' } }),
    );

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    const alternativas = page.locator('[data-form-fallback]');
    await expect(alternativas).toBeVisible();
    await expect(alternativas.locator('a[href^="https://wa.me/"]')).toBeVisible();
    await expect(alternativas.locator('a[href^="mailto:"]')).toBeVisible();
  });

  test('no se puede enviar dos veces', async ({ page }) => {
    let envios = 0;
    await page.route('**/api/consulta', async (route) => {
      envios += 1;
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const boton = page.locator('[data-lead-form] button[type="submit"]');
    await boton.click();
    // Mientras está enviando, el botón queda deshabilitado: el segundo click
    // no llega a disparar nada.
    await expect(boton).toBeDisabled();

    await expect(page).toHaveURL(/\/gracias\?ok=1$/);
    expect(envios).toBe(1);
  });

  test('avisa que está enviando', async ({ page }) => {
    await page.route('**/api/consulta', async (route) => {
      await new Promise((r) => setTimeout(r, 500));
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page.locator('[data-form-status]')).toContainText('Enviando');
  });

  test('preserva las UTMs de la campaña en el envío', async ({ page }) => {
    let cuerpo: Record<string, string> | null = null;
    await page.route('**/api/consulta', async (route) => {
      cuerpo = JSON.parse(route.request().postData() ?? '{}');
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.goto('/?utm_source=google&utm_campaign=empresas&gclid=abc123');
    await page.locator('[data-lead-form]').scrollIntoViewIfNeeded();
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page).toHaveURL(/\/gracias\?ok=1$/);
    expect(cuerpo!.origen).toContain('utm_source');
    expect(cuerpo!.origen).toContain('google');
    expect(cuerpo!.origen).toContain('empresas');
    expect(cuerpo!.origen).toContain('abc123');
  });

  test('el honeypot viaja al servidor, que es quien descarta', async ({ page }) => {
    // El descarte tiene que pasar en el servidor: si lo hiciera el cliente, un
    // bot que no ejecuta nuestro JavaScript entraría igual.
    //
    // El valor se pone por DOM y no con `fill`, porque `fill` —incluso con
    // `force`— NO escribe en un input con `display: none`: necesita enfocarlo.
    // La versión anterior de esta prueba usaba `fill` y por eso pasaba con el
    // campo vacío, o sea sin probar el honeypot en absoluto.
    let cuerpo: Record<string, string> | null = null;
    await page.route('**/api/consulta', async (route) => {
      cuerpo = JSON.parse(route.request().postData() ?? '{}');
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Bot');
    await page.locator('#f-contacto').fill('bot@spam.com');
    await page.$eval('#f-website', (el: HTMLInputElement) => {
      el.value = 'http://spam.example';
    });
    // Guarda contra el mismo error: si el valor no quedó, la prueba no sirve.
    expect(await page.inputValue('#f-website')).toBe('http://spam.example');

    await page.locator('[data-lead-form] button[type="submit"]').click();

    await expect(page).toHaveURL(/\/gracias/);
    expect(cuerpo!.website).toBe('http://spam.example');
  });

  test('el servidor descarta el honeypot sin entregar nada', async ({ request }) => {
    // Contra la función real: responde 200 para no enseñarle al que escribió
    // el bot que lo detectamos, pero no hay entrega ni destino involucrado.
    const respuesta = await request.post('/api/consulta', {
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      data: {
        nombre: 'Bot',
        contacto: 'bot@spam.com',
        website: 'http://spam.example',
        duracion: '5000',
      },
    });

    expect(respuesta.status()).toBe(200);
    expect(await respuesta.json()).toEqual({ ok: true });
  });

  test('manda cuánto tardó, para descartar envíos de bot', async ({ page }) => {
    let cuerpo: Record<string, string> | null = null;
    await page.route('**/api/consulta', async (route) => {
      cuerpo = JSON.parse(route.request().postData() ?? '{}');
      await route.fulfill({ status: 200, json: { ok: true } });
    });

    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');
    await page.locator('[data-lead-form] button[type="submit"]').click();
    await expect(page).toHaveURL(/\/gracias\?ok=1$/);

    expect(Number(cuerpo!.duracion)).toBeGreaterThanOrEqual(0);
  });

  test('el endpoint real existe y responde sin fingir un envío', async ({ request }) => {
    // Sin interceptar: llama a la función de Pages de verdad. En el entorno de
    // pruebas no hay destino configurado, así que tiene que decirlo.
    const respuesta = await request.post('/api/consulta', {
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      data: {
        nombre: 'Francisco',
        contacto: 'hola@ejemplo.com',
        duracion: '5000',
      },
    });

    expect(respuesta.status()).toBe(503);
    expect(await respuesta.json()).toMatchObject({ ok: false, code: 'sin-destino' });
  });

  test('el servidor rechaza lo que el cliente rechazaría', async ({ request }) => {
    const respuesta = await request.post('/api/consulta', {
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      data: { nombre: '', contacto: 'no-es-nada' },
    });

    expect(respuesta.status()).toBe(400);
    const cuerpo = await respuesta.json();
    expect(cuerpo.code).toBe('invalido');
    expect(cuerpo.errores.nombre).toBeTruthy();
    expect(cuerpo.errores.contacto).toBeTruthy();
  });

  test('la solución elegida en los paquetes llega preseleccionada', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Cotizar mi web personal' }).click();
    await expect(page.getByLabel('Web personal o marca personal')).toBeChecked();
  });

  test('no se guarda nada del lead en el navegador', async ({ page }) => {
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    const guardado = await page.evaluate(() => ({
      local: { ...localStorage },
      session: { ...sessionStorage },
    }));

    const serializado = JSON.stringify(guardado);
    expect(serializado, 'el nombre no puede quedar guardado').not.toContain('Francisco');
    expect(serializado, 'el contacto no puede quedar guardado').not.toContain('hola@ejemplo.com');

    /*
     * Antes esto exigía que localStorage estuviera VACÍO. Dejó de valer cuando
     * se instaló la etiqueta de Google Ads: gtag escribe su propia clave
     * `_gcl_ls`, y es esperable.
     *
     * Lo que sigue estando prohibido —y es lo que esta prueba cuida de verdad—
     * es que EL SITIO guarde algo. Por eso se descartan las claves de Google y
     * se exige que no quede ninguna otra: si mañana alguien agrega un borrador
     * automático del formulario en localStorage, esto lo detecta igual.
     */
    const propias = Object.keys(guardado.local).filter((k) => !k.startsWith('_gcl'));
    expect(propias, 'el sitio no debería guardar nada por su cuenta').toEqual([]);
  });
});

/**
 * El camino sin JavaScript.
 *
 * No es un caso exótico: es el que corre mientras el JS todavía no cargó, y el
 * que queda si un script falla. Tiene que funcionar solo.
 */
test.describe('Formulario sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('el contenido y el formulario se ven igual', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Sin la clase `.js` los reveals no arrancan en opacity 0.
    await expect(page.locator('#trabajos h2')).toBeVisible();
    await expect(page.locator('[data-lead-form]')).toBeVisible();
  });

  test('deja actuar la validación nativa del navegador', async ({ page }) => {
    await page.goto('/');
    // `novalidate` lo pone el script. Sin script tiene que estar ausente, o el
    // visitante se queda sin ninguna de las dos validaciones.
    await expect(page.locator('[data-lead-form]')).not.toHaveAttribute('novalidate', '');
    await expect(page.locator('#f-nombre')).toHaveAttribute('required', '');
  });

  test('postea al endpoint real y no termina en /gracias si no se envió', async ({ page }) => {
    await page.goto('/');
    await page.locator('#f-nombre').fill('Francisco');
    await page.locator('#f-contacto').fill('hola@ejemplo.com');

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.locator('[data-lead-form] button[type="submit"]').click(),
    ]);

    // En el entorno de pruebas no hay destino configurado: la función responde
    // una página que dice que NO llegó, con las vías directas de contacto.
    await expect(page).not.toHaveURL(/\/gracias/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('No pudimos enviar');
    await expect(page.locator('a[href^="https://wa.me/"]')).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
  });
});

/**
 * Presencia humana en la sección de contacto.
 *
 * Es la señal de confianza que faltaba: quién va a leer la consulta. Se
 * muestra ahí y no en una sección aparte porque es el momento exacto en que
 * alguien se hace esa pregunta, justo antes de enviar.
 *
 * La regla que protege esta prueba: **sin dato real no se renderiza nada.** Un
 * bloque con un nombre inventado sería peor que no tenerlo.
 */
test.describe('Quién responde', () => {
  test('no aparece mientras no haya un nombre real configurado', async ({ page }) => {
    const { persona } = await import('../../src/config/site.ts');
    test.skip(persona.nombre !== null, 'Ya hay un nombre configurado: aplica la otra prueba.');

    await page.goto('/#contacto');
    await expect(page.locator('#contacto').getByText(/Quién te responde/)).toHaveCount(0);
  });

  test('aparece con el nombre configurado, sin inventar nada', async ({ page }) => {
    const { persona } = await import('../../src/config/site.ts');
    test.skip(persona.nombre === null, 'Todavía no hay nombre real: es un pendiente declarado.');

    await page.goto('/');

    /*
     * Dónde vive esto y por qué se sigue exigiendo.
     *
     * Empezó como un par dt/dd al final de una lista, pasó a ser una pieza
     * dentro de Contacto, y con el rediseño tiene capítulo propio: `#estudio`,
     * entre Proceso y Preguntas. La prueba cambió de lugar las tres veces, y
     * las tres veces exigió lo mismo: que ANTES de pedirle los datos a
     * alguien, la página diga quién los va a leer.
     *
     * Y que ese nombre salga de la config. Un nombre escrito en el componente
     * es el primer paso para que el sitio diga algo que no es verdad.
     */
    const estudio = page.locator('#estudio');
    await expect(estudio).toBeVisible();
    await expect(estudio).toContainText(persona.nombre!);

    // Está antes del formulario en el recorrido, no después.
    const posiciones = await page.evaluate(() => ({
      estudio: document.querySelector('#estudio')?.getBoundingClientRect().top ?? -1,
      contacto: document.querySelector('#contacto')?.getBoundingClientRect().top ?? -1,
    }));
    expect(
      posiciones.estudio,
      'quién responde tiene que aparecer antes de pedir los datos',
    ).toBeLessThan(posiciones.contacto);
  });
});
