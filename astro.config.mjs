import { defineConfig, fontProviders } from 'astro/config';
import vue from '@astrojs/vue';
import { SITE } from './src/i18n/paths.ts';

// SITE_OUT_DIR and CONTENT_DIR exist for the fixture build (npm run test:site)
// and the local draft preview (npm run preview:drafts). Production uses the defaults.
export default defineConfig({
  site: SITE,
  outDir: process.env.SITE_OUT_DIR ?? 'dist/site',
  // Astro 7 defaults to JSX whitespace rules, which drop spaces between inline elements.
  compressHTML: true,
  i18n: {
    locales: ['en', 'pt'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [vue()],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Figtree',
      cssVariable: '--font-text',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Kalam',
      cssVariable: '--font-hand',
      weights: [400, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['cursive'],
    },
  ],
});
