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
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/gracias'),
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
