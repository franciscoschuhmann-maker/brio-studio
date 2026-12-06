# Sistema de diseño

Fuente de verdad del lenguaje visual. Si esto y el código no coinciden, gana este
documento y se corrige el código. Los tokens viven en
[`src/styles/global.css`](../src/styles/global.css) dentro del bloque `@theme`.

---

## v6 · "Tinta y brasa" (2026-12) — VIGENTE

La dirección que está publicada. Reemplaza a la v5 en **todo** el sitio: home,
las cuatro demos, `/gracias`, `/privacidad`, `/terminos` y la 404.

El vocabulario completo vive en el código y no se copia acá, porque copiarlo
es lo que hizo que este documento quedara diciendo que la v5 era la vigente
durante un rediseño entero:

- **Tokens:** el bloque `@theme` de [`global.css`](../src/styles/global.css),
  sección «Tinta y brasa». Trae la tabla de contrastes medidos.
- **Piezas compartidas:** [`brio.css`](../src/styles/brio.css) — botones,
  secciones, encabezados de capítulo y el chrome de la dirección.

### Lo que hay que saber antes de tocar algo

**Dos superficies y nada en el medio.** `tinta-950` `#0a0a0c` y `hueso-50`
`#f3f0ea`. Los capítulos alternan entre las dos; no hay una tercera.

**El acento tiene dos tonos y la superficie decide cuál.** `brasa-500`
`#fd4614` —que es el naranja de la marca, no un color elegido— va sobre tinta;
`brasa-600` `#b5390a` va sobre papel. **No son intercambiables:** el 500 sobre
papel da 2.78:1 y no llega ni al 3:1 que WCAG 1.4.11 pide para un control. Ya
se eligió mal dos veces. Para enlaces dentro de texto corrido sobre tinta va
`brasa-400`, que da 8.47:1.

**La pareja Geist, y la mono no es decorativa.** `Geist Variable` para todo y
`Geist Mono Variable` para lo que es un DATO: antetítulos numerados, dominios,
fechas, el número de sección de las legales.

**Ya no hay tema claro/oscuro.** Todas las páginas declaran `temaFijo` y
ninguna monta el interruptor. El sistema sigue entero en `global.css` por si
alguna vez vuelve, pero hoy es código muerto; `tema.spec.ts` explica página
por página por qué se fue cayendo. Una página nueva nace con paleta fija.

**Una sección que abre una página lleva tres marcas.** `data-brio-tinta`,
`data-hero-end` y, para `nav.ts`, ser un `<section>`. Las tres fallan en
silencio. Está en la lista de trampas de [`CLAUDE.md`](../CLAUDE.md).

---

## v5 · "Estratos" (2026-08-20) — reemplazada por la v6

Híbrido de las direcciones B · Terracota y C · Colofón: la riqueza cálida de B
con la saturación moderada, y la composición de galería de C.

### Los estratos son el sistema

Cada tema tiene **cuatro superficies** y el reparto es espejo del otro. No hay
una tercera paleta: hay una rampa cálida por tema y las dos se recorren igual.

| Rol       | Claro            | Oscuro                      |
| --------- | ---------------- | --------------------------- |
| `raised`  | marfil `#fdfaf4` | terracota oscura `#33261c`  |
| `default` | hueso `#f7f2e8`  | carbón amarronado `#251d16` |
| `sunken`  | crema `#f0e8d9`  | espresso `#1b1512`          |
| `deep`    | arena `#e4d9c3`  | negro amarronado `#100c09`  |

El croma sube con cada escalón —9 / 15 / 23 / 33 en claro, 7 / 9 / 15 / 23 en
oscuro— y ésa es la diferencia con la v4, que tenía la misma rampa apenas
templada (6 / 8 / 14 / 17) y **dos tokens escritos con el mismo valor**.

**Regla:** dos capítulos vecinos nunca comparten superficie. Hay una prueba de
composición que lo mide.

### El hero y el pie abren y cierran en `deep`

