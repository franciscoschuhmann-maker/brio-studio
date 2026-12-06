# Estado de Claude Code

Sólo Claude Code actualiza este archivo. Codex es dueño de `CODEX_STATUS.md`.

- **Agente:** Claude Code
- **Rol:** integrador designado
- **Fecha:** 2026-12-06
- **Worktree:** `E:\APPS\BRIO STUDIO\LANDING PROYECTO`
- **Rama de git:** `main` (el trabajo venía de `claude/rediseno-brio`)
- **`main`:** **integrada** en el merge `fc70e02`, de `2cd91ad` al rediseño
  completo. 12 commits. Sin conflictos.
- **Pusheada:** **sí**, hasta `8c7a6a1` en `origin/main`.
- **Desplegada:** **sí**, 2026-12-06. Deployment
  `https://499b201b.landing-proyecto.pages.dev`; 28 archivos nuevos sobre 142
  ya subidos. Pages tiene Git Provider = No: **el push nunca dispara build**,
  el deploy es siempre manual con
  `npx wrangler pages deploy dist --project-name=landing-proyecto --branch=main`.
  Verificado por HTTPS, no por la salida del comando: `briostudio.com.ar`
  sirve el `<title>` nuevo, `llms.txt` con tilde y `fd4614` en el CSS, con
  cero `ff5b1f`.

  > Dos tropiezos del deploy que vale la pena no repetir. Wrangler pedía
  > `wrangler login` porque el token guardado había vencido y no se refresca
  > en un entorno no interactivo. Y en `cmd.exe`, `cd` a otra UNIDAD no
  > cambia de unidad: hay que usar `cd /d` —o `pushd`, que anda en cmd y en
  > PowerShell—. Las dos veces el síntoma fue el mismo `ENOENT` buscando
  > `dist` en la carpeta equivocada. Lo más simple es pasarle la ruta
  > absoluta al `dist` y olvidarse del directorio actual: el proyecto no
  > tiene `wrangler.toml`, así que no necesita que estés parado adentro.

- **Estado:** `verify` verde · **327** e2e verdes · `listo-para-produccion.mjs`
  sin datos de mentira en los 24 archivos del build
- **Codex:** no estaba integrando. Su rama
  `codex/redisenio-identidad-humana` sigue sin integrar y su estado la deja
  esperando revisión comercial. **Esa rama ahora diverge fuerte**: es otra
  dirección visual sobre la misma home.

---

## Etapa: dirección visual "tinta y brasa" (última)

La home se rehizo entera desde una maqueta compartida. El detalle está en
`docs/PROJECT_STATE.md` § Fase 25. Acá va sólo lo que importa para el handoff.

### Lo que hay que saber antes de tocar nada

**1 · Las anclas de la home cambiaron de nombre.**

```
#soluciones → #servicios        #portfolio → #trabajos
```

Si tenés algo apuntando a las viejas, está roto. El pie y la barra de las
demos lo estaban y ya se arreglaron. Hay un test nuevo en
`tests/e2e/anclas.spec.ts` que recorre las ocho páginas y falla si un `href`
con almohadilla no encuentra su `id`.

**2 · `brio.css` no vive en ninguna capa, y eso es deliberado.**

El CSS sin capa va DESPUÉS de todas las capas en la cascada, así que le gana a
`@layer base` (los tokens del tema) y a `@layer utilities` (Tailwind) sin
pelear por especificidad y sin un solo `!important`. Es lo que permite que la
home tenga paleta fija mientras el resto del sitio sigue al tema.

Si movés `brio.css` adentro de una capa, se cae todo eso de golpe.

**3 · La regla que más veces mordió.**

`global.css` pinta `color` y `font-family` DIRECTAMENTE sobre `h1..h4` dentro
de `@layer base`. Una declaración puesta en el elemento **no se vence
heredando**: por más que la sección declare el color, el título se repinta
con el del tema y queda tinta sobre tinta.

Pasó tres veces en una sola pasada. Cada clase de título nueva hay que sumarla
a la lista de `brio.css`. Y ahora hay un guardián en `home.spec.ts` que
recorre TODOS los títulos de la home y nombra el que falta.

**4 · Lo compartido asume cosas del hero.**

`nav.ts` preguntaba por `.hero` para decidir el tono de la barra, y
`whatsapp.ts` busca `[data-hero-end]` para saber cuándo mostrar el globo. Los
dos fallaban en silencio con la portada nueva: la barra arrancaba con texto a
1.1:1 y el globo aparecía desde el scroll 0.

Si agregás una portada nueva, esas dos marcas van con ella.

**5 · El tono del acento lo decide la superficie, no el componente.**

`brasa-500` y `brasa-600` NO son intercambiables. El 500 da 6.38:1 sobre tinta
y 2.78:1 sobre papel; el 600 al revés. WCAG 1.4.11 pide 3.

Por eso `.brio-btn--brasa` no elige color: lo pide con `var(--brio-accion)`, y
`.brio-sec--hueso`, `.estudio` y `.contacto` declaran el suyo. Si agregás una
superficie clara con un botón de acción, declarale las tres variables o el
botón va a salir con el tono de tinta y nadie lo va a notar a ojo.

**6 · La home lleva `temaFijo` y no tiene interruptor.**

Es la misma prop que usan las demos. Saca el botón y clava los tokens: sin lo
segundo, todo lo que la paleta no repinta explícito seguía al tema guardado.
`tests/e2e/tema.spec.ts` compara la home consigo misma con y sin preferencia y
exige que sea idéntica.

