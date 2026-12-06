# CLAUDE.md

Sitio comercial de un estudio que vende webs y landing pages a negocios,
profesionales, autores, creadores, marcas personales y proyectos de cualquier
rubro. Mercado inicial: Argentina. Idioma visible: español rioplatense (voseo).

## Primero esto

1. `docs/PROJECT_STATE.md` — estado y próxima acción exacta
2. `docs/coordination/PROTOCOL.md` — colaboración con Codex
3. `docs/coordination/CLAUDE_STATUS.md` — tu estado exclusivo
4. `docs/DESIGN_SYSTEM.md` — dirección artística (fuente de verdad del diseño)
5. `docs/UX_CHECKLIST.md` — qué hay que cumplir
6. Invocá la skill `premium-landing-ux` para cualquier trabajo visual

## Proyecto compartido con Codex

- Partí siempre del último commit estable validado en una rama `claude/<tarea>`.
- No trabajes sobre `main`, ramas `codex/*` ni el Worktree activo de Codex.
- Actualizá solamente `docs/coordination/CLAUDE_STATUS.md`; Codex es dueño de
  `CODEX_STATUS.md`.
- Antes de editar, verificá ruta, Worktree, rama, commit y estado, y consultá
  Engram.
- Hacé checkpoints frecuentes: commit pequeño, pruebas, estado y memoria.
- Un solo agente integra a `main` o despliega en cada momento.

El handoff y la recuperación de cambios sin commit están definidos en
`docs/coordination/PROTOCOL.md`.

## Stack

Astro 7 · TypeScript estricto · Tailwind v4 · salida estática para Cloudflare Pages.

Sin base de datos, sin auth, sin CMS, sin servidor. Componentes `.astro` por
defecto; islas de JavaScript nativo sólo cuando aporten valor real.

**No hay React y no debe haberlo** mientras no exista un componente que lo
justifique. No cambies de framework para aprovechar una skill.

## Comandos

```bash
npm run dev
```

```bash
npm run verify
```

`verify` = lint + typecheck + tests unitarios + build. Es la puerta de salida.

```bash
npx playwright test
```

```bash
node scripts/shots.mjs
```

Las capturas quedan en `.shots/`. **Miralas**, no alcanza con que el script
termine sin error.

## Reglas que no se negocian

### Configuración centralizada

Precios, WhatsApp, mail, dominio, IDs de medición y datos legales viven **sólo**
en `src/config/site.ts`. Hay tests unitarios que fallan si los escribís en un
componente. Si falta un dato: agregalo a `PENDIENTES` y usá un placeholder
evidente.

### Honestidad

Nunca inventes clientes, testimonios, métricas, años de experiencia, premios,
certificaciones ni logos. Un test recorre la home buscando esas afirmaciones.

Todo ejemplo del portfolio lleva **"Proyecto conceptual"** visible: en la
tarjeta, en la barra superior de la demo y en el pie.

Prohibido el relleno de agencia: "llevamos tu negocio al próximo nivel",
"soluciones digitales innovadoras", "transformamos ideas en experiencias",
"resultados garantizados", "somos apasionados por el diseño".

### Diseño

- Tokens en el `@theme` de `src/styles/global.css`, nunca en el componente.
- **Medí el contraste antes de usar un color nuevo.** El acento es
  `vermilion-600` (5.67:1); el 500 da 4.08:1 y no sirve para texto normal.
- Un solo gradiente en todo el sitio: la iluminación del hero.
- Los radios están escalonados a propósito.

### Movimiento

- Sólo `opacity` y `transform`.
- `prefers-reduced-motion` desactiva todo y deja el contenido completo.
- El contenido nunca depende de una animación para existir: la clase `.js` se
  agrega en `<head>` antes del primer paint.

### Los cuatro mundos

`/demos/barberia`, `/demos/cafeteria`, `/demos/escritor`, `/demos/empresa`.

Prueban que podemos diseñar para mundos distintos. **La diferencia estructural
entre ellos es el producto**: tipografía, densidad, radios, composición y ritmo,
no sólo el color. Antes de tocar uno, mirá la tabla de `docs/DESIGN_SYSTEM.md` §6.

## Trampas registradas

**`scroll-behavior: smooth` rompe los scripts de scroll.** Cada `window.scrollTo`
arranca una animación que la siguiente interrumpe, así que la página nunca llega
al fondo. Usá siempre `window.scrollTo({ top, behavior: 'instant' })`.

**Las capturas `fullPage` no scrollean.** Los reveals usan
`IntersectionObserver`, así que sin la pasada de scroll todo lo que está bajo el
fold sale en blanco. Los scripts de `scripts/` ya la hacen.

**`astro preview` se demoniza en Astro 7.** Playwright lo da por muerto. Por eso
los tests usan `scripts/serve-dist.mjs`, que se queda en primer plano.

**Los estilos de Astro se cachean.** Si cambiás un `<style>` y ves el diseño
viejo, borrá `node_modules/.vite` y `.astro`, y reiniciá el dev server.

