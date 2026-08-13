# Engram — memoria persistente

Estado real verificado el **2026-08-13**. Nada de esto está afirmado sin evidencia.

---

## Resumen

| Cosa                           | Estado                                                   |
| ------------------------------ | -------------------------------------------------------- |
| Binario                        | `engram 1.20.0` (última release estable al 2026-08-13)   |
| Ubicación                      | `C:\Users\Francisco\AppData\Local\engram\bin\engram.exe` |
| Base de datos                  | `C:\Users\Francisco\.engram\engram.db` — **conservada**  |
| Proyecto canónico              | `landing-proyecto`                                       |
| Servidor MCP                   | funciona por stdio, 18 herramientas                      |
| Claude Code                    | plugin instalado; debe verificarlo en su próxima sesión  |
| Codex                          | MCP cargado y herramientas `mem_*` operativas            |
| Cloud / autosync / puerto 7437 | **desactivados**                                         |

---

## Qué había antes

- Binario `engram 1.10.10` ya instalado (2026-03-29), con aviso de actualización
  disponible a 1.20.0.
- `engram.db` de 163 KB en `~/.engram/`.
- Plugin `engram@engram` instalado en Claude Code
  (commit `32cca8b5fd9fa09d5d0070885b9991b819c83175`).
- Marketplace `Gentleman-Programming/engram` ya agregado.
- Config MCP en `~/.claude/mcp/engram.json`, apuntando al binario correcto.

`ENGRAM_DATA_DIR` no estaba definida, así que se usó la ruta por defecto.

**La base estaba vacía**: `engram stats` informaba 0 sesiones, 0 observaciones,
0 proyectos. Los 163 KB eran sólo el esquema de SQLite. Esto importa: confirma
con evidencia que este proyecto no tenía estado previo, en vez de suponerlo por
ausencia de contexto conversacional.

---

## Qué se hizo

### 1. Copia de seguridad antes de tocar nada

```
C:\Users\Francisco\.engram\engram.db.backup-20260813-161828
```

El binario viejo también quedó guardado como `engram.exe.bak-1.10.10`.

### 2. Actualización a la última estable

Consultado `https://api.github.com/repos/Gentleman-Programming/engram/releases/latest`:

- Tag `v1.20.0`, publicado 2026-07-20
- `prerelease: false`, `draft: false` ✅

Go no está disponible en esta máquina, así que se descargó el binario oficial de
GitHub Releases y **se verificó el SHA-256 contra `checksums.txt`**:

```
esperado:  c945c47d58367f943642cb8451fa45f208174407839f1dda33a975a05d6e465b
calculado: c945c47d58367f943642cb8451fa45f208174407839f1dda33a975a05d6e465b
```

Coinciden. No se desactivó ningún antivirus ni se creó ninguna exclusión.

### 3. Verificación

```
$ engram version
engram 1.20.0

$ engram doctor
Engram Doctor: ok
Checks: 4 ok=4 warnings=0 blocked=0 errors=0

$ engram stats
Database: C:\Users\Francisco\.engram/engram.db
```

La base sobrevivió a la actualización.

### 4. Proyecto canónico

`.engram/config.json`:

```json
{ "project_name": "landing-proyecto" }
```

`mem_current_project` devuelve:

```json
{
  "project": "landing-proyecto",
  "project_source": "config",
  "project_path": "E:\\APPS\\LANDING PROYECTO",
  "available_projects": null
}
```

`available_projects: null` significa que **no hay ambigüedad**. No hizo falta
resolver ningún `ambiguous_project`.

### 5. Prueba de ida y vuelta

Se guardó una memoria no sensible y se recuperó con búsqueda:

```
$ engram save "Engram verificado en landing-proyecto" "..." --type discovery --project landing-proyecto
Memory saved: #1

$ engram search "Engram verificado" --project landing-proyecto
Found 1 memories: [1] #1 (discovery) — Engram verificado en landing-proyecto

$ engram projects list
landing-proyecto   1 obs   1 session   0 prompts
```

### 6. Prueba real del servidor MCP

No alcanza con que exista el binario. Se hizo un handshake JSON-RPC completo por
stdio (`initialize` → `tools/list`) contra `engram mcp --tools=agent`:

```
serverInfo: {"name":"engram","version":"0.1.0"}
tools: 18
  mem_capture_passive · mem_compare · mem_context · mem_current_project
  mem_doctor · mem_get_observation · mem_judge · mem_pin · mem_review
  mem_save · mem_save_prompt · mem_search · mem_session_end
  mem_session_start · mem_session_summary · mem_suggest_topic_key
  mem_unpin · mem_update
```