**7 · La marca es SVG y el isotipo se llena si tocás el sentido del path.**

La B es un solo path con cuatro subcaminos: dos cuerpos en un sentido de giro
y dos contraformas en el contrario. Con `fill-rule: nonzero` eso es lo único
que hace los huecos. Un optimizador de SVG que normalice el sentido llena la
letra sin romper nada del código. Está en CLAUDE.md y lo vigila
`tests/e2e/marca.spec.ts`, que lo dibuja en un canvas en vez de leer
atributos.

El logotipo es Outfit 700 con tracking -45/1000 em, convertido a contornos.
Outfit NO está instalada en el proyecto: se usó para generar el path y nada
más. Si hay que regenerarlo, `docs/LOGO_NUEVO.md` tiene todos los números.

**8 · El acento del sitio ya no es un color propio: es el de la marca.**

`--color-marca: #fd4614` es la fuente y `--color-brasa-500` la referencia con
`var()`. Tailwind v4 lo resuelve bien dentro de `@theme` —verificado en el CSS
construido, no asumido—. Eran dos naranjas a ΔE ≈ 8.

La regla que hay que respetar si tocás la paleta: **500 para tinta, 600 para
papel.** No son dos tonos a elección, son dos superficies. Medido en la home
construida con el fondo real de cada elemento: el 500 da 5.71 · 5.35 · 5.00
sobre tinta-950/900/800, y el 600 da 5.91 · 5.19 · 4.62 sobre
blanco/hueso-50/100. No existe un solo `brasa-500` sobre superficie clara en
todo el sitio.

**La trampa que me costó encontrar:** la sombra del paquete destacado tenía el
acento viejo escrito a mano como `rgb(255 91 31 / 0.55)`. En DECIMAL. Un
`rg ff5b1f` sobre el fuente no lo encontraba, y sólo apareció grepeando el CSS
construido, donde Lightning CSS ya lo había pasado a `#ff5b1f8c`. Si volvés a
mover la paleta, buscá los dos formatos o revisá el `dist`.

**9 · El nombre comercial lleva tilde, y no alcanzó con `site.ts`.**

`site.name` es "Brío Studio" (í precompuesta, U+00ED). El dominio y la casilla
siguen sin tilde: son direcciones, no el nombre.

Lo que importa para la próxima vez que alguien toque el nombre: **estaba
escrito a mano en cuatro lugares.** La firma de "Quién está detrás", los cinco
prefills de WhatsApp, el test de SEO que medía el `<title>` con el nombre en
duro, y un `shortName: 'Brio'` que no usaba nadie desde que la marca pasó a
contornos.

Los de WhatsApp son el caso a recordar: viven en `href` y `data-wa-text`, o sea
**fuera del texto**. Mi primer guardián recorría sólo nodos de texto y se los
perdió a los seis. Ahora mira texto Y atributos, decodificando los `href`.

**La trampa que encontré probando en negativo:** rompí a propósito el `href`
renderizado y el test siguió pasando. No era un agujero del test: `whatsapp.ts`
**reescribe el `href` desde `data-wa-text` al cargar**, así que una
discrepancia entre las dos copias es invisible y sólo la sufre quien no tenga
JavaScript. Las unifiqué en una constante por mensaje.

### Qué NO toqué, y por qué

- **La superficie del panel del menú móvil** sigue en papel claro, y eso es
  deliberado: es una hoja modal con el contraste, el foco y la trampa de
  tabulación ya resueltos. Sí se le corrigió la tipografía y el color del
  botón, que hablaban el idioma del tema anterior. Vive fuera del `<header>`
  —ver el bug de `backdrop-filter` en `Nav.astro`— así que necesita sus
  propios selectores.
- **`src/components/sections/`** quedó entero aunque la home ya no lo use, para
  que el diff del rediseño se pueda leer. Lo mismo `src/scripts/visor.ts`.
- **El interruptor de tema.** En la home ya no hace nada y es una decisión de
  producto, no mía.

---

## Etapa anterior: SEO y AEO para buscadores de IA

Auditoría integral de SEO y corrección de cinco defectos. El detalle completo
—qué estaba bien, qué se corrigió y qué queda— está en `docs/PROJECT_STATE.md`.
Acá va sólo lo que importa para el handoff con Codex.

### Aviso para quien siga: el árbol está sucio a propósito

`claude/seo-aeo` se creó **en el lugar**, sin `git stash` y sin cambiar de
árbol. No fue comodidad: `src/components/sections/` estaba entero como
untracked mientras los archivos viejos figuraban staged como borrados. Un
`git stash -u` sobre ese estado es donde se pierde trabajo.

El commit se hizo con pathspec explícito:

```
git commit -m "..." -- src/components/seo/Schema.astro \
  src/components/seo/BaseHead.astro src/pages/llms.txt.ts \
  astro.config.mjs tests/unit/seo.test.js
```

Y no con `git add` + `git commit`, porque el índice **ya traía staged 3548
líneas de borrados de la V2** antes de que esta sesión empezara. Un
`git add` de los archivos de SEO seguido de `commit` se los habría llevado
puestos. Se verificó con `git diff --cached --stat` antes de commitear, y con
`git status` después: la V2 quedó byte por byte como estaba.

**Si vas a mergear esta rama, mirá el estado del árbol primero.**