En los dos temas. La página empieza y termina en la nota más grave y en el medio
aclara: es el mismo arco con la luz invertida. El hero **ya no** es carbón fijo.

### El cobre

Corrido hacia el amarillo a propósito: la terracota de Mora vive en **17°** de
tono y el cobre del estudio en **28–33°**. Si se acercan, las dos piezas compiten
en la misma página.

| Token            | Valor     | Dónde                                     |
| ---------------- | --------- | ----------------------------------------- |
| `cobre-400`      | `#d9a463` | tinta sobre oscuro — 8.12 sobre base      |
| `cobre-600`      | `#8a5526` | tinta sobre papel — 5.52 sobre hueso      |
| `cobre-700`      | `#6e411a` | tinta sobre arena — 6.17 (el 600 da 4.40) |
| `cobre-campo`    | `#8f5a24` | el CTA lleno en tema claro                |
| `cta` / `on-cta` | par       | el botón cambia de **peso** con el tema   |

El par `cta` existe porque un cobre claro sobre arena mide **1.35** contra el
fondo, muy debajo del 3.0 que pide WCAG 1.4.11 para el límite de un componente.

### Tipografía

- **Instrument Serif** — titulares, cifras del colofón, numeración de capítulos.
- **Instrument Sans** — cuerpo, interfaz y **etiquetas** (`--font-etiqueta`).
- **JetBrains Mono** — sólo donde hay un DATO: la URL del cromo del navegador y
  el código de error del 404. En ningún otro lado.

Se fue **Space Grotesk**: es la versión proporcional de Space Mono y arrastraba
ese origen geométrico. La línea superior y las etiquetas de cifras estaban en
monoespaciada, y ésa era la señal más fuerte de "consola" que tenía la página.

### El hero — "Apertura"

Ocupa **100dvh** y no comparte el primer pantallazo con nada. Tres bandas:
cabecera, bloque de texto centrado, colofón apoyado en un filete.

**La franja `4 / 3 / 1` se eliminó.** El problema no era el estilo: las tres
cifras no son paralelas —un inventario, un proceso y una estructura— y tres
columnas iguales prometen una simetría que el contenido no tiene. Además tres
dígitos grandes en fila es la figura exacta de un panel de métricas.

La información pasó a **prosa**: una frase en la itálica del titular, con los
tres números en palabras y en cobre. Se siguen espigando; ya no fingen ser tabla.

### Los arcos

Cinco círculos concéntricos que entran por abajo a la derecha y salen de cuadro
por dos lados. Deriva de **46 s** (3.5° de giro, 2 % de desplazamiento) más
respiración de opacidad de **19 s**: los dos ciclos son primos, así que la
combinación no se repite a ojo.

Sólo `transform` y `opacity`. `prefers-reduced-motion` los deja quietos.

En teléfono se corren a la banda entre las acciones y el colofón: el aire que en
escritorio es composición, en una columna angosta se leía como un hueco.

### El isotipo — la B

Reemplaza al marco `[ ]`, que a 20px se empastaba en una mancha. También se
descartó un arco concéntrico: a tamaño de favicon colapsa en una bolita.

La B tiene **contraste de trazo** —asta 2.5, panzas 1.5—, que es la proporción
de una serif de alto contraste y lo que la separa de una B geométrica de
monolínea. Panza superior más chica que la inferior. El asta termina **a tope** y
las panzas redondeadas: con las tres redondas, el remate del asta y el arranque
de la panza arman un nudo visible.

Microefecto: las tres partes entran escalonadas cada 90 ms; el hover calienta el
cobre un paso y agranda un 6 %.

### Cada capítulo tiene su figura

La identidad común la dan paleta, tipografía, cobre, filetes y ritmo. **Lo que
cambia entre capítulos es la composición.** Regla de validación: en una
miniatura de la home entera hay que poder marcar dónde empieza y termina cada
capítulo sin leer los títulos.

