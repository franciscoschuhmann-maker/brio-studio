// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { site } from './src/config/site.ts';

// Salida 100% estática: el objetivo de deploy es Cloudflare Pages sin runtime.
export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'never',
  build: {
    inlineStylesheets: 'auto',
    /**
     * `file` emite `demos/barberia.html` en vez de `demos/barberia/index.html`.
     *
     * Con el formato `directory` por defecto, Cloudflare Pages ve un índice de
     * directorio y responde `308` de `/demos/barberia` a `/demos/barberia/`.
     * O sea: `trailingSlash: 'never'` acá, barra final servida allá, canonical
     * sin barra que no coincide con la URL final, y una redirección de más en
     * CADA enlace interno a una demo o a una página legal.
     *
     * Verificado sobre el deployment, no supuesto: `curl -I` devolvía
     * `Location: /demos/barberia/`.
     */
    format: 'file',
  },
  integrations: [
    sitemap({
      // El sitemap sólo contiene URLs indexables. Las demos son piezas de
      // portfolio con `noindex`, y /gracias es una pantalla de conversión.
      filter: (page) => !page.includes('/gracias') && !page.includes('/demos/'),

      /**
       * `lastmod` es la fecha del build, y es una aproximación declarada.
       *
       * Bing lo usa para decidir qué vale la pena volver a rastrear, y acá Bing
       * pesa doble: las búsquedas de ChatGPT se apoyan en su índice. Sin este
       * campo las tres URLs salían desnudas y no había señal de frescura.
       *
       * La aproximación: marca cuándo se PUBLICÓ esta versión del sitio, no
       * cuándo cambió cada página. Con tres URLs indexables que se rehacen
       * sólo cuando hay algo nuevo, las dos fechas coinciden casi siempre. Si
       * algún día hay muchas páginas que cambian por separado, esto pasa a
       * `serialize` con una fecha por entrada.
       *
       * Los buscadores lo tratan como pista, no como hecho: inflarlo en cada
       * build no acelera nada y hace que dejen de creerlo.
       */
      lastmod: new Date(),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    // Sin dominios remotos autorizados: todas las imágenes viven en el repo.
    domains: [],
    remotePatterns: [],
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
});
