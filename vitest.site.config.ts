import { defineConfig } from 'vitest/config';

// Tests that read the site built from tests/fixtures/content into build/site-test.
export default defineConfig({
  test: {
    include: ['tests/site/**/*.test.ts'],
  },
});
