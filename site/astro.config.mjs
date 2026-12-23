// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: "https://malahidechessclub.com",
  output: "static",
  redirects: {
    "/videos": "/media/",
    "/gallery": "/media/",
  },
});
