import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';
import { SITE } from './src/i18n/paths.ts';

/**
 * A Shiki theme whose colors are the site's own custom properties (src/styles/global.css), so the dark theme
 * follows without a second Shiki theme: C# keywords, types, method names and strings in the --code-* colors,
 * comments muted, everything else ink.
 */
const PAPER_CODE = {
  name: 'paper',
  type: 'light',
  colors: { 'editor.foreground': 'var(--ink)', 'editor.background': 'transparent' },
  tokenColors: [
    { settings: { foreground: 'var(--ink)' } },
    { scope: ['keyword', 'storage.type', 'storage.modifier'], settings: { foreground: 'var(--code-keyword)' } },
    { scope: ['keyword.operator'], settings: { foreground: 'var(--ink)' } },
    { scope: ['entity.name.type', 'support.type'], settings: { foreground: 'var(--code-type)' } },
    { scope: ['entity.name.function'], settings: { foreground: 'var(--code-function)' } },
    { scope: ['string'], settings: { foreground: 'var(--code-string)' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: 'var(--muted)' } },
  ],
};

// SITE_OUT_DIR and CONTENT_DIR exist for the fixture build (npm run test:site)
// and the local draft preview (npm run preview:drafts). Production uses the defaults.
export default defineConfig({
  site: SITE,
  outDir: process.env.SITE_OUT_DIR ?? 'dist/site',
  // The Worker serves work/x/index.html at /work/x (html_handling: drop-trailing-slash), so no URL ends in "/".
  trailingSlash: 'never',
  // Astro 7 defaults to JSX whitespace rules, which drop spaces between inline elements.
  compressHTML: true,
  i18n: {
    locales: ['en', 'pt'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    // Code is ink on paper: no colors but the comments, which go muted. The values are the site's own
    // custom properties, so the dark theme follows without a second Shiki theme.
    shikiConfig: { theme: PAPER_CODE },
  },
  integrations: [
    vue(),
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-BR' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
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
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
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
