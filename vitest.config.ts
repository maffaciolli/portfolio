import { configDefaults, defineConfig } from 'vitest/config';

// Unit tests. The tests under tests/site/ read a built site and run with
// `npm run test:site` (vitest.site.config.ts) after the fixture build.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, 'tests/site/**'],
  },
});
