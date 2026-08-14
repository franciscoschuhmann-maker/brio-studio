# Estado de Claude Code

Sólo Claude Code actualiza este archivo. Codex es dueño de `CODEX_STATUS.md`.

- **Agente:** Claude Code
- **Rol:** **integrador designado.** El usuario reasignó explícitamente la
  integración final a Claude en la tercera sesión.
- **Fecha:** 2026-08-14
- **Worktree:** `E:\APPS\LANDING-PROYECTO-V2` (Worktree propio y limpio)
- **Rama de trabajo:** `claude/redisenio-conversion-v2`
- **Último commit de código:** `6541e04` (lo posterior es documentación)
- **`main`:** `a9223e3`, **sin tocar**
- **Estado:** limpio

## Qué se hizo en esta etapa

La V2 quedó aprobada como base, pero con una deuda declarada: **las cuatro
demos seguían siendo las anteriores**. Esta etapa las rehízo.

| #   | Trabajo                                             | Commit    |
| --- | --------------------------------------------------- | --------- |
| 1   | Navegación por anclas inmediata, sin viewport vacío | `d8f1761` |
| 2   | Fotografía local para las cuatro demos              | `8c78c37` |
| 3   | Filo Barbería                                       | `7fb851a` |
| 4   | Mora Café                                           | `13cd0a4` |
| 5   | Elena Vidal                                         | `0af8863` |
| 6   | Nodal Ingeniería                                    | `b454b44` |
| 7   | Auditoría de contraste y 32 correcciones            | `76ba49b` |
| 8   | Capturas WebP, hero y portfolio                     | `4bcb38e` |
| 9   | Despeje del encabezado fijo                         | `77617a1` |

## Las cuatro demos no son una plantilla recoloreada

Se compararon lado a lado a 1440. Lo que cambia entre ellas **no es el color**:

|       | Tipografía              | Radios         | Fondo         | Recurso propio                    |
| ----- | ----------------------- | -------------- | ------------- | --------------------------------- |
| Filo  | Mono en versales        | 0 en todo      | Carbón        | Tira de precios fija bajo el hero |
| Mora  | Serif con itálicas      | Píldora, 20px  | Crema         | Carta con línea de puntos         |
| Elena | Serif en todo el cuerpo | Chicos         | Papel         | Tapa de libro construida en CSS   |
| Nodal | Sans neutra             | 4px constantes | Blanco y azul | Eje de cotas con marcas           |

Lo único que comparten es el marco del estudio: barra de "proyecto conceptual",
`DemoLayout` y pie. Eso es la firma del estudio, no el diseño de la demo.

## Auditoría de contraste: `scripts/audit-contraste.mjs`

Herramienta nueva. **No lee el CSS ni deduce el fondo subiendo por los
ancestros**: eso miente cada vez que el texto va sobre una foto, un degradado o
una capa con `z-index` negativo. Mide los píxeles realmente pintados y toma la
mediana de la caja del texto como fondo.

La primera versión, la que sí subía por los ancestros, reportó 45 fallas de las
cuales **13 eran falsos positivos** (todo el hero de Nodal, la nav de la home,
la tapa del libro de Elena). Medir el píxel las eliminó y dejó 32 reales.

**1150 nodos de texto, 8 páginas, 2 anchos: todos por encima del mínimo AA.**

Se corrigieron:

- Mora: 5 declaraciones por debajo del piso. Mínimo medido sobre `crema-2`:
  0.66. Se llevaron a 0.68.
- Elena: 8 declaraciones. Mínimo sobre `papel-2`: 0.61. Se llevaron a 0.64.
- Nodal: el kicker de "Sectores" salía en azul claro sobre blanco, 2.07. Se
  invirtió el valor por defecto de `.kicker`: ahora el caso normal es fondo
  claro y la excepción es el hero. Con el patrón anterior, cualquier sección
  nueva nacía ilegible.
- Home: el chip del hero era translúcido y dejaba pasar el mockup claro de
  atrás; la segunda línea caía a 3.39. Se hizo opaco.

## Bugs encontrados mirando, no ejecutando

1. **El contenido quedaba detrás del encabezado fijo.** La barra mide 73 px y
   el eyebrow del hero arrancaba en y=54 a 360, 390 y 768; en escritorio
   sobraban 7 px. El título de las páginas legales arrancaba en y=64. Se veía
   igual porque la barra es transparente arriba de todo, y el problema aparecía
   recién al scrollear. Hay prueba nueva que lo cubre.
