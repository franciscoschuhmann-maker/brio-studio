# El logo nuevo

**Aplicado.** Isotipo y logotipo reconstruidos como contornos SVG, en la barra,
el pie, la hoja del menú de celular, el favicon y el apple-touch-icon.

Todo pasa por `src/components/ui/Marca.astro`, que es el único lugar donde vive
la marca. Los iconos son `public/favicon.svg` y `public/apple-touch-icon.png`.

## Por qué contornos y no texto

Es lo que hacen Stripe, Vercel o Linear:

1. **La marca se ve igual siempre.** Con texto, el día que falle la fuente el
   logotipo cambia de forma, que es lo único que una marca no puede hacer.
2. **Mata el CLS que arrastraba la versión anterior.** El comentario de la
   retícula de `Nav.astro` lo decía: la marca combinaba dos familias y hasta
   que cargaban las fuentes se encogía y empujaba la navegación entera. Era el
   100 % del CLS de la home. Un SVG tiene medida desde el primer paint, así
   que el problema desaparece de raíz y no por un ajuste. Hay una prueba que
   compara la caja de la marca antes y después de `document.fonts.ready`.
3. **El kerning queda fijado.**

Lo que se pierde es el nombre como texto seleccionable, y no importa: ya está
en el `<title>` de cada página, en el schema y en el pie. Para lectores de
pantalla está el `<title>` del SVG, que es texto real en el DOM.

## El isotipo: reconstruido, no calcado

El primer intento fue trazado automático del PNG. Salió un camino de 289 puntos
con escalones de 0.43 unidades: las irregularidades del borde de la imagen
terminaban dentro del SVG. Se descartó.

La B es geométrica pura, así que se rehízo con cuatro primitivas: **dos
rectángulos de lado derecho semicircular que se solapan, menos dos triángulos
rectángulos**. El ajuste contra la imagen sirvió para validar, no para dibujar.

```
viewBox="0 0 82.14 100"  ·  fill-rule="nonzero"
M0 0H54.5A24.28 24.28 0 0 1 54.5 48.56H0Z
M0 41.26H52.05A29.34 29.34 0 0 1 52.05 100H0Z
M46.48 17.02L0 44.87L46.48 44.87Z
M45.68 60.47L0 86.6L45.68 86.6Z
```

Se ajustó por optimización en tres pasadas —silueta, huecos, conjunto— porque
el perfil derecho no ve las contraformas, que son huecos interiores y no tocan
la silueta: ajustando todo junto su error queda diluido. **Error final ~3 % del
área, todo en el borde.** A 24, 32 y 48 px es indistinguible del original.

Los radios se fueron solos al máximo en el ajuste, o sea que las panzas **son
semicírculos**, no rectángulos redondeados con tramo recto.

### La trampa, que ya está en CLAUDE.md

El sentido de giro es lo que hace que funcione: los cuerpos en un sentido, los
triángulos en el contrario. Con los cuatro iguales los triángulos se SUMAN y el
error salta del 3 % al 17 %. `marca.spec.ts` dibuja el path en un canvas y
pregunta si un punto que debe estar hueco está relleno — probado en negativo
con las dos formas de romperlo.

## El logotipo: Outfit 700, tracking −45/1000 em

Elegido midiendo, no a ojo. Se probaron trece familias —las seis del proyecto
más siete geométricas— comparando por error de píxel contra el logotipo
original, con el tamaño fijado por altura de mayúscula y el tracking libre.

|                 | coincidencia |
| --------------- | ------------ |
| **Outfit 700**  | **70 %**     |
| Outfit 600      | 62 %         |
| Public Sans 700 | 56 %         |

**Ninguna de las seis del proyecto servía, y la razón es de familia:** son
grotescas y el logotipo es geométrico. Se ve en la o, que acá es un círculo y
en una grotesca un óvalo. La pista numérica fue el tracking que cada una
necesitaba para igualar el ancho: Public Sans pedía −115/1000 em, que para un
logotipo es irreal; Outfit −45, que es normal.

**Outfit no es una dependencia del sitio.** Se usó para generar los contornos y
nada más: no se instaló en el proyecto, no viaja al navegador, no suma un byte.
El path pesa 4.5 KB en crudo, ~1.2 KB comprimido.

## Proporciones del lockup

Una sola medida manda, `--marca-alto`, el alto del isotipo. El resto son
proporciones medidas sobre el original, no elegidas:

|                               | valor                                                     |
| ----------------------------- | --------------------------------------------------------- |
| relación del isotipo          | 0.8214 (230 × 280 px)                                     |
| altura de mayúscula / isotipo | 0.7357 (206 sobre 280)                                    |
| separación / isotipo          | 0.2393 (67 sobre 280)                                     |
| centrado óptico               | la mayúscula cae 1.43 % por debajo del centro del isotipo |

Hay una prueba que verifica las tres primeras en la página real.

## Los colores

El isotipo es **`#fd4614`** siempre —idéntico en la versión clara y en la
oscura del logo— y el logotipo hereda del fondo. Por eso uno pide
`--color-marca` y el otro `currentColor`.

### Ya no hay dos naranjas

Había dos, a **ΔE ≈ 8**: la marca en `#fd4614` y el acento en `#ff5b1f`.
Pegados se veía la juntura. **Se unificaron**: ahora `--color-marca` es la
fuente y `--color-brasa-500` la referencia con `var()`, así que no se pueden
desincronizar.

Medido en la home construida, con el fondo real de cada elemento:

| uso                               | antes | hoy  |
| --------------------------------- | ----- | ---- |
| CTA del nav, sobre tinta-950      | 6.38  | 5.71 |
| CTA del paquete, sobre tinta-900  | 5.97  | 5.35 |
| chapa "Negocios", sobre tinta-800 | 5.58  | 5.00 |

Todo lo demás quedó igual. **Sobre papel no cambió nada, y la razón importa:
el sitio nunca pone `brasa-500` sobre una superficie clara** —ahí trabaja
`brasa-600`, que no se tocó—. La regla del acento no es "dos tonos a elección"
sino **500 para tinta, 600 para papel**.

El de abajo de todo es la chapa a 5.00:1, que es fondo no textual (pide 3) y
lleva tinta-950 encima a 5.71:1. No hay nada rozando el límite.

### Un naranja viejo escondido en decimal

Al unificar apareció `rgb(255 91 31 / 0.55)` escrito a mano en
`Precios.astro`, la sombra del paquete destacado: el acento viejo, en decimal,
**invisible para una búsqueda de hexa**. Pasó a
`color-mix(in srgb, var(--color-brasa-500) 55%, transparent)`.

Si volvés a tocar la paleta, buscá el color en decimal además de en hexa.

## El tilde: unificado

El dibujo siempre dijo **"Brío"**; ahora `site.name` también. De ahí salen el
`<title>` de cada página, el schema, el OG, las legales y el pie, así que el
sitio dice una sola cosa. La í es **U+00ED precompuesta** (NFC), no una i con
tilde combinante.

El dominio `briostudio.com.ar` y la casilla van **sin** tilde y así se quedan:
son direcciones, no el nombre.

### No fue una línea en `site.ts`

Eso era la teoría. En la práctica el nombre estaba escrito a mano en cuatro
lugares que no seguían a la configuración:

| dónde                               | qué decía                                 |
| ----------------------------------- | ----------------------------------------- |
| `Estudio.astro`, la firma           | `{persona.rol} · Brio Studio`             |
| `Contacto.astro` ×3, `Preguntas` ×2 | `Hola Brio, …` en el prefill de WhatsApp  |
| `seo.test.js`                       | el nombre en duro para medir el `<title>` |
| `site.ts`, `shortName`              | `'Brio'`, y no lo usaba nadie             |

Los de WhatsApp eran los peores: vivían en `href` y `data-wa-text`, o sea
**fuera del texto**, donde una revisión visual no llega. `shortName` era
configuración muerta desde que la marca pasó a contornos; se borró en vez de
acentuarse.

### Dos guardianes nuevos en `marca.spec.ts`

1. **El texto alternativo dice lo que el logotipo dibuja.** La cadena está
   escrita en el test, no importada: el test es el testigo independiente de lo
   que el path muestra. Si cambia el nombre comercial hay que regenerar el
   logotipo primero.
2. **El nombre sin tilde no sobrevive en ningún lado.** Recorre texto Y
   atributos, decodificando los `href`, porque la primera versión miraba sólo
   nodos de texto y los seis mensajes de WhatsApp se le escaparon enteros.

Los dos se probaron en negativo: con `site.name` sin tilde fallan y nombran
cada lugar.

### De paso: el saludo de WhatsApp estaba escrito dos y tres veces

`whatsapp.ts` reescribe el `href` desde `data-wa-text` al cargar. O sea que si
las dos copias se separan, **el sitio se ve bien igual** y sólo lo sufre quien
no tenga JavaScript. Ahora hay una constante por mensaje y las dos salen de
ella.
