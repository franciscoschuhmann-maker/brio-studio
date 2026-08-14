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

| Archivo        | ID de Unsplash               | Qué muestra                                  | Anchos    |
| -------------- | ---------------------------- | -------------------------------------------- | --------- |
| `hero-*.webp`  | `1503951914875-452162b0f3f1` | Barbero afeitando a un cliente, luz baja     | 960, 1600 |
| `salon-*.webp` | `1585747860715-2ba37e788b70` | Interior de barbería con sillones y ladrillo | 720, 1200 |

### Mora Café — `public/demos/mora/`

| Archivo        | ID de Unsplash               | Qué muestra                                  | Anchos    |
| -------------- | ---------------------------- | -------------------------------------------- | --------- |
| `hero-*.webp`  | `1495474472287-4d71bcdd2085` | Manos brindando con café con leche           | 960, 1600 |
| `grano-*.webp` | `1447933601403-0c6688de566e` | Granos de café tostado en primer plano       | 560, 900  |
| `salon-*.webp` | `1501339847302-ac426a4a7cbb` | Interior de cafetería con lámparas colgantes | 720, 1200 |

### Elena Vidal — `public/demos/elena/`

| Archivo             | ID de Unsplash               | Qué muestra                                | Anchos    |
| ------------------- | ---------------------------- | ------------------------------------------ | --------- |
| `hero-*.webp`       | `1519791883288-dc8bd696e667` | Libro abierto iluminado entre las manos    | 720, 1200 |
| `biblioteca-*.webp` | `1481627834876-b7833e8f5570` | Estantería de biblioteca con luces cálidas | 720, 1200 |
| `lectura-*.webp`    | `1544716278-ca5e3f4abd8c`    | Libro abierto con café y anteojos          | 560, 900  |

### Nodal Ingeniería — `public/demos/nodal/`

| Archivo             | ID de Unsplash               | Qué muestra                              | Anchos    |
| ------------------- | ---------------------------- | ---------------------------------------- | --------- |
| `hero-*.webp`       | `1487958449943-2429e8be8625` | Arquitectura geométrica contra el cielo  | 960, 1600 |
| `obra-*.webp`       | `1504307651254-35680f356dfd` | Obra con armaduras de hierro y operarios | 720, 1200 |
| `logistica-*.webp`  | `1587293852726-70cdb56c2866` | Depósito con racks cargados de pallets   | 560, 900  |
| `estructura-*.webp` | `1508450859948-4e04fabaa4ea` | Pórtico de hormigón apuntalado en obra   | 560, 900  |

Dos candidatas se descartaron después de mirarlas al tamaño real, no por el
encuadre sino por **marcas comerciales legibles**: una tenía el logo de un
fabricante bordado en la camisa y otra una caja de herramientas con la marca en
grande. La regla no admite excepciones "porque casi no se ve".

---

## Reglas al agregar una imagen

1. Descargarla con `scripts/fetch-assets.mjs`, no a mano.
2. Formato **WebP**, calidad 74. Se pide el doble del ancho final y se reescala
   local: el recorte y la compresión los controlamos nosotros.
3. Dos anchos por imagen, para `srcset`.
4. `width` y `height` explícitos en el markup, siempre, para no provocar
   layout shift.
5. `loading="eager"` + `fetchpriority="high"` sólo en la imagen del hero de cada
   página. Todo lo demás, `loading="lazy"`.
6. `alt` descriptivo y en castellano. Si la imagen es puramente decorativa,
   `alt=""` y el contenedor con `aria-hidden`.
7. Anotar el ID y qué muestra en la tabla de arriba.
8. **Mirarla al tamaño real antes de aceptarla.** Una miniatura no alcanza para
   detectar un logo comercial, un rostro reconocible o un cartel legible.

## Peso por demo

Medido sobre los `.webp` generados:

| Demo      | Archivos | Peso total   |
| --------- | -------- | ------------ |
| Filo      | 4        | 223 KB       |
| Mora      | 6        | 298 KB       |
| Elena     | 6        | 179 KB       |
| Nodal     | 8        | 623 KB       |
| **Total** | **24**   | **1.324 KB** |

Ese es el peso en disco de todas las variantes. Cada página carga sólo las que
le corresponden por `srcset` y viewport, así que el peso real transferido es
bastante menor.

## Capturas del portfolio

`public/portfolio/*` NO son fotografías: son capturas de las propias demos,
generadas con `node scripts/capture-portfolio.mjs` contra el sitio construido.
Se regeneran cada vez que cambia una demo.