| Capítulo          | Figura         | Recurso que la produce                                                |
| ----------------- | -------------- | --------------------------------------------------------------------- |
| Hero              | Apertura       | 100dvh, titular a 88px, arcos que sangran, colofón en prosa           |
| Quién está detrás | Página anotada | Marginalia a la izquierda + cuerpo en **serif** + firma               |
| Proyectos         | Galería        | Capítulo de papel, escenario con cromo de navegador y riel            |
| Cómo trabajamos   | Índice         | Tres **filas** de ancho completo, número a 56px colgado               |
| Reseñas           | Voces          | Citas grandes en itálica, corrimiento alternado, sin tarjetas         |
| Precios           | Pliego         | Dos columnas, **filete vertical**, precio a 56px, superficie `raised` |
| Empecemos         | Cierre         | Capítulo invertido, banda de cobre, formulario                        |
| Pie               | Colofón        | Estrato más hondo, rótulos en versalitas de cobre                     |

Tres reglas que salieron de este pase:

- **Dos capítulos vecinos nunca comparten superficie.** Los cinco estratos están
  todos en juego; `raised` se reservó para Precios.
- **Ninguna figura se repite.** Antes, Quién está detrás, Preguntas y Contacto
  eran las tres "bloque a un lado, contenido al otro".
- **Ni una tarjeta.** La contención la dan filetes, alineación colgada y escala
  tipográfica.

### Numeración de capítulos

Se **deriva** de [`src/config/capitulos.ts`](../src/config/capitulos.ts), no se
escribe a mano. Reseñas no se renderiza mientras no haya reseñas reales, y con
los números fijos la página publicada mostraba 04 y después 06.

---

## v4 · "Charcoal, marfil y cobre" (2026-08-19) — reemplazada por la v5

---

## v3 · "El marco" (2026-08-15)

Esta sección reemplaza en la práctica a las anteriores: la dirección cambió
entera. Lo de abajo se conserva como historial de por qué se llegó acá.

**La regla que ordena todo el sistema: el estudio NO tiene color propio. El
color es del cliente.**

No es una idea poética, es una restricción medida. Las cuatro demos ya se
quedaron con el mostaza (`#ddb63c`), el vino (`#92293d`), el cobalto (`#1740b0`)
y el hueso. Si Brio se pinta de terracota o de azul deja de ser el marco y pasa
a ser un quinto mundo compitiendo con los otros cuatro.

### Color — dos, sin acento

| Hex       | Nombre        | Rol                                                   |
| --------- | ------------- | ----------------------------------------------------- |
| `#143e2f` | `pino-900`    | Campo del estudio. Verde con croma, no un casi-negro. |
| `#0c231c` | `pino-950`    | Sombra del campo: pie, bordes, estado presionado.     |
| `#efede6` | `cal-100`     | Papel. Gris con caída verde, **no crema**.            |
| `#fbfaf7` | `cal-50`      | Papel elevado: donde vive el trabajo del cliente.     |
| `#171a16` | `text`        | Tinta sobre papel. 14.99:1.                           |
| `#474d45` | `text-muted`  | 7.42:1.                                               |
| `#5a6157` | `text-subtle` | 5.46:1. Es el piso: nunca más claro.                  |

Sobre el campo verde: `#f2f1ea` (11.11), `#bcc4b9` (7.03) y `#b8c0b5` (6.39
sobre el verde plano, **5.00 sobre el verde aclarado por el halo del cierre**,
que es el número que manda).

**No hay color de acento.** Lo tocable se marca por INVERSIÓN: sobre papel es
verde, sobre verde es papel. Esa regla vive en `global.css` **fuera de toda capa
de cascada**, porque `@layer utilities` le gana a `@layer components` sin
importar la especificidad y el primer intento no aplicó.

El verde ocupa **dos bandas**: el hero y el cierre. Nada más. En el medio hay
papel, aire y reglas.

### Tipografía — dos familias, dos tamaños

