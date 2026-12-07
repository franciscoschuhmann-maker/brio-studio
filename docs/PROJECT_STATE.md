# Estado del proyecto

> Actualizado: **2026-12-06**
> Este archivo es el handoff visible en el repositorio. Se actualiza después de
> cada fase importante. Engram guarda el porqué; esto guarda el qué.

---

## Objetivo

Sitio comercial de un estudio que vende webs y landing pages a negocios,
profesionales, autores, creadores, marcas personales y proyectos de cualquier
rubro. Mercado inicial Argentina, español rioplatense.

Posicionamiento: _"Servicio general, diseño específico."_ El sitio no dice
"hacemos páginas para todos"; lo demuestra con cuatro proyectos conceptuales
estructuralmente distintos.

## Última fase — dirección visual v5 "Estratos"

Rama `claude/design-v2`. Híbrido B · Terracota + C · Colofón sobre la home
completa: cuatro estratos cálidos por tema, cobre corrido a 28–33° para no
competir con Mora, colofón de cifras colgado de una regla, y la monoespaciada
reducida a los dos lugares donde hay datos.

Defectos medidos que se corrigieron en el camino:

- `surface-raised` y `surface-sunken` estaban escritas con el **mismo valor** en
  tema oscuro: cuatro superficies declaradas, tres pintadas.
- El globo de WhatsApp era `carbon-950` fijo: **1.00** de contraste contra el
  fondo del tema oscuro.
- El CTA de la barra se forzaba a marfil sobre el hero: **1.34** sobre arena.
- La numeración de capítulos saltaba de **04 a 06** porque Reseñas no se
  renderiza. Ahora se deriva de `src/config/capitulos.ts` y hay dos pruebas.

### Rediseño del hero — "Apertura"

Hero a pantalla completa, franja `4 / 3 / 1` eliminada y pasada a prosa, arcos
con deriva de 46 s, isotipo nuevo (la B) en marca, favicon y touch icon. El
favicon todavía traía el bermellón `#de4326` de una dirección anterior.

### Composición por capítulo

Cada sección de la home pasó a tener una figura propia. Precios dejó de ser dos
tarjetas y es un pliego con filete vertical y el precio a 56px sobre el estrato
`raised`, que no usaba nadie. Quién está detrás es marginalia con el cuerpo en
serif. Cómo trabajamos pasó de tres columnas a tres filas de índice. Preguntas
es el único capítulo en medida angosta, con filete de cobre. Reseñas quedó
resuelto como voces para cuando haya reseñas reales.

De paso: la auditoría de composición medía contenedores de grilla como si
fueran un renglón de texto y daba 85ch donde el párrafo real mide 44.

### Próxima acción exacta

**2026-12-06.** El rediseño está **integrado a `main` y en producción**. No
queda trabajo sin publicar.

**Lo único abierto es la verificación por video del Perfil de Negocio de
Google.** La ficha está creada y cargada pero no la ve nadie hasta que se
verifique, y eso lo tiene que hacer Francisco con el celular. Ver «Perfil de
Negocio de Google (Maps)» más abajo.

| commit    | qué                                                |
| --------- | -------------------------------------------------- |
| `20129da` | `/gracias` pasa a tinta y brasa, con `temaFijo`    |
| `fb72a55` | el portfolio abre con los dos sitios publicados    |
| `760e511` | las pruebas cuentan las tarjetas desde los datos   |
| `ba3ab6b` | el OG y el favicon mostraban la identidad anterior |
| `15e3cb0` | estado del portfolio y los assets de marca         |
| `cf9a192` | las legales y la 404 pasan a tinta y brasa         |
| `94d4c49` | el permiso de los titulares deja de bloquear       |
| `34f2acf` | merge a `main`                                     |

Desplegado con
`npx wrangler pages deploy dist --project-name landing-proyecto --branch main`.
El proyecto de Pages que sirve `briostudio.com.ar` y `www.briostudio.com.ar`
es **`landing-proyecto`**; `landing-proyecto-preview` es otro y no es el que
ve el público.

**El permiso de los titulares está dado.** Francisco lo confirmó el
2026-12-06. Queda anotado porque no es una formalidad: los términos del sitio
AFIRMAN que esos trabajos "se muestran con el conocimiento de sus titulares",
así que ese permiso es lo que sostiene una cláusula del contrato. Si alguno de
los dos cambia de opinión, hay que sacar la tarjeta de `src/data/publicados.ts`
y sus capturas de `public/portfolio/`, no sólo el enlace.

### Qué se verificó contra el dominio real

Medido sobre `https://briostudio.com.ar`, no en local:

- Las nueve rutas responden 200 y `/no-existe` responde **404** de verdad.
- `rel="canonical"` de la home es `https://briostudio.com.ar/`, y **no** hay
  `x-robots-tag: noindex`.
- Los tres iconos sirven 200: `/favicon.svg`, `/favicon-96.png` y
  `/apple-touch-icon.png`. La tarjeta social `/og/default.png` ya muestra la
  identidad nueva.
- **La separación del portfolio se sostiene en producción**, que es la única
  medición que importa para la honestidad: el grupo `publicados` tiene 2
  tarjetas, **cero** rótulos "Proyecto conceptual" y los dos dominios reales;
  el grupo `conceptuales` tiene 4 tarjetas, **cuatro** rótulos y ningún dominio
  externo. Se comprobó leyendo el DOM del sitio publicado.

> Al mirar las capturas, la tarjeta de Paula Alaimo aparece en blanco en el
> primer cuadro. **No es un defecto.** Las dos imágenes del grupo publicado son
> `loading="lazy"`, así que una captura tomada durante el scroll las agarra sin
> pintar. Medido: `complete: true` y `naturalWidth: 737`. Si volvés a verlo,
> esperá dos segundos y sacá la captura de nuevo antes de tocar nada.

### Indexación pedida — el deploy está cerrado

**2026-12-06.** Hecho. La propiedad de Search Console es de **dominio**
(`sc-domain:briostudio.com.ar`), no de prefijo de URL. La inspección de
`https://briostudio.com.ar/` dio **"La URL está en Google"** y se pidió la
indexación: _"Se ha añadido la URL a una cola de rastreo prioritaria"_.

No queda nada del deploy.

**No vuelvas a pedirla.** Google lo dice en el mismo aviso: _"El hecho de
enviar una página varias veces no implicará ningún cambio en su posición
dentro de la cola ni en su prioridad"_. Pedirla de nuevo porque el favicon
todavía se ve viejo no acelera nada; sólo gasta la cuota diaria.

Y lo que se pidió es la **HOME**, no `/favicon-96.png`. Suena al revés, pero
Google no rastrea un favicon porque se lo pidan: lo descubre cuando vuelve a
rastrear la página que lo declara en el `<head>`. Inspeccionar el archivo del
icono no hace absolutamente nada.

El refresco tarda de días a semanas. Ver la marca anterior en los resultados
durante la semana siguiente es lo ESPERADO, no un defecto que haya que
arreglar.

### Auditoría SEO contra el dominio real — 2026-12-06

Medido sobre `https://briostudio.com.ar`, no en local ni con una herramienta
de terceros.

**Sitemaps, confirmados en los dos buscadores.** `sitemap-index.xml` enviado y
leído el 2026-12-06: Google lo da **Correcto** con **3 páginas descubiertas**,
Bing lo da **Success**. Bing reporta "1 URL" porque cuenta la entrada del
índice y no las finales; Google cuenta 3, que es el número real. No es una
discrepancia a investigar.

> **Astro no genera `/sitemap.xml`:** genera `sitemap-index.xml` —el índice— y
> `sitemap-0.xml` —las URLs—. El `robots.txt` declara el índice, que es además
> lo que está cargado en las dos consolas. Pero `/sitemap.xml` es la ruta que
> todo el mundo asume, y escribirla a mano devolvía la 404 del sitio: parece
> que algo se rompió cuando en realidad es la URL equivocada. Pasó una vez y
> costó tiempo.
>
> **Por eso existe `public/_redirects`**, con una sola regla:
> `/sitemap.xml → /sitemap-index.xml` con `301`. No lo necesita ningún
> buscador; está por las personas. Si algún día se cambia de plugin de
> sitemap, esa regla hay que revisarla.
>
> Cadena verificada de punta a punta el 2026-12-06, por HTTPS sobre el dominio
> real: `/sitemap.xml` devuelve **301** al índice, el índice **200
> application/xml**, y las tres URLs del sitemap (home, `/privacidad`,
> `/terminos`) **200**.

**Core Web Vitals:**

|             | medido     | umbral "bueno" |
| ----------- | ---------- | -------------- |
| LCP         | **148 ms** | 2500 ms        |
| CLS         | **0**      | 0.1            |
| TTFB        | 97 ms      | 800 ms         |
| Carga total | 317 ms     | —              |

21 recursos, 0 scripts bloqueantes, 7 imágenes con dimensiones declaradas y 6
con `lazy`.

**Lo demás, en las tres páginas indexables:** un solo `h1` por página,
jerarquía anidada (9 `h2` + 14 `h3` en la home), `title` de 51/36/36
caracteres, `description` presentes y distintas, canonical correcto,
`lang="es"`, y las cuatro demos en `noindex, follow` —el `follow` a propósito,
para que el enlazado interno siga valiendo—.

El `@graph` de JSON-LD parsea sin errores y declara `ProfessionalService` (con
dirección y `areaServed`), `WebSite`, `Person` como fundador, dos `Service`
con sus `offers` y un `FAQPage`.

> **El `<loc>` de la home va sin barra final y el canonical con barra. No es
> un defecto.** Para la raíz de un dominio, el camino vacío y `/` son la MISMA
> URL por RFC 3986, y los buscadores la normalizan. No lo "arregles": tocar
> `trailingSlash` por esto rompería el formato `file` del build, que está
> elegido para evitar el 308 de Cloudflare Pages.

### Lo que falta NO es técnico

Nada que optimizar queda pendiente. El límite es otro y conviene no
confundirlo: **el sitio tiene tres páginas indexables** y 1.411 palabras en la
home, sobre un dominio nuevo y sin backlinks. El SEO técnico no hace rankear
—permite rankear—, así que más meta tags sobre lo mismo no mueven nada.

La palanca real ya está escrita y sin construir: `segmentRoutesPlanned` en
`src/config/site.ts`, seis rutas (`/webs-para-negocios`,
`/webs-para-profesionales`, `/webs-para-escritores`,
`/webs-para-marcas-personales`, `/landing-pages`,
`/landing-para-google-ads`). Construirlas lleva el sitio de 3 a 9 páginas
indexables, cada una contra una búsqueda distinta. Es contenido, no código, y
la decisión es del dueño del estudio.

### Bing / Microsoft — hecho el 2026-12-06

La cuenta de Bing Webmaster Tools entra **con Google**, no con cuenta
Microsoft. Eso importa para la próxima sesión: buscar el login equivocado es
perder diez minutos.

