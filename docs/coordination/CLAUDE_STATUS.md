# Estado de Claude Code

Sólo Claude Code actualiza este archivo. Codex es dueño de `CODEX_STATUS.md`.

- **Agente:** Claude Code
- **Fecha y hora:** 2026-08-13, cierre de la compactación comercial
- **Worktree:** `E:\APPS\LANDING PROYECTO` (checkout principal)
- **Rama:** `claude/compactar-conversion-final`
- **Commit base tomado de Codex:** `3f1a052` (tip de
  `codex/redisenio-identidad-humana`, verificado limpio y sin commits
  posteriores antes de ramificar)
- **Commits creados:**
  - `5edde31` — refactor: compactar la home para conversión
  - `1d7da83` — fix: ajustar jerarquía y espaciado tras la revisión visual
  - este commit — docs: registrar la preview de Claude
- **Tarea:** última compactación comercial de la home, sin rediseño integral.
  Identidad editorial de Codex conservada.

## Qué se hizo

**Arquitectura final:** navegación · hero · dos soluciones · portfolio ·
proceso · FAQ · contacto · footer.

**Eliminado**

- Sección independiente de resultados (`Problems.astro`): repetía el mensaje
  del hero.
- Sección independiente de precios (`Pricing.astro`): repetía los importes que
  ya estaban en los paquetes. El ancla `#precios` vive ahora dentro de
  Soluciones y el enlace de la navegación sigue funcionando.

**Corregido**

- El hero dejó de usar `reveal`. Ese era el origen del destello de contraste
  bajo y de la columna derecha vacía: `.js .reveal` arranca en `opacity: 0` y la
  clase `.js` se agrega antes del primer paint, así que el contenido crítico
  quedaba invisible hasta que corría el `IntersectionObserver`.
- H1 nuevo y concreto, calibrado para entrar en tres líneas a 1440.
- Portfolio: "Decisión de diseño" pasó a "Qué resuelve", con copy en idioma del
  cliente. La aclaración conceptual aparece una vez, no cuatro.
- Proceso convertido en franja compacta; FAQ reducida a cuatro preguntas de
  decisión.
- Precio y CTA de los paquetes se alineaban distinto entre columnas: ahora van
  siempre apilados.
- Faltaba un espacio antes de cuatro enlaces (`en la<a>política`), porque Astro
  descarta el whitespace final antes de un elemento en línea nueva.

## Métricas verificadas

|                   | Antes (Codex) | Ahora         | Objetivo     |
| ----------------- | ------------- | ------------- | ------------ |
| Alto desktop 1440 | 9.899 px      | **6.236 px**  | 6.500–7.500  |
| Alto mobile 390   | 14.088 px     | **10.005 px** | 9.500–11.000 |
| Palabras desktop  | 1.042         | **794**       | —            |
| Hero desktop      | 1.001 px      | **618 px**    | 750–850      |

Quedó por debajo del objetivo en desktop y en el hero. No se rellenó con
espacio vacío para alcanzar el rango: la consigna era compactar y no hay
superficie muerta que agregar sin contradecirla.

Alturas por sección a 1440: soluciones 1.228 · portfolio 1.724 · proceso 376 ·
FAQ 473 · contacto 1.296.

## Pruebas ejecutadas

- `npm run verify`: aprobado (Prettier limpio, 0 errores de TypeScript en 43
  archivos, 9 unitarios, build de 9 páginas).
- Playwright: **113 aprobadas**, 3 omisiones previstas. La cobertura subió: se
  agregaron 3 tests (hero sin `reveal`, portfolio sin jerga de diseño, home sin
  mensajes ni precios repetidos) por proyecto.
- Responsive sin overflow horizontal ni errores de consola en 360, 390, 768,
  1024 y 1440.
- Verificación pública: nueve rutas 200, `noindex, nofollow` en todas, 404
  personalizado, formulario sin transmitir datos reales.

## Deployment

- **Realizado:** sí
- **Proyecto:** `landing-proyecto-preview` (el mismo de Codex, sin crear otro)
- **Rama de preview:** `claude-preview`
- **Deployment ID:** `3e6ef7a6-1a8b-40a9-8414-f90d5674f2c7`
- **Source:** `1d7da83`
- **URL de rama:** https://claude-preview.landing-proyecto-preview.pages.dev
- **URL inmutable:** https://3e6ef7a6.landing-proyecto-preview.pages.dev
- **`X-Robots-Tag: noindex, nofollow`:** confirmado en las nueve rutas
- La preview de Codex (`codex-preview`) **no se tocó**.

## Estado actual

`main` sigue en `ab8cf01`, sin modificar. La rama de Codex
`codex/redisenio-identidad-humana` sigue en `3f1a052` y su Worktree
(`C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`) no fue tocado.

## Siguiente acción

Que Codex revise `claude-preview` contra `codex-preview` y decida la
integración a `main`. Nada está integrado todavía.

## Bloqueos

Ninguno técnico. Producción sigue bloqueada por los datos comerciales
pendientes de `src/config/site.ts` (nombre, dominio, WhatsApp, mail, Instagram,
razón social, CUIT, GTM), que no se pueden inventar.