- **Display:** `Archivo Variable` con el eje `wdth` al **125 %**. Una grotesca
  ancha lee cívica y de cartel; la serif de alto contraste es el ingrediente
  número uno del cliché crema-y-terracota, y en celular se adelgaza justo
  cuando más chica se ve.
- **Texto:** `Instrument Sans`. Humanista, sin el default de dashboard que
  tienen Inter o Plex.
- **Se fueron** la serif del estudio y la monoespaciada. Etiquetas y datos en
  mono son el cliché del "diario técnico".

**La display existe en DOS tamaños y nada en el medio**: enorme para titulares,
versalita de 15px con `0.09em` de tracking para etiquetas. Ese salto es la firma
tipográfica y es lo que hace difícil de imitar un sistema que, de otro modo,
sería "grotesca ancha + sans humanista" como cualquier otro.

### Espaciado

Escala cerrada de siete valores, Fibonacci redondeado: 4 · 8 · 12 · 20 · 32 ·
52 · 84. Sin excepciones. Con dos colores y dos fuentes el espaciado **es** el
diseño, y un padding improvisado se ve enseguida.

El ritmo vertical entre secciones vive **sólo** en `Section.astro`. Declarar
paddings a la vez en una clase de sección y en overrides por elemento es cómo se
terminan pisando los selectores.

### Firma — el visor

Un rectángulo de papel recortado en el campo verde con **markup real** de una
demo adentro, conmutable entre los cuatro mundos. Sin cromo de navegador, sin
perspectiva y sin sombra: no es la maqueta de una página, es la página.

La misma forma se repite tres veces y no más: el hero, las láminas de los casos
y el formulario.

- **Sin `iframe`**: cargaría un documento entero —HTML, CSS y fuentes propias—
  antes de terminar el LCP, y acá el rendimiento es argumento comercial.
- **Lienzo fijo**: 390px en celular y 1280px en escritorio, porque las demos
  deciden su composición con `@container (min-width: 30rem)`. Si el lienzo fuera
  fluido, la demo cambiaría de layout y dejaría de ser la demo. Se achica con
  `transform: scale()`, que calcula `src/scripts/visor.ts`.
- **`aria-hidden` en el lienzo**: a esa escala el texto se pinta en 7px, así que
  funciona como la ilustración de una página, no como contenido legible. El
  enlace al sitio real está al lado. Sin JS, el fallback es la captura estática
  dentro de `<noscript>`.
- **El marco reinicia el color** (`color: var(--color-text)`): vive dentro del
  hero, que es `.surface-inverse`, y sin eso las demos heredaban texto claro y
  pintaban blanco sobre blanco.

### Movimiento — uno solo

El cambio de mundo del visor: corte cruzado de 220ms en `opacity` y `transform`.
Se eliminaron la regla del índice que se trazaba y el resto de los efectos:
repartirlos por toda la página es la señal más clara de diseño automático.

### Numeración

**Sólo donde el orden es información.** Antes las seis secciones abrían con
01…06 "para dar progresión", pero un número ordinal afirma que hay una
secuencia: elegir entre dos paquetes no es un paso, mirar trabajos no es un paso
y leer preguntas tampoco. Decoraba en cuatro de seis.

Queda únicamente en "Cómo trabajamos".

### Qué se evitó, a propósito

Los tres clichés del diseño generado con IA:

1. **Crema + serif de alto contraste + terracota** — el papel es gris verdoso,
   no hay serif y no hay terracota.
2. **Casi negro con un acento** — era donde estaba la v2. El campo es verde con
   hue real, no `#101116`; no existe color de acento; y el campo oscuro ocupa
   dos bandas, no el sitio.
3. **Diario gris con filetes y cero radio** — hay dos colores con croma, saltos
   tipográficos extremos y los radios siguen escalonados.

## 1. Dirección artística

**Nombre:** _Tinta y ladrillo sobre papel._

