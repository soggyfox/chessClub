// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://malahidechessclub.com",
  output: "static",

  redirects: {
    "/videos": "/media/",
    "/gallery": "/media/",
  },

  integrations: [
    sitemap({
      filter: (page) => !/\/(admin|drama|videos|gallery)(\/|$)/.test(new URL(page).pathname),
    }),
  ],
});