2. **El encabezado se pisaba a 360 px.** "Estudio Web" partía en dos renglones
   y se montaba sobre el hero. El botón móvil ahora dice "Cotizar" abajo de
   400 px.
3. **Dos fotos descartadas por marcas comerciales legibles**: una camisa con el
   logo de un fabricante bordado y una caja de herramientas con la marca en
   grande. Ninguna de las dos se detectaba en miniatura.
4. **El dominio de las maquetas estaba escrito a mano en dos componentes.** Al
   cambiar qué demo protagoniza el hero, la barra seguía diciendo el dominio de
   la anterior. Ahora es `demoDomain` en `worlds.ts`, con prueba.
5. **`.caso__fotos figure` (0,1,1) le ganaba a `.caso__detalle` (0,1,0)**, así
   que el `margin-left: auto` no aplicaba y había un `!important` tapándolo.
   Se resolvió con especificidad, no con parche.

## Home

- **Protagonista del hero: Mora**, no Nodal. Sobre fondo nocturno la pieza de
  adelante tiene que ser clara para leerse como pantalla encendida; las dos
  anteriores (Nodal adelante, Filo atrás) se fundían con el fondo.
- Capturas del portfolio en **WebP y dos anchos**, sin la barra del estudio:
  en un mosaico esa barra aparecía cuatro veces y tapaba el diseño. Pasaron de
  345 KB en PNG a 290 KB en ocho archivos.
- El mismo archivo se recorta distinto en cada lugar: franja 16/7 anclada en
  24 % en soluciones, 4/3 en el portfolio, maqueta completa en el hero.

## Validación

| Suite      | Resultado                                |
| ---------- | ---------------------------------------- |
| Prettier   | limpio                                   |
| TypeScript | 0 errores, 0 advertencias (44 archivos)  |
| Unitarios  | 9/9                                      |
| Build      | 9 páginas                                |
| Playwright | **209 aprobadas**, 3 omisiones previstas |
| Contraste  | 1150 nodos, 0 por debajo del mínimo      |

Cobertura: 115 → 145 → **209**. Ninguna prueba se borró ni se debilitó.

Las 9 rutas responden 200. Demos, `/gracias` y `/404` con
`noindex, nofollow`. El formulario **no transmite**: deriva a `/gracias` sin un
solo pedido externo. Sin overflow horizontal, sin errores de consola y sin
imágenes rotas en 360, 390, 768 y 1440.

### Medidas

| Página | 1440 px  | Transferido | 390 px   |
| ------ | -------- | ----------- | -------- |
| Home   | 6.097 px | 263 KB      | 9.807 px |
| Filo   | 3.007 px | 330 KB      | 4.102 px |
| Mora   | 3.714 px | 301 KB      | 5.425 px |
| Elena  | 3.832 px | 227 KB      | 5.857 px |
| Nodal  | 3.911 px | **510 KB**  | 6.926 px |

Nodal es el más pesado: carga cuatro fotos, una de ellas el hero a 1600 px. Es
el único por encima de 500 KB y queda anotado como candidato a un tercer ancho
en `srcset` si molesta.

## Deployment

|                     |                                                      |
| ------------------- | ---------------------------------------------------- |
| Proyecto            | `landing-proyecto-preview`                           |
| Rama                | `claude-v2`                                          |
| URL                 | https://claude-v2.landing-proyecto-preview.pages.dev |
| Inmutable           | https://ce963487.landing-proyecto-preview.pages.dev  |
| Anterior conservado | `ada1c719` (source `a1a965e`), responde 200          |

Se publicó dos veces: la primera (`1ede94ad`) sirvió para descubrir que
Cloudflare devolvía `308` de `/demos/barberia` a `/demos/barberia/`, contra el
`trailingSlash: 'never'` de la config y un canonical sin barra. Con
`build.format: 'file'` las nueve rutas responden **200 directo, sin
redirecciones**. Una ruta inexistente devuelve 404.

Cloudflare Pages responde `x-robots-tag: noindex, nofollow` en toda preview, así
que la publicación entera es no indexable a nivel HTTP, además del `meta` por
página.

**Producción no se publicó.** No se configuró dominio, DNS, GTM ni Analytics.
`gtmId` sigue en `null`. No se tocaron `codex-preview`, sus deployments
inmutables ni `registro-capacitaciones-sigeos`.

## Siguiente acción

Decidir si la V2 con las cuatro demos se integra a `main`. La integración está
autorizada y asignada a Claude, pero **todavía no se hizo**: el usuario pidió
revisar la preview primero.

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
