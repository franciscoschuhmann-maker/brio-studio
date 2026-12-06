# BRIO V2 — Storyboard vertical

> Acompaña a `BRIO_V2_DIRECCION.md`. Ocho escenas, de arriba abajo.
> Cada una define composición, proporciones, superficie, movimiento, relación
> entre elementos y transición hacia la siguiente.

Convenciones del documento: `svh` es altura de viewport pequeña (sin salto en
móvil). «Luz» es siempre la misma: rasante, arriba a la izquierda. «Cobre» es
siempre un canto de corte, nunca un adorno.

---

## 01 · PORTADA — _cerrada_

**Altura** `100svh` exactos, ni un píxel más. Nada de la escena 02 asoma.
**Ancho** contenido, con el visor rompiendo hacia el margen derecho.
**Superficie** papel claro con gradiente de luz rasante. Es el único gradiente
del sitio, como ya manda el sistema.

### Composición

Dos masas en tensión, no una grilla de dos columnas.

```
margen            41%                        59%
  │   ┌─────────────────────┐   ╭────────────────────────╮
  │   │ ─── DISEÑO Y DES... │   │                        │
  ├───┤                     │   │                        │
  │   │ Tu trabajo ya es    │   │      M O R A           │
  │   │ bueno.              │   │      vivo              │
  │   │ Que tu web lo       ├───┤                        │  1,5° fuera de eje
  │   │ demuestre.          │   │                        │
  │   │                     │   │                        │
  │   │ Cuatro sitios       │   ╰────────────────────────╯
  │   │ terminados.         │        ╲╲ sombra proyectada
  │   │                     │
  │   │ [Quiero el mío]     │
  │   └─────────────────────┘
  │ ⌐ Mora Café — conceptual                      seguir ↓
```

El enunciado pesa por tamaño; el visor pesa por color y materia. Ninguno de los
dos está centrado en su mitad: el texto se apoya en el margen izquierdo, el
visor se sale por la derecha. Esa asimetría es lo que hace que la escena se lea
como composición y no como layout.

**Proporciones** visor en 4:5 (retrato) a 59% del ancho. Enunciado en 3 líneas,
escala `clamp` grande. El bloque de texto ocupa menos de la mitad de la altura:
el aire inferior es parte de la composición.

**Relación** el cobre entra desde el margen izquierdo a la altura de la línea de
base del enunciado, pasa **por detrás** del texto, y se corta exactamente donde
empieza el canto del visor. Declara la regla del sitio en el primer segundo: el
cobre separa superficies.

**Movimiento**

- Al cargar: el enunciado **se imprime** por recorte desde su línea de base,
  línea por línea, 90ms de desfase. El visor se levanta 12px y su sombra crece.
- En reposo: el mundo adentro del visor se desplaza solo, muy despacio, en bucle.
  Es lo único que se mueve sin que el usuario haga nada, y es casi imperceptible.
- Al cursor: el contenido del visor se desplaza 3px contra el movimiento. Da
  profundidad sin que nadie note por qué.

**Transición a 02** al empezar a scrollear, el visor **no sube con la página**:
queda anclado y se **encoge** hacia la ranura de la escena 02 mientras la
superficie clara se desliza por encima hacia el oscuro. El objeto sobrevive al
corte de escena. Ése es el pegamento.

---

## 02 · QUÉ HACEMOS — _comprimida_

**Altura** 40vh. Deliberadamente baja, después de una escena de pantalla completa.
**Ancho** a sangre, de canto a canto.
**Superficie** carbón cálido. Primer oscuro del sitio.

### Composición

Una banda horizontal densa. Cero título grande. Cero bajada. **Es la única
escena sin encabezado**, y por eso se lee distinto.

```
┌───────────────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓ ranura del visor, 100% ancho × 120px ▓▓▓▓▓▓▓▓▓▓▓▓ │
├───────────────────────────────────────────────────────────────┤
│  Mensaje · Diseño · Desarrollo · Celular · Publicación ·      │
│  Hosting · Precio cerrado antes de empezar                    │
└───────────────────────────────────────────────────────────────┘
```

