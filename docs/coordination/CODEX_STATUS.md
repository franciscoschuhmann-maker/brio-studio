# Estado de Codex

- **Agente:** Codex
- **Fecha y hora:** 2026-08-13, America/Buenos_Aires
- **Worktree:** `C:\Users\Francisco\.codex\visualizations\2026\08\13\019ffcfa-fe17-7500-9afa-65b1086d263a\landing-proyecto-codex`
- **Rama:** `codex/bootstrap-ecosistema`
- **Commits de implementación:** `1cac45d` y `9655ea7`; el deployment fue
  generado desde `9655ea7`.
- **Tarea:** preparar el ecosistema compartido Claude–Codex, validar el sitio y
  publicar una preview no indexable.
- **Archivos modificados:** protocolo y documentación de handoff; copy de
  alcance comercial; filtro y guarda del sitemap; verificador público
  `scripts/verify-preview.mjs`.
- **Pruebas ejecutadas:** `npm run format`; `npm run verify` (9 unitarios,
  typecheck sin diagnósticos y build de 9 páginas); `npx playwright test`
  (107 pasan, 3 skipped); `node scripts/shots.mjs`; `node
scripts/shot-panels.mjs`; `npm audit` (0 vulnerabilidades).
- **Verificación pública:** nueve rutas, HTTPS, recursos, consola, formulario,
  ausencia de GTM, 404 real y `X-Robots-Tag` correctos. Comando: `node
scripts/verify-preview.mjs https://codex-preview.landing-proyecto-preview.pages.dev`.
- **Estado actual:** implementación, validación local y deployment preview
  completos. El proyecto ajeno `registro-capacitaciones-sigeos` fue sólo
  listado y no se modificó.
- **Siguiente acción:** el integrador designado revisa los commits de esta rama y
  decide su incorporación a `main`. Producción sigue bloqueada por los datos
  reales de `src/config/site.ts`.
- **Bloqueos:** ninguno para la preview. Wrangler quedó autenticado con scopes
  mínimos: `account:read`, `user:read` y `pages:write`.
- **Deployment realizado:** sí, entorno `Preview`, rama `codex-preview`.
- **Deployment ID:** `4c2d271a-38f8-423f-846e-eb1775b76216`.
- **URL preview:**
  `https://codex-preview.landing-proyecto-preview.pages.dev`.
- **URL inmutable:**
  `https://4c2d271a.landing-proyecto-preview.pages.dev`.

Codex es el único agente que actualiza este archivo.