Estado al terminar:

- El sitio ya figuraba como propiedad `briostudio.com.ar`.
- `sitemap-index.xml` enviado y rastreado el 2026-12-06, estado **Success**.
- Inspección de la home: **"Indexed successfully — URL can appear on Bing"**.
- Indexación pedida: **"Indexing requested"**. Cuota: 100 URLs por día.

**El sitemap tiene TRES URLs y está bien así.** Home, `/privacidad` y
`/terminos`. Las cuatro demos quedan afuera a propósito porque llevan
`noindex` —son piezas de portfolio— y `/gracias` porque es una pantalla de
conversión. Está en el `filter` de `astro.config.mjs` con su comentario. Si
ves "3 URLs" y te parece poco, no es un defecto: andá a leer ese filtro antes
de tocar nada.

> **Bing avisa "Alt attribute for images is missing — 4 instances found".
> Es un FALSO POSITIVO y no hay que arreglarlo.** Se midió sobre
> `dist/index.html`: hay 7 `<img>` y las 7 tienen `alt`. La única con
> `alt=""` es la maqueta del hero, y el `alt` vacío ahí es la forma CORRECTA
> de declarar una imagen decorativa, no una omisión. El rastreador de Bing no
> distingue "sin alt" de "alt vacío a propósito".
>
> Lo que sí es real, y es otra cosa: **9 `<svg>` decorativos de la home no
> tienen `aria-hidden="true"`** (flechas y tildes de 16 px). No lo reporta
> Bing y no está arreglado. Es menor y queda anotado acá, no en el checklist.

### Búsquedas de Bing: todavía en cero

Al momento de escribir esto, `"briostudio.com.ar"` en Bing devuelve **"No hay
resultados"**, aunque la inspección diga indexada. Es el desfasaje normal
entre el índice y lo que se sirve. No vuelvas a pedir indexación por eso.

### Perfil de Negocio de Google (Maps) — rehecho desde cero el 2026-12-06

**La ficha existe y está cargada, pero NO es pública todavía.** Le falta la
verificación, que es un trámite presencial de Francisco y no se puede delegar.

> **La ficha se borró y se rehízo entera.** La primera quedó eliminada con
> «Quitar empresa» desde `business.google.com/u/1/locations` (seleccionar la
> fila → Acciones → Quitar empresa). El cartel avisa que **no se recuperan los
> datos**, y así fue: hubo que recargar todo a mano.
>
> **El alta nueva NO pide dirección en ningún paso.** El orden es nombre →
> tipo de empresa → categoría → zonas → contacto. La dirección aparece recién
> en el formulario de verificación, que es otro trámite y lo dice él mismo:
> _«La dirección que proporciones no se publicará»_.
>
> **El paso que define todo es «Selecciona tu tipo de empresa»**, con tres
> casillas: `Tienda online` ("compran productos a través de tu sitio web"),
> `Tienda local` ("los clientes pueden ir en persona") y `Empresa de
servicios`. Se marcó **sólo la tercera**. `Tienda local` es la que convierte
> la ficha en un negocio físico con dirección pública: no la toques. `Tienda
online` sería mentira porque no hay checkout.
>
> **Rehacerla no cambió el método de verificación.** Seguía siendo video, el
> único. Si alguna vez volvés a rehacerla esperando que salga otro, ya está
> probado dos veces que no.

La cuenta dueña es **`briostudiocontacto@gmail.com`**, no la personal. Se eligió
así para que el día que el estudio no sea una sola persona no haya que
transferir la propiedad, que es un trámite aparte.

| campo     | valor                               | de dónde sale               |
| --------- | ----------------------------------- | --------------------------- |
| Nombre    | Brío Studio                         | `site.name`                 |
| Categoría | Diseñador de sitios web             | la más precisa del catálogo |
| Tipo      | **Empresa de servicios**, no tienda | ver recuadro de arriba      |
| Teléfono  | 011 5870-7302                       | `contact.whatsapp`          |
| Sitio     | `https://briostudio.com.ar`         | `site.url`                  |
| Horario   | Lun a Vie, 9:00–19:00               | `contact.responseWindow`    |
| Ubicación | **ninguna** — "Sin ubicación"       | decisión del dueño          |
| Áreas     | CABA + 8 partidos del primer cordón | ver abajo                   |

Áreas de servicio: CABA, Vicente López, San Isidro, Avellaneda, Lanús, General
San Martín, Tres de Febrero, La Matanza y Quilmes.

> **La ficha NO guarda una dirección, y no es que esté oculta: no existe.** En
> Editar perfil → Ubicación el campo dice literalmente "Sin ubicación; solo
> envíos y servicios en el hogar", y la tarjeta que arma Google lista
> `Áreas de servicio`, `Horario`, `Teléfono` y `Sitio web` — no hay renglón de
> dirección por ningún lado. Lo único con geografía son los nueve partidos, que
> son regiones enteras.
>
> El domicilio aparece **una sola vez**, en el formulario de verificación, que
> es otro trámite: ahí Google pregunta desde dónde operás para comprobar que el
> área declarada es elegible. Eso es evidencia del trámite, no un campo del
> perfil, y nunca se publica. **Borrar la ficha y rehacerla no lo evita**: el
> alta vuelve a terminar en la misma pantalla de verificación con la misma
> pregunta. Si el objetivo es no darle el domicilio a Google ni siquiera en
> privado, la salida no es rehacer: es no verificar, o borrar la ficha.

Servicios declarados: Diseño web, Páginas de destino, Sitios web corporativos,
Hosting web y uno personalizado, "Sitios web para profesionales y marcas
personales".

> **Los servicios se tildaron contra `site.ts`, no a ojo.** El catálogo de
> Google ofrece diecisiete y la mayoría son falsos acá: desarrollo de apps, de
> software, diseño de logotipo, de marca, gráfico, marketing digital, SEO,
> tiendas en línea y **sitios web autogestionados** —este proyecto no usa CMS—.
> `Hosting web` SÍ se tildó porque los dos paquetes de `services` ya dicen
> "Publicada y con hosting". Si algún día agregás un servicio en la ficha,
> buscá primero la frase que lo respalda en `site.ts`. La regla de honestidad
> del sitio no se termina en el borde del sitio.

### Lo que decidió el agente y por qué

**El área de servicio NO es "todo el país", y es a propósito.** El pedido fue
"clientes de cualquier lado". En Maps eso no se consigue declarando más zona:
el paquete local rankea por dónde está **quien busca**, así que declarar veinte
provincias no te muestra en Córdoba, sólo diluye la relevancia. Encima Google
pide que el área no pase de unas 2 horas de viaje desde la base. El alcance
nacional ya lo cubre el otro canal: `areaServed: Argentina` en `Schema.astro`.
Son dos sistemas con dos trabajos distintos. **No lo "unifiques".**

`Gran Buenos Aires` existe en el buscador de áreas pero Google lo rechaza en
silencio: se tilda y no aparece el chip. Hay que cargar los partidos uno por
uno.

**El horario es Lun a Vie 9–19 y NO «24 horas», a pedido explícito.** Se
ofreció poner 24 hs —Google lo tiene como opción propia en el desplegable, no
hay que simularlo con 00:00–23:59— y se descartó por una razón concreta:
`contact.responseWindow` dice _«Respondemos de lunes a viernes, de 9 a 19 h»_
y está publicado en la home y en `/gracias`. Con 24 hs, Google muestra
**«Abierto ahora» en verde** en el resultado, alguien escribe un domingo a la
madrugada y no le contestás hasta el lunes. Si algún día se cambia a 24 hs,
**hay que editar `responseWindow` en el mismo movimiento**: las dos cosas
viven juntas o no sirven.

**El catálogo muestra la categoría con otro nombre y está bien.** Se eligió
`Diseñador de sitios web`, que es la opción del catálogo, y la tarjeta la
renderiza como `Diseñador web`. Es un alias de Google, no un error de carga.
No lo "corrijas".

**El CPA del domicilio no es el código de cuatro dígitos.** Google valida el
formato argentino completo (letra + 4 dígitos + 3 letras) y rechaza tanto los
cuatro dígitos solos como la letra + 4 dígitos con "Este formato de código
postal no se reconoce". El
CPA correcto se saca de `correoargentino.com.ar/formularios/cpa`. No lo
adivines: las tres letras finales identifican la cuadra.

**Se rechazaron cuatro ofertas del alta**, todas reversibles si las querés:

- La dirección particular para personalizar anuncios de Google — nada que ver
  con la ficha.
- Las alertas y sugerencias de Google — marketing. Las notificaciones de
  reseñas son otra cosa y se configuran aparte.
- **ARS 300.000 de crédito en Google Ads.** Son términos y condiciones de una
  cuenta de publicidad y un compromiso de gasto; esa decisión es tuya. Y el
  aviso que Google redactó solo decía "Sitios Web Que Convierten / Obtenga un
  sitio web profesional hoy": relleno de agencia y encima en usted.
- La prueba de Google Workspace, que es paga.

### Lo que falta, en orden

1. **Verificar por video.** Es el único método que Google ofrece para esta
   ficha; no hay postal ni teléfono, y no se puede elegir. Hay que grabar con
   el celular la zona —carteles de calle, puntos de referencia—, el equipo de
   trabajo y algo que pruebe que administrás el negocio. Google aclara que un
   negocio desde casa **no** tiene que simular ser un local a la calle.
   **Hasta que esto pase, la ficha no la ve nadie.**

   > **El video tiene que ser EN VIVO: una sola toma, sin cortar y sin
   > editar, grabada desde el celular adentro del propio flujo de Google.**
   > No se sube un archivo. O sea que no sirve preparar algo lindo de
   > antemano: hay que estar en el lugar y salir bien a la primera. Si
   > Google lo rechaza, NO regrabes lo mismo: el panel dice qué prueba
   > faltó. Se confirmó en vivo que video es el ÚNICO método ofrecido —
   > «Más opciones» no esconde ninguno— y la documentación aclara que el
   > método lo decide Google y no se puede elegir.

   **Los tres requisitos, textuales de la pantalla de Google.** Van los tres
   en UNA grabación continua:

   | #   | qué hay que mostrar                                                       | con qué lo cruzan                                     |
   | --- | ------------------------------------------------------------------------- | ----------------------------------------------------- |
   | 1   | Los alrededores: señales de calles o empresas cercanas                    | tiene que coincidir con la zona de servicio declarada |
   | 2   | **El nombre impreso** en una tarjeta de visita, la licencia o un vehículo | tiene que decir `Brío Studio`                         |
   | 3   | Equipamiento de la empresa o el sistema de reservas                       | prueba de que estás autorizado a representarla        |

   > **El punto 2 es el que te traba, y hay que preparar algo ANTES.** Google
   > pide el nombre **impreso**: tarjeta, licencia o vehículo. El sitio abierto
   > en la pantalla de la compu no es "impreso". Sin algo físico que diga
   > `Brío Studio` el video se rechaza, y como es de una sola toma te enterás
   > después de haber salido a la calle.

   Consejos que da la misma pantalla: 1 a 2 minutos, empezar por el exterior
   y entrar después, **sin caras ni documentos sensibles** y **sin videos
   grabados previamente**.

   **La URL del trámite** es `business.google.com/u/1/verify/l/<id del perfil>`
   y se abre igual desde el celular. Ojo: **el flujo se resetea al paso de la
   dirección cada vez que entrás**, así que hay que recargar domicilio, CPA,
   ciudad y provincia antes de llegar al botón de grabar. No es un error.

