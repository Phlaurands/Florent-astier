import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://www.florentastier.com",
  integrations: [sitemap()],
  // Une seule page : son style est dans le HTML, donc l'arrivée s'affiche dès la première réponse
  build: { inlineStylesheets: "always" },
});
