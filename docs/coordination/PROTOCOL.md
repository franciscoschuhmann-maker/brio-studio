# Protocolo de colaboración Claude–Codex

Este documento define cómo Claude Code y Codex comparten el proyecto sin
pisarse. Git y los Worktrees coordinan la edición; Engram conserva contexto,
pero nunca funciona como bloqueo.

## Autoridad y estado

1. El código y las pruebas describen el comportamiento real.
2. Git conserva los checkpoints y el historial.
3. `docs/PROJECT_STATE.md` describe únicamente el estado estable integrado.
4. `CODEX_STATUS.md` y `CLAUDE_STATUS.md` describen trabajo activo de cada agente.
5. Engram conserva decisiones, restricciones y causas no obvias.

Un solo agente actúa como **integrador** en cada momento. Sólo el integrador
puede incorporar trabajo validado a `main` y actualizar el estado global como
integrado.

## Ramas y Worktrees

- `main`: rama estable. No se desarrolla directamente en ella.
- `codex/<tarea>`: ramas exclusivas de Codex.
- `claude/<tarea>`: ramas exclusivas de Claude Code.
- Cada rama activa vive en un Worktree distinto.
- Ningún agente hace checkout, edita ni limpia la rama activa del otro.
- No se crean ramas ficticias para un agente que no está trabajando.

El checkout original `E:\APPS\LANDING PROYECTO` queda reservado para Claude.
Codex trabaja en un Worktree diferente. Las rutas concretas activas se registran
en los archivos de estado individuales.

## Antes de iniciar una tarea

1. Leer `docs/PROJECT_STATE.md`, este protocolo y el estado propio.
2. Consultar Engram con `mem_current_project`, `mem_context` y una búsqueda de la
   tarea. El proyecto canónico es `landing-proyecto`.
3. Verificar ruta, rama, commit y limpieza:

   ```bash
   git rev-parse --show-toplevel
   git worktree list
   git branch --show-current
   git rev-parse HEAD
   git status
   ```

4. Crear una rama propia desde el último commit estable validado.
5. Confirmar que ninguna tarea simultánea toca los mismos archivos o la misma
   zona funcional.

Si dos tareas afectan la misma parte del sitio, se ejecutan de forma secuencial.

## Trabajo simultáneo y propiedad

- Claude escribe solamente `docs/coordination/CLAUDE_STATUS.md`.
- Codex escribe solamente `docs/coordination/CODEX_STATUS.md`.
- Ningún agente modifica el archivo de estado individual del otro. La creación
  inicial de la plantilla vacía de Claude es la única excepción.
- Los archivos de producto no tienen dueño permanente, pero una tarea activa sí:
  antes de solaparse, el segundo agente espera o cambia de alcance.
- `docs/PROJECT_STATE.md` sólo cambia al integrar trabajo validado o al corregir
  hechos comprobables del estado estable.

## Checkpoints

Después de cada unidad coherente:

1. Revisar `git diff` y `git status`.
2. Ejecutar las pruebas relevantes.
3. Actualizar el archivo de estado propio.
4. Crear un commit pequeño y descriptivo.
5. Guardar en Engram únicamente la decisión o descubrimiento durable, indicando
   agente, rama, commit, tarea y resultado verificable.
6. Escribir la siguiente acción exacta.

Los cambios sin commit son una emergencia, no un mecanismo normal de handoff.

## Handoff por falta de tokens

El agente que continúa:

1. Lee el estado del agente saliente.
2. Inspecciona su rama, commits y diff **en modo lectura**.
3. Parte del último checkpoint válido en una rama propia
   (`codex/continuar-<tarea>` o `claude/continuar-<tarea>`).
4. Si hay cambios sin commit imprescindibles, genera un patch desde el Worktree
   ajeno, lo revisa y lo aplica solamente en su propio Worktree.
5. Nunca continúa editando directamente el checkout ajeno.

## Integración a `main`

> **Integrador designado: Claude Code.** El usuario lo reasignó explícitamente
> en la tercera sesión (2026-08-13), reemplazando el criterio anterior de que
> Codex decidiera la integración. La primera integración bajo esta designación
> fue el merge `2deda91`, que llevó `main` de `ab8cf01` al rediseño de Codex más
> la compactación de Claude.
>
> Sigue valiendo la regla de arriba: un solo agente integra o despliega a la vez.
> Si el usuario reasigna el rol, se anota acá.

El integrador designado:

1. Confirma que nadie más esté integrando o desplegando.
2. Revisa todos los commits y el diff completo.
3. Comprueba que no se incorporen placeholders nuevos, secretos ni datos
   inventados.
4. Ejecuta `npm run verify`, `npx playwright test` y la revisión visual cuando
   corresponde.
5. Resuelve conflictos entendiendo ambos lados; nunca descarta automáticamente
   cambios del otro agente.
6. Integra con merge o cherry-pick sin reescribir el historial.
7. Actualiza `docs/PROJECT_STATE.md` y Engram.

Prohibidos: `git reset --hard`, `push --force`, rebase de commits ajenos, stash
automático, borrado automático de ramas/Worktrees y atribuirse trabajo ajeno.

## Pruebas obligatorias

- Puerta de salida: `npm run verify`.
- Navegador: `npx playwright test`.
- Revisión visual: `node scripts/shots.mjs` y mirar las capturas.
- Hero: `node scripts/shot-panels.mjs` cuando se modifiquen sus maquetas.
- Para scripts de scroll usar siempre `behavior: 'instant'`.

La intensidad de la verificación puede crecer con el riesgo, pero nunca se omite
la puerta de salida antes de integrar.

## Skeleton AST

El índice en `.atl/vault/skeletons/` se consulta con flujo **grep-first**:

1. buscar símbolos o la cabecera del archivo;
2. tomar las anclas `Lx-Ly`;
3. leer sólo esos rangos en la fuente.

El índice actual cubre TypeScript/TSX, no los archivos `.astro`. Para Astro se
usan búsquedas dirigidas con `rg` y lecturas acotadas. El skeleton orienta la
navegación; el código sigue siendo la fuente de verdad.

## Engram compartido

- Proyecto: `landing-proyecto`.
- Consultar memoria antes de trabajo que pueda solaparse.
- Guardar arquitectura, decisiones, causas raíz, restricciones y handoffs.
- No guardar tokens, cookies, credenciales, datos personales ni logs completos.
- No usar Engram para reclamar archivos, bloquear tareas o sustituir commits.
- En un host de larga duración que conserva otro `cwd`, pasar explícitamente
  `project: landing-proyecto` al guardar.

## Despliegue

- Codex usa la preview `codex-preview`.
- Claude usa la preview `claude-preview`.
- Un solo agente despliega o integra en cada momento.
- Antes de desplegar se listan los proyectos de Cloudflare y se confirma el
  objetivo exacto.
- La preview temporal debe responder `X-Robots-Tag: noindex, nofollow`.
- Producción, dominio, DNS, GTM, servicios pagos y datos comerciales reales
  requieren aprobación o información explícita del usuario.
- Nunca se publica producción con los `PENDIENTES` de `src/config/site.ts`.

El procedimiento operativo está en `docs/DEPLOY.md`.