2. **Fotos.** El alta las pide dos veces y se saltearon las dos. Ojo con esto:
   Google avisa que **los metadatos de ubicación de las fotos pueden mover el
   pin de tu empresa en Maps**. No subas una foto de tu puerta.

   > **A Maps van SOLO los dos trabajos publicados: `claroscuras` y
   > `paula-alaimo`. Las cuatro demos NO.** `worlds.ts` lo dice en su primer
   > comentario: barbería, cafetería, escritor y empresa son **marcas
   > ficticias**. En el sitio eso se compensa con el rótulo "Proyecto
   > conceptual" obligatorio, que tiene tests propios. **En una foto de Maps
   > no hay dónde poner ese rótulo**, así que subirlas sería mostrar marcas
   > inventadas como trabajo hecho. La regla de honestidad no se termina en
   > el borde del sitio. Si algún día querés mostrarlas igual, primero hay
   > que quemar "Proyecto conceptual" DENTRO de la imagen.

   Dos trabas prácticas, las dos medidas el 2026-12-06:

   - **Google acepta JPG o PNG, no WebP**, y todo `public/portfolio/` es
     `.webp`. Hay que convertir. Con `sharp`, que ya es dependencia:
     `sharp(origen).png({compressionLevel:9}).toFile(destino)`. Las de
     `-1440` dan 1440×900, bien arriba del mínimo de 250×250 y del
     recomendado de 720×720, y pesan entre 10 KB y 5 MB como pide Google.
   - **La extensión de Chrome no estaba conectada**, y el navegador interno
     del asistente no puede subir archivos. Si hace falta que lo haga un
     agente, primero hay que conectar Claude in Chrome.

   Los tres archivos ya convertidos (`claroscuras.png`, `paula-alaimo.png`,
   `brio-studio-marca.png`) se le pasaron a Francisco por chat.

3. **Reseñas.** Es la señal de prominencia del paquete local y hoy son cero.
   Los dos clientes publicados ya dieron permiso para mostrarse; pedirles la
   reseña es legítimo. Comprar o incentivar reseñas no, y además lo detectan.

> **Ya existe otra "Brío Studio" en Maps** y no es nuestra: un centro de
> estética en Wilde (Blvd. de los Italianos 24). No es un conflicto —Google
> permite homónimos en categorías y ubicaciones distintas— y no afecta en nada
> al SEO del sitio. Pero **jamás toques esa ficha**: en el alta aparece como
> opción y hacerle clic inicia un reclamo de propiedad sobre el negocio de otra
> persona.

### El rediseño está completo

`/privacidad`, `/terminos` y la 404 ya están en tinta y brasa. **No queda
ninguna página en la dirección anterior.**

Las legales llevan el número de sección en mono y brasa, generado con un
contador de CSS y no escrito en el markup: insertar una cláusula en el medio
renumera sola. Un contrato se cita por sección y antes no había forma de
nombrar una.

**El interruptor de tema ya no existe en ninguna página.** No se eligió
sacarlo de una: se fue cayendo página por página, porque el interruptor no
puede mover sólo el texto —mueve la barra, el pie y el globo, que son
compartidos y ya tenían color fijo—. La opción real nunca fue "con tema o sin
tema": era "legales con la paleta ANTERIOR" o "legales con la del sitio". La
404 entró en el cambio sin que nadie lo pidiera, porque si no quedaba como la
única página del sitio con interruptor, que es un olvido con forma de botón.

El sistema de temas sigue entero en `global.css` y en `InterruptorTema.astro`:
tokens oscuros, `data-tema` y el script inline que lee `localStorage` antes
del primer paint. **Hoy es código muerto.** Sacarlo es una tarea aparte y no
es urgente: `tema.spec.ts` exige que cada página se vea idéntica con y sin
preferencia guardada, así que mientras esa prueba esté en verde, quien tenga
`brio-tema=oscuro` guardado de antes no ve nada raro.

### Después del deploy, en el panel

El favicon nuevo no aparece solo en Google. Su documentación dice que el
rastreo «puede tardar de varios días a varias semanas» y que lo único que se
puede hacer es pedir la indexación de la HOME —no del archivo— con la
herramienta de inspección de URL de Search Console.

---

## Estado Git verificado

- El rediseño integral está en la rama `codex/redisenio-identidad-humana`, creada
  desde `ab8cf01`, en el Worktree
  `C:\Users\Francisco\.codex\worktrees\06ff\LANDING PROYECTO`.
- La rama está en revisión y **no está integrada a `main`**. La base estable no
  se modificó.
- La nueva dirección es _Tinta y ladrillo sobre papel_: Source Serif 4 + IBM
  Plex Sans para el estudio, con las familias anteriores preservadas en las
  cuatro demos conceptuales.

- `main` integró el ecosistema mediante el merge trazable `46dd2e9`.
- La rama `codex/bootstrap-ecosistema` se conserva en `795d17f`; incluye los
  checkpoints `1cac45d`, `9655ea7` y `795d17f`. El deployment preview fue
  generado desde `9655ea7`.
- Archivos versionados al cierre: **96**.
- `main` está limpia y reservada como base estable; no se desarrolla allí.
- El checkout original contiene el estado estable integrado y queda listo para
  que Claude retome desde `main`. El Worktree y la rama de Codex se conservan
  como historial, sin borrarlos.
- El protocolo compartido vive en `docs/coordination/PROTOCOL.md`.

---

## Fase actual

**Fase 25 — Dirección visual "tinta y brasa", INTEGRADA a `main`.**

> Merge `fc70e02` (`--no-ff`), que llevó `main` de `2cd91ad` a la dirección
> nueva: 12 commits de `claude/rediseno-brio`, que incluyen la auditoría de
> SEO, el rediseño completo de la home, la marca en contornos, el acento
> unificado al naranja de la marca y el nombre con tilde.
>
> `npm run verify` verde (lint, typecheck, 47 unitarios, build).
> `npx playwright test` verde: **327 pasan, 0 fallan**, 11 salteados.
> (Los 16 nuevos son `marca.spec.ts`, que vigila el logo reconstruido y que el
> nombre no pierda el tilde.)
>
> **`main` está pusheada** a `origin/main` (`2cd91ad..150a5a2`).
>
> **Desplegada a producción** el 2026-12-06. Deployment
> `https://499b201b.landing-proyecto.pages.dev`; 28 archivos subidos, 142 ya
> estaban. El proyecto de Pages tiene Git Provider = No, así que el push NO
> dispara build: el deploy siempre es manual.
>
> **Segundo deploy del 2026-12-06**, el del redirect de `/sitemap.xml`:
> deployment `https://114fd75a.landing-proyecto.pages.dev`, 2 archivos
> subidos, 176 ya estaban, y wrangler reportó `Uploading _redirects` —ese
> renglón es la confirmación de que Pages tomó la regla, porque `_redirects`
> no es un asset común—.
>
> > **Que el push esté en `origin/main` NO significa que esté publicado.**
> > Git Provider = No. Se perdieron minutos esperando una propagación que
> > nunca iba a llegar porque el deploy no se había corrido. Si tocás algo
> > que se tiene que ver en el sitio, el último paso es siempre
> > `npx wrangler pages deploy dist --project-name landing-proyecto --branch main`.
>
> Verificado por HTTPS sobre `briostudio.com.ar`, no sobre la salida del
> comando: el `<title>` es `Diseño de páginas web y landing pages — Brío
Studio` —el formato nuevo, con el servicio adelante—, `llms.txt` arranca
> con `# Brío Studio`, y la hoja de estilos sirve `fd4614` con **cero**
> `ff5b1f`.

> **Corrección de un hecho que este archivo venía afirmando mal.** Decía que
> `main` estaba en `99b810e`. No era cierto desde octubre: `main` había
> avanzado a `2cd91ad`, con el recuadro y el hover de los paquetes y el merge
> de precio único. La rama del rediseño nace de `2cd91ad`, así que no se
> perdió nada, pero el handoff mentía sobre la base.

> **El precio: decidido y cerrado.** En octubre `4fe3445` igualó los dos
> paquetes a $200.000 con el argumento de que "la diferencia entre ellos es el
> público, no el precio". El rediseño de diciembre (`a368e87`) los volvió a
> separar en $200.000 y $300.000, con su propio argumento escrito en
> `site.ts`: el alcance de una web de empresa no es comparable.
>
> Se le planteó a Francisco que la reversión podía haberse colado sin que la
> decidiera, y **confirmó los dos valores separados el 2026-12-06**: personal
> $200.000, empresas $300.000. Es lo que ya estaba en el código y en
> producción, así que no hubo cambio: lo que cambió es que ahora es una
> decisión tomada y no un arrastre que nadie revisó.
>
> **No volver a abrir esto** sin que Francisco lo pida.

### La marca nueva, en contornos

Isotipo y logotipo reconstruidos como SVG y aplicados en la barra, el pie, la
hoja del menú de celular, el favicon y el apple-touch-icon. El detalle completo
está en `docs/LOGO_NUEVO.md`; lo que importa acá:

- **La B no es un calco.** El trazado automático del PNG daba 289 puntos con
  las irregularidades del borde adentro. Se rehizo con cuatro primitivas y se
  validó por optimización: ~3 % de error de área, todo en el borde.
- **El logotipo es Outfit 700 convertido a contornos**, elegido midiendo entre
  trece familias. Outfit NO es dependencia del sitio: se usó para generar el
  path y nada más.
- **Mata el CLS de la marca.** Era el 100 % del de la home, por las dos
  familias tipográficas que se cargaban tarde. Hay una prueba que lo vigila.
- **El nombre lleva tilde.** `site.name` pasó a "Brío Studio" y el dibujo deja
  de contradecir al texto. Ver más abajo: no fue una línea.

### El acento del sitio es el de la marca

Eran dos naranjas a ΔE ≈ 8. Ahora `--color-marca: #fd4614` es la fuente y
`--color-brasa-500` la referencia con `var()`, que Tailwind v4 resuelve sin
problema dentro de `@theme` (verificado en el CSS construido).

Medido en la home construida, con el fondo real de cada elemento vía
`elementsFromPoint`:

