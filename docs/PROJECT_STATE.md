# Estado del proyecto

> Actualizado: **2026-08-13**
> Este archivo es el handoff visible en el repositorio. Se actualiza después de
> cada fase importante. Engram guarda el porqué; esto guarda el qué.

---

## Objetivo

Sitio comercial de un estudio que vende webs y landing pages a negocios,
profesionales, autores, creadores, marcas personales y proyectos de cualquier
rubro. Mercado inicial Argentina, español rioplatense.

Posicionamiento: _"Servicio general, diseño específico."_ El sitio no dice
"hacemos páginas para todos"; lo demuestra con cuatro proyectos conceptuales
estructuralmente distintos.

## Estado Git verificado

- El rediseño integral está en la rama `codex/redisenio-identidad-humana`, creada
  desde `ab8cf01`, en el Worktree
  `C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`.
- La rama está en revisión y **no está integrada a `main`**. La base estable no
  se modificó.
- La nueva dirección es _Tinta y ladrillo sobre papel_: Source Serif 4 + IBM
  Plex Sans para el estudio, con las familias anteriores preservadas en las
  cuatro demos conceptuales.

- `main` integró el ecosistema mediante el merge trazable `46dd2e9`.
- La rama `codex/bootstrap-ecosistema` se conserva en `795d17f`; incluye los
  checkpoints `1cac45d`, `9655ea7` y `795d17f`. El deployment preview fue
  generado desde `9655ea7`.
- Archivos versionados al cierre: **96**.
- `main` está limpia y reservada como base estable; no se desarrolla allí.
- El checkout original contiene el estado estable integrado y queda listo para
  que Claude retome desde `main`. El Worktree y la rama de Codex se conservan
  como historial, sin borrarlos.
- El protocolo compartido vive en `docs/coordination/PROTOCOL.md`.

---

## Fase actual

**Fase 8 — Home comercial en revisión.** La identidad editorial aprobada se
reconvirtió en una landing más breve y orientada a consulta. Se verificó en
cinco anchos y está preparada para actualizar la preview no indexable.

| Fase                                         | Estado                           |
| -------------------------------------------- | -------------------------------- |
| 0 · Auditoría, skills, Engram, documentación | ✅                               |
| 1 · Producto y diseño                        | ✅                               |
| 2 · Base técnica                             | ✅                               |
| 3 · Página principal                         | ✅                               |
| 4 · Portfolio conceptual                     | ✅                               |
| 5 · SEO, legales y medición                  | ✅ (medición preparada, apagada) |
| 6 · Revisión visual y técnica                | ✅ (Lighthouse medido)           |
| 7 · Cloudflare y handoff                     | ✅ preview desplegada            |
| 8 · Rediseño de identidad humana             | ✅ listo para revisión           |

### Rediseño 2026-08-13

- Hero editorial de dos columnas con una retícula compacta 2×2: cuatro recortes
  reconocibles, sin páginas comprimidas ni superficies vacías. Mide 927 px a
  1024 y 1.020 px a 1440.
- La oferta se organiza en dos caminos comerciales: empresa/negocio y
  persona/marca personal, con los mismos precios existentes.
- Los seis problemas se condensaron en tres resultados y el proceso pasó de
  cinco pasos a tres. La sección repetida de servicios fue eliminada.
- Portfolio muestra los cuatro proyectos con capturas 1440×900, objetivo,
  decisión de diseño y acceso a la demo completa. Ya no usa switcher.
- Navegación, CTA móvil, wordmark, formulario y footer comparten una jerarquía
  mínima de 16 px y objetivos principales de al menos 48 px.
- El formulario conserva validación, UTMs, honeypot, WhatsApp y `/gracias`; los
  tests interceptan la navegación externa para no transmitir datos durante E2E.
- Medición local del build: 14 pedidos, 302.660 bytes transferidos, LCP 164 ms y
  CLS 0 en el entorno de prueba. No reemplaza una medición Lighthouse pública.

---

## Estado inicial encontrado

El directorio estaba **completamente vacío** salvo el andamiaje de agente que se
había instalado minutos antes en esta misma sesión (`scripts/`, `.claude/`,
`.atl/`). No era repositorio git. No había código previo que preservar.

La base de Engram existía pero estaba **vacía** (0 observaciones, 0 proyectos),
lo que confirma con evidencia —y no por ausencia de contexto— que no había
estado anterior.