El visor, que venía siendo retrato, acá es una **ranura apaisada de 120px**. El
mismo objeto, otra forma. Adentro no se ve un sitio completo: se ve un **fragmento
a gran escala** de Filo —un detalle tipográfico, un borde, un color— que al pasar
**inunda la banda con la paleta de Filo**.

**Proporciones** ranura 100% × 120px. Texto en una sola línea corrida en
escritorio, en sans, tamaño medio, muy espaciado. Nada más.

**Movimiento** scroll-linked: la posición del fragmento dentro de la ranura
depende del scroll. Vas scrolleando y el detalle de Filo se corre lateralmente.
Es el primer indicio de que los proyectos no están encerrados en una sección.

**Transición a 03** la banda **se abre verticalmente** como un telón: la ranura
crece hasta ocupar la pantalla completa y ya estás adentro del primer mundo. No
hay corte; hay apertura.

---

## 03 · LOS CUATRO MUNDOS — _monumental_

**Altura** 4 × 100vh. El corazón de la página.
**Ancho** a sangre.
**Superficie** **cambia con cada mundo**: cada uno impone su temperatura al fondo,
a la sombra y a la tinta de acento.

### Composición por mundo

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│      ╭───────────────────────────────────────╮              │
│      │                                       │              │
│      │        el sitio real, grande          │   NODAL      │
│      │        a escala legible               │   Ingeniería │
│      │                                       │              │
│      │                                       │   Qué        │
│      ╰───────────────────────────────────────╯   resuelve   │
│        ╲╲ sombra                                            │
│                                      [ Entrar a Nodal → ]   │
│      ⌐ proyecto conceptual                       01 / 04    │
└─────────────────────────────────────────────────────────────┘
```

La ficha **no está al costado en una columna fija**: se recoloca por mundo. En
Nodal va a la derecha; en Filo, abajo a la izquierda; en Mora, superpuesta sobre
el visor; en Elena, al margen como nota editorial. Cuatro mundos, cuatro
composiciones. Es el argumento de la sección hecho forma.

**Proporciones** el visor ocupa entre 68% y 82% del ancho según el mundo, nunca el
mismo valor dos veces seguidas. Altura siempre 100vh.

**Movimiento** acá vive **la pasada**: el canto de cobre barre la apertura de
izquierda a derecha, y detrás viene el mundo siguiente con su propia luz. El
fondo de la página migra de temperatura durante la pasada, no después.

**Relación** el contador `01/04 → 04/04` es el cobre doblado: el mismo trazo que
entró en la portada acá es un indicador de posición.

**Transición a 04** después del cuarto mundo, **todo se apaga**. La pasada final
no trae un quinto mundo: trae papel vacío. El silencio después del ruido.

---

## 04 · QUIÉN ESTÁ DETRÁS — _íntima_

**Altura** alta y mayormente vacía.
**Ancho** angosto, **corrido a la derecha**. Única escena del sitio con esa
alineación.
**Superficie** el papel más claro de toda la página. Después de cuatro mundos
saturados, blanco cálido.

### Composición

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                                      ┌────────────────────┐ │
│                                      │ Te responde la     │ │
│                                      │ misma persona que  │ │
│                                      │ va a diseñar tu    │ │
│   ⌐ sin equipo comercial             │ sitio.             │ │
│     en el medio                      │                    │ │
│                                      │ Soy Francisco      │ │
│                                      │ Schuhmann. Hago... │ │
│                                      │                    │ │
│                                      │ ╱ Francisco        │ │
│                                      └────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Cero imágenes. Cero visor. Cero proyectos.** Es la escena que hace contraste
con todo lo demás, y funciona por sustracción.

**Proporciones** columna de texto a 38% del ancho, pegada a la derecha. El 62%
restante es aire con una sola nota al margen izquierdo. Relación de vacío a
contenido invertida respecto de toda la página.

**La capa humana** las notas al margen son **itálica serif**, no manuscrita. Se
leen como anotaciones de un diseñador sobre una prueba, no como una fuente
"hecha a mano". La firma al pie es el único gesto gráfico personal.

**Movimiento** casi nada. El texto se imprime por recorte al entrar y después
queda quieto. **La quietud es el efecto.**

**Transición a 05** el cobre reaparece desde el margen izquierdo —donde estaba la
nota— y **se dobla 90°** hacia abajo, convirtiéndose en el riel de la escena
siguiente.

---

## 05 · PROCESO — _lateral_

**Altura** banda media.
**Ancho** contenido ancho, con **recorrido horizontal** interno.
**Superficie** cacao profundo. El oscuro más cálido del sitio.

### Composición

El proceso no se cuenta: **se muestra**. Tres visores chicos en fila, con el
**mismo proyecto real (Nodal) en tres estados**.

```
  cobre ─────────────────────────────────────────────────────▶
          │                 │                 │
       ╭──┴───╮          ╭──┴───╮          ╭──┴───╮
       │ ░░░░ │          │ ▒▒▒▒ │          │ ████ │
       │ ░░░░ │   ───▶   │ ▒▒▒▒ │   ───▶   │ ████ │
       ╰──────╯          ╰──────╯          ╰──────╯
      01                02                03
      Nos contás        Definimos         Diseñamos
      tu idea           la propuesta      y publicamos

      estructura        diseño            publicado