- `brasa-500` sobre tinta-950 / 900 / 800 → **5.71 · 5.35 · 5.00**
- `brasa-600` sobre blanco / hueso-50 / 100 → **5.91 · 5.19 · 4.62** (no se tocó)

**La regla no es "dos tonos a elección" sino 500 para tinta, 600 para papel.**
En todo el sitio no hay un solo `brasa-500` sobre superficie clara, así que el
cambio no toca el papel. Lo único que bajó es el CTA del nav, de 6.38 a 5.71,
holgado sobre AA.

De paso apareció un naranja viejo escrito a mano en `Precios.astro`, la sombra
del paquete destacado: `rgb(255 91 31 / 0.55)`, **en decimal, invisible para
una búsqueda de hexa**. Pasó a `color-mix()` sobre el token.

### El nombre comercial lleva tilde

`site.name` es **"Brío Studio"** (í precompuesta, U+00ED). El dibujo del
logotipo ya lo decía; ahora el texto también, y de ahí bajan el `<title>`, el
schema, el OG, `llms.txt`, las dos legales y el pie. El dominio
`briostudio.com.ar` y la casilla quedan sin tilde: son direcciones.

**Se suponía que era una línea en `site.ts`. No lo era.** El nombre estaba
escrito a mano en cuatro lugares que no seguían a la configuración:

- `Estudio.astro`: la firma decía `· Brio Studio` en texto visible.
- `Contacto.astro` ×3 y `Preguntas.astro` ×2: el prefill de WhatsApp decía
  "Hola Brio, …". Vivían en `href` y `data-wa-text`, **fuera del texto**.
- `seo.test.js`: medía el largo del `<title>` con el nombre en duro, así que
  un nombre más largo pasaba el test midiendo el viejo. Ahora lo lee de
  `site.ts`.
- `site.ts`: `shortName: 'Brio'` era configuración **muerta** desde que la
  marca pasó a contornos. Se borró en vez de acentuarse.

Hay dos guardianes nuevos en `marca.spec.ts`, los dos probados en negativo: el
texto alternativo tiene que decir lo que el logotipo dibuja, y el nombre sin
tilde no puede sobrevivir ni en texto ni en atributos.

**Y una duplicación silenciosa:** `whatsapp.ts` reescribe el `href` desde
`data-wa-text` al cargar, así que las dos copias del saludo podían separarse
sin que se notara —sólo lo vería alguien sin JavaScript—. Ahora hay una
constante por mensaje.

### El interruptor de tema salió de la home

La home lleva `temaFijo`, la prop que ya usaban las cuatro demos por el mismo
motivo: una página con dirección de arte propia no puede cambiar de tema sin
dejar de ser esa página. Hace dos cosas de una.

La visible: no se renderiza el interruptor. Un botón que está y no responde
enseña que la página está rota.

La que no se veía: clava los tokens semánticos. Sin eso, todo lo que la paleta
nueva no repinta de forma explícita seguía al tema guardado en `localStorage`.
Con tema oscuro, el panel del menú de celular quedaba en `rgb(37 29 22)`, un
marrón de la dirección anterior que no es ni tinta ni hueso — y no se veía
nunca, porque hay que entrar primero a una página legal y volver. Hoy la home
es idéntica con y sin preferencia guardada, y hay una prueba que lo compara.

De paso, el panel de celular —que en móvil es la puerta de navegación— dejó de
hablar el idioma anterior: sus enlaces estaban en la serif del tema viejo y su
botón decía "Pedir propuesta" en cobre mientras el de la barra lo dice en
brasa. La misma acción, el mismo rótulo, dos colores.

### El tono del acento lo decide la superficie

Corrigiendo lo anterior apareció una clase de error que ya se había cometido
dos veces: **brasa-500 y brasa-600 no son intercambiables.**

|           | sobre tinta | sobre papel |
| --------- | ----------- | ----------- |
| brasa-500 | **5.71:1**  | 3.05:1      |
| brasa-600 | 3.35:1      | **5.19:1**  |

WCAG 1.4.11 pide 3:1. O sea que igualar el botón del panel con el de la barra
—que parece lo correcto— lo dejaba PEOR que el cobre que reemplazaba. Y el
submit del formulario, sobre la tarjeta blanca, vivía a 3.1:1.

> Los números de `brasa-500` son los de hoy, con el acento ya unificado al
> naranja de la marca. Con el acento viejo (`#ff5b1f`) la fila decía 6.38 y
> 2.78: el margen cambió, la conclusión no.

Ahora `.brio-btn--brasa` no elige color: lo pide con `var(--brio-accion)`, y
las superficies claras declaran el suyo. Lo que se iguala entre contextos es
la familia del acento, no el valor hexadecimal. Los siete botones de la home
están medidos y en AA.

### Qué es

La home se rehizo entera a partir de una maqueta compartida. Nueve secciones
nuevas en `src/components/brio/`, con `index.astro` componiéndolas en este
orden:

```
Portada · Garantias · Problema · Precios · Trabajos · Proceso · Estudio ·
Preguntas · Contacto
```

El cambio de guion más fuerte: **Precios va ANTES de Trabajos**. Al revés que
la V5. El precio llega apenas nombrado el problema, mientras "¿cuánto me
sale?" sigue abierta.

Precios: **$200.000 personal / $300.000 empresas**, los dos desde
`services[].priceFrom`.

### Las anclas se renombraron

`#soluciones` → `#servicios` · `#portfolio` → `#trabajos`

Quedaron dos enlaces muertos en TODAS las páginas (el pie es compartido) y uno
más en la barra de las cuatro demos. Ya está, y ahora hay un test que recorre
las ocho páginas y falla si un `href` con almohadilla no encuentra su `id`.

En `medicion.ts` las anclas nueva y vieja caen en el MISMO balde a propósito:
`destino` es del embudo y ya viaja a Ads y a GA4; renombrarlo cortaría la serie
histórica. `ubicacion`, que es estructural, sí siguió al capítulo.

### La paleta nueva es FIJA, y eso rompió lo compartido

Los capítulos tienen color propio (tinta / hueso) y ya no siguen al tema
conmutable. La barra, el pie y el globo de WhatsApp sí lo siguen, y asumían
que el hero también. Cuatro defectos medidos:

| Pieza               | Antes                                | Ahora            |
| ------------------- | ------------------------------------ | ---------------- |
| Títulos de capítulo | tinta sobre tinta, **1.1:1**         | heredan, 12–17:1 |
| Enlaces de la barra | `#4e453a` sobre `#0a0a0c`, **1.1:1** | **12.02:1**      |
| CTA de la barra     | fondo a **1.1:1** del hero           | **6.38:1**       |
| Pie                 | crema al cerrar una página de tinta  | tinta, todo AA   |

Se resuelven en `src/styles/brio.css` con `:has(.portada)`, así que **sólo
aplican a la home**: legales, `/gracias` y el 404 conservan su comportamiento
de tema. `brio.css` no vive en ninguna capa y el CSS sin capa va después de
todas las capas: le gana a `@layer base` y a las utilidades de Tailwind sin un
solo `!important`.

### Lo que se restituyó contra la maqueta

La maqueta mostraba los trabajos con captura, nombre y rubro, nada más. Se le
devolvió el par **problema / qué hicimos** en los cuatro (de `goal` y
`solucion`) y la salida comercial al cierre del capítulo. El argumento es de
una prueba que ya existía: cuatro capturas lindas, solas, demuestran que
sabemos hacer algo bonito y nada más.

También se unificó el rótulo de la acción genérica en **"Pedir propuesta"**.
"Solicitar cotización" era el de la V5 y sobrevivió un rato en el cierre de
Trabajos.

### Fase 23 — Conversión de Google Ads, EN PRODUCCIÓN

> **`main` está en el merge `99b810e`**, que integra
> `claude/google-ads-conversion` con `--no-ff`. La base anterior era `19a702e`.
>
> **Producción:** https://briostudio.com.ar — deployment `9340615d` del proyecto
> Pages `landing-proyecto`, rama `main`.

### Qué se instaló

Etiqueta global `AW-18393942596` y la conversión "Envío de formulario para
clientes potenciales" (`AW-18393942596/SW55CKeo9eIcEMSU9cJE`, valor 1.0 ARS).

- **ID y `send_to`** viven en `src/config/site.ts`, nunca en un componente.
- **La etiqueta** es `src/components/analytics/GoogleAds.astro`, incluida una
  sola vez en `BaseLayout.astro`. Guarda `__brioGtagCargado` por si el layout
  se anidara.
- **La conversión** vive en `src/scripts/form.ts`, dentro del único `if` donde
  `respuesta.ok && cuerpo.ok === true`. Un 200 con `{ ok: false }` es un fallo.
- **`event_callback` con `event_timeout` de 800ms**: el éxito navega a
  `/gracias` de inmediato y una navegación puede matar el pedido en vuelo. Sin
  esto se pierden conversiones reales y el síntoma —"Ads registra menos
  consultas de las que llegan por mail"— es dificilísimo de diagnosticar.

### La trampa de este trabajo

**Instalar la etiqueta volvía falsa la política de privacidad.** Decía en
negrita que el sitio no instalaba cookies de publicidad, y Google Ads instala
`_gcl_au` y `test_cookie`, escribe `_gcl_ls` en localStorage y carga recursos de
`doubleclick.net`. Se comprobó midiendo, no suponiendo.

El proyecto ya estaba diseñado para evitarlo: la política y el script leen el
mismo dato de la config. Ahora `privacidad.astro` mira `gtmId` **y** `adsId`.

Dos pruebas existentes fallaron con razón y se actualizaron sin perder lo que
protegían: `medicion.spec.ts` pasó de "ningún tracker" a "ninguno que no sea el
declarado", y `formulario.spec.ts` dejó de exigir localStorage vacío pero sigue
exigiendo que no se filtre ningún dato del lead.

### Verificado en producción, contra la red real de Google

Filtrando por la etiqueta `SW55CKeo9eIcEMSU9cJE`, que es lo único que Ads cuenta
como conversión:

| Caso                                                         | Conversiones |
| ------------------------------------------------------------ | ------------ |
| Visita normal · scroll completo · `/gracias` y `/privacidad` | 0            |
| Formulario vacío · nombre sin contacto                       | 0            |
| Endpoint 503 · 200 con `ok:false` · red caída                | 0            |
| Envío exitoso con triple clic                                | **1**        |
| Envío exitoso en celular 390x844                             | **1**        |

Etiqueta cargada 1 sola vez en home, gracias, privacidad, 404 y demos.

**Ojo al leer Tag Assistant:** `gtag('config')` dispara remarketing en cada
carga (`viewthroughconversion`, `rmkt/collect`, `ccm/collect`). Eso NO es una
conversión. Los de carga llevan sólo `18393942596`; la conversión lleva
`18393942596/SW55CKeo9eIcEMSU9cJE`.

### Rediseño del hero — "Apertura"