**La idea:** un taller editorial que construye sitios. Papel cálido como base,
tinta fría para el contraste y bermellón como marca de corrección. La identidad
se apoya en tipografía, reglas, numeración y ritmo: el estudio demuestra criterio
ordenando información real, no decorándola.

**Qué debe transmitir:** humano, preciso, culto, directo y confiable. Cercano a
un estudio boutique con oficio, no a una agencia de stock ni a un producto SaaS.

### Firma visual de la home

- Titulares editoriales en serif y texto operativo en sans humanista.
- Reglas horizontales, índices y columnas antes que tarjetas flotantes.
- Una retícula 2×2 de recortes editoriales de las demos como evidencia en el hero.
- Secciones oscuras reservadas para diagnóstico, alcance y contacto.
- El cuadrado bermellón del wordmark es provisional hasta definir el nombre real.

### Por qué NO fondo oscuro con acento neón

Es el default de toda web de agencia generada con IA. Elegir papel claro con un
acento cálido diferencia de entrada y además sostiene mejor los cuatro mundos del
portfolio: sobre papel, un mundo oscuro (barbería) contrasta de verdad.

### Clichés prohibidos

Fondo oscuro + verde flúor · crema + serif genérica · gradientes por todos lados ·
bento grids sin función · glassmorphism · el mismo radio en todo · tarjetas
flotantes sin jerarquía · números grandes inventados · emojis como iconos ·
mayúsculas de más · brillos permanentes · partículas · todo moviéndose a la vez.

La home no usa gradientes. Si aparece uno en el futuro debe tener una función
informativa concreta y quedar documentado acá.

---

## 2. Color

### Paleta

| Token           | Hex       | Uso                                      |
| --------------- | --------- | ---------------------------------------- |
| `bone-50`       | `#fbfaf7` | Fondo de página                          |
| `bone-100`      | `#f3f0e9` | Superficie hundida, secciones alternadas |
| `bone-200`      | `#e7e2d6` | Bordes                                   |
| `bone-300`      | `#d4ccbb` | Bordes marcados                          |
| `bone-400`      | `#b3a892` | Detalles sobre papel                     |
| `ink-950`       | `#0d0f12` | Superficie inversa, footer               |
| `ink-900`       | `#14171c` | Texto principal                          |
| `ink-600`       | `#414a58` | Texto secundario                         |
| `ink-500`       | `#5d6773` | Texto sutil                              |
| `ink-300`       | `#a9b1bd` | Texto secundario sobre tinta             |
| `vermilion-600` | `#b9331a` | **Acento**: texto, rellenos, foco        |
| `vermilion-500` | `#de4326` | Acento gráfico y superficies grandes     |
| `vermilion-400` | `#f0654a` | Acento sobre superficie oscura           |

### Contraste medido (no estimado)

Verificado con la fórmula WCAG 2.1 sobre los hex reales:

| Combinación                     | Ratio | Veredicto             |
| ------------------------------- | ----- | --------------------- |
| `ink-900` sobre `bone-50`       | 17.21 | AAA                   |
| `ink-600` sobre `bone-50`       | 8.58  | AAA                   |
| `ink-500` sobre `bone-50`       | 5.51  | AA                    |
| `ink-400` sobre `bone-50`       | 3.53  | **sólo texto grande** |
| `vermilion-500` sobre `bone-50` | 4.08  | **sólo texto grande** |
| `vermilion-600` sobre `bone-50` | 5.67  | AA                    |
| `bone-50` sobre `ink-950`       | 18.39 | AAA                   |
| `ink-300` sobre `ink-950`       | 8.87  | AAA                   |
| `vermilion-400` sobre `ink-950` | 6.09  | AA                    |
| `bone-50` sobre `vermilion-600` | 5.67  | AA                    |
| `bone-50` sobre `vermilion-500` | 4.08  | **falla en normal**   |

**Reglas que salen de esa tabla:**