---

## Hecho

### Infraestructura

- Git inicializado en `main`; primer checkpoint estable `fb42676`
- Astro 7.2.1 + TypeScript estricto + Tailwind v4.3.3
- Cuatro fuentes variables servidas localmente desde `node_modules`
- Sistema de skeletons AST adaptado de proyectos anteriores, con raíces
  autodetectadas y guard _fail-open_. El índice actual cubre 11 archivos
  `.ts/.tsx`; **no cubre los 36 `.astro`**, que se navegan con `rg` y lecturas
  acotadas.
- Prettier con plugins de Astro y Tailwind

### Sitio

- **Home** con 8 secciones: hero, soluciones, resultados, portfolio, proceso,
  precios, FAQ y contacto
- **Cuatro demos conceptuales**: `/demos/barberia`, `/demos/cafeteria`,
  `/demos/escritor`, `/demos/empresa`
- **Legales y utilitarias**: `/privacidad`, `/terminos`, `/gracias`, `/404`
- `robots.txt` y `sitemap-index.xml` generados desde la config
- Imagen OG 1200×630 y favicon generados por script

### Pieza protagonista

El hero presenta cuatro recortes editoriales compactos. El portfolio usa cuatro
capturas locales a 1440×900 tomadas de las demos reales y enlaza a cada proyecto
completo. La home no intenta comprimir páginas enteras en un panel interactivo.

### Medición

Preparada y **apagada**. `analytics.gtmId` es `null`, así que no se inyecta
ningún script. El `dataLayer` existe y ya emite `lead_form_submit`,
`lead_whatsapp_click` y `demo_view`. Las UTMs y el `gclid` se preservan durante
la sesión en `sessionStorage` y se adjuntan al mensaje de WhatsApp.

### Engram

Actualizado de 1.10.10 a **1.20.0**, verificado por SHA-256 contra
`checksums.txt`. Base preservada y respaldada. Proyecto canónico
`landing-proyecto` confirmado con `mem_current_project`. En la sesión actual las
herramientas `mem_*` están operativas y `mem_doctor` devuelve 4/4 controles
correctos. Se recuperaron las 13 observaciones anteriores y se registró el
relevamiento del skeleton. MCP probado con un handshake real: 18 herramientas.
Detalle en `docs/ENGRAM.md`.

### Skills

Instaladas y documentadas 10 skills externas más `premium-landing-ux`, la propia
del proyecto, en las dos rutas (Claude Code y Codex). Detalle y revisiones
fijadas en `docs/EXTERNAL_SKILLS.md`.

---

## Tests

Todo verde al 2026-08-13.

| Suite                 | Resultado                         |
| --------------------- | --------------------------------- |
| `npm run lint`        | ✅ Prettier limpio                |
| `npm run typecheck`   | ✅ 0 errores en 48 archivos       |
| `npm test`            | ✅ 9 unitarios                    |
| `npm run build`       | ✅ 9 páginas                      |
| `npx playwright test` | ✅ **107 pasan**, 3 skipped       |
| Preview pública       | ✅ **9 rutas + 404 + formulario** |

Los 3 skipped son tests de menú móvil que no aplican al proyecto de escritorio.

Los unitarios son guardas de arquitectura: fallan si alguien escribe un precio,
un número de WhatsApp o el dominio a mano fuera de `src/config/site.ts`, o si el
sitemap vuelve a incluir rutas no indexables.

---

## Lighthouse — medido, no estimado

Medido el 2026-08-13 sobre el build estático servido con Brotli
(`node scripts/serve-dist.mjs`), que es lo que hace Cloudflare. Lighthouse
corrido contra el Chromium de Playwright por CDP.

### Home

|                | Celular     | Escritorio | Objetivo              |
| -------------- | ----------- | ---------- | --------------------- |
| Performance    | **97**      | **100**    | ≥ 90                  |
| Accessibility  | **100**     | **100**    | ≥ 95                  |
| Best Practices | **100**     | **100**    | ≥ 95                  |
| SEO            | **100**     | **100**    | ≥ 95                  |
| LCP            | **2,1 s**   | 0,5 s      | < 2,5 s               |
| CLS            | **0**       | 0          | < 0,1                 |
| TBT            | **0 ms**    | 0 ms       | proxy de INP < 200 ms |
| Peso total     | **142 KiB** | 142 KiB    | < 1,5 MB              |

