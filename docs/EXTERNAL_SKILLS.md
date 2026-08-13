# Skills externas

Registro de las skills instaladas, de dónde salieron y qué se verificó.

**Regla:** las skills **no se versionan** (son ~5 MB de contenido generado). Se
versiona `skills-lock.json` y este documento. Para restaurarlas en un clon nuevo,
correr los comandos de la sección "Instalación".

---

## Dónde quedan instaladas

| Ruta                       | Qué hay                                                | Quién la lee    |
| -------------------------- | ------------------------------------------------------ | --------------- |
| `.agents/skills/<nombre>/` | Contenido real                                         | Codex           |
| `.claude/skills/<nombre>/` | Symlink al anterior (o carpeta real, según instalador) | Claude Code     |
| `skills-lock.json`         | Origen + hash de cada skill                            | El CLI `skills` |

Las carpetas de skills externas están ignoradas por Git. Por eso un Worktree
nuevo sólo recibe la skill propia `premium-landing-ux`; las instalaciones del
entorno compartido siguen disponibles en el checkout donde fueron creadas y el
archivo canónico para restaurarlas es `skills-lock.json`. No se reinstalan en
cada Worktree mientras el agente ya pueda descubrirlas.

### Gotcha de Windows

`git config core.symlinks` está en **false** en esta máquina. Los symlinks que
crea el CLI `skills` en `.claude/skills/` se commitearían como archivos de texto
con la ruta adentro, es decir, rotos. Por eso ambas carpetas están en
`.gitignore` y la reproducibilidad se apoya en `skills-lock.json` + este
documento.

---

## Instalación

Verificado el 2026-08-13 con Node 24.18.0 y npm 11.16.0.

```bash
npx skills add anthropics/skills --skill frontend-design webapp-testing --agent claude-code codex -y
```

```bash
npx skills add addyosmani/web-quality-skills --skill web-quality-audit performance core-web-vitals accessibility seo best-practices --agent claude-code codex -y
```

```bash
npx skills add vercel-labs/agent-skills --skill web-design-guidelines --agent claude-code codex -y
```

```bash
npx ui-ux-pro-max-cli@2.15.0 init --ai claude
```

```bash
npx ui-ux-pro-max-cli@2.15.0 init --ai codex
```

> La sintaxis del CLI es `--skill a b c` (separado por espacios), no un `--skill`
> por cada una. La documentación que circula muestra la forma repetida y no
> funciona con la versión actual.

---

## Inventario

### `frontend-design`

- **Función:** dirección artística, jerarquía, tipografía, composición,
  personalidad. Evitar el resultado genérico de IA.
- **Repositorio:** `anthropics/skills`
- **Revisión al instalar:** `f6656c1256d5a8adfa37db9110046ef20bac644c` (2026-08-13)
- **Hash de la skill:** `93f53fd1c0352d3d7ec17b8f73d7351bf76f4821e55d123c9d2abc2c53ba48e4`
- **Riesgo declarado por el instalador:** Safe · 0 alertas Socket · Low Risk Snyk
- **Claude Code:** sí (symlink) · **Codex:** sí (`.agents/skills/`)
- **Cuándo usarla:** al definir o revisar la dirección visual, y para criticar la
  primera implementación de una sección.
- **Verificación:** `SKILL.md` leído. También está instalada globalmente como
  plugin de Claude Code (`frontend-design@claude-plugins-official`), lo que
  produce dos copias visibles. No genera conflicto, pero conviene saberlo.

### `webapp-testing`

- **Función:** levantar la app, navegar con Playwright, capturar, revisar consola.
- **Repositorio:** `anthropics/skills` · rev `f6656c1256d5a8adfa37db9110046ef20bac644c`
- **Hash:** `3f14af7f5690695209c22fbf8c8d133769a86d64892602c09bb13f135e14e857`
- **Riesgo:** Safe · 0 alertas · Low Risk
- **Claude Code / Codex:** sí / sí
- **Cuándo usarla:** después de implementar, antes de dar algo por terminado.
- **Verificación:** sus principios están materializados en este repo en
  `scripts/shots.mjs`, `scripts/shot-panels.mjs` y `tests/e2e/`.

### `ui-ux-pro-max` (+ `design`, `design-system`, `ui-styling`, `brand`, `banner-design`, `slides`)

- **Función:** investigación de direcciones visuales, paletas, pares
  tipográficos, guías de UX, reglas por stack.
- **Repositorio:** `nextlevelbuilder/ui-ux-pro-max-skill`
- **Instalador:** `ui-ux-pro-max-cli@2.15.0`
- **Claude Code:** sí (carpetas reales en `.claude/skills/`) · **Codex:** sí
- **Cuándo usarla:** en la etapa de investigación, ANTES de decidir. Sus
  recomendaciones no se aceptan automáticamente.
- **Problemas conocidos:**
  1. Pesa ~3,6 MB, casi todo datos (`google-fonts.csv`, `phosphor-icons`).
  2. El `SKILL.md` mezcla inglés con bloques en chino.
  3. Instala 7 skills aunque se pida una: no hay instalación selectiva.
