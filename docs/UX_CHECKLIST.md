# Checklist de UX

Se recorre entera antes de dar por terminada cualquier sección o página nueva.
Lo que está marcado ya está cubierto por un test automático; lo demás se
verifica a mano con capturas.

Comandos de verificación:

```bash
npm run verify
```

```bash
npx playwright test
```

```bash
node scripts/shots.mjs
```

---

## Comprensión

La página tiene que contestar esto en pocos segundos, y en este orden:

- [x] Qué se ofrece
- [x] Para quién
- [x] Qué problema resuelve
- [x] Cómo se ve el resultado
- [x] Qué incluye
- [x] Cuánto cuesta aproximadamente
- [x] Cómo consultar

Antipatrón a evitar: más de dos botones compitiendo en la misma pantalla.

---

## Jerarquía y estructura

- [x] Un solo `<h1>` por página — _test: `accesibilidad.spec.ts`_
- [x] Encabezados en orden, sin saltar niveles
- [x] Cada `<section>` tiene `aria-labelledby` apuntando a su título
- [x] HTML semántico: `header`, `main`, `nav`, `footer`, `article`, `dl`, `address`
- [x] `lang="es"` en `<html>` — _test_
- [x] Enlace "Saltar al contenido" como primer elemento tabulable — _test_

---

## Teclado

- [x] Todo lo interactivo se alcanza con Tab
- [x] Foco visible en todos los controles, con `outline` de 2px — _test_
- [x] El foco nunca se remueve con `outline: none`
- [x] El portfolio expone cuatro casos visibles, imágenes con `alt` y enlaces a
      las demos completas — _test_
- [x] Roving tabindex: sólo la pestaña activa es tabulable — _test_
- [x] El menú móvil atrapa el foco mientras está abierto — _test_
- [x] Escape cierra el menú y devuelve el foco al botón — _test_
- [x] La FAQ usa `<details>` nativo: el navegador ya resuelve foco y anuncio

---

## Formularios

- [x] Cada campo tiene un `<label>` real y visible — _test_
- [x] Nada de placeholders haciendo de label
- [x] Los textos de ayuda se asocian con `aria-describedby`
- [x] Los errores se asocian con `aria-describedby` y marcan `aria-invalid`
- [x] Mensajes de error en castellano, concretos, sin culpar al usuario
- [x] El foco salta al primer campo con error — _test_
- [x] El resumen de errores se anuncia con `role="status"` + `aria-live` — _test_
- [x] El error se limpia al corregir, sin esperar a otro submit — _test_
- [x] Se piden 6 datos y ninguno más
- [x] Honeypot oculto para bots, sin CAPTCHA — _test_
- [x] `novalidate`: la validación es propia para poder escribir los mensajes

---

## Táctil y responsive

- [x] Objetivos táctiles ≥ 44px en celular — _test_
- [x] Sin scroll horizontal en ningún ancho — _test + `scripts/shots.mjs`_
- [x] Verificado a 360, 390, 768, 1024 y 1440
- [x] Diseño mobile-first
- [x] Nada de información que dependa sólo del hover
- [x] En celular se reducen los efectos que dependen del puntero

---

## Movimiento

- [x] `prefers-reduced-motion: reduce` desactiva todo — _test dedicado_
- [x] Con movimiento reducido el contenido queda completo y visible — _test_
- [x] Sin JS el contenido está completo — _test_
- [x] Sólo se anima `opacity` y `transform`
- [x] Ninguna animación bloquea la lectura
- [x] Sin scroll secuestrado, sin loaders decorativos, sin cursores propios
- [x] Sin audio, sin autoplay, sin modales automáticos

---

## Contenido y honestidad

- [x] Ningún cliente, testimonio, métrica, premio o año de experiencia inventado — _test_
- [x] Los cuatro ejemplos dicen "Proyecto conceptual" en la tarjeta, en la barra
      superior de la demo y en el pie — _test_
- [x] Las marcas ficticias no imitan a personas reales
- [x] Nada de "llevamos tu negocio al próximo nivel" ni equivalentes — _test_
- [x] Precios reales visibles, con lo que **no** incluyen
- [x] El alcance universal se demuestra con evidencia, no con el eslogan
      "hacemos páginas para todos"

---

## SEO y metadatos

- [x] `<title>` único por página, entre 10 y 70 caracteres — _test_
- [x] `<meta description>` de más de 50 caracteres — _test_
- [x] `<link rel="canonical">` en todas las páginas
- [x] Open Graph y Twitter Card completos, con imagen 1200×630
- [x] `sitemap-index.xml` generado sólo con URLs indexables: `/gracias`, `/404`
      y las cuatro demos quedan excluidas
- [x] `robots.txt` generado desde la config, no hardcodeado
- [x] `noindex` en `/gracias`, `/404` y las cuatro demos — _test_
- [x] JSON-LD de `ProfessionalService`, `WebSite` y `Service`
- [x] JSON-LD de `FAQPage` generado del mismo array que el HTML visible

---

## Rendimiento

- [x] Lighthouse móvil: **97 / 100 / 100 / 100**, LCP 2,1 s, CLS 0, 142 KiB.
      Medido con Brotli, que es como sirve Cloudflare. Ver `docs/PROJECT_STATE.md`
- [x] Sin errores de consola — _test + `scripts/shots.mjs`_
- [x] Fuentes servidas localmente, cero pedidos externos
- [x] Sin imágenes remotas: `astro.config.mjs` tiene `domains: []`
- [x] JavaScript mínimo, en módulos separados por responsabilidad
- [x] Salida 100% estática

---

## Legales

- [x] Política de privacidad, con la cláusula de la Ley 25.326
- [x] Términos y condiciones
- [x] Página de agradecimiento — _test_
- [x] Página 404 que responde HTTP 404 y ofrece salida — _test_
- [x] La privacidad refleja el estado real del tracking (hoy: apagado)

---

## Antes de publicar

- [ ] Reemplazar todos los `PENDIENTES` de `src/config/site.ts`
- [ ] Volver a medir Lighthouse contra el dominio real
- [ ] Revisar que la privacidad diga la verdad si se activó GTM
- [ ] Regenerar `public/og/default.png` con el nombre definitivo
      (`node scripts/gen-assets.mjs`)
