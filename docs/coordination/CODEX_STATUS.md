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
  omiten por configuración; 32 capturas finales sin errores de consola ni scroll
  horizontal.
- **Formulario:** producción sin cambios de comportamiento. E2E intercepta
  WhatsApp localmente para comprobar URL y payload sin tráfico externo.
- **Medición local:** 14 pedidos, 302.660 bytes, LCP 164 ms y CLS 0.
- **Commit correctivo:** pendiente de crear para esta reconversión.
- **Deployment:** pendiente de actualizar después del commit.
- **Deployment ID:** pendiente.
- **URL:** `https://codex-preview.landing-proyecto-preview.pages.dev`.
- **URL inmutable:** `https://2361487b.landing-proyecto-preview.pages.dev`.
- **Bloqueos:** ninguno para la preview; producción espera datos reales de
  `src/config/site.ts`.
- **Siguiente acción:** crear checkpoints, actualizar `codex-preview` y entregar
  la URL para revisión. No integrar en `main`.

Codex es el único agente que actualiza este archivo.
