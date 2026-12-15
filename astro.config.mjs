import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://florent-astier.vercel.app",
  integrations: [sitemap()],
});
