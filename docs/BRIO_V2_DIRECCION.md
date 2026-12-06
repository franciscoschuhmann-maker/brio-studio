# BRIO V2 — Dirección de arte

> Rama `claude/v2-cuatro-mundos`. Documento previo al código.
> Fuente de verdad del diseño sigue siendo `DESIGN_SYSTEM.md`; esto define
> hacia dónde se lo lleva.

---

## 0. El dato que cambia el riesgo del proyecto

Antes de la dirección, un hallazgo de la auditoría del código.

`src/scripts/visor.ts` empieza así:

> _"El visor del hero: escalado del lienzo y cambio de mundo."_

Y más abajo: _"el marco del visor viejo"_, _"al revés que en el hero de la v4"_.

Existe ya, probado y en producción:

- `PreviewBarberia/Cafeteria/Escritor/Empresa.astro` — **el markup real de cada
  demo**, no una captura y no un iframe.
- Un lienzo de ancho FIJO (390 móvil / 1280 escritorio) achicado con
  `transform: scale()`, para que la demo no cambie de composición al cambiar de
  tamaño el marco. Si el lienzo fuera fluido, los `@container` de adentro
  reacomodarían la demo y dejaría de ser la demo.
- Conmutación de mundo con fichas, paneles y tabs.
- Degradación sin JavaScript: las cuatro fichas llegan visibles del servidor.

**El visor estuvo en el hero en la v4 y la v5 lo sacó.** La v2 lo trae de vuelta,
pero como protagonista y no como adorno.

Consecuencia práctica: el gesto central de esta dirección no hay que inventarlo
ni prototiparlo a ciegas. Hay que **elevarlo**.

---

## 1. La idea rectora, en una frase

> **La home de BRIO es una prueba de imprenta: cuatro mundos terminados puestos
> bajo una misma luz, para que los mires de cerca antes de pedir el tuyo.**

Tres palabras la sostienen:

- **Prueba** — en castellano significa las dos cosas a la vez: el pliego que sale
  de la máquina, y la evidencia. El sitio no argumenta que BRIO sabe; lo prueba.
- **Imprenta** — de ahí sale todo el lenguaje material: papel, luz rasante,
  capas, registro, canto de corte, tinta cobre. Editorial sin ser literal.
- **Bajo una misma luz** — una sola fuente de luz en todo el sitio. Es lo que
  hace que cuatro mundos visualmente opuestos se sientan parte de una obra.

Qué NO es: no es un escritorio de diseñador con objetos fotográficos. Es el
lenguaje de la impresión traducido a lo digital.

---

## 2. Los primeros 10 segundos

Primer viewport, exactamente `100svh`. Cerrado. Nada de la sección siguiente
asoma. (`svh` y no `vh`: en móvil evita el salto cuando el navegador esconde su
barra.)

```
┌──────────────────────────────────────────────────────────┐
│  B  Brio Studio        Mundos  Proceso  Precios      [→] │
│                                                           │
│   ─── DISEÑO Y DESARROLLO WEB                            │
│                                      ╭─────────────────╮ │
│   Tu trabajo ya es bueno.            │                 │ │
│   Que tu web lo demuestre.           │   MORA CAFÉ     │ │
│   ───────────────────────────────────┤   vivo, real,   │ │
│                                      │   desplazándose │ │
│   Cuatro sitios terminados.          │   muy despacio  │ │
│   Mirálos antes de pedir el tuyo.    │                 │ │
│                                      ╰─────────────────╯ │
│   [ Quiero el mío ]  Ver los cuatro      ╲ sombra        │
│                                                           │
│   ⌐ Mora Café — proyecto conceptual.          seguir ↓   │
└──────────────────────────────────────────────────────────┘
```

Qué pasa simultáneamente:

1. **Entiendo qué vende BRIO** — el enunciado serif con la itálica de acento,
   que ya es patrimonio de la marca y se conserva.
2. **Ya estoy viendo evidencia** — adentro del visor hay un sitio terminado,
   real, moviéndose solo muy lentamente. No una captura. No un laptop flotando.
3. **Me dicen la verdad** — la nota al pie aclara que es conceptual, antes de
   que yo pregunte.
4. **Hay una persona** — esa nota está escrita en primera persona, en itálica
   serif, como una anotación al margen de un pliego.

El visor apoya sobre la superficie con **sombra real y consistente** con la luz
rasante superior izquierda, y descansa **1,5° fuera de eje**. No está "torcido":
está apoyado.

El cobre entra desde el margen izquierdo, pasa **por detrás** del enunciado y se
**corta exactamente en el canto del visor**. Primera aparición del elemento de
continuidad.

---

## 3. El gesto visual protagonista: EL VISOR

Una **apertura troquelada** en la página a través de la cual se ve trabajo real.