Hero a pantalla completa, franja `4 / 3 / 1` eliminada y pasada a prosa, arcos
con deriva de 46 s, isotipo nuevo (la B) en marca, favicon y touch icon. El
favicon todavía traía el bermellón `#de4326` de una dirección anterior.

### Composición por capítulo

Cada sección de la home pasó a tener una figura propia. Precios dejó de ser dos
tarjetas y es un pliego con filete vertical y el precio a 56px sobre el estrato
`raised`, que no usaba nadie. Quién está detrás es marginalia con el cuerpo en
serif. Cómo trabajamos pasó de tres columnas a tres filas de índice. Preguntas
es el único capítulo en medida angosta, con filete de cobre. Reseñas quedó
resuelto como voces para cuando haya reseñas reales.

De paso: la auditoría de composición medía contenedores de grilla como si
fueran un renglón de texto y daba 85ch donde el párrafo real mide 44.

### Próxima acción exacta

**Mirar las capturas de `.shots/` y decidir si la rama se integra a `main`.**

Si se integra: `claude/rediseno-brio` está apilada sobre `claude/seo-aeo`, así
que primero va `seo-aeo` (que trae `FAQPage`, `llms.txt`, el `lastmod` del
sitemap y el `<title>` de la home) y después el rediseño. Las dos están verdes.

Pendientes de ESTA fase, ninguno bloqueante:

- **`scripts/capture-portfolio.mjs` captura con un viewport de 1440x900** y
  esa altura parte al medio un titular en `barberia`. Se tapó recortando la
  tarjeta a 16/9 desde arriba, que además es lo correcto (una miniatura
  muestra el primer pantallazo), pero el activo sigue mal generado y se nota
  al abrirlo solo.
- **`src/components/sections/` sigue entero en el repo** aunque la home ya no
  lo usa: `Hero.astro`, `Portfolio.astro`, `Quienes.astro` y compañía. No
  estorban y no se borraron en esta rama para que el diff del rediseño se
  pueda leer. `src/scripts/visor.ts` también quedó sin usar.
- `BaseHead.astro` declara `theme-color` `#faf7f1`/`#14100e` y los tokens
  dicen `#fdfaf4`/`#100c09`. Es anterior a esta fase.

Pendientes anteriores, ninguno bloqueante:

- Anclas sin JavaScript: en 3 de 25 combinaciones el destino queda 58–87px más
  abajo. Se cierra con un `@font-face` de respaldo con `size-adjust`, que es la
  misma corrección que bajaría el CLS.
- La zona tiene **Email Address Obfuscation** de Cloudflare: reescribe las
  direcciones y las decodifica con JavaScript. Sin JS se lee "[email protected]".
  Se desactiva en Scrape Shield.
- `scripts/auditar-responsive.mjs` apunta por defecto al puerto 4399. Conviene
  pasarle la URL explícita.
- Carpeta basura `E:\APPS\BRIO%20STUDIO\` (con `%20` literal), duplicado
  mal codificado de `BRIO STUDIO\Clientes`. Y el registro de worktrees de git
  quedó con rutas viejas tras mudar todo dentro de `BRIO STUDIO\`.

### Fase 21 · Pulido de paquetes, portfolio y proceso (2026-08-16)

- **Paquetes.** Cada oferta es un recuadro con marco de 1px en marfil-500 y un
  pie en marfil-100 que cierra la caja con el precio y el CTA. Las capas están
  rotuladas ("Qué te llevás" / "Incluye") y separadas por 40px, contra los 24
  que había: la distancia entre zonas es 2,5 veces la interna. Se quitó la
  captura que encabezaba cada paquete, porque eran las mismas dos imágenes que
  el portfolio muestra más abajo.
- **Portfolio.** Grilla 2×2 en lugar de un destacado más tres filas alternadas.
  Cada caso es una ficha con superficie propia: el capítulo baja a marfil-200 y
  las fichas suben a marfil-50. La captura sangra a los tres bordes de arriba.
- **Proceso.** Se eliminó la línea continua con puntos y los dos filetes
  redundantes de arriba. Cada paso lleva su propia regla de 2px en carbón y el
  número en cobre pasó a ser la marca.

### Dos causas raíz que quedaron documentadas

1. **La línea negra en hover** venía de un `overflow: hidden` perdido al
   reescribir `.caso__marco`. Con el zoom del hover la imagen se salía 2,98px
   por debajo del marco, fuera del desvanecido. Se quitó el zoom y se devolvió
   el recorte.
2. **El desvanecido al pie de las capturas** pasó de un degradado pintado
   encima a `mask-image`. Un color pintado no es adaptativo: funcionaba sobre
   Filo (casi negra) y no sobre Nodal, que termina en un gris frío separado del
   papel por temperatura y no por luminosidad. La máscara borra en vez de
   teñir, así que deja ver el papel real de la ficha sea cual sea la imagen.

### Fase 19 · Pulido de anclas, espaciado, casos y formulario (2026-08-16)

- **Anclas.** El scroll ya caía en Δ 0 con JavaScript en 1440, 768, 412 y 360:
  el defecto nunca fue la matemática del salto. Era que la sección abría con
  96px de papel vacío y, siendo papel a los dos lados de la barra, esa franja
  se leía igual que el resto de la sección anterior colgando bajo el header.
  El relleno de sección pasó a ser **asimétrico** (menos arriba, más abajo) y
  `scroll-padding-top` bajó de 88 a 73px, que es el alto real de la barra
  medido en los cinco anchos. Ahora el mismo enlace encuadra igual con y sin
  JavaScript.
- **Huecos.** El vacío entre Soluciones y Casos de estudio bajó de ~230 a
  100px. Alto total de la home a 1440: **8327 → 7913px**.
- **Jerarquía en el portfolio.** Nodal queda como el caso desarrollado. Los
  otros tres se compactan por tres vías —recorte 16/10 en la captura, columna
  de imagen más angosta y texto condensado— y **se alternan de lado**, que es
  lo que rompe la sensación de un componente repetido cuatro veces. La sección
  bajó de 2420 a 2187px sin perder problema, solución ni enlace.
- **Formulario con profundidad.** Antes era verde sobre verde sobre verde: los
  campos usaban exactamente el mismo color que el fondo de la sección. Ahora
  hay una escalera con sentido: sección `pino-900`, superficie del formulario
  `pino-950` (se hunde), campos `pino-800` (suben, porque son lo que se
  rellena). Se fue la sombra. Foco con halo de papel, autofill cubierto y
  `accent-color` en papel, que antes era verde sobre verde y dejaba el punto
  del radio invisible.
- **Microtipografía.** Tracking de etiqueta 0.09 → 0.045em y peso 700 → 640.
  Las versales muy abiertas son la firma de la ficha técnica, y este público
  no es de diseño.
- **Dos choques de especificidad corregidos.** `label.opcion` no alcanzaba
  contra `.formulario label`: el scoping de Astro agrega un atributo a cada
  compuesto, así que la regla del contenedor quedaba en (0,3,1) y la del
  componente en (0,2,1). El radio no era `flex` y el punto quedaba pegado al
  texto. Y el relleno de sección vive sólo en `Section.astro`.

**Pendiente conocido, no abierto en esta fase:** sin JavaScript, en 3 de 25
combinaciones de ancho y ancla el destino queda 58–87px más abajo. La causa
está medida: el respaldo del titular es **31% más angosto** que la display
expandida, así que al cargar la fuente cada sección crece entre 37 y 116px y
empuja el ancla. Se arregla con un `@font-face` de respaldo con `size-adjust`,
que es la misma corrección que cerraría el CLS. Con JavaScript —el camino real
de casi todas las visitas— todas las anclas caen en Δ 0.

### Fase 17 · Datos reales y responsable legal (2026-08-15)

- Todos los datos comerciales y legales cargados en `src/config/site.ts`. No
  queda ningún placeholder: `PENDIENTES` se borró.
- `legal.razonSocial` → **`legal.responsableLegal`**, con sus dos consumidores
  y sus pruebas actualizados. El responsable es una persona humana; la marca
  sigue siendo Brio Studio.
- Bloque de presencia humana activo con Francisco Schuhmann · diseño y
  desarrollo. Sin biografía ni cargo inflado: dos datos y una frase.
- **En celular el formulario ahora va primero.** Medido a 360, 390 y 412px: la
  columna de apoyo dejaba el primer campo entre 130 y 318px bajo el fold.
  Alguien que tocaba "Solicitar cotización" no veía el formulario que pidió. A
  360px ya pasaba antes de esta fase; la prueba de anclas sólo cubría 412px, y
  activar la presencia humana lo empujó también ahí. En escritorio no cambia.

### Fase 16 · Proveedor del formulario declarado (2026-08-15)

- Dominio, nombre comercial y casilla cargados en `src/config/site.ts`:
  `briostudio.com.ar`, Brio Studio, `briostudiocontacto@gmail.com`.
- La política de privacidad **nombra a Resend** como proveedor técnico de correo
  transaccional, declara que el tratamiento ocurre fuera del país y remite al
  artículo 12 de la Ley 25.326. Antes decía "el canal donde el estudio recibe
  las consultas", que era honesto mientras el destino no estaba decidido y pasó
  a ser insuficiente cuando se decidió.
- **Instagram y GTM salieron de la lista de pendientes**: no se usan al lanzar,
  y eso es una decisión, no un dato que falta. Están en la constante
  `DECIDIDO_SIN_USAR`, separada de `PENDIENTES` a propósito, porque un `null`
  sin explicar se lee como olvido y la próxima sesión lo "arregla" inventando
  algo. Con Instagram en `null`, el pie no muestra el enlace y el JSON-LD no
  declara `sameAs`: el placeholder anterior apuntaba a una cuenta ajena.
- Ninguna credencial vive en el repositorio. `RESEND_API_KEY`, `LEAD_TO_EMAIL` y
  `LEAD_FROM_EMAIL` se leen sólo de `context.env` dentro de
  `functions/api/consulta.ts`.

### Fase 15 · Pulido visual y precios de lanzamiento (2026-08-14)

Refinamiento sobre la dirección aprobada, sin rediseñar y sin tocar las demos.
El detalle de cada decisión está en `docs/coordination/CLAUDE_STATUS.md`.

- El fundido de la pieza del hero pasó a ser asimétrico: 10 % a la izquierda,
  5 % arriba y 18 % abajo. Antes difuminaba los cuatro lados y la imagen parecía
  cortada y a medio esconder.
- La microtipografía dejó las versales con tracking: ahora es caja normal, peso
  medio y gris de texto. Se lee como descriptor editorial, no como anotación.
- Número y descriptor de sección comparten tamaño y línea de base: una sola
  marca discreta, idéntica en el hero y en las seis secciones.
- Escala general un paso abajo: H1 84 → 72px, título de sección 76 → 56px, H2
  46 → 40px, precio 64 → 40px. La home bajó de 7132 a 6789px **agregando**
  contenido.
- Las anclas encuadran exacto: el script ya no suma 12px de aire (ese aire cae
  antes del borde y mostraba el fondo de la sección anterior) y respeta
  `scroll-margin-top`, que estaba ignorando.
- Un solo lenguaje de interacción: el relleno y el trazo avanzan desde la
  izquierda con la curva de la regla del índice. Todo en CSS.
- Precios: $350.000 / $250.000 → **$100.000 / $80.000**, con "Desde" y la nota
  _Precio de lanzamiento_. Sin tachados ni porcentajes: no hay precio anterior
  que tachar. Se agregó qué incluye en una línea y la frase que resuelve la
  objeción del dominio.

### Fase 14 · Dirección de arte de Brio Studio (2026-08-14)

Rediseño visual de la home; las cuatro demos no se tocaron. El nombre comercial
es **Brio Studio**. La home se compone como un impreso técnico: cada sección es
una entrada numerada de un índice, con regla que corre hasta el borde. Menos
cajas, tipografía como imagen en el hero y una sola pieza de obra que sangra
por el borde derecho.

### Fase 13 · Auditoría de lanzamiento y cierre de pendientes (2026-08-14)

- El formulario **transmite de verdad**: `functions/api/consulta.ts` es una
  Pages Function que intenta webhook y Resend con `Promise.allSettled`. Sin
  destino configurado responde 503 y nunca finge éxito. Antes redirigía a
  `/gracias` pasara lo que pasara.
- Antispam sin servicio pago: honeypot más duración de llenado medida con
  `performance.now()` en el cliente. Comparar contra el reloj del servidor
  rechazaba envíos legítimos por desfasaje horario.
- Auditoría de contraste sobre **píxeles renderizados**, no sobre el DOM: 1190
  elementos, incluidos los controles de sólo ícono (WCAG 1.4.11).
- `npm run listo-produccion` es la puerta que revisa `dist/` antes de publicar.

### Fase 12 · Rediseño de las cuatro demos (2026-08-14)

La V2 quedó aprobada como base con una deuda declarada: las cuatro demos
seguían siendo las anteriores. Ahora tienen fotografía real, alojada localmente
y documentada en `docs/ASSETS.md`.

La prueba de que no son una plantilla recoloreada está en que lo que cambia no
es el color: Filo usa mono en versales y radio 0; Mora, serif con itálicas y
píldoras; Elena, serif en todo el cuerpo con una tapa construida en CSS; Nodal,
sans neutra con un eje de cotas. Comparten sólo el marco del estudio.

Herramienta nueva: **`scripts/audit-contraste.mjs`**. Mide los píxeles realmente
pintados en vez de deducir el fondo subiendo por los ancestros, porque eso
miente cuando el texto va sobre una foto o sobre una capa con `z-index`
negativo. La versión que deducía daba 13 falsos positivos sobre 45. Hoy: 1150
nodos de texto en 8 páginas y 2 anchos, ninguno por debajo del mínimo AA.

Tres bugs que sólo aparecieron mirando:

1. El contenido quedaba **detrás del encabezado fijo** (barra de 73 px, eyebrow
   en y=54). Invisible al cargar porque la barra es transparente arriba de todo.
2. El encabezado **se pisaba a 360 px**.
3. Cloudflare respondía **`308` de `/demos/barberia` a `/demos/barberia/`**,
   contra un `trailingSlash: 'never'` y un canonical sin barra. Se corrigió con
   `build.format: 'file'`. Verificado con `curl -I` sobre el deployment, no
   supuesto.

Cobertura: 115 → 145 → **209 E2E**. Ninguna prueba se borró ni se debilitó.

### Fase 11 · Rediseño visual y comercial V2 (2026-08-14)

Dirección _Taller nocturno_: planos alternados noche/papel, escala tipográfica
recomprimida con piso de 15 px y radios escalonados. Aprobada como base.

> **`main` = `2deda91`** (merge, padres `ab8cf01` + `afb692d`).
> Antes estaba en `ab8cf01`. El historial completo de Codex y de Claude quedó
> preservado: sin rebase, sin squash, sin cherry-pick.
>
> Las ramas y los Worktrees **no se borraron**:
> `codex/redisenio-identidad-humana` sigue en `3f1a052` y
> `claude/compactar-conversion-final` en `afb692d`.
>
> **Producción sigue sin publicar.** Sólo hay previews `noindex`.

El usuario reasignó explícitamente la integración final a Claude en la tercera
sesión, reemplazando el pendiente anterior que la dejaba en manos de Codex.

| Fase                                         | Estado                           |
| -------------------------------------------- | -------------------------------- |
| 0 · Auditoría, skills, Engram, documentación | ✅                               |
| 1 · Producto y diseño                        | ✅                               |
| 2 · Base técnica                             | ✅                               |
| 3 · Página principal                         | ✅                               |
| 4 · Portfolio conceptual                     | ✅                               |
| 5 · SEO, legales y medición                  | ✅ (medición preparada, apagada) |
| 6 · Revisión visual y técnica                | ✅ (Lighthouse medido)           |
| 7 · Cloudflare y handoff                     | ✅ preview desplegada            |
| 8 · Rediseño de identidad humana             | ✅ listo para revisión           |
| 9 · Compactación comercial                   | ✅ integrada                     |
| 10 · Integración en `main`                   | ✅ `2deda91`                     |
| 11 · Rediseño visual y comercial V2          | ✅ aprobado como base            |
| 12 · Rediseño de las cuatro demos            | ✅ en preview, sin integrar      |

### Integración 2026-08-13 (Claude, integrador designado)

Merge `--no-ff` de `claude/compactar-conversion-final` en `main`. Se usó
`--no-ff` a propósito: `main` era ancestro directo y un fast-forward no dejaría
un punto de integración trazable.

Antes de integrar se verificó que la rama contenía **todo** el trabajo previo:
`git log codex/redisenio-identidad-humana ^claude/compactar-conversion-final`
devolvió vacío, y `3f1a052` y `ab8cf01` son ambos ancestros. El merge no tuvo
conflictos.

**Bug corregido durante la revisión final** (`afb692d`): las maquetas del hero
recortaban 7 px del bloque de Nodal a 768 px. La simplificación de las celdas
estaba atada a `@media (max-width: 420px)` —el ancho del viewport— pero la celda
más chica de todo el rango no está en el celular: está en 768, donde el hero ya
es de dos columnas y la del mosaico queda muy angosta. Ahí caían a 163×131 sin
recibir la simplificación. Ahora lo deciden container queries sobre el ancho real
del mosaico y de la celda; a 768 la celda pasa a 163×163. Se agregó una prueba
que recorre los cinco anchos y falla si algún hijo sobresale del recorte.

Validación **desde `main`** después del merge: `npm run verify` aprobado
(Prettier limpio, 0 errores y 0 advertencias de TypeScript en 43 archivos, 9
unitarios, build de 9 páginas), **115 E2E aprobadas** y 3 omisiones previstas,
sin overflow ni errores de consola en los cinco anchos, hero con `opacity: 1` y
mosaico 4/4 ya en el primer render.

### Compactación comercial 2026-08-13 (Claude, `claude/compactar-conversion-final`)

Arquitectura final: navegación · hero · dos soluciones · portfolio · proceso ·
FAQ · contacto · footer.

- **Se eliminó la sección de resultados**: repetía el mensaje del hero.
- **Se eliminó la sección independiente de precios**: repetía los importes de
  los paquetes. El ancla `#precios` vive ahora dentro de Soluciones, así el
  enlace de la navegación sigue funcionando.
