# Estado de Codex

- **Agente:** Codex
- **Fecha:** 2026-08-13, America/Buenos_Aires
- **Worktree:** `C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`
- **Rama:** `codex/redisenio-identidad-humana`
- **Base:** `ab8cf014401301f1b803c3c45316b7594037d1b8`
- **Integración:** pendiente; `main` no fue modificada.
- **Tarea:** corrección final del hero aprobado: reducir su altura y reemplazar
  previews completas por cuatro recortes compactos y reconocibles.
- **Dirección:** _Tinta y ladrillo sobre papel_; Source Serif 4 + IBM Plex Sans,
  composición editorial, reglas e índices en lugar de tarjetas repetidas.
- **Archivo de producto modificado en la corrección:**
  `src/components/sections/Hero.astro`. Las secciones interiores no cambiaron.
- **Pruebas:** `npm run verify` verde; `npx playwright test`: 107 pasan y 3 se
  omiten por configuración; 32 capturas finales sin errores de consola ni scroll
  horizontal.
- **Formulario:** producción sin cambios de comportamiento. E2E intercepta
  WhatsApp localmente para comprobar URL y payload sin tráfico externo.
- **Medición local:** 14 pedidos, 302.660 bytes, LCP 164 ms y CLS 0.
- **Commit correctivo:** `aa41f09` (`fix: compactar mosaico del hero`).
- **Deployment:** preview `codex-preview` actualizada y auditada por HTTPS.
- **Deployment ID:** `2361487b-c368-475f-a938-6447238672e0`.
- **URL:** `https://codex-preview.landing-proyecto-preview.pages.dev`.
- **URL inmutable:** `https://2361487b.landing-proyecto-preview.pages.dev`.
- **Bloqueos:** ninguno para la preview; producción espera datos reales de
  `src/config/site.ts`.
- **Siguiente acción:** revisión visual del hero compacto; si se aprueba,
  integrar la rama mediante el protocolo compartido, sin desarrollar sobre
  `main`.

Codex es el único agente que actualiza este archivo.