No es un mockup de dispositivo. Es un hueco en el papel.

Lo que lo hace sistema y no decoración: **es el mismo objeto toda la página**, y
cambia de forma, tamaño, proporción y contenido según el capítulo.

| Capítulo          | Forma del visor               | Qué hay adentro                         |
| ----------------- | ----------------------------- | --------------------------------------- |
| Portada           | grande, retrato, fuera de eje | Mora, vivo                              |
| Qué hacemos       | ranura horizontal baja        | la paleta de Filo inunda la banda       |
| Los cuatro mundos | a sangre, pantalla completa   | cada mundo por turno                    |
| Proceso           | tres visores chicos en fila   | **el mismo proyecto en tres estados**   |
| Precios           | se vuelve el pliego           | la hoja de precios, con marcas de corte |
| Contacto          | **vacío**                     | nada — ahí va el tuyo                   |

Ese último renglón es el cierre emocional de la página, y está explicado en §8.

---

## 4. El efecto memorable: LA PASADA

Nivel 1. Un solo efecto, y es éste.

El visor queda anclado mientras scrolleás. Un **canto de cobre barre la apertura
de izquierda a derecha** —como la pasada de una máquina de imprimir— y cuando
termina, **el mundo de adentro es otro**. Mora salió, entró Filo.

Y lo importante: **la página de afuera toma la temperatura de color del mundo
que entró**. El fondo, la sombra y la tinta de acento se desplazan hacia la
paleta de ese mundo. No cambia la marca; cambia el aire.

Por qué funciona:

- Es **un** gesto, repetido, que se vuelve idioma. No veinticinco efectos.
- Es material, no tecnológico. Nadie piensa "mirá el JavaScript". Piensa "esto
  está impreso".
- Resuelve de un saque el pedido de _"entrar momentáneamente a otro universo
  visual"_.
- Es barato: un `transform` y un `clip-path`. Nada de layout, nada de pintura
  de página completa.

Degradación: sin la pasada, el cambio de mundo es instantáneo. Con
`prefers-reduced-motion`, los cuatro mundos se muestran uno debajo del otro,
completos y navegables. El contenido nunca depende de la animación.

---

## 5. Cómo aparecen los cuatro proyectos

El portfolio **deja de ser una sección**. Los proyectos contaminan la página.

| Momento              | Aparición                                                  |
| -------------------- | ---------------------------------------------------------- |
| 01 Portada           | **Mora** vivo en el visor                                  |
| 02 Qué hacemos       | la ranura toma el color de **Filo** al pasar               |
| 03 Los cuatro mundos | los cuatro, a sangre, uno por viewport, entrables          |
| 04 Quién está detrás | **ninguno** — silencio deliberado                          |
| 05 Proceso           | **Nodal** en tres estados: estructura → diseño → publicado |
| 06 Precios           | el pliego apoyado sobre un recorte de **Elena**            |
| 07 Preguntas         | ninguno — tipografía pura                                  |
| 08 Contacto          | el visor **vacío**                                         |

Aparecen, desaparecen y vuelven. El capítulo 04 no tiene ninguno **a propósito**:
es el silencio que hace que el 03 se escuche.

Regla de honestidad que no se negocia: cada aparición lleva su rótulo de
**proyecto conceptual** visible. Hay un test que lo verifica.

---

## 6. Cómo cambia la silueta

El problema de la V1 es que las siete secciones usan la misma fórmula:
`NN ETIQUETA / regla / título serif / bajada / contenido`. Reducida a miniatura,
la página no tiene silueta.

La V2 contrasta **masa, ancho, fondo, densidad y dirección** capítulo a capítulo:

| #   | Capítulo          | Altura                    | Ancho                             | Fondo                | Densidad          | Dirección             |
| --- | ----------------- | ------------------------- | --------------------------------- | -------------------- | ----------------- | --------------------- |
| 01  | Portada           | `100svh` exacto           | contenido                         | papel, luz rasante   | media, mucho aire | izquierda             |
| 02  | Qué hacemos       | **40vh, comprimido**      | **a sangre**                      | oscuro               | **alta**          | horizontal            |
| 03  | Los cuatro mundos | **4 × 100vh, monumental** | **a sangre**                      | **cambia por mundo** | máxima            | centro                |
| 04  | Quién está detrás | alto y vacío              | **angosto, corrido a la derecha** | papel más claro      | **mínima**        | derecha               |
| 05  | Proceso           | banda media               | contenido ancho                   | cacao profundo       | media             | **recorrido lateral** |
| 06  | Precios           | pliego apaisado           | contenido                         | papel cálido         | media             | centro                |
| 07  | Preguntas         | angosto                   | **margen izquierdo extremo**      | claro                | baja              | izquierda             |
| 08  | Contacto          | monumental de cierre      | a sangre                          | oscuro → cobre       | media             | centro                |