### `npm run verify` está rojo, y hay que saber por qué

`npm run lint` falla en `src/components/layout/Footer.astro` y
`src/config/site.ts`. Los dos son de la V2 sin commitear y **ya fallaban antes
de esta sesión** — se corrió el lint como línea de base justamente para poder
afirmarlo. No se corrieron sobre ellos ni `prettier --write` ni `npm run
format`: son archivos en vuelo de otra tarea y no corresponde tocarlos.

Se arregla con `npm run format` cuando la V2 se cierre.

Los gates del commit de SEO se corrieron por separado y pasaron: `prettier
--check` en sus cinco archivos (sin cambios), `astro check` con 0 errores,
45 tests unitarios en verde (28 que ya existían + 17 nuevos) y `build`
completo con `/llms.txt` y el sitemap generados.

### Trampa nueva, registrada

`legal.jurisdiccion.split(',')[0].trim()` **no compila** en este proyecto.
Con `noUncheckedIndexedAccess` el índice `[0]` es `string | undefined`, y
`astro check` lo frena. Se resolvió con `?.trim() ?? legal.jurisdiccion`, que
además deja el comportamiento definido si algún día la jurisdicción se escribe
sin coma. No se usó `!`.

---

## Etapa: datos reales y listo para producción (última)

`npm run listo-produccion` pasa **en verde**. No queda ningún placeholder.

### Lo que se cargó

Brio Studio · `briostudio.com.ar` · `briostudiocontacto@gmail.com` ·
`5491158707302` · Francisco Ismael Schuhmann, CUIT 20-43083645-6 · Francisco
Schuhmann, diseño y desarrollo.

`PENDIENTES` se borró en lugar de dejarla vacía. Una lista vacía se revisa y no
dice nada; su ausencia es una afirmación. La prueba que contaba sus entradas se
reemplazó por dos que miden los datos y no la lista: una falla si aparece
cualquier valor de relleno, otra exige que los cinco datos publicables tengan
forma real. Es la comprobación de `listo-produccion` movida a la fuente, así que
salta en `verify` y no recién al publicar.

### `razonSocial` → `responsableLegal`

Brio Studio es un nombre de fantasía; detrás no hay sociedad inscripta. "Razón
social" es el nombre registrado de una sociedad comercial, así que aplicado a
una persona humana sugiere una figura jurídica que no existe — y ese campo lo
leen las dos páginas legales, que es donde menos se puede insinuar algo falso.

Se renombró con sus dos consumidores y se sumó una prueba que impide que vuelva.
Ambas páginas ahora identifican a la persona y aclaran que Brio Studio es el
nombre comercial. No se declara domicilio: `jurisdiccion` es la jurisdicción
aplicable de los términos, no un domicilio, y no hay uno que declarar.

### El formulario primero, en celular

Activar la presencia humana rompió dos pruebas de anclas. La causa real, medida
a 360, 390 y 412px: la columna de apoyo mide entre 325 y 405px y dejaba el
primer campo entre 130 y 318px **por debajo del fold**. Quien tocaba "Solicitar
cotización" aterrizaba en un párrafo, dos enlaces y un horario, pero no en el
formulario que había pedido.

El bloque de "quién responde" cuesta 117px, pero no es el culpable: **a 360px la
sección ya se pasaba 201px sin él**. La prueba sólo cubría 412px, así que el
defecto existía y no se veía; activar la presencia humana lo empujó también a
412 y ahí saltó. Una prueba que pasa no demuestra que el rango esté cubierto.

Se invirtió el orden abajo de `lg`: formulario primero, apoyo después. En
escritorio las dos columnas conviven y no cambia nada. Después del cambio el
primer campo entra con 245px de sobra en el peor caso.

No toqué las pruebas: el producto estaba mal.

### Verificado

1210 elementos de contraste sobre píxeles reales, sin nada bajo el mínimo AA.
Cero scripts de terceros, cero `sameAs`, cero rastro de Instagram o GTM en el
sitio construido. Una única prueba real de `/api/consulta` contra el deployment
publicado: `200 {"ok":true}`.

---

## Etapa anterior: entrega real confirmada y datos comerciales

### El formulario funciona de punta a punta

Está verificada la cadena completa
`formulario → Cloudflare Pages Function → Resend → Gmail`. Llegaron a
`briostudiocontacto@gmail.com` **dos** mensajes: el POST automático que hice
contra la URL publicada y una consulta que el usuario envió a mano desde el
formulario de la preview.

Esto cierra el hallazgo más grave de toda la auditoría. El sitio decía
"recibimos tu consulta" sin haber recibido nada: el `window.open` a WhatsApp se
bloqueaba y la redirección a `/gracias` pasaba igual. Ahora hay un destino real,
y cuando no lo hay la función devuelve 503 en vez de fingir.

Los tres estados siguen separados a propósito y se comprobaron contra la URL
publicada: `200` entregado, `502 entrega-fallida` cuando hay destino y falla, y
`503 sin-destino` cuando no hay nada configurado. En los logs no es lo mismo un
problema de configuración que una caída.

### Datos reales cargados

Dominio `briostudio.com.ar`, nombre Brio Studio y casilla
`briostudiocontacto@gmail.com`, todo en `src/config/site.ts`. Ningún componente
los escribe a mano; los tests unitarios lo verifican.

### Resend declarado en la política de privacidad

