# Assets de imagen

Todas las fotografías de las demos se descargan, optimizan y **alojan
localmente**. No hay hotlinks, no hay base64 dentro del código y no se usa
ninguna marca ni logo comercial real.

Se regeneran con:

```bash
node scripts/fetch-assets.mjs
```

El script es idempotente: si el `.webp` ya existe, no vuelve a descargar.

---

## Licencia

Todas provienen de **Unsplash**.

La [Unsplash License](https://unsplash.com/license) permite usarlas gratis para
fines comerciales y no comerciales, sin pedir permiso, y permite copiarlas,
modificarlas y distribuirlas. No exige atribución, pero acá se documenta el
origen igual: si mañana alguien tiene que auditar de dónde salió una imagen,
tiene que poder hacerlo sin adivinar.

Lo que la licencia **no** permite y por eso no hacemos: vender las fotos sin
modificar, ni armar un servicio que compita con Unsplash.

---

## Inventario

Cada entrada lista el ID de Unsplash. La URL original es
`https://unsplash.com/photos/<id>`.

### Filo Barbería — `public/demos/filo/`

| Archivo        | ID de Unsplash               | Qué muestra                                  | Anchos         |
| -------------- | ---------------------------- | -------------------------------------------- | -------------- |
| `hero-*.webp`  | `1503951914875-452162b0f3f1` | Barbero afeitando a un cliente, luz baja     | 400, 960, 1600 |
| `salon-*.webp` | `1585747860715-2ba37e788b70` | Interior de barbería con sillones y ladrillo | 400, 720, 1200 |

### Mora Café — `public/demos/mora/`

| Archivo        | ID de Unsplash               | Qué muestra                                  | Anchos         |
| -------------- | ---------------------------- | -------------------------------------------- | -------------- |
| `hero-*.webp`  | `1495474472287-4d71bcdd2085` | Manos brindando con café con leche           | 400, 960, 1600 |
| `grano-*.webp` | `1447933601403-0c6688de566e` | Granos de café tostado en primer plano       | 400, 560, 900  |
| `salon-*.webp` | `1501339847302-ac426a4a7cbb` | Interior de cafetería con lámparas colgantes | 400, 720, 1200 |

### Elena Vidal — `public/demos/elena/`

| Archivo             | ID de Unsplash               | Qué muestra                                | Anchos         |
| ------------------- | ---------------------------- | ------------------------------------------ | -------------- |
| `hero-*.webp`       | `1519791883288-dc8bd696e667` | Libro abierto iluminado entre las manos    | 400, 720, 1200 |
| `biblioteca-*.webp` | `1481627834876-b7833e8f5570` | Estantería de biblioteca con luces cálidas | 400, 720, 1200 |
| `lectura-*.webp`    | `1544716278-ca5e3f4abd8c`    | Libro abierto con café y anteojos          | 400, 560, 900  |

### Nodal Ingeniería — `public/demos/nodal/`

| Archivo             | ID de Unsplash               | Qué muestra                              | Anchos         |
| ------------------- | ---------------------------- | ---------------------------------------- | -------------- |
| `hero-*.webp`       | `1487958449943-2429e8be8625` | Arquitectura geométrica contra el cielo  | 400, 960, 1600 |
| `obra-*.webp`       | `1504307651254-35680f356dfd` | Obra con armaduras de hierro y operarios | 400, 720, 1200 |
| `logistica-*.webp`  | `1587293852726-70cdb56c2866` | Depósito con racks cargados de pallets   | 400, 560, 900  |
| `estructura-*.webp` | `1508450859948-4e04fabaa4ea` | Pórtico de hormigón apuntalado en obra   | 400, 560, 900  |

Dos candidatas se descartaron después de mirarlas al tamaño real, no por el
encuadre sino por **marcas comerciales legibles**: una tenía el logo de un
fabricante bordado en la camisa y otra una caja de herramientas con la marca en
grande. La regla no admite excepciones "porque casi no se ve".

---

---

## Imágenes generadas para las demos — NO son de Unsplash

Hay **dos orígenes distintos** de fotografía en este proyecto y no se mezclan.
Todo lo que está más arriba viene de Unsplash y se rige por la Unsplash
License. Lo de esta sección, no.

### Procedencia

Estas imágenes se **generaron específicamente para los cuatro proyectos
conceptuales de Brio Studio mediante generación de imágenes con inteligencia
artificial**. Las aportó el estudio ya aprobadas.

No corresponde atribuirles:

- fotógrafo
- Unsplash, Pexels ni ningún otro banco
- autoría de terceros

Y no son fotografías documentales: no registran un local, una persona ni una
obra que existan. Pertenecen al mismo plano de ficción que las marcas, los
precios y las direcciones de las demos, que ya está declarado como proyecto
conceptual arriba y abajo de cada página.

### Pipeline propio

```bash
node scripts/procesar-assets-locales.mjs
```

Lee los originales de `assets-originales/` y genera **AVIF y WebP** en los
anchos que cada pieza necesita. Es un script separado de `fetch-assets.mjs`
justamente para que la procedencia no se confunda: dos orígenes, dos scripts,
dos secciones en este documento.

Los originales no se versionan —pesan y sólo sirven para regenerar—; lo que va
al repositorio son los derivados de `public/demos/`.

### Inventario

| Archivo destino   | Demo  | Qué muestra                             |
| ----------------- | ----- | --------------------------------------- |
| `mora/desayuno-*` | Mora  | Café + croissant + pastelería           |
| `mora/interior-*` | Mora  | Interior cálido del local               |
| `mora/tostada-*`  | Mora  | Tostada de palta + café                 |
| `mora/torta-*`    | Mora  | Porción de torta + café                 |
| `filo/salon2-*`   | Filo  | Interior oscuro de la barbería          |
| `filo/corte-*`    | Filo  | Corte con tijera                        |
| `filo/afeitado-*` | Filo  | Afeitado clásico                        |
| `elena/retrato-*` | Elena | Retrato editorial de la autora          |
| `nodal/viga-*`    | Nodal | Estructura metálica                     |
| `nodal/equipo-*`  | Nodal | Equipo técnico revisando una estructura |

### Anchos por pieza

No son iguales para todas, a propósito: una foto a sangre completa necesita
1600 y una que vive en un tercio de columna no pasa de 900. Pedir 1600 para
una miniatura es peso que nadie ve. Los valores exactos están en el arreglo
`PIEZAS` del script.

## Reglas al agregar una imagen

1. Descargarla con `scripts/fetch-assets.mjs`, no a mano.
2. Formato **WebP**, calidad 74. Se pide el doble del ancho final y se reescala
   local: el recorte y la compresión los controlamos nosotros.
3. **Tres anchos por imagen**, incluido uno de 400 px.
4. `width` y `height` explícitos en el markup, siempre, para no provocar
   layout shift.
5. `loading="eager"` + `fetchpriority="high"` sólo en la imagen del hero de cada
   página. Todo lo demás, `loading="lazy"`.
6. `alt` descriptivo y en castellano. Si la imagen es puramente decorativa,
   `alt=""` y el contenedor con `aria-hidden`.
7. Anotar el ID y qué muestra en la tabla de arriba.
8. **Mirarla al tamaño real antes de aceptarla.** Una miniatura no alcanza para
   detectar un logo comercial, un rostro reconocible o un cartel legible.
9. **`sizes` se MIDE, no se estima.** Ver abajo.

## `sizes` medido, y por qué importa

Los `sizes` estaban puestos a ojo y todas las imágenes del sitio se servían
entre un **60 % y un 290 %** más grandes de lo que se mostraban. El caso más
caro: `estructura` se veía a 504 px y el navegador bajaba la variante de 900
—133 KB— porque el `sizes` declaraba 40vw en vez de los 35vw reales.

También faltaba un ancho chico: con sólo 720 y 1200, un celular que muestra la
imagen a 350 px no tenía nada mejor que 720.

Para medirlo, con el sitio construido y servido:

```bash
node scripts/medir-imagenes.mjs
```

Compara, para cada imagen y en cada ancho de viewport, el ancho servido contra
el ancho realmente pintado. Todo lo que pase de +40 % es un `sizes` mal puesto
o un ancho que falta.

## Peso por demo

Medido sobre los `.webp` generados:

| Demo      | Archivos | En disco     |
| --------- | -------- | ------------ |
| Filo      | 6        | 250 KB       |
| Mora      | 9        | 345 KB       |
| Elena     | 9        | 207 KB       |
| Nodal     | 12       | 712 KB       |
| **Total** | **36**   | **1.513 KB** |

En disco pesa más que antes porque hay una variante más por imagen. Lo que
importa es lo **transferido**, que bajó en todas las páginas:

| Página | Antes 1440 | Ahora 1440 | Antes 390 | Ahora 390  |
| ------ | ---------- | ---------- | --------- | ---------- |
| Home   | 263 KB     | **227 KB** | 178 KB    | **162 KB** |
| Filo   | 331 KB     | **265 KB** | 249 KB    | **206 KB** |
| Mora   | 302 KB     | **253 KB** | 230 KB    | **202 KB** |
| Elena  | 227 KB     | **211 KB** | 218 KB    | **197 KB** |
| Nodal  | 511 KB     | **426 KB** | 288 KB    | **277 KB** |

Sólo en imágenes, la baja va del 26 % (Nodal) al 44 % (Filo), **sin tocar la
calidad**: la compresión y los anchos originales son los mismos.

### Lo que queda, y por qué no se hizo

`medir-imagenes.mjs` todavía reporta unos pocos excesos, casi todos a **1024
px**. El patrón es siempre el mismo: el salto entre la variante de 400 y la de
720 es grande, así que cuando una imagen se pinta a 470 px el navegador tiene
que elegir la de 720.

Cerrarlo pide **una variante intermedia de 560 en cada imagen**, y eso son 16
`srcset` editados a mano. Son unos 150 KB repartidos entre cuatro combinaciones
de página y viewport, no un problema concentrado.

Si se decide hacerlo, el orden correcto es primero **sacar los `srcset` del
markup a un componente** con los anchos en un solo lugar. Editar 16 listas a
mano es exactamente lo que hizo que los `sizes` se desincronizaran la primera
vez.

## Capturas del portfolio

`public/portfolio/*` NO son fotografías: son capturas de las propias demos,
generadas con `node scripts/capture-portfolio.mjs` contra el sitio construido.
Se regeneran cada vez que cambia una demo.
