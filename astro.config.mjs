// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://florentastier.com',
  // Railway (et le preview local) fournissent le port par variable d'env.
  server: { port: Number(process.env.PORT) || 4321, host: true },
  integrations: [
    sitemap({
      // Les pages en noindex n'ont rien à faire dans un sitemap : annoncer à
      // Google une page qu'on lui demande d'ignorer est contradictoire.
      filter: (page) => !page.includes('/mentions-legales'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    // Le CSS du site tient largement sous la limite : on l'inline pour
    // supprimer une requête bloquante au premier rendu.
    inlineStylesheets: 'always',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
});