1. `--color-accent` es el **600**, no el 500. El 500 no llega a 4.5:1.
2. Un botón relleno de acento usa `vermilion-600` de fondo. Nunca el 500.
3. `ink-400` sólo para texto ≥ 24px o elementos gráficos.
4. Al agregar un color nuevo, **medir antes de usarlo**. La medición está en el
   historial de la sesión y se puede rehacer con la fórmula de WCAG 2.1.

### Un solo acento

No hay color secundario. Estados de éxito/error se resuelven con el propio
bermellón y con neutros. Agregar un segundo acento requiere justificarlo acá.

---

## 3. Tipografía

Seis familias, todas OFL y **servidas localmente** desde `node_modules`
(paquetes `@fontsource-variable/*`). Cero pedidos a dominios externos.

| Rol                  | Familia             | Cuándo                                      |
| -------------------- | ------------------- | ------------------------------------------- |
| Display del estudio  | Source Serif 4      | h1–h4 de la home y páginas del estudio      |
| Sans del estudio     | IBM Plex Sans       | cuerpo, navegación, botones y formularios   |
| Display de las demos | Bricolage Grotesque | barbería y recursos propios de las demos    |
| Sans de las demos    | Public Sans         | cuerpo de barbería, cafetería y empresa     |
| Editorial de demos   | Newsreader          | **Sólo** los mundos escritor y cafetería    |
| Mono de demos        | JetBrains Mono      | eyebrows, códigos y precios de las maquetas |

Source Serif 4 e IBM Plex Sans forman la voz propia del estudio. Las cuatro
familias anteriores se conservan para que las demos sigan probando mundos
estructuralmente distintos. **Bricolage Grotesque** mantiene su eje de ancho:
`font-stretch: 80%` produce el display condensado de la barbería.

### Escala

Fluida con `clamp()`, definida en `@theme`. Del `--text-xs` al `--text-6xl`.
No inventar tamaños sueltos: si falta un paso, se agrega al `@theme`.

Los títulos del estudio llevan `letter-spacing: -0.03em`, altura de línea corta y
`text-wrap: balance`. Los párrafos llevan `text-wrap: pretty`.

---

## 4. Espaciado, radios y sombras

**Espaciado:** la escala de Tailwind. El ritmo vertical de las secciones lo fija
[`Section.astro`](../src/components/ui/Section.astro) con tres valores (`tight`,
`default`, `loose`). Ninguna sección define su propio padding vertical.

**Radios escalonados a propósito** — no todo tiene el mismo:

| Token         | Valor    | Uso                                    |
| ------------- | -------- | -------------------------------------- |
| `--radius-xs` | 0.25rem  | foco y detalles mínimos                |
| `--radius-sm` | 0.375rem | etiquetas, botones y campos            |
| `--radius-md` | 0.375rem | superficies operativas                 |
| `--radius-lg` | 0.375rem | reservado para compatibilidad de demos |
| `--radius-xl` | 0.375rem | reservado para compatibilidad de demos |

**Sombras:** existen como tokens para las demos, pero la identidad del estudio no
las usa como recurso de jerarquía. Sus marcos se resuelven con contraste, borde y
posición. El portfolio y el formulario son planos.

---

## 5. Movimiento

**Presupuesto:** una composición memorable (el mosaico del hero) y microinteracciones
secundarias. Nada más.

| Token                   | Valor | Uso                           |
| ----------------------- | ----- | ----------------------------- |
| `--duration-instant`    | 90ms  | Feedback de pulsación         |
| `--duration-fast`       | 160ms | Hover, cambios de color       |
| `--duration-base`       | 260ms | Aparición del fondo de la nav |
| `--duration-slow`       | 420ms | Reveals de scroll             |
| `--duration-deliberate` | 620ms | Reservado; sin uso hoy        |

**Easings:** `--ease-out-quart` (general), `--ease-out-expo` (entradas grandes),
`--ease-spring` (reservado).

### Reglas

