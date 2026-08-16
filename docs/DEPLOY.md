# Publicación y variables de entorno

Cloudflare Pages. Proyecto: `landing-proyecto-preview`.

```bash
npm run build
```

```bash
npx wrangler pages deploy dist --project-name landing-proyecto-preview --branch claude-v2
```

`wrangler` compila también el directorio `functions/` del repositorio y lo
publica junto con el sitio estático. No hay que hacer nada aparte.

---

## El formulario necesita configuración externa

Sin ninguna variable configurada, `functions/api/consulta.ts` responde **503
`sin-destino`** y el formulario muestra las vías directas de contacto. Es
deliberado: **el sitio nunca dice "recibimos tu consulta" si no la recibió.**

Para que las consultas lleguen hay que configurar **al menos uno** de los dos
destinos. Si están los dos, se intentan ambos y alcanza con que uno funcione.

### Dónde se configuran

Panel de Cloudflare → **Workers & Pages** → `landing-proyecto-preview` →
**Settings** → **Variables and Secrets**.

Hay que cargarlas **dos veces**, una por entorno: `Production` y `Preview`. Son
listas separadas; una variable cargada sólo en Production no existe en la
preview y el formulario va a seguir respondiendo 503 ahí.

Marcá cada una como **Secret** (no como plain text) si contiene una clave.
Después de guardar hay que **volver a desplegar**: las variables se leen al
arrancar el deployment.

### Opción A — Webhook (la más simple, sin proveedor)

| Variable           | Tipo   | Para qué sirve                                 |
| ------------------ | ------ | ---------------------------------------------- |
| `LEAD_WEBHOOK_URL` | Secret | URL que recibe un POST con la consulta en JSON |

Sirve cualquier cosa que acepte un POST: Make, Zapier, n8n, un Google Apps
Script, un canal de Slack o de Discord, un endpoint propio. El cuerpo es:

```json
{
  "nombre": "…",
  "contacto": "…",
  "necesidad": "…",
  "mensaje": "…",
  "origen": "…",
  "recibido": "2026-08-14T06:20:55.551Z"
}
```

### Opción B — Correo con Resend