La secuencia de masas queda:

```
cerrado · comprimido · MONUMENTAL×4 · vacío · lateral · hoja · angosto · MONUMENTAL
```

Monumental seguido de íntimo. Comprimido seguido de aire. Visual seguido de
tipográfico puro. En miniatura se tienen que reconocer ocho capítulos distintos
sin leer una palabra. Ése es el criterio de aceptación.

---

## 7. La continuidad: el cobre como canto, no como línea

No una línea vertical decorativa. Un elemento vivo con **una sola regla de
comportamiento**: el cobre siempre es un **borde de corte** — marca dónde
termina una superficie y empieza otra.

De ahí se derivan todos sus estados:

| Estado                                     | Dónde     |
| ------------------------------------------ | --------- |
| entra desde el margen                      | portada   |
| se corta en el canto del visor             | portada   |
| barre y cambia el mundo                    | la pasada |
| sostiene un texto como línea de base       | títulos   |
| recorta una imagen                         | mundos    |
| se dobla y se vuelve el riel del recorrido | proceso   |
| marca de corte de la hoja                  | precios   |
| se cierra formando la **B** del isotipo    | contacto  |

Ese último estado es el que cierra la obra: la línea que te acompañó ocho
capítulos termina dibujando la marca.

Nunca es decorativo. Si en un lugar el cobre no está separando dos superficies,
ahí no va cobre.

---

## 8. Del impacto a la conversión

El arco pedido —curiosidad → deseo → evidencia → confianza → claridad → acción—
mapeado contra las ocho preguntas del visitante:

| #   | Capítulo          | Qué pregunta contesta           | Qué siente                    |
| --- | ----------------- | ------------------------------- | ----------------------------- |
| 01  | Portada           | ¿Qué hacen? ¿Son buenos?        | _qué buena página_            |
| 02  | Qué hacemos       | ¿Qué hacen, concretamente?      | _entiendo el servicio_        |
| 03  | Los cuatro mundos | ¿Son buenos? ¿Serviría para mí? | _ellos hicieron estas webs_   |
| 04  | Quién está detrás | ¿Puedo confiar?                 | _hay alguien, no una fábrica_ |
| 05  | Proceso           | ¿Cómo trabajan?                 | _es simple y ordenado_        |
| 06  | Precios           | ¿Cuánto cuesta? ¿Qué recibo?    | **_¿esto cuesta eso?_**       |
| 07  | Preguntas         | ¿Y si…?                         | _no hay letra chica_          |
| 08  | Contacto          | ¿Cómo empiezo?                  | _les escribo_                 |

**El argumento comercial de la página entera está en el capítulo 06**, y depende
enteramente de los capítulos 01–05. Si alguien llega a los precios habiendo
recorrido cuatro mundos terminados y un proceso demostrado, $200.000 no se lee
como un precio: se lee como una desproporción a favor.

Por eso los precios **no se esconden ni se minimizan**. Se presentan como una
hoja impresa, con el mismo cuidado que todo lo anterior. El contraste entre el
nivel de la experiencia y el número es el argumento.

### El clímax

El capítulo 08 abre con el visor que te acompañó toda la página, **vacío**. La
superficie de trabajo, la luz, la sombra, el canto de cobre: todo igual. Adentro,
nada.

Al lado, una línea: **_"Acá va el tuyo."_**

Y abajo, el camino más corto posible: WhatsApp, mail, formulario. Sin fricción,
sin agresividad comercial, sin cuenta regresiva. La venta ya ocurrió arriba.

---

## 9. Mobile: dirección propia, no desktop apilado

En celular el concepto **mejora**, no empeora: estás mirando mundos con forma de
teléfono, dentro de un teléfono.

| Decisión                                           | Por qué                                           |
| -------------------------------------------------- | ------------------------------------------------- |
| Visor **a sangre, retrato**, de canto a canto      | el lienzo móvil (390) entra a escala casi 1:1     |
| Hero exactamente `100svh`                          | `vh` salta cuando el navegador esconde la barra   |
| Los cuatro mundos: `scroll-snap`, uno por pantalla | el gesto natural del pulgar                       |
| La pasada se vuelve **barrido horizontal**         | sigue la dirección del dedo                       |
| Fuera de eje bajado a **0,5°**                     | a escala chica un ángulo grande se lee como error |
| Las notas al margen bajan **entre bloques**        | no hay margen donde ponerlas                      |
| Cero efectos de cursor                             | no hay cursor                                     |
| **Sólo monta el mundo visible**                    | cuatro demos reales simultáneas no                |
| CTA fijo al pie a partir del capítulo 03           | cuando ya hay deseo, no antes                     |