La política decía "al canal donde el estudio recibe las consultas". Era honesto
mientras el destino no estaba decidido —nombrar un servicio que todavía no se
había elegido habría sido afirmar algo que no sabíamos—, y pasó a ser
insuficiente en el momento en que se eligió.

Ahora nombra a **Resend** como proveedor técnico de correo transaccional, dice
que actúa por cuenta y orden del estudio, remite a su política, informa que el
tratamiento ocurre en servidores fuera del país en los términos del **artículo
12 de la Ley 25.326**, y aclara que el correo entregado queda en una casilla de
Gmail.

Además se corrigió una contradicción que quedaba: el sitio afirmaba "no los
cedemos ni vendemos a terceros" y al mismo tiempo pasaba los datos por dos
proveedores. Se distinguió entre ceder datos para que un tercero los use por su
cuenta —que no pasa— y los proveedores técnicos necesarios para que el mensaje
llegue, que están nombrados.

### Pendiente ≠ decidido

Instagram y GTM salieron de `PENDIENTES` y entraron en una constante nueva,
`DECIDIDO_SIN_USAR`. La distinción importa: un `null` sin explicación se lee
como un olvido, y la próxima sesión lo "arregla" inventando un dato. Estos dos
son ausencias deliberadas.

Con `contact.instagram` en `null`, el pie **no renderiza el enlace** y el JSON-LD
**no declara `sameAs`**. El placeholder anterior era `instagram.com/estudioweb`:
un enlace publicado a la cuenta de otra persona, declarada en datos
estructurados como nuestra. Peor que no tener enlace.

Con `analytics.gtmId` en `null` no se inyecta ningún script y la política declara
que el sitio no instala cookies de análisis. Las dos cosas leen el mismo dato, así
que no pueden desincronizarse.

### Secretos

Ninguna credencial está en el repositorio. `RESEND_API_KEY`, `LEAD_TO_EMAIL` y
`LEAD_FROM_EMAIL` sólo aparecen como lecturas de `context.env` en
`functions/api/consulta.ts`, más su documentación en `docs/DEPLOY.md`. Verificado
con una búsqueda en todo el árbol.

### Una prueba que había que corregir

`config.test.js` exigía **5 o más** entradas en `PENDIENTES`. Ese número era la
cantidad que había el día que se escribió, no un invariante: convertía _cerrar un
pendiente_ en una falla. Su propio mensaje de error decía otra cosa —"PENDIENTES
quedó vacío"—, así que la aserción pasó a comprobar exactamente eso: que la lista
no quede vacía sin que se borre también de los docs.

No es debilitarla. Es la misma corrección que se le hizo a las pruebas de precios:
una prueba que fija el estado del día en que se escribió falla por
desactualizada, no por un defecto, y esas fallas enseñan a ignorar la suite.

Se sumó una prueba nueva: lo que está en `DECIDIDO_SIN_USAR` no puede volver a
figurar en `PENDIENTES`.

---

## Etapa anterior: pulido visual y precios de lanzamiento

Refinamiento sobre la dirección aprobada. Sin rediseño, sin tocar demos, sin
tocar formulario ni SEO.

### Hero

El fundido difuminaba los **cuatro** lados —22 % a la izquierda, 12 % arriba y
abajo— y la pieza parecía cortada y a medio esconder. Se probaron tres
composiciones:

1. Banda a altura completa con `object-fit: cover`: la pieza se ampliaba tanto
   que su tipografía competía con el H1 y encima tapaba la nav. Descartada.
2. Escala natural con fundido parejo: mejor, pero el canto inferior quedaba
   duro y cortaba contenido por la mitad.
3. **La que quedó**: escala natural, fundido asimétrico. 10 % a la izquierda y
   5 % arriba —lo justo para que el canto no quede duro— y 18 % abajo, donde la
   imagen corta contenido y hay que sugerir que la página sigue.

### Microtipografía

`ESTUDIO DE DISEÑO Y DESARROLLO WEB` en versales de 15px con 0.12em de tracking
daba una estética de anotación técnica que no dialogaba con la serif. Ahora va
en **caja normal, peso medio, sin tracking forzado y en gris de texto**, no en
el gris más claro. Se lee como un descriptor editorial.

### Numeración

El `01` del hero medía 15px y los de sección 56px: no parecían del mismo
sistema, y los grandes competían con el título. Ahora **número y descriptor
comparten tamaño y línea de base** y forman una sola marca discreta, idéntica
en el hero y en las seis secciones. El número queda en acento; el descriptor,
en gris.

### Escala

|                        | Antes  | Ahora      |
| ---------------------- | ------ | ---------- |
| H1                     | 84px   | **72px**   |
| Título de sección      | 76px   | **56px**   |
| H2                     | 46px   | **40px**   |
| Precio                 | 64px   | **40px**   |
| Alto de la home a 1440 | 7132px | **6789px** |

Bajó un 5 % de alto **agregando** la línea de qué incluye y la nota de dominio:
la densidad real mejoró más que ese número.

### Navegación entre secciones

El script sumaba 12px de "aire" al offset, y ese aire cae **antes** del borde
de la sección: lo que se veía era el fondo de la anterior. Al saltar a
Soluciones quedaba una franja negra del hero colgando bajo la barra.

Ahora el offset es el alto exacto de la nav y el margen lo da el relleno de la
sección destino. Además el script **respeta `scroll-margin-top`**, que es el
contrato que ya usa el navegador y que estaba ignorando: el mismo enlace
encuadraba distinto con y sin JavaScript.