- **El hero dejó de usar `reveal`.** Esa era la causa del destello de contraste
  bajo al cargar: `.js .reveal` arranca en `opacity: 0` y `.js` se agrega antes
  del primer paint, así que el contenido crítico esperaba al
  `IntersectionObserver`. Regla nueva: lo que está sobre el fold se pinta con el
  HTML.
- El portfolio muestra **"Qué resuelve"** en lugar de decisiones de diseño, y
  aclara una sola vez que son proyectos conceptuales.
- Proceso convertido en franja compacta; FAQ reducida a cuatro preguntas de
  decisión.

| Medida             | Antes     | Después       | Objetivo pedido |
| ------------------ | --------- | ------------- | --------------- |
| Alto desktop 1440  | 9.899 px  | **6.236 px**  | 6.500–7.500     |
| Alto mobile 390    | 14.088 px | **10.005 px** | 9.500–11.000    |
| Palabras (desktop) | 1.042     | **794**       | —               |
| Hero desktop       | 1.001 px  | **618 px**    | 750–850         |

Desktop y hero quedaron **por debajo** del rango pedido. No se rellenó con
espacio vacío para alcanzarlo: la consigna era compactar y no hay superficie
muerta que agregar sin contradecirla.

Playwright pasó de 107 a **113 aprobadas** (3 tests nuevos por proyecto): hero
sin `reveal`, portfolio sin jerga de diseño y home sin mensajes ni precios
repetidos.

### Rediseño 2026-08-13

- Hero editorial de dos columnas con una retícula compacta 2×2: cuatro recortes
  reconocibles, sin páginas comprimidas ni superficies vacías. Mide 927 px a
  1024 y 1.020 px a 1440.
- La oferta se organiza en dos caminos comerciales: empresa/negocio y
  persona/marca personal, con los mismos precios existentes.
- Los seis problemas se condensaron en tres resultados y el proceso pasó de
  cinco pasos a tres. La sección repetida de servicios fue eliminada.
- Portfolio muestra los cuatro proyectos con capturas 1440×900, objetivo,
  decisión de diseño y acceso a la demo completa. Ya no usa switcher.
- Navegación, CTA móvil, wordmark, formulario y footer comparten una jerarquía
  mínima de 16 px y objetivos principales de al menos 48 px.
- El formulario conserva validación, UTMs, honeypot, WhatsApp y `/gracias`; los
  tests interceptan la navegación externa para no transmitir datos durante E2E.
- Medición local del build: 14 pedidos, 302.660 bytes transferidos, LCP 164 ms y
  CLS 0 en el entorno de prueba. No reemplaza una medición Lighthouse pública.

---

## Estado inicial encontrado

El directorio estaba **completamente vacío** salvo el andamiaje de agente que se
había instalado minutos antes en esta misma sesión (`scripts/`, `.claude/`,
`.atl/`). No era repositorio git. No había código previo que preservar.

La base de Engram existía pero estaba **vacía** (0 observaciones, 0 proyectos),
lo que confirma con evidencia —y no por ausencia de contexto— que no había
estado anterior.

---

## Hecho

### Infraestructura

