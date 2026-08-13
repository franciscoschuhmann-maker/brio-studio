# Sistema de diseño

Fuente de verdad del lenguaje visual. Si esto y el código no coinciden, gana este
documento y se corrige el código. Los tokens viven en
[`src/styles/global.css`](../src/styles/global.css) dentro del bloque `@theme`.

---

## 1. Dirección artística

**Nombre:** _Tinta y Bermellón sobre Hueso._

**La idea:** un estudio editorial-técnico. Papel cálido como base, tinta fría
para el contraste, un único acento cálido y saturado. La restricción es el flex:
un estudio que vende diseño demuestra criterio quitando, no agregando.

**Qué debe transmitir:** premium, moderno, técnico, confiable, ágil, memorable.
Cercano a un estudio boutique, no a una agencia de stock.

### Por qué NO fondo oscuro con acento neón

Es el default de toda web de agencia generada con IA. Elegir papel claro con un
acento cálido diferencia de entrada y además sostiene mejor los cuatro mundos del
portfolio: sobre papel, un mundo oscuro (barbería) contrasta de verdad.

### Clichés prohibidos

Fondo oscuro + verde flúor · crema + serif genérica · gradientes por todos lados ·
bento grids sin función · glassmorphism · el mismo radio en todo · tarjetas
flotantes sin jerarquía · números grandes inventados · emojis como iconos ·
mayúsculas de más · brillos permanentes · partículas · todo moviéndose a la vez.

**Excepción documentada:** hay **un solo** gradiente en todo el sitio, la
iluminación radial del hero ([`Hero.astro`](../src/components/sections/Hero.astro)).
Existe para marcar el punto de entrada de la mirada. No se replica en ningún lado.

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

Cuatro familias, todas OFL y **servidas localmente** desde `node_modules`
(paquetes `@fontsource-variable/*`). Cero pedidos a dominios externos.

| Rol       | Familia             | Cuándo                                     |
| --------- | ------------------- | ------------------------------------------ |
| Display   | Bricolage Grotesque | h1–h4, cifras destacadas                   |
| Cuerpo    | Public Sans         | Todo el texto corrido                      |
| Editorial | Newsreader          | **Sólo** los mundos escritor y cafetería   |
| Mono      | JetBrains Mono      | Eyebrows, códigos, precios en las maquetas |

**Bricolage Grotesque** es variable con eje de ancho: `font-stretch: 80%` es lo
que da el display condensado de la barbería. Ninguna otra fuente del sistema hace
eso, y por eso está.

### Escala

Fluida con `clamp()`, definida en `@theme`. Del `--text-xs` al `--text-6xl`.
No inventar tamaños sueltos: si falta un paso, se agrega al `@theme`.

Los títulos llevan `letter-spacing: -0.022em` y `text-wrap: balance`. Los párrafos
llevan `text-wrap: pretty`.

---

## 4. Espaciado, radios y sombras

**Espaciado:** la escala de Tailwind. El ritmo vertical de las secciones lo fija
[`Section.astro`](../src/components/ui/Section.astro) con tres valores (`tight`,
`default`, `loose`). Ninguna sección define su propio padding vertical.

**Radios escalonados a propósito** — no todo tiene el mismo:

| Token         | Valor    | Uso                          |
| ------------- | -------- | ---------------------------- |
| `--radius-xs` | 0.25rem  | Foco, chips                  |
| `--radius-sm` | 0.375rem | Etiquetas                    |
| `--radius-md` | 0.625rem | Botones, campos              |
| `--radius-lg` | 1rem     | Tarjetas chicas              |
| `--radius-xl` | 1.5rem   | Tarjetas grandes, marco demo |

**Sombras:** derivadas del color tinta (`rgb(13 15 18 / …)`), nunca gris neutro.
Cinco pasos, de `xs` a `xl`. El marco del switcher es el único `xl`.

---

## 5. Movimiento

**Presupuesto:** una interacción memorable (el switcher) y microinteracciones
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

### Cómo se escalan las maquetas del hero

Las previews se maquetan a un **lienzo fijo** (1280×800 escritorio, 390×780
celular) y `src/scripts/switcher.ts` las escala con `transform: scale()` para que
entren en el marco.

Es deliberado: una maqueta "responsive" estirada a 1166px se ve como un
componente vacío, no como un sitio. Escalada se lee como una web real. Además
hace que el conmutador escritorio/celular sea honesto: en celular la maqueta se
vuelve a maquetar a 390px y se ven las decisiones móviles reales, no un
escritorio achicado.

Dentro de cada preview, los estilos base son la versión de 390px y el bloque
`@container (min-width: 30rem)` es la de 1280px.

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
