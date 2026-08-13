# AGENTS.md

Instrucciones para agentes de código en este repositorio (Codex y cualquier otro).
Claude Code lee `CLAUDE.md`, que dice lo mismo.

## Qué es esto

Sitio comercial de un estudio que vende webs y landing pages a negocios,
profesionales, autores, creadores, marcas personales y proyectos de cualquier
rubro. Mercado inicial: Argentina. Idioma visible: español rioplatense (voseo).

## Leer antes de tocar nada

1. `docs/PROJECT_STATE.md` — estado y próxima acción exacta
2. `docs/coordination/PROTOCOL.md` — ramas, Worktrees y handoffs
3. `docs/coordination/CODEX_STATUS.md` — estado exclusivo de Codex
4. `docs/DESIGN_SYSTEM.md` — dirección artística (fuente de verdad del diseño)
5. `docs/UX_CHECKLIST.md` — qué hay que cumplir
6. `.agents/skills/premium-landing-ux/SKILL.md` — cómo se trabaja acá

## Git compartido

- Nunca desarrolles directamente sobre `main`.
- Antes de editar comprobá ruta, Worktree, rama, commit y estado.
- Codex usa ramas `codex/<tarea>` y sólo actualiza `CODEX_STATUS.md`.
- Claude usa ramas `claude/<tarea>` y sólo actualiza `CLAUDE_STATUS.md`.
- No edites el Worktree ni la rama activa del otro agente.
- Un solo agente integra a `main` o despliega en cada momento.
- Checkpoints normales: commit pequeño, estado propio, pruebas y Engram.
- Nunca `reset --hard`, push forzado ni descarte automático de trabajo ajeno.

Detalle y recuperación de cambios sin commit en
`docs/coordination/PROTOCOL.md`.

## Stack

Astro 7 · TypeScript estricto · Tailwind v4 · salida estática (Cloudflare Pages).

Sin base de datos, sin auth, sin CMS, sin servidor. Componentes `.astro` por
defecto; islas de JavaScript nativo sólo cuando aporten valor real.

**No hay React y no debe haberlo** mientras no exista un componente que lo
justifique.

## Comandos

| Qué                  | Comando                        |
| -------------------- | ------------------------------ |
| Desarrollo           | `npm run dev`                  |
| Puerta de salida     | `npm run verify`               |
| Tests de navegador   | `npx playwright test`          |
| Capturas de revisión | `node scripts/shots.mjs`       |
| Maquetas del hero    | `node scripts/shot-panels.mjs` |

`verify` = lint + typecheck + unitarios + build.

## Reglas que no se negocian

**Configuración centralizada.** Precios, WhatsApp, mail, dominio, IDs de medición
y datos legales viven **sólo** en `src/config/site.ts`. Hay tests unitarios que
fallan si los escribís en un componente. Si falta un dato, agregalo a
`PENDIENTES` con un placeholder evidente.

**Honestidad.** Nunca inventes clientes, testimonios, métricas, años de
experiencia, premios ni logos. Un test lo verifica. Todo ejemplo del portfolio
lleva "Proyecto conceptual" visible. Prohibido el relleno de agencia tipo
"llevamos tu negocio al próximo nivel".

**Diseño.** Tokens en el `@theme` de `src/styles/global.css`. Medí el contraste
antes de usar un color nuevo: el acento es `vermilion-600` (5.67:1), el 500 da
4.08:1 y no alcanza para texto normal. Un solo gradiente en todo el sitio.

**Movimiento.** Sólo `opacity` y `transform`. `prefers-reduced-motion` desactiva
todo. El contenido nunca depende de una animación para existir.

**Los cuatro mundos** (`/demos/*`) prueban que podemos diseñar para mundos
distintos. La diferencia estructural entre ellos es el producto: tipografía,
densidad, radios, composición y ritmo. No es un cambio de color.

## Trampas registradas

- **`scroll-behavior: smooth` rompe los scripts de scroll.** Usá siempre
  `window.scrollTo({ top, behavior: 'instant' })`.
- **Las capturas `fullPage` no scrollean**, así que los reveals bajo el fold
  salen en blanco. Los scripts de `scripts/` ya hacen la pasada.
- **`astro preview` se demoniza en Astro 7.** Los tests usan
  `scripts/serve-dist.mjs`, que se queda en primer plano.
- **Los estilos de Astro se cachean.** Si ves el diseño viejo, borrá
  `node_modules/.vite` y `.astro` y reiniciá.
- **`'X' in window` estrecha `window` a `never`** en la rama else. Usá
  `typeof X !== 'undefined'`.

## Engram persistent memory

Engram is available through MCP.

- At the beginning of a session, confirm the current project with `mem_current_project`.
- Before work that may overlap previous sessions, search relevant memory.
- After compaction or context loss, call `mem_context`.
- Save durable decisions, discoveries, fixes and constraints with `mem_save`.
- Before ending a substantial session, call `mem_session_summary`.
- Never save secrets, tokens, credentials or unnecessary personal information.
- Keep `docs/PROJECT_STATE.md` updated as the repository-visible handoff source.
- Engram is shared memory, never a file lock or a replacement for Git.

Proyecto canónico: **`landing-proyecto`**. Estado y pendientes en `docs/ENGRAM.md`.

## Al terminar

1. Actualizá `docs/PROJECT_STATE.md` con la próxima acción **exacta**
2. Guardá las decisiones en Engram
3. Corré `npm run verify`

Si te queda poco margen: no arranques algo grande, dejá el proyecto compilando y
escribí qué sigue.
