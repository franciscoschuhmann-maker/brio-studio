# Estado de Codex

- **Agente:** Codex
- **Fecha:** 2026-08-13, America/Buenos_Aires
- **Worktree:** `C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`
- **Rama:** `codex/redisenio-identidad-humana`
- **Base:** `ab8cf014401301f1b803c3c45316b7594037d1b8`
- **Integración:** pendiente; `main` no fue modificada.
- **Tarea:** reconversión comercial de la home aprobada, preservando la identidad
  editorial y las cuatro demos.
- **Dirección:** _Tinta y ladrillo sobre papel_; Source Serif 4 + IBM Plex Sans,
  composición editorial, reglas e índices en lugar de tarjetas repetidas.
- **Arquitectura:** hero, dos soluciones, tres resultados, portfolio, proceso de
  tres pasos, precios resumidos, FAQ esencial y contacto.
- **Pruebas:** `npm run verify` verde; `npx playwright test`: 107 pasan y 3 se
  omiten por configuración; capturas finales en 360, 390, 768 y 1440 sin
  errores de consola ni scroll horizontal.
- **Formulario:** producción sin cambios de comportamiento. E2E intercepta
  WhatsApp localmente para comprobar URL y payload sin tráfico externo.
- **Medición final:** 1.042 palabras y 9.899 px de alto a 1440; 1.031 palabras
  y 14.088 px a 390. El hero mide 1.020 px a 1440 y 927 px a 1024.
- **Checkpoints:** `1165637` (implementación), `111af25` (tests y handoff) y
  `63c0cfd` (auditoría pública).
- **Deployment:** preview `codex-preview` actualizada y auditada por HTTPS.
- **Deployment ID:** `a3ebfac8-89e8-4c5b-bab5-d2649b6f6aa4`.
- **URL:** `https://codex-preview.landing-proyecto-preview.pages.dev`.
- **URL inmutable:** `https://a3ebfac8.landing-proyecto-preview.pages.dev`.
- **Bloqueos:** ninguno para la preview; producción espera datos reales de
  `src/config/site.ts`.
- **Siguiente acción:** revisión comercial de la preview. No integrar en `main`
  hasta aprobación explícita.

Codex es el único agente que actualiza este archivo.
