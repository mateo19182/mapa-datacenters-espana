import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

// Sitio completamente estático: se despliega en Cloudflare Pages sin runtime.
export default defineConfig({
  output: 'static',
  site: 'https://datacenters.m19182.dev',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  // Las guías se integraron en sus páginas de datos.
  redirects: {
    '/guias/red-electrica': '/red-electrica#acceso',
    '/guias/renovables': '/renovables#contratos',
  },
  build: { format: 'directory' },
  vite: {
    build: {
      // El GeoJSON de la red pesa; que no se incruste en el bundle.
      assetsInlineLimit: 0,
    },
  },
})