1. Sólo se anima `opacity` y `transform`. Nada que dispare layout.
2. `prefers-reduced-motion: reduce` desactiva **todo** y deja los reveals en su
   estado final. Verificado en
   [`movimiento-reducido.spec.ts`](../tests/e2e/movimiento-reducido.spec.ts).
3. **El contenido nunca depende de una animación para existir.** La clase `.js`
   se agrega en `<head>` antes del primer paint: sin JS no se oculta nada.
4. Los reveals se desobservan al dispararse. No hay listeners de scroll para eso.

### Gotcha registrado

`scroll-behavior: smooth` en `<html>` pelea con cualquier `window.scrollTo`
programático: cada llamada arranca una animación que la siguiente interrumpe, y
la página nunca llega al destino. Todo script de captura o test que scrollee
**debe** usar `window.scrollTo({ top, behavior: 'instant' })`.

---

## 6. Los cuatro mundos

El portfolio existe para probar una sola afirmación: _"servicio general, diseño
específico"_. Si dos mundos comparten estructura, el argumento se cae.

|                    | Barbería                 | Cafetería               | Escritora            | Empresa          |
| ------------------ | ------------------------ | ----------------------- | -------------------- | ---------------- |
| **Dirección**      | Precisión                | Calidez                 | Editorial            | Claridad         |
| **Radio**          | `0` en todo              | `999px` / `1.5rem`      | `2px`                | `4px` constante  |
| **Display**        | Bricolage 80% mayúsculas | Newsreader itálica      | Newsreader regular   | Public Sans bold |
| **Cuerpo**         | Public Sans              | Public Sans             | **Newsreader**       | Public Sans      |
| **Densidad**       | Alta                     | Baja                    | Media, columna corta | Media            |
| **Composición**    | Asimétrica, diagonal     | Centrada                | Columna + margen     | Retícula 7/5     |
| **Fondo**          | `#121110`                | `#f6efe4`               | `#fcfaf6`            | `#f7f8fa`        |
| **Acento**         | Latón `#c8a344`          | Terracota `#bd6039`     | Borgoña `#7a2233`    | Azul `#1e56e0`   |
| **Recurso propio** | Franjas diagonales       | Guía de puntos de carta | Capitular            | Ficha técnica    |

Un test verifica que los cuatro fondos sean distintos y que la tipografía de cada
h1 sea la que corresponde:
[`switcher.spec.ts`](../tests/e2e/switcher.spec.ts).

### Cómo se presentan las demos

El hero usa cuatro recortes compactos, construidos específicamente para la
retícula 2×2. Cada uno conserva el recurso reconocible de su mundo —franjas,
carta, capitular o ficha técnica— sin comprimir una página completa. La retícula
mantiene `aspect-ratio` estable y el hero mide entre 900 y 1.100 px en los anchos
de escritorio verificados.

El portfolio presenta capturas locales 1440×900 tomadas de las demos completas.
Cada caso muestra nombre, tipo, objetivo y una decisión de diseño; la experiencia
responsive se comprueba entrando a la demo, no comprimiéndola dentro de la home.

---

## 7. Imágenes

**No hay fotografías.** Todo el arte es SVG inline generado por el estudio.

Motivos: no inventamos fotos de clientes que no existen, no dependemos de
dominios externos (la CSP del proyecto no los admite) y el peso queda en cero.

Si en el futuro entran fotos reales: WebP o AVIF, `width`/`height` explícitos,
`loading="lazy"` salvo el LCP, y servidas desde el repo.

---

## 8. Al agregar algo nuevo

1. ¿Existe ya un token? Usalo. Si no, agregalo al `@theme`, no al componente.
2. ¿Es color? Medí el contraste **antes**.
3. ¿Es movimiento? ¿Aporta jerarquía, comprensión o feedback? Si no, no va.
4. ¿Es un radio nuevo? Casi seguro que no hace falta.
5. ¿Toca un mundo del portfolio? Chequeá la tabla de la sección 6: la diferencia
   estructural con los otros tres es el producto.