- Git inicializado en `main`; primer checkpoint estable `fb42676`
- Astro 7.2.1 + TypeScript estricto + Tailwind v4.3.3
- Cuatro fuentes variables servidas localmente desde `node_modules`
- Sistema de skeletons AST adaptado de proyectos anteriores, con raíces
  autodetectadas y guard _fail-open_. El índice actual cubre 11 archivos
  `.ts/.tsx`; **no cubre los 36 `.astro`**, que se navegan con `rg` y lecturas
  acotadas.
- Prettier con plugins de Astro y Tailwind

### Sitio

- **Home** con 8 secciones: hero, soluciones, resultados, portfolio, proceso,
  precios, FAQ y contacto
- **Cuatro demos conceptuales**: `/demos/barberia`, `/demos/cafeteria`,
  `/demos/escritor`, `/demos/empresa`
- **Legales y utilitarias**: `/privacidad`, `/terminos`, `/gracias`, `/404`
- `robots.txt` y `sitemap-index.xml` generados desde la config
- Imagen OG 1200×630 y favicon generados por script

### Pieza protagonista

El hero presenta cuatro recortes editoriales compactos. El portfolio usa cuatro
capturas locales a 1440×900 tomadas de las demos reales y enlaza a cada proyecto
completo. La home no intenta comprimir páginas enteras en un panel interactivo.

### Medición

Preparada y **apagada**. `analytics.gtmId` es `null`, así que no se inyecta
ningún script. El `dataLayer` existe y ya emite `lead_form_submit`,
`lead_whatsapp_click` y `demo_view`. Las UTMs y el `gclid` se preservan durante
la sesión en `sessionStorage` y se adjuntan al mensaje de WhatsApp.

### Engram

Actualizado de 1.10.10 a **1.20.0**, verificado por SHA-256 contra
`checksums.txt`. Base preservada y respaldada. Proyecto canónico
`landing-proyecto` confirmado con `mem_current_project`. En la sesión actual las
herramientas `mem_*` están operativas y `mem_doctor` devuelve 4/4 controles
correctos. Se recuperaron las 13 observaciones anteriores y se registró el
relevamiento del skeleton. MCP probado con un handshake real: 18 herramientas.
Detalle en `docs/ENGRAM.md`.

### Skills

Instaladas y documentadas 10 skills externas más `premium-landing-ux`, la propia
del proyecto, en las dos rutas (Claude Code y Codex). Detalle y revisiones
fijadas en `docs/EXTERNAL_SKILLS.md`.

---

## Tests

Todo verde al 2026-08-13.

| Suite                 | Resultado                         |
| --------------------- | --------------------------------- |
| `npm run lint`        | ✅ Prettier limpio                |
| `npm run typecheck`   | ✅ 0 errores en 48 archivos       |
| `npm test`            | ✅ 9 unitarios                    |
| `npm run build`       | ✅ 9 páginas                      |
| `npx playwright test` | ✅ **107 pasan**, 3 skipped       |
| Preview pública       | ✅ **9 rutas + 404 + formulario** |

Los 3 skipped son tests de menú móvil que no aplican al proyecto de escritorio.

Los unitarios son guardas de arquitectura: fallan si alguien escribe un precio,
un número de WhatsApp o el dominio a mano fuera de `src/config/site.ts`, o si el
sitemap vuelve a incluir rutas no indexables.

---

## Lighthouse — medido, no estimado

Medido el 2026-08-13 sobre el build estático servido con Brotli
(`node scripts/serve-dist.mjs`), que es lo que hace Cloudflare. Lighthouse
corrido contra el Chromium de Playwright por CDP.

### Home

|                | Celular     | Escritorio | Objetivo              |
| -------------- | ----------- | ---------- | --------------------- |
| Performance    | **97**      | **100**    | ≥ 90                  |
| Accessibility  | **100**     | **100**    | ≥ 95                  |
| Best Practices | **100**     | **100**    | ≥ 95                  |
| SEO            | **100**     | **100**    | ≥ 95                  |
| LCP            | **2,1 s**   | 0,5 s      | < 2,5 s               |
| CLS            | **0**       | 0          | < 0,1                 |
| TBT            | **0 ms**    | 0 ms       | proxy de INP < 200 ms |
| Peso total     | **142 KiB** | 142 KiB    | < 1,5 MB              |

### Demos (accesibilidad)

`/demos/barberia` · `/demos/cafeteria` · `/demos/escritor` · `/demos/empresa`:
**100** las cuatro.

`/demos/escritor` da Performance 97 y **SEO 66**. El SEO bajo es correcto y
esperado: el único fallo es `is-crawlable`, porque las demos van con `noindex` a
propósito.

### Detalle del transporte

11 pedidos, 142,6 KB transferidos, 269,7 KB descomprimidos. De eso, **7,8 KB son
JavaScript**. Las fuentes son 107 KB: el navegador baja sólo 4 de los 14 archivos
gracias a `unicode-range`.

### Cuidado al re-medir

Medir **con compresión**. Sin Brotli los mismos assets dan Performance 92 y LCP
2,7 s en celular, y eso no representa producción: Cloudflare comprime siempre.
Por eso `scripts/serve-dist.mjs` comprime.

---

## Bugs encontrados y corregidos

1. **Menú móvil transparente.** El panel no cubría el contenido y se veía el
   hero abajo, con un CTA duplicado. Se pasó a `fixed inset-x-0 top-18 bottom-0`.
2. **El `IntersectionObserver` del botón de WhatsApp nunca disparaba.** El
   marcador tenía altura 0 y, ante un salto de scroll, pasaba de no-intersectar
   por abajo a no-intersectar por arriba sin cruzar ningún umbral. Se reemplazó
   por comparación de posiciones con `requestAnimationFrame`.
3. **Objetivos táctiles de 36px y 20px** en el conmutador de vista y en los
   enlaces de contacto. Subidos a 44px.
4. **`'ResizeObserver' in window`** estrechaba el tipo de `window` a `never` en
   la rama else y rompía el typecheck. Cambiado por `typeof`.
5. **Las maquetas del hero se veían vacías en escritorio.** Se rediseñó el
   sistema: lienzo fijo + escalado, en vez de componentes fluidos estirados.
6. **Jerarquía de encabezados rota** (`h1` → `h3`). Las maquetas del hero usaban
   `<h3>` y se colaban en el índice del documento. Son dibujos de otro sitio, no
   contenido de esta página: pasaron a `<p class="titulo">`. Lo detectó
   Lighthouse; subió la accesibilidad de 99 a 100.
7. **Contraste insuficiente en las demos.** 33 valores de alfa por debajo de
   4,5:1 en las cuatro maquetas, más la terracota `#bd6039` de la cafetería, que
   daba entre 3,44 y 4,29 (también en el botón con texto blanco). Se calcularon
   los alfa mínimos por mundo con la fórmula WCAG y se oscureció la terracota a
   `#9d4a2a` (5,33 / 5,99 / 4,89 / 6,09 en blanco). Las cuatro demos pasaron a
   accesibilidad 100.
8. **Demos `noindex` dentro del sitemap.** El filtro sólo excluía `/gracias`, por
   lo que las cuatro demos conceptuales aparecían en XML aunque sus páginas
   pedían no indexación. Se excluyó `/demos/*` y se agregó una guarda unitaria.

---

## Preview de Cloudflare Pages

Publicada el 2026-08-13 sin conectar dominio ni habilitar producción:

- Proyecto: `landing-proyecto-preview`
- Entorno y rama: `Preview` · `codex-preview`
- Deployment ID vigente: `a3ebfac8-89e8-4c5b-bab5-d2649b6f6aa4`
- URL estable de rama:
  `https://codex-preview.landing-proyecto-preview.pages.dev`
- URL inmutable:
  `https://a3ebfac8.landing-proyecto-preview.pages.dev`
- Source publicado: `9934058`.
- Artefacto: 52 archivos de `dist`, incluido `dist/_headers`
- Wrangler: OAuth limitado a `account:read`, `user:read` y `pages:write`

El inventario previo contenía sólo `registro-capacitaciones-sigeos`; se listó
para evitar colisiones y **no se modificó**. Se creó exclusivamente
`landing-proyecto-preview`.

La auditoría pública del rediseño con `scripts/verify-preview.mjs` confirmó:

- las nueve rutas por HTTPS y sin recursos fallidos;
- cero errores de consola y cero pedidos o nodos de GTM/Google Analytics;
- `X-Robots-Tag: noindex, nofollow` en todas las respuestas;
- validación vacía, foco y anuncio accesible del formulario;
- armado del mensaje de WhatsApp y redirección a `/gracias/`, interceptados sin
  enviar datos a WhatsApp;
- una URL inexistente responde 404 con la página personalizada. `/404` es una
  URL explícita y Cloudflare la sirve con 200; el fallback desconocido es el que
  lleva el status 404 correcto.

---

## Pendiente

### Bloqueante para publicar

**Ninguno.** `npm run listo-produccion` pasa en verde: no queda un solo dato de
mentira en `dist/`. La constante `PENDIENTES` de `src/config/site.ts` se borró,
porque una lista vacía se revisa y no dice nada, mientras que su ausencia es una
afirmación. Si algún día vuelve a faltar un dato, se agrega de nuevo.

Todo lo que estaba pendiente quedó cargado con valores reales:

| Dato                     | Valor                                     |
| ------------------------ | ----------------------------------------- |
| `site.name`              | Brio Studio                               |
| `site.url`               | `https://briostudio.com.ar`               |
| `contact.email`          | `briostudiocontacto@gmail.com`            |
| `contact.whatsapp`       | `5491158707302`                           |
| `legal.responsableLegal` | Francisco Ismael Schuhmann                |
| `legal.cuit`             | `20-43083645-6`                           |
| `persona.nombre` / `rol` | Francisco Schuhmann · diseño y desarrollo |
| `forms.endpoint`         | `/api/consulta`                           |

`legal.razonSocial` se renombró a **`legal.responsableLegal`**. Brio Studio es
un nombre de fantasía y detrás no hay sociedad inscripta: llamar "razón social"
a una persona humana sugiere una figura jurídica que no existe, y las dos
páginas legales leen ese campo. Las dos ahora dicen quién responde y aclaran que
Brio Studio es el nombre comercial. No se declara domicilio comercial porque no
hay uno que declarar.

El destino del formulario (`RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`)
está cargado en Preview y Production, con `send.briostudio.com.ar` verificado en
Resend, y la entrega real a Gmail está confirmada.

**Fuera de la lista por decisión, no por olvido** — en `DECIDIDO_SIN_USAR`:

- `contact.instagram` — el estudio no abre cuenta al lanzar. En `null`, el pie
  no muestra el enlace y el JSON-LD no declara `sameAs`.
- `analytics.gtmId` — no se activa medición al lanzar. En `null`, no se inyecta
  ningún script y la política declara que no hay cookies de análisis.

### No bloqueante

- [x] ~~Medir Lighthouse.~~ **Hecho.** Ver la sección de arriba. Todos los
      objetivos cumplidos. Falta re-medir contra el dominio real cuando se
      publique.
