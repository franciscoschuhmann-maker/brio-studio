# Despliegue en Cloudflare Pages

Todavía no se publicó producción ni se conectó un dominio. La **preview temporal
no indexable** ya está publicada; producción sigue bloqueada por los datos
comerciales pendientes.

---

## Por qué Cloudflare Pages

La salida es 100% estática (`output: 'static'`), sin servidor ni base de datos.
El plan gratuito de Cloudflare Pages cubre de sobra un sitio así: builds
ilimitados, ancho de banda sin tope, CDN global y certificado TLS automático.

Netlify o Vercel funcionarían igual. Se documenta Cloudflare porque es lo que
pidió el proyecto.

---

## Configuración del proyecto

Al conectar el repositorio en el panel de Cloudflare Pages:

| Campo                  | Valor           |
| ---------------------- | --------------- |
| Framework preset       | Astro           |
| Build command          | `npm run build` |
| Build output directory | `dist`          |
| Root directory         | _(vacío)_       |
| Node version           | `20` o superior |

La versión de Node se fija con una variable de entorno `NODE_VERSION = 20`, o con
el campo `engines.node` del `package.json`, que ya declara `>=20.11.0`.

---

## Variables de entorno

**Hoy no hace falta ninguna.** Todo lo configurable vive en `src/config/site.ts`
y se compila en el build.

Si más adelante se decide mover algún dato a variables, van con prefijo `PUBLIC_`
para que Astro las exponga al cliente. **Nunca** poner claves privadas ahí: la
salida es estática y todo lo que se compila es visible.

---

## Preview temporal autorizada

La preview permite revisar el sitio sin inventar nombre, dominio o contacto. No
convierte los placeholders en datos definitivos ni habilita indexación.

Flujo vigente de Wrangler, verificado el 2026-08-13 contra la documentación
oficial de Cloudflare Pages:

```bash
npx wrangler login --scopes account:read user:read pages:write
```

Esos son los únicos permisos requeridos. El OAuth predeterminado de Wrangler
solicita permisos para muchos otros productos de Cloudflare y no se usa en este
proyecto.

```bash
npx wrangler pages project list --json
```

Si no existe el proyecto correcto:

```bash
npx wrangler pages project create landing-proyecto-preview --production-branch main
```

Antes del upload se agrega **sólo al artefacto `dist/`**, no a `public/`, un
`dist/_headers` con:

```text
/*
  X-Robots-Tag: noindex, nofollow
```

Así la protección de preview no puede llegar por accidente a una futura
producción. Despliegue de Codex:

```bash
npx wrangler pages deploy dist --project-name=landing-proyecto-preview --branch=codex-preview
```

Después se comprueban el header público, las nueve rutas y la ausencia de
errores. Claude usa `claude-preview`. Un solo agente despliega a la vez.

Verificador reproducible:

```bash
node scripts/verify-preview.mjs https://codex-preview.landing-proyecto-preview.pages.dev
```

### Deployment vigente

| Dato          | Valor                                                      |
| ------------- | ---------------------------------------------------------- |
| Proyecto      | `landing-proyecto-preview`                                 |
| Entorno       | `Preview`                                                  |
| Rama          | `codex-preview`                                            |
| Deployment ID | `a3ebfac8-89e8-4c5b-bab5-d2649b6f6aa4`                     |
| URL de rama   | `https://codex-preview.landing-proyecto-preview.pages.dev` |
| URL inmutable | `https://a3ebfac8.landing-proyecto-preview.pages.dev`      |
| Source        | `1165637`                                                  |

> Corregido por Claude el 2026-08-13: la tabla apuntaba a `2361487b`, un
> deployment anterior de la misma rama. El vigente de `codex-preview` es
> `a3ebfac8`, verificado con `wrangler pages deployment list`.

Resultado: nueve rutas HTTPS correctas, recursos sin fallos, consola limpia,
formulario verificado sin transmitir datos, GTM ausente y
`X-Robots-Tag: noindex, nofollow` en todas las respuestas.

### Preview de Claude

Convive con la de Codex en el **mismo** proyecto, en otra rama. Ninguna
sobrescribe a la otra: Cloudflare mantiene una URL por rama.

| Dato          | Valor                                                       |
| ------------- | ----------------------------------------------------------- |
| Proyecto      | `landing-proyecto-preview`                                  |
| Entorno       | `Preview`                                                   |
| Rama          | `claude-preview`                                            |
| Deployment ID | `ae2fd50c-0429-45f1-acc6-32b2a47872bf`                      |
| URL de rama   | `https://claude-preview.landing-proyecto-preview.pages.dev` |
| URL inmutable | `https://ae2fd50c.landing-proyecto-preview.pages.dev`       |
| Source        | `afb692d`, ya integrado en `main` (`2deda91`)               |

El deployment anterior (`3e6ef7a6`, source `1d7da83`) sigue accesible en
`https://3e6ef7a6.landing-proyecto-preview.pages.dev`. Se republicó porque la
revisión final encontró el recorte de las maquetas a 768 px: dejar la preview
mostrando un bug ya corregido en `main` habría sido engañoso.

Comando usado:

```bash
npx wrangler pages deploy dist --project-name=landing-proyecto-preview --branch=claude-preview
```

Verificado con `node scripts/verify-preview.mjs https://claude-preview.landing-proyecto-preview.pages.dev`:
nueve rutas 200, `noindex, nofollow` en todas, 404 personalizado con status 404,
formulario validando y derivando a `/gracias` sin transmitir datos reales, cero
recursos con error y sin GTM.

Además se comprobó en vivo que el H1 y el CTA del hero llegan con `opacity: 1`
ya en `DOMContentLoaded` —el destello de contraste bajo era `.js .reveal`
aplicado a contenido crítico—, que las cinco anclas internas resuelven, que el
menú móvil abre y cierra con Escape y que `prefers-reduced-motion` deja cero
reveals pendientes.

## Antes del primer deploy de producción

Esto es obligatorio. Publicar con los placeholders puestos sería peor que no
publicar.

1. **Completar `PENDIENTES` en `src/config/site.ts`:**
   - `site.name` — nombre comercial definitivo
   - `site.url` — dominio real (hoy `https://estudioweb.example`)
   - `contact.whatsapp` — número real, formato internacional sin signos
   - `contact.email` — casilla real
   - `contact.instagram` — usuario real
   - `legal.razonSocial` y `legal.cuit` — datos fiscales
2. **Regenerar los assets** con el nombre definitivo:
   ```bash
   node scripts/gen-assets.mjs
   ```
3. **Verificar que todo pasa:**
   ```bash
   npm run verify
   ```
4. **Correr los tests de navegador:**
   ```bash
   npx playwright test
   ```
5. **Medir Lighthouse** contra el preview de Cloudflare, no contra localhost.

El dominio se usa en el canonical, en Open Graph y en el `sitemap-index.xml`. Si
queda el placeholder, Google indexa mal y las previsualizaciones de WhatsApp y
redes salen rotas.

---

## Dominio

1. Registrarlo (queda a nombre del cliente, no del estudio).
2. En Cloudflare Pages → **Custom domains** → agregar el dominio.
3. Apuntar los nameservers a Cloudflare, o crear el CNAME que indique el panel.
4. El certificado TLS se emite solo.
5. Configurar la redirección de `www` al dominio raíz, o al revés, pero **una
   sola** versión canónica.
6. Actualizar `site.url` en `src/config/site.ts` y volver a desplegar.

---

## Encabezados recomendados

Crear `public/_headers` cuando se publique producción. No está en el repo todavía porque el
contenido de la CSP depende de si se activa Google Tag Manager.

Sin tracking (estado actual):

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; form-action 'self' https://wa.me https://api.whatsapp.com; frame-ancestors 'none'; base-uri 'self'

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

Si se activa GTM hay que agregar `https://www.googletagmanager.com` a
`script-src` y `https://www.google-analytics.com` a `connect-src`. Eso relaja la
CSP: hacerlo sólo cuando el contenedor exista de verdad.

`script-src 'self'` funciona porque no hay scripts inline con lógica: el único
inline es la línea que agrega la clase `js` al `<html>`, y va a necesitar un
hash o un nonce. Verificarlo con la consola abierta antes de dar la CSP por
buena.

---

## Redirecciones

Crear `public/_redirects` sólo si hacen falta. Hoy no hay ninguna: el sitio es
nuevo y no reemplaza URLs previas.

Cuando se construyan las páginas de segmentación previstas en
`segmentRoutesPlanned` (`/webs-para-negocios`, `/landing-para-google-ads`, etc.),
revisar si alguna necesita redirección.

Cloudflare Pages sirve `404.html` automáticamente con status 404 para URLs que
no existen. La URL explícita `/404` devuelve 200 porque el archivo existe; el
verificador público prueba además `/ruta-inexistente-codex` y confirma el status
404 con el contenido personalizado.

---

## Después de publicar

1. Verificar que `https://<dominio>/robots.txt` tenga el dominio correcto.
2. Verificar `https://<dominio>/sitemap-index.xml`.
3. Dar de alta el sitio en Google Search Console y enviar el sitemap.
4. Probar la previsualización en WhatsApp y en redes (imagen OG).
5. Probar el formulario de punta a punta desde un celular real.
6. Medir Lighthouse móvil y anotar los números en `docs/PROJECT_STATE.md`.

---

## Medición

Cuando exista un contenedor de Google Tag Manager real:

1. Poner el ID en `analytics.gtmId` en `src/config/site.ts` (formato `GTM-XXXXXXX`).
2. **Actualizar `src/pages/privacidad.astro`**: hoy la política dice que el sitio
   no instala cookies de análisis. Si se activa GTM y no se actualiza, la
   política pasa a ser falsa.
3. Ajustar la CSP de `public/_headers`.
4. Configurar en GTM los eventos que el sitio ya emite:
   - `lead_form_submit` — conversión principal
   - `lead_whatsapp_click` — conversión secundaria
   - `demo_view` — interacción con el portfolio
5. Marcar `/gracias` como página de conversión en Google Ads.

Las UTMs (`utm_*` y `gclid`) ya se preservan durante la sesión y se adjuntan al
mensaje de WhatsApp. Ver `src/scripts/utm.ts`.
