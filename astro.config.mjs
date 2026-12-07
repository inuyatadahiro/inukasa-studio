import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://inukasastudio.com',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