- **Verificación:** `SKILL.md` leído. La decisión final de dirección artística
  quedó en [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md), que es la fuente de verdad.

### Web Quality Skills

`web-quality-audit` · `performance` · `core-web-vitals` · `accessibility` · `seo` · `best-practices`

- **Repositorio:** `addyosmani/web-quality-skills`
- **Revisión al instalar:** `95d6e255afe1596b557d7a8498517884438f5b3a` (2026-06-14)
- **Hashes:**
  - `web-quality-audit` `10db799d6bff4fc98a4067aa04fdee2e9f34eaca1c42fd4207a89aafe644a6f0`
  - `performance` `646931a3af896ae12a3cad3d762668cb6487fe3ab179daf8fdc974fb79acfe49`
  - `core-web-vitals` `4684e264c8e3dd529aefe97c3102814e3b63a9ea21a163d0f835ed506773e3f8`
  - `accessibility` `ebfa09617a2ac4fd64afd73267726b787145a8d14294df3f8802b462c91594ab`
  - `seo` `3d72168e266b759454b3e16028e7306ec716f21de6878cac7e98a0a3834ab5db`
  - `best-practices` `f84707a5ba30771f4c3e672846457e4b0ed4dff5fd268bf0fe6cd17583637671`
- **Riesgo:** Safe · 0 alertas · Low Risk
- **Claude Code / Codex:** sí / sí
- **Cuándo usarlas:** durante la implementación y otra vez en la auditoría final.
- **Verificación real:** Lighthouse ya fue medido con Brotli. Home móvil
  97/100/100/100, escritorio 100/100/100/100, LCP móvil 2,1 s y CLS 0. Ver
  `docs/PROJECT_STATE.md`.

### `web-design-guidelines`

- **Función:** auditar accesibilidad, foco, formularios, animación, tipografía,
  imágenes, navegación, estado, táctil, responsive, rendimiento.
- **Repositorio:** `vercel-labs/agent-skills`
- **Revisión al instalar:** `b8caa260a420a73042e35521de4b5c8baf6446cc` (2026-08-12)
- **Hash:** `f3bc47f890f42a44db1007ab390709ec368e4b8c089baee6b0007182236ac474`
- **Riesgo:** Safe · 0 alertas Socket · **Med Risk** en Snyk
- **Claude Code / Codex:** sí / sí
- **Cuándo usarla:** auditoría de UI/UX después de implementar.
- **Problema conocido:** la skill descarga reglas remotas en cada uso. Eso
  significa que el contenido puede cambiar sin que cambie el hash local. Al
  usarla, **registrar en `PROJECT_STATE.md` la fecha de consulta**.
- **Última consulta:** 2026-08-13, desde la fuente oficial
  `vercel-labs/web-interface-guidelines`.

### `react-best-practices`

**No instalada, a propósito.** El proyecto no tiene React ni un solo componente
que lo justifique: todo es Astro con islas de JavaScript nativo. Instalarla sería
sumar ruido. Si algún día entra React de verdad, se instala y se documenta acá.

---

## Skill propia del proyecto

`premium-landing-ux`, en `.claude/skills/` y `.agents/skills/`. Coordina el orden
de uso de todo lo anterior. Ver [`../.claude/skills/premium-landing-ux/SKILL.md`](../.claude/skills/premium-landing-ux/SKILL.md).

Esa sí se versiona: es propia del repositorio.

---

## Estado de verificación

| Skill                 | Instalada   | Ruta verificada | Claude la descubre | Codex la descubre |
| --------------------- | ----------- | --------------- | ------------------ | ----------------- |
| frontend-design       | sí          | sí              | sí (symlink)       | sí                |
| webapp-testing        | sí          | sí              | sí (symlink)       | sí                |
| web-quality-audit     | sí          | sí              | sí (symlink)       | sí                |
| performance           | sí          | sí              | sí (symlink)       | sí                |
| core-web-vitals       | sí          | sí              | sí (symlink)       | sí                |
| accessibility         | sí          | sí              | sí (symlink)       | sí                |
| seo                   | sí          | sí              | sí (symlink)       | sí                |
| best-practices        | sí          | sí              | sí (symlink)       | sí                |
| web-design-guidelines | sí          | sí              | sí (symlink)       | sí                |
| ui-ux-pro-max (+6)    | sí          | sí              | sí (carpeta real)  | sí                |
| premium-landing-ux    | sí (propia) | sí              | sí                 | sí                |

"La descubre" significa que el archivo está en la ruta que el agente lee.
**No se verificó que Claude Code las liste en una sesión nueva**, porque eso
requiere reiniciar la aplicación. Es la primera comprobación pendiente para la
próxima sesión.

La auditoría de 2026-08-13 confirmó que el conjunto mínimo ya cubre dirección
visual, responsive/mobile-first, accesibilidad, Core Web Vitals, rendimiento,
SEO técnico, seguridad frontend, pruebas visuales y E2E. No se instaló ninguna
skill adicional ni redundante.
