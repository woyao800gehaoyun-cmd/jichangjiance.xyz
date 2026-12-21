import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jichangjiance.xyz',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
  },
});
