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