Verificado enlace por enlace en 1440, 1280, 768, 390 y 360: los cuatro caen
exactamente en el borde inferior de la barra. Precios queda 32px más abajo por
su propio `scroll-margin-top`, que es aire dentro de la sección, no fondo
anterior.

### Lenguaje de interacción

Una sola idea repetida en todo lo tocable: **el relleno y el trazo avanzan
desde la izquierda**, con la misma curva que la regla del índice.

- Los botones no cambian de color: se rellenan. La capa entra detrás del texto,
  así que la etiqueta no parpadea ni se mueve. Al soltar, se retira hacia la
  derecha.
- El secundario se invierte; el `quiet` sobre noche usa una veladura clara para
  no competir con el primario.
- Los enlaces de la nav usan el mismo subrayado trazado que el resto del sitio.

Todo en CSS. `prefers-reduced-motion` deja el estado puesto sin recorrido.

### Precios y propuesta

$350.000 / $250.000 → **$100.000 / $80.000**, con "Desde" y la nota **Precio de
lanzamiento** en chico bajo la cifra. Sin tachados, sin porcentajes, sin
contador: no hay un precio anterior que tachar y fabricarlo sería mentir.

Qué incluye va en una línea corrida —"Diseño y desarrollo · Adaptada a celular ·
Publicada y con hosting · Dominio conectado"— y no en otra lista con tildes:
arriba ya hay tres beneficios con check y repetir la figura habría convertido
el bloque en una tabla de planes.

Bajo los dos paquetes, una sola frase resuelve la objeción del dominio sin
letra chica ni jerga técnica: _"Si todavía no tenés dominio, también nos
encargamos de dejarlo resuelto."_ No dice "gratis" y no promete condiciones que
no podamos sostener.

### Pruebas

Dos pruebas fijaban los importes viejos en el código. Se reescribieron para
**leerlos de `site.ts`**: siguen atrapando el error real —un precio escrito a
mano en un componente— y ya no fallan cuando cambia la estrategia comercial.

255 E2E · 25 unitarias · contraste 1190 elementos, todo en verde.

---

## Etapa anterior: dirección de arte de Brio Studio

Rediseño visual de la home. **Las cuatro demos no se tocaron.**

### Diagnóstico

Cinco de las siete secciones abrían con la misma figura: eyebrow rojo con
guioncito, H2, párrafo, grilla de cajas. Ese eyebrow aparecía **seis veces
idéntico**. Once contenedores con borde, radio y sombra. Nada rompía el
contenedor de 1248px. Y el hero —la sección que más tenía que impresionar—
usaba menos de la mitad del viewport, con el H1 en 56px y dos maquetas de
navegador en perspectiva, que es el cliché exacto de la agencia SaaS.

### Dirección: "Índice"

La home se compone como un impreso técnico. Cada sección es una entrada
numerada de un índice: número grande tratado como pieza gráfica, regla que
corre hasta el borde, etiqueta. El número da progresión —la página avanza de
01 a 06— y la regla ancla la sección a la página en vez de dejarla flotando.

El brío se expresa como **avance y contraste de escala**, no con íconos.

### Marca

`Brio` en la serif de display con tracking negativo, `STUDIO` chiquito en
versales con tracking abierto. Ese contraste entre una palabra comprimida y
otra expandida es todo el gesto. El acento vive en la "o" final. Se sacó el
cuadradito de color que había antes: es el recurso de marca más repetido que
existe.

### Hero

La tipografía **es** la imagen: 84px, interlínea 0.94, medida corta para que el
bloque se lea como una masa. Una sola palabra en itálica —"muestran"— porque es
el verbo que carga la promesa. Y una sola pieza de obra que sangra por el borde
derecho, fundida con la noche por una máscara: sin marco, sin sombra, sin
radio. No es una tarjeta, es una imagen que se corta contra el viewport.

El tope quedó en 84px y no en 104 porque a 104 el título ocupaba cuatro
renglones y empujaba la aclaración de "proyecto conceptual" abajo del fold. Esa
aclaración no se negocia por composición.

### Menos cajas

Soluciones y FAQ perdieron la tarjeta: ahora los separa una regla y el aire. El
precio pasó de tener el peso de un beneficio a la escala de un precio, en la
serif y con cifras tabulares.

### Proceso

Era tres columnas de texto chico con medio ancho vacío. Ahora es un recorrido
con línea continua y marcas, como una regla graduada: comunica que hay una
secuencia y no tres cosas sueltas. En celular la línea se pone vertical.

### Movimiento

Todo en CSS, enganchado al IntersectionObserver que ya existía. **Cero
librerías: el JS quedó igual, en 6 KB.**

- La regla del índice **se traza** de izquierda a derecha al entrar la sección.
  Es el único movimiento con firma y refuerza el lenguaje de medición.
- Subrayado que se dibuja en los enlaces, con la misma curva.

`prefers-reduced-motion` apaga los dos y deja el estado final.

### Mobile como diseño

- Escala tipográfica propia: los títulos de sección bajan de 48px a 34px. Un
  título de escritorio sin adaptar no es una escala.
- El hero deja de tener la obra como mancha al 14 % detrás del texto —lo peor
  de los dos mundos— y pasa a una franja nítida al pie, con el borde superior
  difuminado.
- Los separadores de la lista de públicos desaparecen cuando se apila: un punto
  colgando al final de un renglón se lee como error de puntuación.