---

## Verificación posterior al reinicio

Codex confirmó en vivo el 2026-08-13:

- `mem_current_project` → `landing-proyecto`, fuente `.engram/config.json`;
- `mem_context` → 13 observaciones anteriores recuperadas;
- `mem_doctor` → 4/4 controles correctos;
- lectura, escritura y resumen de sesión operativos.

El repositorio oficial continúa marcando `v1.20.0` como latest estable, por lo
que no se reinstaló ni se modificó la base. Claude Code debe hacer la misma
comprobación desde su próxima sesión; si sus herramientas no aparecen, recién
entonces corresponde diagnosticar su registro MCP.

---

## Codex

`engram setup codex` corrió correctamente, **pero escribió en el lugar
equivocado**: dejó su configuración en `%APPDATA%\codex\config.toml`, un archivo
nuevo. En esta máquina Codex usa `CODEX_HOME = C:\Users\Francisco\.codex`, así
que ese archivo no se lee nunca.

Se corrigió a mano agregando el bloque MCP al `~/.codex/config.toml` real, previa
copia de seguridad:

```toml
[mcp_servers.engram]
command = 'C:\Users\Francisco\AppData\Local\engram\bin\engram.exe'
args = ["mcp", "--tools=agent"]
```

Validado con `tomllib`: TOML correcto, `model`, 10 plugins y 12 proyectos
preexistentes intactos, sin entradas duplicadas.

**Decisión deliberada:** NO se tocaron `model_instructions_file` ni
`experimental_compact_prompt_file`. Definirlos en el config global cambiaría las
instrucciones de Codex en **todos** los proyectos del usuario. El protocolo de
memoria de este proyecto va en `AGENTS.md`, que Codex lee por proyecto.

Codex ya fue reiniciado y el MCP quedó validado en el proyecto canónico
`landing-proyecto`.

---

## Protocolo de uso

### Estado durable del deployment

Engram conserva una observación de despliegue, sin credenciales ni logs OAuth:
la preview `codex-preview` del proyecto `landing-proyecto-preview` quedó
publicada y verificada el 2026-08-13. El deployment ID es
`4c2d271a-38f8-423f-846e-eb1775b76216` y la URL estable es
`https://codex-preview.landing-proyecto-preview.pages.dev`.

Wrangler usa únicamente `account:read`, `user:read` y `pages:write`. Los logs
OAuth temporales se eliminaron después de confirmar la sesión; nunca se guardan
tokens, cookies ni códigos de autorización en Engram.

### Al empezar

1. `mem_current_project` → confirmar `landing-proyecto`
2. `mem_context` → recuperar el estado anterior
3. `mem_search` con palabras de la primera tarea
4. Contrastar contra `docs/PROJECT_STATE.md`, git y el código real

En hosts de larga duración, `mem_current_project` puede reflejar el directorio
con el que arrancó el proceso aunque se haya creado después otro Worktree. Para
guardar desde un Worktree verificado se pasa explícitamente
`project: landing-proyecto`; esto selecciona memoria, no otorga propiedad sobre
archivos.

### Durante

`mem_save` para decisiones de arquitectura, convenciones, causas raíz de bugs,
enfoques no obvios, restricciones y preferencias.

**No guardar:** contraseñas, tokens, cookies, credenciales, datos personales,
comandos triviales, cada cambio de CSS, logs completos, suposiciones sin
verificar, ni nada recuperable desde git.

### Al terminar

`mem_session_summary` con objetivo, descubrimientos, hecho, próximos pasos y
archivos relevantes.

### Claves de tema usadas

| Tema                | `topic_key`             |
| ------------------- | ----------------------- |
| Dirección artística | `landing/design-system` |
| Elección de stack   | `landing/arquitectura`  |
| Switcher del hero   | `landing/hero-switcher` |
| Skills externas     | `landing/skills`        |
| Estado de Engram    | `landing/engram`        |
| Despliegue          | `landing/deploy`        |

---

## Si código, docs y memoria se contradicen

El orden de autoridad es:

1. **El código** — lo que efectivamente hace
2. **Git** — cuándo y por qué cambió
3. **`docs/PROJECT_STATE.md`** — el estado declarado
4. **Engram** — el porqué histórico

Una memoria vieja no se aplica a ciegas: se verifica contra el código y, si
quedó desactualizada, se corrige con `mem_update`.