| Variable              | Tipo       | Para qué sirve                                             |
| --------------------- | ---------- | ---------------------------------------------------------- |
| `RESEND_API_KEY`      | **Secret** | Clave de la API de [resend.com](https://resend.com)        |
| `LEAD_TO_EMAIL`       | Texto      | Casilla del estudio que recibe las consultas               |
| `LEAD_FROM_EMAIL`     | Texto      | Remitente. Su dominio tiene que estar verificado en Resend |
| `LEAD_SUBJECT_PREFIX` | Texto      | Opcional. Por defecto `Consulta web`                       |

El plan gratuito de Resend alcanza de sobra para el volumen de consultas de un
estudio. **El remitente no puede ser un dominio ajeno**: hay que verificar el
dominio propio en Resend, o los mails no salen.

Si el visitante dejó un correo, el mail va con `reply_to` apuntando a él, así
se le puede contestar directo desde el cliente de correo.

### Cómo comprobar que quedó andando

```bash
curl -i -X POST https://claude-v2.landing-proyecto-preview.pages.dev/api/consulta -H 'content-type: application/json' -H 'accept: application/json' -d '{"nombre":"Prueba","contacto":"prueba@example.com","duracion":"5000"}'
```

- `200 {"ok":true}` → llegó al destino. Revisá la casilla o el webhook.
- `503 {"ok":false,"code":"sin-destino"}` → falta configurar las variables, o se
  cargaron en el entorno equivocado, o no se volvió a desplegar.
- `502 {"ok":false,"code":"entrega-fallida"}` → hay destino pero rechazó el
  envío. En Resend suele ser el dominio del remitente sin verificar.

`duracion` son los milisegundos que el formulario estuvo en pantalla, medidos
por el navegador. Con menos de 2500 el servidor responde `demasiado-rapido`:
también confirma que la función está viva, pero no prueba la entrega.

---

## Protección antispam

Sin servicios externos y sin CAPTCHA:

- **Honeypot.** Un campo oculto que sólo completa un programa automático. Si
  viene lleno, el servidor responde `200 {"ok":true}` y descarta. Se responde
  que sí a propósito: con un error, el que escribió el bot lo corregiría.
- **Tiempo mínimo.** Se manda el momento en que el formulario quedó listo. Un
  envío en menos de 2,5 segundos no es de una persona.
- **Topes de longitud** por campo y del cuerpo entero, para que nadie use el
  formulario para reenviarnos un megabyte de texto a nuestra propia casilla.
- **Validación en el servidor**, no sólo en el navegador: la del navegador se
  saltea con dos líneas en la consola.

Si algún día el spam pasa igual, el próximo escalón es **Cloudflare Turnstile**,
que es gratuito y no le muestra un acertijo a nadie. Todavía no está puesto
porque agrega un script de terceros y una clave más para mantener, y no hay
evidencia de que haga falta.

---

## Medición

`analytics.gtmId` en `src/config/site.ts` sigue en `null` y **mientras siga así
no se inyecta ningún script de medición**. No es un olvido: sin un contenedor
real, cargar GTM sólo agrega peso y obligaciones legales.

Cuando exista el contenedor real, poner el ID ahí. La página de privacidad
cambia sola: ya tiene los dos textos, con medición y sin medición.

---

## Antes de producción

`PENDIENTES` ya no existe: todos los datos comerciales y legales son reales y
`npm run listo-produccion` pasa en verde. Ese bloqueo está levantado.

La preview responde `x-robots-tag: noindex, nofollow` en todo. Lo agrega
Cloudflare, no el sitio: cualquier deployment que no sea de la rama de
producción es no indexable, sin que haya que acordarse de nada.

**Y eso es exactamente lo que hace delicado el primer deployment de
producción**, porque es el primero que SÍ es indexable.

## Producción: el orden importa

Hoy no existe ningún proyecto de producción en Cloudflare. `wrangler pages
project list` devuelve un solo proyecto del sitio, `landing-proyecto-preview`.
Y `briostudio.com.ar` todavía no resuelve: la zona está en Cloudflare, pero sin
registros que apunten a ningún lado.

El sitio se construye con `site: 'https://briostudio.com.ar'`, así que **todos
los canonical, el sitemap y las URLs de Open Graph apuntan a ese dominio**.
Verificado en `dist/`:

```
rel="canonical" href="https://briostudio.com.ar/"
<loc>https://briostudio.com.ar</loc>
```

Si se publica producción antes de conectar el dominio, queda un sitio indexable
en un `.pages.dev` cuyos canonical señalan a un dominio que no responde. Google
sigue el canonical, encuentra nada, y lo más probable es que no indexe nada;
limpiar eso después lleva semanas. Por eso el dominio va primero.

> Una nota anterior de este repositorio decía lo contrario —desplegar producción
> antes de conectar el dominio— para no apuntar `briostudio.com.ar` a un
> deployment de producción viejo. Ese riesgo no existe: no hay proyecto de
> producción, así que el primer deployment que reciba el dominio va a ser el
> nuestro necesariamente.

La secuencia, con quién hace cada paso:

1. **Claude** — crear el proyecto y publicar en una rama que NO sea la de
   producción, para que nazca `noindex`:

```bash
npx wrangler pages deploy dist --project-name landing-proyecto --branch staging
```

2. **Francisco** — en Workers & Pages → `landing-proyecto` → **Custom domains**,
   agregar `briostudio.com.ar` y `www.briostudio.com.ar`. Cloudflare crea el
   registro solo, porque la zona ya está en la cuenta. Esperar a que el estado
   pase a _Active_.

3. **Francisco** — cargar en ese proyecto las tres variables de entorno del
   formulario, en **Production** y en **Preview**: `RESEND_API_KEY`,
   `LEAD_TO_EMAIL` y `LEAD_FROM_EMAIL`. **El proyecto nuevo nace sin ellas**, y
   sin ellas `/api/consulta` responde `503 sin-destino`. Las que están cargadas
   hoy viven en `landing-proyecto-preview` y no se heredan.

4. **Claude** — recién ahora, el deployment de producción:

```bash
npx wrangler pages deploy dist --project-name landing-proyecto --branch main
```

5. **Claude** — verificar contra el dominio real: que las cuatro demos y las dos
   legales respondan 200, que `/no-existe` dé 404, que el canonical de la home
   sea `https://briostudio.com.ar/`, que **no** haya `x-robots-tag: noindex`, y
   que el formulario entregue de punta a punta como se verificó en preview.