El ritmo vertical de móvil se recalcula entero: la V1 mide 10.534px en 390,
contra 8.210px en escritorio. Más largo en la pantalla más chica es exactamente
al revés de lo que tiene que ser.

---

## 10. Qué se conserva, se transforma y se elimina

### Se conserva

- La **familia tipográfica** y el contraste serif editorial + itálica de acento.
  _"Que tu web lo demuestre"_ en itálica cobre es patrimonio de marca.
- La **paleta cálida** y los estratos por tema.
- La **voz honesta** del texto. _"No hay equipo comercial que tome el pedido y lo
  pase a otro"_ vende más que cualquier adjetivo.
- Todo el **sistema de honestidad**: rótulo de proyecto conceptual, cero
  testimonios inventados, numeración de capítulos derivada del orden real.
- `src/config/site.ts` como fuente única. Precios **$200.000 / $200.000**.
- El **visor** y los cuatro `Preview*.astro`. Es el activo técnico del proyecto.
- El endpoint del formulario y su validación.

### Se transforma

| Hoy                                     | V2                                          |
| --------------------------------------- | ------------------------------------------- |
| Hero con arcos concéntricos sobre vacío | hero con el visor vivo y luz rasante        |
| Portfolio: destacado + grilla de 4      | capítulo monumental, cuatro mundos a sangre |
| Proceso: tres filas de texto            | un proyecto real en tres estados            |
| Precios: dos cards simétricas           | pliego impreso con marcas de corte          |
| Preguntas: acordeón estándar            | capítulo tipográfico al margen izquierdo    |
| Quién está detrás: dos columnas         | capítulo íntimo, angosto, mucho aire        |

### Se elimina

- **La fórmula repetida** `NN ETIQUETA / regla / título / bajada` como plantilla
  universal. Sobrevive sólo donde gana.
- La **grilla de cuatro tarjetas** del portfolio.
- Los **arcos concéntricos** del hero.
- La **simetría** de las dos tarjetas de precio.
- La **banda cobre de CTA** antes de contacto: interrumpe el arco y repite lo que
  el capítulo 08 va a hacer mejor.
- `Testimonios.astro` del flujo visible. El dato y el hueco quedan para cuando
  haya reseñas reales con permiso; hoy no renderiza nada.

---

## 11. Sistema de movimiento

Jerarquía, no catálogo.

**Nivel 1 — protagonista.** La pasada de cobre que cambia el mundo. Una sola cosa
para recordar.

**Nivel 2 — tres gestos recurrentes que construyen el idioma.**

1. **Luz rasante.** Una sola fuente, arriba a la izquierda, en todo el sitio. Al
   entrar, los elementos se levantan 8–12px y su sombra crece. Parallax de dos
   planos como máximo: superficie y objeto.
2. **El recorte.** Los reveals nunca son un fade-up. Son un `clip-path` que
   avanza desde el canto de cobre: el contenido **se imprime**. El texto entra
   recortado desde su línea de base.
3. **Fuera de eje.** Los objetos descansan entre 0,8° y 2°, y se enderezan a 0°
   al hover o al foco. Mínimo, físico, nunca caricaturesco.

**Nivel 3 — microinteracciones.** Los botones se hunden en la superficie (la
sombra se achica en vez de crecer). Los links se subrayan por recorte. El
contenido del visor sigue al cursor 2–4px. Las fichas se levantan.

**Reglas que no se negocian**

- Sólo `opacity`, `transform` y `clip-path`. Nada que dispare layout.
- `prefers-reduced-motion` apaga todo y deja el contenido completo y navegable.
- Nada de secuestro de scroll. El scroll del usuario es del usuario.
- `scroll-timeline` donde exista, `IntersectionObserver` de respaldo.
- La clase `.js` se agrega en `<head>` antes del primer paint, como ya se hace.
- El contenido jamás depende de una animación para existir.
- Contraste AA medido antes de usar cualquier color nuevo, en los dos temas.

---

## 12. Criterio de aceptación

Cuando esté implementado, la V2 pasa si:

1. La miniatura muestra **ocho capítulos reconocibles sin leer**.
2. En el primer viewport hay **trabajo real visible**, y no asoma la sección
   siguiente.
3. Existe **un** efecto que alguien podría describir de memoria.
4. Los cuatro mundos aparecen **fuera** de su propio capítulo.
5. Ninguna sección repite la composición de otra.
6. Con `prefers-reduced-motion` la página sigue siendo buena, no sólo usable.
7. Móvil **no es** escritorio apilado, y mide menos que hoy.
8. Core Web Vitals, AA en ambos temas, teclado completo, semántica y SEO
   intactos.
9. Cero datos inventados. El test de honestidad sigue pasando.
10. Alguien que entra sin saber nada de BRIO llega a precios **queriendo** el
    servicio.