### Lo que se rompió y se arregló durante el trabajo

1. **El título del hero pisaba la obra**: "tu trabajo" y "consultas" caían
   encima de la captura. Se reservó la mitad izquierda.
2. **El wordmark quedó invisible**: las reglas de tono de la nav apuntaban a
   `.wordmark__texto`, una clase que el rediseño renombró.
3. **El título de contacto reventaba** en seis renglones dentro de una columna
   de 0.85fr. El encabezado pasó a abrir a página completa.
4. **El título del FAQ desbordaba** su columna y se superponía a las preguntas.
   Se resolvió con una variante `compacto` del componente, no con un override
   desde afuera: los estilos con alcance de Astro le ganan por orden a
   cualquier regla del padre, y pelear eso termina en `!important`.
5. **El formulario quedó fuera del viewport en móvil** al saltar a `#contacto`.
   Lo detectaron las pruebas de anclas, y tenían razón.

### Performance

|                  | Antes  | Ahora      |
| ---------------- | ------ | ---------- |
| JS               | 6 KB   | **6 KB**   |
| Transferido 1440 | 227 KB | 283 KB     |
| LCP              | 128 ms | 132 ms     |
| CLS              | 0.0014 | **0.0404** |

El peso sube porque el hero ahora carga la captura grande. **El CLS empeoró y
no lo dejé resuelto**: lo causa el cambio de métricas al cargar la serif de la
marca en un encabezado fijo. Se probaron tres cosas —reservar ancho,
`font-size-adjust`, y pasar la nav a grilla con `minmax(0,1fr)`— y bajó de 0.05
a 0.0404, que sigue dentro del umbral "bueno" (<0.1) pero es peor que antes.
Eliminarlo del todo pide overrides de métricas (`size-adjust`,
`ascent-override`) en un `@font-face` de respaldo. Queda anotado.

---

## Etapa anterior: cierre de pendientes

### Datos placeholder

Se buscaron en todo el repositorio: WhatsApp, correo, dominio, Instagram,
nombre, CUIT, URLs `.example`, metadata, JSON-LD, privacidad, pie, fallback del
formulario y marcadores `TODO` / `FIXME` / `PLACEHOLDER`.

**Resultado: no hay ninguno fuera de `src/config/site.ts`.** La centralización
estaba bien hecha y sigue intacta. Los `TODO` que aparecían en `global.css` y en
las demos son la palabra "TODO" en castellano, en mayúsculas por énfasis
("Serif en TODO el cuerpo"), no marcadores olvidados.

No se inventó ningún dato. Lo que faltaba no era limpieza: era una **puerta**.

### `scripts/listo-para-produccion.mjs`

Nada impedía publicar producción con `estudioweb.example` y un WhatsApp de
ceros. Estar centralizado no es estar completo, y darse cuenta a tiempo no puede
depender de la memoria de nadie.

```bash
npm run listo-produccion
```

Recorre el sitio **construido** —no la config, porque `dist/` es lo que se
sube— y falla listando qué falta y dónde se completa. Hoy reporta 5 datos
faltantes en 188 apariciones.

**No está dentro de `verify`**: en preview los placeholders son aceptables y
están declarados. Es la puerta previa al merge a producción.

### Presencia humana

Resuelta en la **columna de contacto**, no en una sección aparte: es el momento
exacto en que alguien se pregunta "¿quién va a leer esto?", justo antes de
enviar. Una sección "Sobre mí" en otro lado no contesta esa pregunta cuando
aparece.

Es una entrada más en el `<dl>` que ya existe, con el mismo patrón que "Horario".
Sin CV, sin biografía, sin foto de stock.

`persona.nombre` en `null` significa que **el bloque no se renderiza**. Así no
hay placeholder que se escape a producción ni hace falta inventar una
trayectoria para que el sitio se vea completo. Cuando cargues el nombre,
aparece solo. Hay dos pruebas: una verifica que sin dato no se muestre nada, la
otra queda saltada hasta que el dato exista.

### Bug bloqueante encontrado al probar en la publicación real

**Nadie con el reloj corrido podía enviar el formulario.**

El filtro antispam mandaba un `Date.now()` del navegador y el servidor lo
restaba de SU propio reloj. Son dos máquinas distintas, y encima los Workers de
Cloudflare congelan `Date.now()` en la última operación de E/S. Con el reloj del
visitante apenas un segundo adelantado, la cuenta daba menos que el umbral y el
envío se rechazaba con "Esperá un segundo y volvé a intentar" **para siempre**.

Verificado contra el deployment: 3564 ms de espera real, rechazados.

En localhost no aparecía nunca, porque cliente y servidor eran la misma máquina
con el mismo reloj. Sólo se ve probando contra el borde.

Ahora se envía una **duración** medida con `performance.now()`, que es monótono
y sale del mismo reloj en las dos lecturas. El servidor ya no mira ninguna hora:
hay una prueba que falla si la firma vuelve a aceptar un "ahora".

Un detalle que costó: `Number('')` es `0`, y un cero parecía "envío
instantáneo" cuando en realidad significa "sin medición" —el caso de un
navegador sin JavaScript—. Se mira el texto crudo antes de convertir.

### Privacidad

Decía que los datos van "a la casilla de correo del estudio". Si el destino
termina siendo un webhook, eso es falso. Ahora dice "al canal donde el estudio
recibe las consultas".

