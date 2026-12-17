import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';

export default defineConfig({
  site: 'https://passamano.federicodiluca.com',
  // pagine come file (impostore.html servito su /impostore): così il service worker
  // riconosce gli indirizzi anche offline
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    preact(),
    AstroPWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Passamano',
        short_name: 'Passamano',
        description: 'Giochi di gruppo da fare con un solo telefono',
        lang: 'it',
        theme_color: '#15131c',
        background_color: '#15131c',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/',
        // i link con ?p= (Categorie) e ?importa= (Dati) devono aprire la loro pagina anche offline
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^p$/, /^m$/, /^importa$/],
        globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
      },
    }),
  ],
});
