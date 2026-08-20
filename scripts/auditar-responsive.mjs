/**
 * Auditoría responsive de composición.
 *
 * `scrollWidth === clientWidth` sólo dice que no hay barra horizontal. Esto
 * mira lo que de verdad se rompe al cambiar de ancho: elementos que se
 * apretujan, textos que quedan sin medida, objetivos táctiles chicos, títulos
 * que saltan de tamaño entre dos anchos vecinos y bloques que se salen de su
 * contenedor.
 *
 * Uso: node scripts/auditar-responsive.mjs [base]
 */
import { chromium, devices } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4399';

const ANCHOS = [
  ['1440', { viewport: { width: 1440, height: 900 } }],
  ['1280', { viewport: { width: 1280, height: 800 } }],
  ['1024', { viewport: { width: 1024, height: 768 } }],
  // Intermedios conflictivos: justo antes y justo después de los saltos.
  ['1023', { viewport: { width: 1023, height: 800 } }],
  ['900', { viewport: { width: 900, height: 900 } }],
  ['820', { viewport: { width: 820, height: 1180 } }],
  ['768', { viewport: { width: 768, height: 1024 } }],
  ['767', { viewport: { width: 767, height: 1024 } }],
  ['600', { viewport: { width: 600, height: 900 } }],
  ['412', devices['Pixel 7']],
  ['390', { viewport: { width: 390, height: 844 } }],
  ['360', { viewport: { width: 360, height: 800 } }],
];

/** Se mide dentro de la página: devuelve una lista de problemas concretos. */
function inspeccionar() {
  const vw = document.documentElement.clientWidth;
  const problemas = [];
  const texto = (el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);

  if (document.documentElement.scrollWidth > vw + 1) {
    problemas.push(`scroll horizontal: ${document.documentElement.scrollWidth} > ${vw}`);
  }

  // Nada se sale del viewport por la derecha.
  for (const el of document.querySelectorAll(
    'section, .shell, .caso, .caso__marco, .formulario, .visor, .opcion, footer',
  )) {
    const c = el.getBoundingClientRect();
    if (c.width === 0) continue;
    if (c.right > vw + 1) {
      problemas.push(
        `desborda ${el.className.toString().split(' ')[0] || el.tagName}: ${Math.round(c.right - vw)}px`,
      );
    }
  }

  /*
   * Objetivos táctiles, con el umbral que el proyecto ya decidió:
   *
   *   44px para CONTROLES — botones, opciones del formulario, pestañas.
   *   24px para enlaces dentro de una lista de navegación, que es el mínimo
   *        de WCAG 2.5.8 y lo que el pie viene cumpliendo desde hace fases.
   *
   * El primer umbral acá era 40px para todo y marcaba los enlaces del pie como
   * defectuosos. No lo son: cumplen la norma y la decisión del proyecto. Una
   * auditoría que grita por cosas correctas enseña a ignorarla.
   */
  for (const el of document.querySelectorAll('button, .opcion, .visor__tab')) {
    const c = el.getBoundingClientRect();
    if (c.width === 0 || c.height === 0) continue;
    if (c.height < 44) problemas.push(`control bajo (${Math.round(c.height)}px): "${texto(el)}"`);
  }
  for (const el of document.querySelectorAll('nav a, footer a, .caso__link, .formulario a')) {
    const c = el.getBoundingClientRect();
    if (c.width === 0 || c.height === 0) continue;
    if (c.height < 24) problemas.push(`enlace bajo (${Math.round(c.height)}px): "${texto(el)}"`);
  }

  // Medida de lectura: un párrafo de más de 80ch cansa; de menos de 20ch se corta.
  for (const el of document.querySelectorAll('p, dd, li')) {
    const c = el.getBoundingClientRect();
    if (c.width === 0 || c.height === 0) continue;
    const t = (el.textContent ?? '').trim();
    if (t.length < 60) continue;
    /*
     * Los CONTENEDORES no se miden.
     *
     * Un `<li>` que es una grilla con título y cuerpo adentro no tiene un
     * renglón de texto propio: su ancho es el de la fila entera y su texto es
     * la suma de los hijos. Medido así, el recorrido del proceso daba 85ch
     * cuando su párrafo real mide 44. Si un hijo se lleva buena parte del
     * texto, el que hay que medir es el hijo —y ya está en este mismo
     * recorrido—, no el padre.
     */
    const hijoGordo = [...el.children].some(
      (h) => (h.textContent ?? '').trim().length >= t.length * 0.4,
    );
    if (hijoGordo) continue;
    // Sólo cuenta si el texto DE VERDAD llena el ancho. Un enlace corto dentro
    // de un <p> a ancho completo daba 103ch y no hay nada que corregir ahí.
    const linea = parseFloat(getComputedStyle(el).lineHeight) || 1;
    if (c.height < linea * 1.5) continue;
    // El ancho medio de carácter se MIDE, no se estima: con 0.5em el cálculo
    // daba 95ch donde la medida real era 70 y todo parecía roto.
    const px = parseFloat(getComputedStyle(el).fontSize);
    const cv = document.createElement('canvas').getContext('2d');
    cv.font = getComputedStyle(el).font || px + 'px sans-serif';
    const unidad = cv.measureText('0').width || px * 0.5;
    const ch = c.width / unidad;
    if (ch > 82) problemas.push(`medida larga (${Math.round(ch)}ch): "${texto(el)}"`);
  }

  // Nada apretado contra el borde del viewport.
  for (const el of document.querySelectorAll('h1, h2, .caso__marca, .formulario, .visor__marco')) {
    const c = el.getBoundingClientRect();
    if (c.width === 0) continue;
    if (c.left < 8) problemas.push(`pegado al borde (${Math.round(c.left)}px): ${el.tagName}`);
  }

  const escalas = {};
  for (const sel of ['h1', '#soluciones h2', '#portfolio h2', '.caso__marca']) {
    const el = document.querySelector(sel);
    if (el) escalas[sel] = Math.round(parseFloat(getComputedStyle(el).fontSize));
  }

  return { problemas, escalas, alto: document.documentElement.scrollHeight };
}

const navegador = await chromium.launch();
const escalasPorAncho = [];
let fallos = 0;

for (const [nombre, cfg] of ANCHOS) {
  const ctx = await navegador.newContext(cfg);
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.waitForTimeout(600);
  await page.evaluate(async () => {
    const paso = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += paso) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(250);

  const r = await page.evaluate(inspeccionar);
  escalasPorAncho.push([nombre, r.escalas]);
  fallos += r.problemas.length;

  const marca = r.problemas.length === 0 ? '✓' : `✗ ${r.problemas.length}`;
  console.log(`\n${nombre.padStart(4)}px  ${marca}  alto ${r.alto}`);
  for (const p of [...new Set(r.problemas)].slice(0, 8)) console.log(`        · ${p}`);

  await ctx.close();
}

// Saltos tipográficos bruscos entre anchos vecinos.
console.log('\n── Saltos de escala entre anchos vecinos ──');
for (let i = 1; i < escalasPorAncho.length; i += 1) {
  const [a, ea] = escalasPorAncho[i - 1];
  const [bn, eb] = escalasPorAncho[i];
  for (const k of Object.keys(ea)) {
    if (eb[k] === undefined) continue;
    const salto = Math.abs(ea[k] - eb[k]);
    if (salto >= 10)
      console.log(`  ${k}: ${a}px=${ea[k]} → ${bn}px=${eb[k]}  (salto de ${salto}px)`);
  }
}

await navegador.close();
console.log(`\n${fallos === 0 ? '✓ sin problemas de composición' : `${fallos} observaciones`}`);