```

Tres estados del mismo sitio: estructura, diseño aplicado, publicado. Quien mira
entiende el proceso **viéndolo pasar**, no leyendo tres párrafos.

**Proporciones** tres visores iguales, 1:1, colgados del riel de cobre. El riel
es la línea que viene doblada de la escena 04.

**Movimiento** scroll-linked horizontal: al avanzar verticalmente, los tres
visores se desplazan lateralmente sobre el riel y **cada uno completa su estado**
al llegar al centro. El avance del scroll es literalmente el avance del proyecto.

**Transición a 06** el tercer visor —el publicado— **sigue creciendo** y se
convierte en la hoja de precios. El proyecto terminado se vuelve la propuesta.

---

## 06 · PRECIOS — _la hoja_

**Altura** media.
**Ancho** contenido, formato **apaisado**.
**Superficie** papel cálido, el mismo tono que la portada. Cierra el círculo
material.

### Composición

Un **pliego impreso apoyado sobre la superficie**, con marcas de corte en las
cuatro esquinas. No dos tarjetas simétricas.

```
       ⌐                                                   ⌐
         ┌─────────────────────────────────────────────┐
         │  DOS SOLUCIONES, UN MISMO PRECIO            │
         │ ─────────────────────────────────────────── │
         │                                             │
         │  Empresas y negocios          $ 200.000     │
         │  ─────────────────────────────────────────  │
         │  Personas y marcas            $ 200.000     │
         │                                             │
         │  Diseño y desarrollo · Adaptada a celular   │
         │  · Publicada y con hosting                  │
         │                                             │
         │  [ Quiero el mío ]                          │
         └─────────────────────────────────────────────┘
       ⌐                                                   ⌐