### Demos (accesibilidad)

`/demos/barberia` · `/demos/cafeteria` · `/demos/escritor` · `/demos/empresa`:
**100** las cuatro.

`/demos/escritor` da Performance 97 y **SEO 66**. El SEO bajo es correcto y
esperado: el único fallo es `is-crawlable`, porque las demos van con `noindex` a
propósito.

### Detalle del transporte

11 pedidos, 142,6 KB transferidos, 269,7 KB descomprimidos. De eso, **7,8 KB son
JavaScript**. Las fuentes son 107 KB: el navegador baja sólo 4 de los 14 archivos
gracias a `unicode-range`.

### Cuidado al re-medir

Medir **con compresión**. Sin Brotli los mismos assets dan Performance 92 y LCP
2,7 s en celular, y eso no representa producción: Cloudflare comprime siempre.
Por eso `scripts/serve-dist.mjs` comprime.

---

## Bugs encontrados y corregidos

1. **Menú móvil transparente.** El panel no cubría el contenido y se veía el
   hero abajo, con un CTA duplicado. Se pasó a `fixed inset-x-0 top-18 bottom-0`.
2. **El `IntersectionObserver` del botón de WhatsApp nunca disparaba.** El
   marcador tenía altura 0 y, ante un salto de scroll, pasaba de no-intersectar
   por abajo a no-intersectar por arriba sin cruzar ningún umbral. Se reemplazó
   por comparación de posiciones con `requestAnimationFrame`.
3. **Objetivos táctiles de 36px y 20px** en el conmutador de vista y en los
   enlaces de contacto. Subidos a 44px.
4. **`'ResizeObserver' in window`** estrechaba el tipo de `window` a `never` en
   la rama else y rompía el typecheck. Cambiado por `typeof`.
5. **Las maquetas del hero se veían vacías en escritorio.** Se rediseñó el
   sistema: lienzo fijo + escalado, en vez de componentes fluidos estirados.
6. **Jerarquía de encabezados rota** (`h1` → `h3`). Las maquetas del hero usaban
   `<h3>` y se colaban en el índice del documento. Son dibujos de otro sitio, no
   contenido de esta página: pasaron a `<p class="titulo">`. Lo detectó
   Lighthouse; subió la accesibilidad de 99 a 100.
7. **Contraste insuficiente en las demos.** 33 valores de alfa por debajo de
   4,5:1 en las cuatro maquetas, más la terracota `#bd6039` de la cafetería, que
   daba entre 3,44 y 4,29 (también en el botón con texto blanco). Se calcularon
   los alfa mínimos por mundo con la fórmula WCAG y se oscureció la terracota a
   `#9d4a2a` (5,33 / 5,99 / 4,89 / 6,09 en blanco). Las cuatro demos pasaron a
   accesibilidad 100.
8. **Demos `noindex` dentro del sitemap.** El filtro sólo excluía `/gracias`, por
   lo que las cuatro demos conceptuales aparecían en XML aunque sus páginas
   pedían no indexación. Se excluyó `/demos/*` y se agregó una guarda unitaria.

---

## Preview de Cloudflare Pages

Publicada el 2026-08-13 sin conectar dominio ni habilitar producción:

- Proyecto: `landing-proyecto-preview`
- Entorno y rama: `Preview` · `codex-preview`
- Deployment ID vigente: `014f8a8d-1a17-449d-a6d8-6f4c1ace956f`
- URL estable de rama:
  `https://codex-preview.landing-proyecto-preview.pages.dev`
- URL inmutable:
  `https://014f8a8d.landing-proyecto-preview.pages.dev`
- Source publicado en la primera pasada: `111af25`; la revisión documental y
  del auditor quedó en `63c0cfd` y se republica en el cierre.
- Artefacto: 52 archivos de `dist`, incluido `dist/_headers`
- Wrangler: OAuth limitado a `account:read`, `user:read` y `pages:write`

El inventario previo contenía sólo `registro-capacitaciones-sigeos`; se listó
para evitar colisiones y **no se modificó**. Se creó exclusivamente
`landing-proyecto-preview`.

La auditoría pública del rediseño con `scripts/verify-preview.mjs` confirmó:

