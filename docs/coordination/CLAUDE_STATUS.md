# Estado de Claude Code

Sólo Claude Code actualiza este archivo. Codex es dueño de `CODEX_STATUS.md`.

- **Agente:** Claude Code
- **Rol:** **integrador designado.** El usuario reasignó explícitamente la
  integración final a Claude en la tercera sesión, reemplazando el pendiente
  anterior que la dejaba en manos de Codex.
- **Fecha:** 2026-08-13
- **Worktree:** `E:\APPS\LANDING PROYECTO` (checkout principal). No se creó un
  Worktree aparte: el principal estaba limpio y no hacía falta.
- **Rama de trabajo:** `claude/compactar-conversion-final` (tip `afb692d`)
- **Rama actual del checkout:** `main`
- **Estado:** limpio

## Integración

|              |                                         |
| ------------ | --------------------------------------- |
| `main` antes | `ab8cf01`                               |
| `main` ahora | **`2deda91`**                           |
| Merge commit | `2deda91`, padres `ab8cf01` + `afb692d` |
| Tipo         | `--no-ff`, sin conflictos               |

Se usó `--no-ff` a propósito: `main` era ancestro directo de la rama y un
fast-forward no dejaría un punto de integración trazable.

**No se usó** `reset --hard`, rebase, squash, cherry-pick ni force push. No se
borró ninguna rama ni Worktree.

### Verificación previa a integrar

- `git log codex/redisenio-identidad-humana ^claude/compactar-conversion-final`
  → vacío: la rama contenía **todo** el trabajo de Codex.
- `3f1a052` y `ab8cf01` confirmados como ancestros.
- Worktree de Codex intacto y sin cambios sin commitear.

## Commits de Claude

| Commit    | Qué                                          |
| --------- | -------------------------------------------- |
| `5edde31` | compactación comercial                       |
| `1d7da83` | ajustes visuales                             |
| `c202db4` | documentación                                |
| `481245b` | corrección de la doc del deployment          |
| `afb692d` | **fix del recorte de las maquetas a 768 px** |

## Bug encontrado en la revisión final

Las maquetas del hero recortaban 7 px del bloque de Nodal a **768 px**. La
simplificación de las celdas estaba atada a `@media (max-width: 420px)`, o sea
al ancho del viewport, pero la celda más chica de todo el rango no está en el
celular: está en 768, donde el hero ya es de dos columnas y la del mosaico queda
muy angosta. Ahí caían a 163×131 sin recibir la simplificación.

Ahora lo deciden container queries sobre el ancho real del mosaico y de la
celda. A 768 la celda pasa a 163×163. Se agregó una prueba que recorre los cinco
anchos y falla si algún hijo sobresale del recorte.

## Validación desde `main`

| Suite      | Resultado                                |
| ---------- | ---------------------------------------- |
| Prettier   | limpio                                   |
| TypeScript | 0 errores, 0 advertencias (43 archivos)  |
| Unitarios  | 9/9                                      |
| Build      | 9 páginas                                |
| Playwright | **115 aprobadas**, 3 omisiones previstas |

La cobertura subió de 107 → 113 → **115**. Ninguna prueba se borró ni se
debilitó.

Responsive en 360, 390, 768, 1024 y 1440: sin overflow horizontal, sin errores
de consola, sin recursos rotos, sin imágenes rotas, hero con `opacity: 1` y
mosaico 4/4 ya en el primer render, y `prefers-reduced-motion` con cero reveals
pendientes.

Métricas idénticas a lo informado: desktop 1440 **6.236 px**, mobile 390
**10.005 px**, **794 palabras**, hero **618 px**, portfolio **1.724 px**.

## Deployment

|               |                                                           |
| ------------- | --------------------------------------------------------- |
| Proyecto      | `landing-proyecto-preview`                                |
| Rama          | `claude-preview`                                          |
| Deployment ID | `ae2fd50c-0429-45f1-acc6-32b2a47872bf`                    |
| Source        | `afb692d`                                                 |
| URL           | https://claude-preview.landing-proyecto-preview.pages.dev |
| Inmutable     | https://ae2fd50c.landing-proyecto-preview.pages.dev       |

Se republicó porque el fix de 768 px cambió el código: dejar la preview
mostrando un bug ya corregido en `main` habría sido engañoso. El deployment
anterior (`3e6ef7a6`) sigue accesible. `codex-preview` y sus deployments
inmutables no se tocaron. `registro-capacitaciones-sigeos` tampoco.

**Producción no se publicó.** No se configuró dominio ni DNS.

## Siguiente acción

Definir los datos comerciales reales. Hasta entonces producción queda bloqueada.

## Bloqueos para producción

Todos en `src/config/site.ts`, listados en `PENDIENTES`:

- `site.name` — hoy `Estudio Web`
- `site.url` — hoy `https://estudioweb.example`
- `contact.whatsapp` — hoy `5490000000000`
- `contact.email` — hoy `hola@estudioweb.example`
- `contact.instagram` — hoy `estudioweb`
- `legal.razonSocial` y `legal.cuit` — hoy `Estudio Web` y `00-00000000-0`
- `analytics.gtmId` — sigue en `null`, sin GTM ni Analytics
- `forms.endpoint` — sigue en `null`, el formulario deriva a WhatsApp

Son aceptables en una preview `noindex`. No pueden llegar a producción.