```

Los dos públicos conviven en **una sola hoja**, con el precio alineado a la
derecha en escala grande. El mismo número dos veces no es un problema: **es el
mensaje**. Un precio, dos caminos.

**Proporciones** hoja al 76% del ancho, centrada, apoyada 0,8° fuera de eje con
sombra. Los importes en la escala tipográfica más grande después del enunciado
de la portada.

**Relación** debajo, asomando por el canto inferior de la hoja, se ve un
**recorte de Elena**: el último proyecto, todavía presente. Recordatorio
silencioso de qué estás comprando.

**Movimiento** la hoja entra levantándose; el precio se imprime último, con 200ms
de retraso respecto del resto. Ese retraso es el que hace que el número se lea.

**Transición a 07** la hoja **se corta por sus propias marcas** y lo que queda es
el papel desnudo de la escena siguiente.

---

## 07 · PREGUNTAS — _tipográfica_

**Altura** angosta.
**Ancho** pegado al **margen izquierdo extremo**, con el derecho vacío.
**Superficie** claro plano. Sin gradiente, sin textura, sin sombra.

### Composición

No es un acordeón adentro de una caja. Es una **lista editorial**.

```
┌─────────────────────────────────────────────────────────────┐
│ ¿Cuánto cuesta?                                             │
│ ─────────────────────────────────────                       │
│ ¿Cuánto demora?                                             │
│ ─────────────────────────────────────                       │
│ ¿Qué tengo que aportar?                                     │
│ ─────────────────────────────────────                       │
│ ¿Qué pasa después de publicar?                              │
│ ─────────────────────────────────────                       │
│                                                             │
│ ⌐ ¿Te queda otra? Escribime.                                │
└─────────────────────────────────────────────────────────────┘
```

Las preguntas en serif grande; al abrir, la respuesta aparece en sans chica
**debajo de la regla**, empujando la lista hacia abajo. La regla que separa cada
pregunta **es el cobre**, en su estado más austero.

**Proporciones** columna al 52% del ancho, pegada a la izquierda. El vacío de la
derecha es intencional y es lo que hace que la escena respire después de la hoja.

**Movimiento** sólo la apertura: la respuesta se imprime por recorte desde la
regla. Nada más. Es la escena más quieta junto con la 04.

**Transición a 08** el fondo claro **se hunde** hacia el oscuro final mientras la
última regla de cobre se extiende de canto a canto.

---

## 08 · CONTACTO — _el clímax_

**Altura** monumental, de cierre.
**Ancho** a sangre.
**Superficie** oscuro profundo que **vira a cobre** hacia el pie.

### Composición

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│      ╭───────────────────────────────────────╮              │
│      │                                       │              │
│      │                                       │   Acá va     │
│      │             ( vacío )                 │   el tuyo.   │
│      │                                       │              │
│      │                                       │   [WhatsApp] │
│      ╰───────────────────────────────────────╯   [Mail]     │
│        ╲╲ la misma sombra de siempre                        │
│                                                             │
│      ─────────── formulario, corto ───────────              │
│                                                             │
│                      ╭───╮                                  │
│                      │ B │  el cobre cierra la marca        │
│                      ╰───╯                                  │
└─────────────────────────────────────────────────────────────┘
```

**El visor vuelve, vacío.** Misma forma que en la portada, misma luz, misma
sombra, mismo ángulo. Adentro no hay nada.

Al lado, tres palabras: **_Acá va el tuyo._**

Es el único momento de la página donde el producto es una ausencia, y es
exactamente por eso que funciona. Durante ocho capítulos ese marco estuvo lleno
de trabajo terminado. Verlo vacío, con tu nombre implícito adentro, es el cierre
del arco comercial.

**Proporciones** el visor vacío con las proporciones **exactas** de la portada.
La simetría tiene que ser literal o el gesto no se lee.

**Movimiento** el visor vacío respira: su sombra crece y se achica muy despacio,
en bucle. Es lo único vivo de la escena, y sugiere espera.

**El cierre** la línea de cobre que entró en el primer viewport, después de haber
sido canto, pasada, riel, marca de corte y regla, **se dobla por última vez y
dibuja la B** del isotipo. La obra se cierra sobre sí misma.

**Datos reales** WhatsApp `5491158707302`, mail `briostudiocontacto@gmail.com`,
los dos desde `site.ts`. Formulario corto, con el endpoint actual intacto.

---

## Silueta final, en miniatura

Reducida la página a 260px de ancho, se tiene que leer así:

```
┌──────────┐  01  cerrada, clara, dos masas
│▓▓▓▓▓▓▓▓▓▓│  02  comprimida, oscura, a sangre
│          │
│██████████│
│██████████│  03  MONUMENTAL, cuatro mundos,
│██████████│      cada uno de otro color
│██████████│
│          │  04  íntima, vacía, texto a la derecha
│  ▪ ▪ ▪   │  05  lateral, oscura, tres objetos
│ ┌──────┐ │  06  la hoja, centrada, apaisada
│ └──────┘ │
│═         │  07  angosta, tipográfica, al margen
│██████████│  08  MONUMENTAL de cierre
└──────────┘
```

Ocho capítulos distintos sin leer una palabra. Ése es el criterio.
