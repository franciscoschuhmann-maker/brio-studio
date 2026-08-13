# Estado de Codex

- **Agente:** Codex
- **Fecha:** 2026-08-13, America/Buenos_Aires
- **Worktree:** `C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`
- **Rama:** `codex/redisenio-identidad-humana`
- **Base:** `ab8cf014401301f1b803c3c45316b7594037d1b8`
- **Integración:** pendiente; `main` no fue modificada.
- **Tarea:** rediseño integral de la identidad visual de la landing, manteniendo
  funcionalidad, datos centralizados y honestidad del portfolio.
- **Dirección:** _Tinta y ladrillo sobre papel_; Source Serif 4 + IBM Plex Sans,
  composición editorial, reglas e índices en lugar de tarjetas repetidas.
- **Archivos principales:** `global.css`, navegación, wordmark, hero, alcance,
  problemas, servicios, portfolio/switcher, proceso, precios, contacto y footer.
- **Pruebas:** `npm run verify` verde; `npx playwright test`: 107 pasan y 3 se
  omiten por configuración; 32 capturas finales sin errores de consola ni scroll
  horizontal.
- **Formulario:** producción sin cambios de comportamiento. E2E intercepta
  WhatsApp localmente para comprobar URL y payload sin tráfico externo.
- **Medición local:** 14 pedidos, 302.660 bytes, LCP 164 ms y CLS 0.
- **Deployment:** pendiente de actualizar la preview `codex-preview`.
- **Bloqueos:** ninguno para la preview; producción espera datos reales de
  `src/config/site.ts`.
- **Siguiente acción:** commitear, desplegar la preview no indexable, verificarla
  y registrar su deployment ID.

Codex es el único agente que actualiza este archivo.