- [ ] Crear `public/_headers` con la CSP definitiva (ver `docs/DEPLOY.md`).
      Falta comprobar si el script inline que agrega la clase `js` necesita hash.
- [ ] Confirmar que Claude Code lista las skills nuevas en una sesión limpia.
- [ ] Páginas de segmentación previstas en `segmentRoutesPlanned`
      (`/webs-para-negocios`, `/landing-para-google-ads`, etc.). No son del MVP;
      la arquitectura ya las contempla.
- [x] Primer checkpoint estable creado: `fb42676`, con 92 archivos versionados.
- [x] Preview no indexable publicada y verificada en Cloudflare Pages.

---

## Estado de las aplicaciones

Codex ya cargó el MCP actualizado: `mem_current_project`, `mem_context`,
`mem_search`, `mem_save`, `mem_doctor` y `mem_session_summary` fueron comprobadas
en vivo. Claude Code debe confirmar su propia carga en una sesión nueva; no se
presupone su estado desde Codex.

---

## Archivos importantes

| Archivo                                       | Qué es                                           |
| --------------------------------------------- | ------------------------------------------------ |
| `src/config/site.ts`                          | **Toda** la configuración comercial. Empezá acá. |
| `src/data/worlds.ts`                          | Los cuatro mundos y su argumento de diseño       |
| `src/data/content.ts`                         | Copy estructurado de la home                     |
| `src/styles/global.css`                       | Tokens del sistema de diseño (`@theme`)          |
| `src/components/sections/WorldSwitcher.astro` | La pieza protagonista                            |
| `scripts/capture-portfolio.mjs`               | Capturas reproducibles de las cuatro demos       |
| `src/scripts/form.ts`                         | Validación y derivación a WhatsApp               |
| `src/scripts/utm.ts`                          | Preservación de UTMs                             |
| `scripts/shots.mjs`                           | Capturas de revisión visual                      |
| `scripts/serve-dist.mjs`                      | Server estático en primer plano para los tests   |
| `docs/DESIGN_SYSTEM.md`                       | Fuente de verdad del diseño                      |
| `docs/DEPLOY.md`                              | Procedimiento de Cloudflare                      |
| `docs/coordination/PROTOCOL.md`               | Ramas, Worktrees, handoffs e integración         |

---

## Última fase — precio único y dominio fuera del paquete

Rama `claude/precios-200k-sin-dominio`. Dos cambios de producto, no de diseño:

- Los dos paquetes pasan a `priceFrom: 200000`. Antes eran 100.000 (empresas) y
  90.000 (personal). Ahora valen lo mismo: la diferencia entre ellos es el
  **público**, no el precio.
- Se cae `'Dominio conectado'` del `incluye` de los dos paquetes y del hero.

El segundo cambio cierra una **contradicción que ya existía en el sitio**: la
home prometía "Dominio conectado" mientras `terminos.astro` decía que los
importes "no incluyen el costo del dominio". Ganan los términos.

Lo que SÍ se conserva, a propósito: la línea de `Scope.astro` que ofrece
encargarse del dominio si el cliente no lo tiene. Ofrecer el servicio no es lo
mismo que incluirlo en el precio.

Dos pruebas E2E hubo que corregir porque **codificaban una suposición
accidental**: que cada paquete tiene un precio distinto.

- `los precios salen de la config centralizada` usaba `getByText(importe)`, que
  con precios iguales resuelve a dos nodos y rompe por modo estricto. Ahora
  recorre los `.pliego` en orden y compara cada `.pliego__monto` con su servicio.
  Queda **más fuerte**: verifica que el importe esté en el paquete correcto.
- `la home no repite... los precios` exigía exactamente 1 ocurrencia por importe.
  Ahora espera una ocurrencia **por paquete que use ese precio**, que es el
  requisito real: atrapar el importe repetido fuera de su paquete.

El guard se verificó en negativo: filtrando el precio al hero a propósito, la
prueba falla con "debería aparecer 2 vez/veces". No se debilitó la suite.

## Etapa: SEO y AEO para buscadores de IA — rama `claude/seo-aeo`

Commit `ccd8454`, salido de `claude/v2-cuatro-mundos` en `721711c`. Cinco
archivos, 533 inserciones, **ningún archivo de la V2 tocado**.

### Qué se auditó y qué estaba bien

El SEO técnico ya estaba sólido y conviene no volver a discutirlo:

- Salida estática: el HTML llega completo sin ejecutar JavaScript, que es como
  leen los bots de IA. `GPTBot/1.2` y `OAI-SearchBot/1.0` devuelven **200 con
  los 88 KB** (verificado con `curl` contra producción).
- `functions/_middleware.ts` resuelve con 301 los tres hosts que Pages sirve en
  paralelo. La autoridad queda consolidada en un dominio.
- `robots.txt` sale de la config, permite todo y sólo bloquea `/gracias`.
- `sitemap-index.xml` responde 200 con `application/xml`. **Es la URL que se
  envía a Google Search Console y a Bing Webmaster.**
- Sin `aggregateRating` ni testimonios inventados. Cuesta el rich snippet de
  estrellas y está bien pagado.

### Los cinco defectos que se corrigieron

1. **No existía `FAQPage`.** `Preguntas.astro` afirmaba en un comentario que el
   esquema de FAQ "sigue viviendo en los datos" y no había `FAQPage` en ningún
   archivo del repositorio. Las cuatro preguntas de `content.ts` son las que
   alguien le escribe a un asistente antes de encargar una web, y estaban
   publicadas como texto decorativo dentro de un `<details>`.
2. **`BaseHead` descartaba el `title` de la home.** Para `path === '/'` armaba
   `marca — tagline` e ignoraba el prop, así que la única página indexable del
   sitio no nombraba el servicio. Ahora el prop manda en todas las rutas:
   `Diseño de páginas web y landing pages — Brio Studio`, 50 caracteres.
3. **El grafo no decía quién responde.** Se agregó el `Person` del responsable
   enlazado como `founder`, condicional a que `persona.nombre` siga siendo un
   dato real.
4. **Faltaban teléfono y ciudad.** `telephone` deriva de `contact.whatsapp` en
   E.164 y la `PostalAddress` toma la localidad de `legal.jurisdiccion`. Sin
   `streetAddress`: no hay domicilio público que declarar.
5. **Sin `lastmod` ni `llms.txt`.** El sitemap ahora publica `lastmod` (Bing lo
   usa para priorizar rastreo, y Bing pesa doble porque ChatGPT se apoya en su
   índice), y `/llms.txt` entrega 3,9 KB de texto plano derivado de la config
   contra los 88 KB del HTML.

De paso se quitó `priceValidUntil: undefined`, que era código muerto.

El grafo de la home pasó de 5 nodos a 6: `ProfessionalService`, `WebSite`,
`Person`, dos `Service` y `FAQPage` con sus 4 pares pregunta/respuesta.
Verificado parseando el JSON-LD de `dist/index.html`, no leyéndolo a ojo.

### Lo que NO se hizo, y es el trabajo que queda

**El sitio tiene UNA sola página indexable de contenido.** El sitemap lleva `/`,
`/privacidad` y `/terminos`; las dos últimas son legales. Ningún dato
estructurado sustituye contenido que no está escrito.

Las seis rutas de `segmentRoutesPlanned` en `src/config/site.ts` siguen sin
construirse, y ahí está el SEO de verdad: `/webs-para-negocios`,
`/webs-para-profesionales`, `/webs-para-escritores`,
`/webs-para-marcas-personales`, `/landing-pages`, `/landing-para-google-ads`.

Decisión pendiente de revisar, no un defecto: las cuatro demos tienen `noindex`
porque son negocios ficticios. Están rotuladas "Proyecto conceptual" en tarjeta,
barra y pie, así que el riesgo de confusión ya está mitigado — y lo que se
esconde son cuatro páginas de prueba visual real.

---

## Próxima acción exacta

El rediseño está integrado, pusheado y **en producción** desde el 2026-12-06.
No hay trabajo de código pendiente. Lo que queda es de panel, no de repo, y
ahora sí está desbloqueado porque el sitio nuevo ya es el que se sirve:

1. Enviar `https://briostudio.com.ar/sitemap-index.xml` en Google Search
   Console (el recurso ya es `sc-domain:briostudio.com.ar`).
2. En Bing Webmaster **importar desde GSC**, que trae verificación y sitemap de
   una, en vez de cargarlo a mano.
3. Confirmar en el panel de Cloudflare que los bots de IA no están bloqueados:
   Security → Bots con "Block AI bots" en **Do not block** y Bot Fight Mode en
   **Off**, y AI Crawl Control permitiendo al menos `OAI-SearchBot` y
   `ChatGPT-User`. Esto **no se puede verificar desde afuera**: falsificar el
   user-agent con `curl` da 200 igual, porque Cloudflare identifica a los bots
   verificados por IP.
4. Activar Crawler Hints (IndexNow) en Caching → Configuration.
5. Validar el JSON-LD de la home en el Rich Results Test de Google. **Ojo con
   el porqué, que cambió:** esto ya NO es para que se muestre el `FAQPage`.

> **El resultado enriquecido de FAQ está muerto, y no es opinión.** El
> changelog de Google Search Central lo dice con fecha: el 8 de mayo de 2026,
> _"Deprecating the FAQ rich result feature · This feature will no longer
> appear in Google Search starting May 7, 2026"_, y el 15 de junio de 2026
> retiraron su documentación. En la Search Gallery **FAQ ya no figura** entre
> los tipos soportados: están Q&A, Review snippet y Speakable, FAQ no.
>
> O sea que el `FAQPage` de la home **nunca va a verse como acordeón en
> Google**, y eso no es un defecto a corregir. Se deja porque es marcado
> semántico válido que no cuesta nada y lo leen otros consumidores, pero que
> nadie pierda una tarde persiguiendo por qué no aparece.
>
> El Rich Results Test sigue valiendo la pena por lo OTRO que declara la
> home: `ProfessionalService` —que es un `LocalBusiness`— con su dirección,
> idioma y zona de servicio, y los dos `Service` con su `Offer` en ARS. Para
> validar el grafo completo, incluidos los tipos que Google no muestra,
> conviene `validator.schema.org` en vez del test de Google.

Queda **una** decisión abierta, que no es una tarea:

- **La rama de Codex.** `codex/redisenio-identidad-humana` es otra dirección
  visual sobre la misma home y ahora diverge fuerte. Hay que decidir si se
  archiva o se reconvierte; integrarla tal cual pisaría lo que acaba de salir.

> El bloque anterior de esta sección describía un árbol de trabajo con la V2
> sin commitear y `verify` en rojo. Eso se resolvió hace varias fases y el
> texto quedó colgado: el handoff estuvo meses apuntando a un estado que ya no
> existía. Si volvés a leer algo así acá, verificá contra `git` antes de
> actuar.