**Queda pendiente nombrar el servicio** en cuanto se elija: la Ley 25.326 exige
declarar a quién se ceden los datos.

### Lo que NO cambió

Ni diseño, ni arquitectura de medición, ni la implementación del formulario, ni
SEO. Se verificó que siguen consistentes y nada más.

---

## Etapa anterior: auditoría final previa al lanzamiento

No hubo rediseño. El diseño estaba aprobado y se respetó: sólo se tocó lo que
afectaba comprensión, confianza, conversión, contacto, SEO, medición,
rendimiento, accesibilidad o comportamiento responsive.

## Lo que estaba roto

### 1. El formulario no transmitía nada

Abría WhatsApp con `window.open` hacia el número **placeholder** y redirigía a
`/gracias` **pasara lo que pasara**. Como el `open` ocurre después de un
`await`, deja de contar como gesto del usuario y los navegadores lo bloquean
seguido: la persona leía "recibimos tu consulta" sin que existiera ninguna
consulta.

### 2. El menú móvil era invisible

El botón hamburguesa tenía **1.03 de contraste** sobre el hero oscuro: negro
sobre negro. En celular es la única puerta a Soluciones, Ejemplos, Precios y
Preguntas.

La causa no era la falta de una regla —la regla de tono existía— sino que el
botón traía un `text-ink-900` de Tailwind. Las utilidades viven en
`@layer utilities` y la regla de tono en `@layer components`: **la utilidad
gana siempre por capa**, sin importar la especificidad.

### 3. El CTA de mayor intención de compra iba al lugar equivocado

"Quiero una página así", al pie de cada demo, apuntaba a `/` en vez de
`/#contacto`. Aparece justo cuando alguien recorrió una demo entera y le gustó,
y lo devolvía al principio de la home a buscar el formulario de nuevo.

### 4. Todas las imágenes se servían de más

Entre **+60 % y +290 %** más grandes de lo que se muestran, en todo el sitio.
Dos causas: los `sizes` estaban estimados a ojo y faltaba un ancho chico, así
que en celular —donde se pintan a ~350 px— el navegador no tenía nada mejor que
560 o 720.

### 5. Una prueba que pasaba sin probar nada

La del honeypot usaba `fill()` sobre un input con `display: none`. `fill` no
escribe ahí ni con `force`: necesita enfocar el elemento. El campo quedaba
vacío y el aserto se cumplía por casualidad.

## Lo que se corrigió

### Formulario — transmite de verdad

`functions/api/consulta.ts`, una **Cloudflare Pages Function** en este mismo
proyecto. Sin servidor propio ni servicio pago.

- Valida en el servidor además del cliente, con las **mismas reglas**
  (`src/lib/lead.ts`, compartido por los tres: cliente, función y pruebas).
- Antispam sin CAPTCHA: honeypot, tiempo mínimo de 2,5 s, topes de longitud por
  campo y del cuerpo.
- Reintenta contra dos destinos posibles y alcanza con que uno responda.
- **Si no se envía, no lo dice.** Se queda en la página, lo explica y ofrece
  WhatsApp y correo como enlaces que la persona toca: un click real nunca lo
  bloquea el navegador.
- Sin JavaScript funciona igual: POST nativo, `303` a `/gracias?ok=1` si se
  entregó, y una página que explica el fallo si no. `novalidate` pasó a
  ponerse desde el script, así sin JS valida el navegador en vez de nadie.
- `/gracias` sólo afirma haber recibido la consulta si hay marca de envío real.

**Verificado de punta a punta**: con un webhook local configurado, el lead llega
completo y la función responde `200 {"ok":true}`.

### Accesibilidad

- Botón del menú: **1.03 → 4.85** de contraste. Se sacó la utilidad que pisaba
  la regla de tono.
- El auditor de contraste ahora **también mide íconos** (WCAG 1.4.11, 3:1). No
  los veía porque sólo recorría nodos de texto, que es justo por lo que este bug
  sobrevivió. Se comprobó contra el deployment anterior: lo detecta.
- Objetivos táctiles de las listas de navegación a ≥24 px (WCAG 2.5.8). Los
  enlaces dentro de oraciones quedan como están: la norma los exime.
- "Volver al estudio" de 36 → 44 px.

**1166 elementos medidos, ninguno por debajo del mínimo.**

### Rendimiento

`sizes` medido en vez de estimado, y un ancho de 400 px en todas las imágenes.

| Página | Antes 1440 | Ahora      | Antes 390 | Ahora      |
| ------ | ---------- | ---------- | --------- | ---------- |
| Home   | 263 KB     | **227 KB** | 178 KB    | **162 KB** |
| Filo   | 331 KB     | **265 KB** | 249 KB    | **206 KB** |
| Mora   | 302 KB     | **253 KB** | 230 KB    | **202 KB** |
| Elena  | 227 KB     | **211 KB** | 218 KB    | **197 KB** |
| Nodal  | 511 KB     | **426 KB** | 288 KB    | **277 KB** |

Sólo en imágenes: entre 26 % y 44 % menos, **sin tocar la calidad**. LCP es una
imagen ya marcada `eager` + `fetchpriority="high"` en todas las páginas; CLS
máximo 0.022.

### Medición

Taxonomía de **cuatro eventos**, resuelta con un listener delegado que deduce
todo del `href` y de la sección: no hay que sembrar `data-*` ni acordarse de
etiquetar cada botón nuevo.