- las nueve rutas por HTTPS y sin recursos fallidos;
- cero errores de consola y cero pedidos o nodos de GTM/Google Analytics;
- `X-Robots-Tag: noindex, nofollow` en todas las respuestas;
- validación vacía, foco y anuncio accesible del formulario;
- armado del mensaje de WhatsApp y redirección a `/gracias/`, interceptados sin
  enviar datos a WhatsApp;
- una URL inexistente responde 404 con la página personalizada. `/404` es una
  URL explícita y Cloudflare la sirve con 200; el fallback desconocido es el que
  lleva el status 404 correcto.

---

## Pendiente

### Bloqueante para publicar

Todo esto está en `PENDIENTES` de `src/config/site.ts`:

- [ ] `site.name` — nombre comercial definitivo (hoy: `Estudio Web`)
- [ ] `site.url` — dominio real (hoy: `https://estudioweb.example`)
- [ ] `contact.whatsapp` — número real (hoy: `5490000000000`)
- [ ] `contact.email` — casilla real
- [ ] `contact.instagram` — usuario real
- [ ] `legal.razonSocial` y `legal.cuit`
- [ ] `analytics.gtmId` — contenedor de GTM, si se quiere medir
- [ ] `forms.endpoint` — sólo si se decide sumar backend de formularios

### No bloqueante

- [x] ~~Medir Lighthouse.~~ **Hecho.** Ver la sección de arriba. Todos los
      objetivos cumplidos. Falta re-medir contra el dominio real cuando se
      publique.
- [ ] Crear `public/_headers` con la CSP definitiva (ver `docs/DEPLOY.md`).
      Falta comprobar si el script inline que agrega la clase `js` necesita hash.
- [ ] Confirmar que Claude Code lista las skills nuevas en una sesión limpia.
- [ ] Páginas de segmentación previstas en `segmentRoutesPlanned`
      (`/webs-para-negocios`, `/landing-para-google-ads`, etc.). No son del MVP;
      la arquitectura ya las contempla.
- [x] Primer checkpoint estable creado: `fb42676`, con 92 archivos versionados.
- [x] Preview no indexable publicada y verificada en Cloudflare Pages.

---

## Estado de las aplicaciones

Codex ya cargó el MCP actualizado: `mem_current_project`, `mem_context`,
`mem_search`, `mem_save`, `mem_doctor` y `mem_session_summary` fueron comprobadas
en vivo. Claude Code debe confirmar su propia carga en una sesión nueva; no se
presupone su estado desde Codex.

---

## Archivos importantes

| Archivo                                       | Qué es                                           |
| --------------------------------------------- | ------------------------------------------------ |
| `src/config/site.ts`                          | **Toda** la configuración comercial. Empezá acá. |
| `src/data/worlds.ts`                          | Los cuatro mundos y su argumento de diseño       |
| `src/data/content.ts`                         | Copy estructurado de la home                     |
| `src/styles/global.css`                       | Tokens del sistema de diseño (`@theme`)          |
| `src/components/sections/WorldSwitcher.astro` | La pieza protagonista                            |
| `scripts/capture-portfolio.mjs`                | Capturas reproducibles de las cuatro demos       |
| `src/scripts/form.ts`                         | Validación y derivación a WhatsApp               |
| `src/scripts/utm.ts`                          | Preservación de UTMs                             |
| `scripts/shots.mjs`                           | Capturas de revisión visual                      |
| `scripts/serve-dist.mjs`                      | Server estático en primer plano para los tests   |
| `docs/DESIGN_SYSTEM.md`                       | Fuente de verdad del diseño                      |
| `docs/DEPLOY.md`                              | Procedimiento de Cloudflare                      |
| `docs/coordination/PROTOCOL.md`               | Ramas, Worktrees, handoffs e integración         |

---

## Próxima acción exacta

Revisar el hero compacto de la nueva preview desde escritorio y celular. Si la
corrección se aprueba, integrar `codex/redisenio-identidad-humana` mediante el
protocolo de `docs/coordination/PROTOCOL.md`; no desarrollar ni fusionar
directamente sobre `main`.

La publicación definitiva sigue bloqueada hasta que el usuario aporte los datos
reales de `src/config/site.ts`. Antes de producción hay que completar esos
valores, regenerar assets, definir la CSP, ejecutar la puerta de salida y volver
a medir contra el dominio real.
