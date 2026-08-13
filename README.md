# Estudio Web

Sitio comercial de un estudio de diseño y desarrollo web. Vende dos servicios
—Web Presencia y Landing de Conversión— a negocios, profesionales, autores,
creadores, marcas personales y proyectos de cualquier rubro.

> El nombre `Estudio Web` es temporal. Los datos comerciales pendientes están
> listados en `src/config/site.ts` y en `docs/PROJECT_STATE.md`.

## Arrancar

```bash
npm install
```

```bash
npm run dev
```

## Comandos

| Comando             | Qué hace                                   |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Servidor de desarrollo en `localhost:4321` |
| `npm run build`     | Build estático a `dist/`                   |
| `npm run preview`   | Sirve el build                             |
| `npm run lint`      | Prettier en modo verificación              |
| `npm run format`    | Prettier escribiendo                       |
| `npm run typecheck` | `astro check`                              |
| `npm test`          | Tests unitarios (guardas de arquitectura)  |
| `npm run test:e2e`  | Tests de navegador con Playwright          |
| `npm run verify`    | lint + typecheck + test + build            |

Antes del primer `npm run test:e2e`:

```bash
npm run test:e2e:install
```

### Revisión visual

```bash
node scripts/shots.mjs
```

Deja capturas de todas las páginas a 360, 390, 768 y 1440 en `.shots/`, y avisa
si detecta scroll horizontal o errores de consola.

```bash
node scripts/shot-panels.mjs
```

Captura las cuatro maquetas del hero en escritorio y en celular.

```bash
node scripts/gen-assets.mjs
```

Regenera la imagen de Open Graph y el ícono. Correlo si cambia la marca.

## Stack

Astro 7 · TypeScript estricto · Tailwind v4 · salida estática.

Sin base de datos, sin auth, sin CMS, sin servidor. Sin React: los componentes
son `.astro` y las interacciones son islas de JavaScript nativo.

## Estructura

```
src/
  config/site.ts      Toda la configuración comercial. Empezá acá.
  data/               worlds.ts (los 4 mundos) y content.ts (copy de la home)
  styles/global.css   Tokens del sistema de diseño
  components/
    ui/               Primitivas: Button, Section, SectionHeader, Wordmark
    layout/           Nav, Footer, WhatsappFab
    sections/         Las secciones de la home
    worlds/           Las 4 maquetas del switcher del hero
    seo/              BaseHead y Schema
  layouts/            BaseLayout, DemoLayout, LegalLayout
  scripts/            Islas: nav, switcher, form, utm, whatsapp, reveal
  pages/              Rutas
scripts/              Herramientas de desarrollo (capturas, assets, server)
tests/
  unit/               Guardas de arquitectura, sin dependencias
  e2e/                Playwright
docs/                 Documentación persistente
```

## Documentación

| Documento                                                        | De qué habla                        |
| ---------------------------------------------------------------- | ----------------------------------- |
| [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md)                 | Estado, pendientes y próxima acción |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)                 | Dirección artística y tokens        |
| [`docs/UX_CHECKLIST.md`](docs/UX_CHECKLIST.md)                   | Qué se verifica antes de terminar   |
| [`docs/DEPLOY.md`](docs/DEPLOY.md)                               | Procedimiento de Cloudflare Pages   |
| [`docs/EXTERNAL_SKILLS.md`](docs/EXTERNAL_SKILLS.md)             | Skills de agente instaladas         |
| [`docs/ENGRAM.md`](docs/ENGRAM.md)                               | Memoria persistente entre sesiones  |
| [`docs/coordination/PROTOCOL.md`](docs/coordination/PROTOCOL.md) | Colaboración Claude–Codex           |
| [`CLAUDE.md`](CLAUDE.md) · [`AGENTS.md`](AGENTS.md)              | Instrucciones para agentes          |

## Sobre los ejemplos del portfolio

Las cuatro páginas de `/demos/` son **proyectos conceptuales** creados por el
estudio. Las marcas, los nombres, los textos y los precios son ficticios. No
representan clientes reales y no se les atribuyen resultados ni testimonios.

Esto no es un detalle legal: es una regla del proyecto y hay tests que fallan si
aparece un cliente, un testimonio o una métrica inventada.

## Despliegue

Todavía no se desplegó nada. El procedimiento está en
[`docs/DEPLOY.md`](docs/DEPLOY.md) y requiere completar antes los datos
comerciales pendientes.
