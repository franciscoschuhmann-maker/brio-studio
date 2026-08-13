# Sistema de diseño

Fuente de verdad del lenguaje visual. Si esto y el código no coinciden, gana este
documento y se corrige el código. Los tokens viven en
[`src/styles/global.css`](../src/styles/global.css) dentro del bloque `@theme`.

---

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
posición. El switcher y el formulario son planos.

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

### Cómo se presentan las demos

El hero usa cuatro recortes compactos, construidos específicamente para la
retícula 2×2. Cada uno conserva el recurso reconocible de su mundo —franjas,
carta, capitular o ficha técnica— sin comprimir una página completa. La retícula
mantiene `aspect-ratio` estable y el hero mide entre 900 y 1.100 px en los anchos
de escritorio verificados.

El switcher del portfolio sí usa las maquetas completas: se maquetan a un
**lienzo fijo** (1280×800 escritorio, 390×780 celular) y
`src/scripts/switcher.ts` las escala con `transform: scale()` para que entren en
el marco.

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
