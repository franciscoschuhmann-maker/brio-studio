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

---

## Fase actual

**Fase 7 — Cloudflare y handoff.** El MVP está completo, verificado y compilando.
Lo único que falta para publicar son los datos comerciales reales.

| Fase                                         | Estado                            |
| -------------------------------------------- | --------------------------------- |
| 0 · Auditoría, skills, Engram, documentación | ✅                                |
| 1 · Producto y diseño                        | ✅                                |
| 2 · Base técnica                             | ✅                                |
| 3 · Página principal                         | ✅                                |
| 4 · Portfolio conceptual                     | ✅                                |
| 5 · SEO, legales y medición                  | ✅ (medición preparada, apagada)  |
| 6 · Revisión visual y técnica                | ✅ (Lighthouse medido)            |
| 7 · Cloudflare y handoff                     | 🟡 documentado, **no desplegado** |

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

- `git init` en `main`
- Astro 7.2.1 + TypeScript estricto + Tailwind v4.3.3
- Cuatro fuentes variables servidas localmente desde `node_modules`
- Sistema de skeletons AST adaptado de proyectos anteriores, con raíces
  autodetectadas y guard _fail-open_
- Prettier con plugins de Astro y Tailwind

### Sitio

- **Home** con 9 secciones: hero, switcher, alcance, problemas, servicios,
  portfolio, proceso, precios, FAQ y contacto
- **Cuatro demos conceptuales**: `/demos/barberia`, `/demos/cafeteria`,
  `/demos/escritor`, `/demos/empresa`
- **Legales y utilitarias**: `/privacidad`, `/terminos`, `/gracias`, `/404`
- `robots.txt` y `sitemap-index.xml` generados desde la config
- Imagen OG 1200×630 y favicon generados por script

### Pieza protagonista

El switcher del hero renderiza cuatro maquetas a un lienzo fijo (1280×800 y
390×780) y las escala con `transform`. El conmutador escritorio/celular vuelve a
maquetar a 390px, así que muestra decisiones móviles reales y no un escritorio
achicado. Es un `tablist` accesible con navegación por flechas.

### Medición

Preparada y **apagada**. `analytics.gtmId` es `null`, así que no se inyecta
ningún script. El `dataLayer` existe y ya emite `lead_form_submit`,
`lead_whatsapp_click` y `demo_view`. Las UTMs y el `gclid` se preservan durante
la sesión en `sessionStorage` y se adjuntan al mensaje de WhatsApp.

### Engram

Actualizado de 1.10.10 a **1.20.0**, verificado por SHA-256 contra
`checksums.txt`. Base preservada y respaldada. Proyecto canónico
`landing-proyecto` confirmado con `mem_current_project`. MCP probado con un
handshake real: 18 herramientas. Detalle en `docs/ENGRAM.md`.

### Skills

Instaladas y documentadas 10 skills externas más `premium-landing-ux`, la propia
del proyecto, en las dos rutas (Claude Code y Codex). Detalle y revisiones
fijadas en `docs/EXTERNAL_SKILLS.md`.

---

## Tests

Todo verde al 2026-08-13.

| Suite                 | Resultado                   |
| --------------------- | --------------------------- |
| `npm run lint`        | ✅ Prettier limpio          |
| `npm run typecheck`   | ✅ 0 errores en 48 archivos |
| `npm test`            | ✅ 8 unitarios              |
| `npm run build`       | ✅ 9 páginas                |
| `npx playwright test` | ✅ **107 pasan**, 3 skipped |

Los 3 skipped son tests de menú móvil que no aplican al proyecto de escritorio.

Los unitarios son guardas de arquitectura: fallan si alguien escribe un precio,
un número de WhatsApp o el dominio a mano fuera de `src/config/site.ts`.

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
- [ ] Ningún commit todavía: el repo está inicializado pero sin historial.

---

## Reiniciar las aplicaciones

**Claude Code y Codex necesitan reiniciarse** para tomar el binario nuevo de
Engram y el MCP. Las herramientas `mem_*` **no estaban disponibles** en la sesión
que hizo este trabajo; todo se guardó con el CLI, que escribe en la misma base.
No se perdió nada.

---

## Archivos importantes

| Archivo                                       | Qué es                                           |
| --------------------------------------------- | ------------------------------------------------ |
| `src/config/site.ts`                          | **Toda** la configuración comercial. Empezá acá. |
| `src/data/worlds.ts`                          | Los cuatro mundos y su argumento de diseño       |
| `src/data/content.ts`                         | Copy estructurado de la home                     |
| `src/styles/global.css`                       | Tokens del sistema de diseño (`@theme`)          |
| `src/components/sections/WorldSwitcher.astro` | La pieza protagonista                            |
| `src/scripts/switcher.ts`                     | Escalado de maquetas y patrón tablist            |
| `src/scripts/form.ts`                         | Validación y derivación a WhatsApp               |
| `src/scripts/utm.ts`                          | Preservación de UTMs                             |
| `scripts/shots.mjs`                           | Capturas de revisión visual                      |
| `scripts/serve-dist.mjs`                      | Server estático en primer plano para los tests   |
| `docs/DESIGN_SYSTEM.md`                       | Fuente de verdad del diseño                      |
| `docs/DEPLOY.md`                              | Procedimiento de Cloudflare                      |

---

## Próxima acción exacta

**Confirmar que las herramientas `mem_*` de Engram están disponibles.** Ejecutar
`mem_current_project` y verificar que devuelva `landing-proyecto`. Si la
herramienta no existe, correr
`"C:/Users/Francisco/AppData/Local/engram/bin/engram.exe" setup claude-code` y
reiniciar la aplicación.

**Después de eso**, y sólo si el usuario aporta los datos comerciales reales:
completar los `PENDIENTES` de `src/config/site.ts`, regenerar los assets con
`node scripts/gen-assets.mjs`, correr `npm run verify` y `npx playwright test`, y
recién ahí seguir `docs/DEPLOY.md`.

**Si el usuario todavía no tiene esos datos**, la tarea de mayor valor es medir
Lighthouse sobre el build local y anotar los números reales acá.
