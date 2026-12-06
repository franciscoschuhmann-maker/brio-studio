# El logo nuevo — medición hecha, aplicación pendiente

Francisco pasó dos PNG del logo nuevo (versión sobre claro y sobre oscuro) para
reemplazar la marca actual. **Está medido y el isotipo está vectorizado y
validado; NO está aplicado al sitio.** Este archivo existe para que el trabajo
de medición no se pierda.

## Qué es el logo nuevo

Isotipo: una **B sólida y geométrica**, naranja, con dos contraformas
triangulares en diagonal. No tiene nada que ver con la B de trazo con contraste
de asta que hay hoy en `src/components/ui/Marca.astro`, que es del tema
anterior (cobre + Instrument Serif).

Logotipo: **"Brío Studio"** en una sans geométrica pesada.

## El isotipo, ya vectorizado

```
viewBox="0 0 82.1429 100"
fill-rule="nonzero"

M0 0H54.5A24.28 24.28 0 0 1 54.5 48.56H0Z
M0 41.26H52.05A29.34 29.34 0 0 1 52.05 100H0Z
M46.48 17.02L0 44.87L46.48 44.87Z
M45.68 60.47L0 86.6L45.68 86.6Z
```

La construcción es: **dos rectángulos de lado derecho semicircular que se
solapan, menos dos triángulos rectángulos**. Los dos cuerpos van en un sentido
de giro y los triángulos en el contrario: con `fill-rule: nonzero` eso es lo
que convierte a los triángulos en huecos en vez de sumarlos. Con los dos en el
mismo sentido el error medido saltaba del 3 % al 17 %.

No se calcó a ojo. Se ajustó por optimización contra la imagen, en tres pasadas
—silueta, huecos, conjunto— porque el perfil derecho no ve las contraformas
(son huecos interiores, no tocan la silueta) y si se ajusta todo junto su error
queda diluido.

**Error final: ~3 % del área, concentrado en el borde.** A 24, 32 y 48 px
—donde vive el 99 % de los usos— es indistinguible del original. A 160 px hay
diferencias por debajo del 2 %.

Los radios del ajuste se fueron solos al máximo, o sea que las panzas **son
semicírculos**, no rectángulos redondeados con tramo recto.

## Los colores, medidos

|                     | valor                                        |
| ------------------- | -------------------------------------------- |
| naranja del isotipo | **`#fd4614`**, idéntico en las dos versiones |
| texto sobre claro   | `#141414`                                    |
| texto sobre oscuro  | hueso, casi blanco                           |

O sea: **el isotipo es siempre el mismo naranja y el texto hereda del fondo.**
Eso se implementa con el isotipo en un token propio y el logotipo en
`currentColor`.

### El conflicto de naranjas, que hay que resolver antes de aplicar

El naranja de la marca es `#fd4614`. El acento del sitio es
`--color-brasa-500: #ff5b1f`. Están a **ΔE ≈ 8**: lado a lado se nota, y en la
barra el logo y el botón "Pedir propuesta" quedan justo uno al lado del otro.

Contrastes medidos:

|                       | sobre tinta-950 | sobre hueso-50 |
| --------------------- | --------------- | -------------- |
| `#fd4614` (marca)     | **5.71:1**      | 3.05:1         |
| `#ff5b1f` (brasa-500) | 6.38:1          | 2.78:1         |

Alinear `brasa-500` al naranja de la marca **no rompe nada**: el botón del nav
pasaría de 6.38 a 5.71 (sigue AA para texto), y sobre papel mejora de 2.78 a
3.05. El guardián de contraste de `home.spec.ts` lo verifica solo.

Mi recomendación: **una marca, un acento** — mover `brasa-500` a `#fd4614`. Es
decisión de Francisco porque cambia el acento de todo el sitio.

## Proporciones, para armar el lockup

|                                  | valor                                      |
| -------------------------------- | ------------------------------------------ |
| isotipo                          | 230 × 280 px → relación **0.8214**         |
| altura de mayúscula del logotipo | 206 px, con el isotipo en 280 → **0.7357** |
| separación isotipo → texto       | 67 px → **0.2393** alturas de isotipo      |
| ancho del logotipo               | 1306 px                                    |

## Lo que falta decidir: la fuente del logotipo

**Ninguna de las fuentes del proyecto calza.** Igualadas al ancho del original,
la altura de mayúscula queda corta entre un 11 % y un 23 %:

| candidata           | desvío  |
| ------------------- | ------- |
| Public Sans 800     | −11.0 % |
| Geist 600           | −13.0 % |
| Instrument Sans 700 | −13.3 % |
| Public Sans 700     | −13.6 % |
| Geist 700           | −16.1 % |
| Geist 800           | −17.8 % |
| Bricolage 800       | −21.0 % |
| Bricolage 700       | −23.0 % |

O sea que el logotipo original es más condensado que todo lo que hay acá, o
lleva un tracking negativo fuerte. Quedó a medias la comparación por FORMA
(igualando por altura de mayúscula y dejando que el tracking cierre el ancho),
que es la que decide de verdad.

Las tres salidas, en orden de mi preferencia:

1. **Saber qué fuente es** y agregarla por `@fontsource` si está disponible.
   Es lo único que da el logotipo exacto con texto real en el DOM.
2. **Trazar el logotipo a SVG**, como hacen Stripe o Linear: la marca se ve
   igual siempre, no depende de que cargue una fuente y no hay FOUT que mueva
   la barra. Se pierde el texto seleccionable, que se repone con un `<title>`
   en el SVG.
3. **La más cercana del proyecto** con el peso y el tracking ajustados. Es
   "parecido", no "igual".

## Ojo con el nombre

El logo dice **"Brío"**, con tilde. El sitio dice **"Brio"**, sin tilde, en
`src/config/site.ts` — y de ahí sale el `<title>` de cada página, el schema, el
OG y el pie. "Brío" es lo correcto en castellano. Si se aplica el logo con
tilde hay que cambiar `site.name`, que es una línea, o el logo y el resto del
sitio van a decir cosas distintas.

## Próxima acción exacta

Preguntarle a Francisco: (a) qué fuente es el logotipo, o cuál de las tres
salidas prefiere; (b) si alinea `brasa-500` al naranja de la marca; (c) si el
nombre pasa a llevar tilde. Con eso, reescribir `src/components/ui/Marca.astro`
—que es el único lugar por donde pasa la marca: lo usan la barra, el pie y la
hoja del menú de celular— y revisar el favicon y la imagen de OG.