`cta_click` · `lead_form_submit` · `lead_whatsapp_click` · `demo_view`

`lead_form_submit` se emite **sólo si el servidor confirmó**. Si se emitiera
igual, las métricas contarían consultas que nunca llegaron.

Sin `gtmId` no se carga ningún script de terceros. Hay prueba que lo verifica.

### SEO

`noindex, nofollow` → **`noindex, follow`**. Las demos siguen sin indexarse —son
negocios ficticios y confunden en una búsqueda— pero `nofollow` además impedía
seguir los enlaces que salen de ellas, incluido el que vuelve a la home.

## Lo que se decidió NO tocar, y por qué

- **La maqueta del hero por debajo del fold en móvil.** Medido: a 390×844 ya
  asoma 23 px arriba del fold; a 360×800 faltan 21. Está en el límite y 390 es
  el ancho dominante.
- **95 KB de fuentes del estudio en las demos.** Las usan la barra superior y el
  pie, que son la identidad del estudio. Están bien configuradas: `swap`,
  subconjuntos por `unicode-range`, variables y propias. No bloquean el render.
- **`preload` de la imagen LCP.** Ya va con `eager` + `fetchpriority="high"` y
  está arriba del HTML. Un `preload` mal apareado descarga dos variantes: riesgo
  real por ganancia marginal.
- **~150 KB de imágenes todavía sobredimensionadas a 1024 px.** Cerrarlo pide
  una variante de 560 en 16 `srcset` editados a mano. Antes conviene sacar los
  `srcset` a un componente. Queda documentado en `docs/ASSETS.md`.
- **Todo el diseño visual.** Ni un color, ni una tipografía, ni una sección.

## Falsos positivos que investigué y descarté

Dos barridos automáticos míos reportaron problemas que no existían. Los verifico
antes de "corregir" nada:

- **"392 elementos con transición activa con `prefers-reduced-motion`."** La
  regla pone `transition-duration: 0.01ms !important`. Mi chequeo comparaba
  contra `0s`. El producto estaba bien.
- **"El CTA móvil no muestra foco."** Con tabulación real, todos los controles
  muestran outline de 2 px y matchean `:focus-visible`. El artefacto era usar
  `.focus()` programático.

## Pruebas

| Suite     | Antes | Ahora   |
| --------- | ----- | ------- |
| Unitarias | 9     | **25**  |
| E2E       | 209   | **253** |
| Omitidas  | 3     | 3       |

Ninguna se borró ni se debilitó. Tres del formulario **cambiaron de contrato a
propósito**: verificaban que se abriera WhatsApp y se llegara a `/gracias`
siempre, que era exactamente el bug. Se reescribieron para verificar lo mismo
—llegada a confirmación, UTMs, honeypot— contra el flujo correcto, y se sumó
la cobertura de los caminos de error, que no existía.

Dos pruebas que fijaban una frase literal pasaron a verificar el sentido, así
el copy se puede mejorar sin romperlas.

Herramientas nuevas: `scripts/medir-imagenes.mjs` (compara ancho servido contra
ancho pintado) y la pasada de íconos del auditor de contraste.

## Qué necesita configuración tuya

El formulario **no entrega nada hasta que cargues las variables**. Está todo
implementado y documentado en `docs/DEPLOY.md`; hace falta al menos una de las
dos opciones:

- `LEAD_WEBHOOK_URL` — cualquier endpoint que acepte un POST.
- `RESEND_API_KEY` + `LEAD_TO_EMAIL` + `LEAD_FROM_EMAIL` — correo.

Van en Cloudflare → Workers & Pages → `landing-proyecto-preview` → Settings →
Variables and Secrets, **en los dos entornos** (Production y Preview), y hay que
volver a desplegar.

Sin ellas la función responde `503 sin-destino` y el formulario muestra las vías
directas. Es el comportamiento correcto, no un error.

## Pendientes reales

Todos son datos que sólo puede aportar el estudio. Ninguno es trabajo de código
pendiente: la implementación está completa y esperando el valor.

| Qué                              | Dónde se carga                     | Bloquea                             |
| -------------------------------- | ---------------------------------- | ----------------------------------- |
| Destino del formulario           | Variables de entorno de Pages      | **Recibir consultas**               |
| Nombre comercial                 | `site.name`                        | Producción                          |
| Dominio                          | `site.url`                         | Producción (canonical, OG, sitemap) |
| WhatsApp                         | `contact.whatsapp`                 | Producción                          |
| Correo                           | `contact.email`                    | Producción                          |
| Instagram                        | `contact.instagram`                | Producción                          |
| Razón social y CUIT              | `legal.razonSocial` / `legal.cuit` | Producción (páginas legales)        |
| Nombre y rol de quien responde   | `persona.nombre` / `persona.rol`   | Nada: el bloque no se muestra       |
| Contenedor de GTM                | `analytics.gtmId`                  | Nada: sin ID no se mide             |
| Servicio a nombrar en privacidad | `src/pages/privacidad.astro`       | Producción, al elegir destino       |

`npm run listo-produccion` los detecta sobre el sitio construido y falla hasta
que estén todos.

## Siguiente acción

Revisar la preview. Si se aprueba, integrar a `main` con merge `--no-ff`.
**No se integró ni se publicó producción.**

Antes de producción, además del merge: cargar los datos de la tabla y correr
`npm run listo-produccion` hasta que dé verde.