**`'X' in window` estrecha `window` a `never` en la rama else.** Usá
`typeof X !== 'undefined'`.

**Un `color` puesto en `h1..h4` no se vence heredando.** `global.css` los
pinta directamente dentro de `@layer base`. Una sección que declara
`color: hueso` NO alcanza a su propio título: se repinta con el del tema y
queda tinta sobre tinta, invisible. No es especificidad y no se arregla con
`!important`. Cada clase de título nueva va a la lista de `src/styles/brio.css`
—que vive fuera de toda capa, y el CSS sin capa gana a todas las capas—. Hay un
guardián en `home.spec.ts` que recorre los títulos de la home y nombra el que
falta.

**El isotipo de la marca se llena si alguien "ordena" el path.** La B es un
solo `<path>` con cuatro subcaminos: dos cuerpos y dos contraformas. Los
cuerpos giran en un sentido y los triángulos en el contrario, y eso —vía
`fill-rule: nonzero`— es lo único que hace los huecos. Invertir un subcamino
o pasar a `evenodd` no rompe el código: rompe el DIBUJO, y lo puede hacer un
optimizador de SVG sin avisar. `marca.spec.ts` lo dibuja en un canvas y
pregunta si un punto que debe estar hueco está relleno.

**El `href` de WhatsApp lo pisa el script.** Cada enlace trae el saludo dos
veces: en el `href` renderizado y en `data-wa-text`. `whatsapp.ts` reescribe el
`href` desde el atributo al cargar, así que si las dos copias se separan **no
se nota**: la página se ve bien y sólo lo sufre quien no tenga JavaScript. Cada
componente define una constante por mensaje y las dos salen de ella. Si
agregás un enlace, hacé lo mismo; no escribas el texto dos veces.

**Un salto de línea se come el espacio, pero sólo a veces.** En `.astro`, el
blanco que separa texto de una expresión o de otra etiqueta se descarta
**cuando contiene un salto de línea**, igual que en JSX. Si el renglón entra
entero, el espacio queda; si Prettier lo parte, desaparece. O sea que el
defecto lo introduce el formateador, no quien escribe, y aparece y desaparece
según el largo de la frase.

Ya pasó dos veces, y las dos se vieron publicadas: en `/gracias` el párrafo
terminaba en `con una propuesta.` seguido de la expresión del horario y salía
`propuesta.Respondemos`; en `/privacidad` quedaban `utm_source,utm_medium`
pegados mientras las otras comas de la misma oración sí tenían su espacio.

Se arregla cerrando el renglón con un espacio explícito —la expresión que
contiene un único espacio, el idiom de JSX que Prettier respeta—. No lo
busques con `rg`: en la fuente se ve bien. Mirá la página.

**Lo compartido asume cosas del hero.** Una sección que abre una página lleva
**tres marcas**, y las tres fallan EN SILENCIO:

- `.hero`, `.portada` o `[data-brio-tinta]` — `nav.ts` pregunta por ellas para
  el tono de la barra. Sin ninguna, la barra arranca "sobre-papel" y queda a
  1.1:1 sobre un fondo oscuro.
- `[data-hero-end]` — `whatsapp.ts` la busca para saber desde dónde mostrar el
  globo. Sin ella, el globo aparece desde el scroll 0.
- `data-brio-tinta` — es además lo que pide el chrome de "tinta y brasa" en
  `brio.css`: barra, pie y globo. Sin ella el pie sale crema debajo de una
  página de tinta y el CTA de la barra vuelve a 1.1:1. Antes la condición era
  `:has(.portada)`, o sea preguntar por un COMPONENTE para averiguar una
  PALETA; dejó de alcanzar cuando `/gracias` entró a la misma dirección sin
  tener portada. **No la reemplaces por `body.tema-fijo`**: las cuatro demos
  también son de paleta propia y `DemoLayout` trae su propio `<footer>`, que
  esas reglas repintarían.

**Indexar un array es `T | undefined`.** Con `noUncheckedIndexedAccess`,
`cadena.split(',')[0].trim()` no compila: `astro check` lo frena con
`ts(2532)`. Resolvelo con `?.` y un `??` que deje el comportamiento definido,
nunca con `!`. El build de Astro **no** typechequea, así que esto pasa el
`build` y rompe el `verify`.

## Engram

Memoria persistente por MCP. Proyecto canónico: **`landing-proyecto`**.

- Al empezar: `mem_current_project`, después `mem_context`
- Durante: `mem_save` para decisiones, causas raíz y restricciones
- Antes de cerrar: `mem_session_summary`
- **Nunca** guardes secretos, tokens, credenciales ni datos personales
- `docs/PROJECT_STATE.md` es el handoff visible en el repo; Engram guarda el porqué

Estado y pendientes en `docs/ENGRAM.md`.

## Al terminar

1. Actualizá `docs/PROJECT_STATE.md` con la próxima acción **exacta**
2. Guardá decisiones en Engram
3. Corré `npm run verify`

Si te queda poco margen: no arranques algo grande, dejá el proyecto compilando y
escribí qué sigue.
