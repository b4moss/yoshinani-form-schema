import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: [
      'elements/**/*.test.ts',
      'validation/**/*.test.ts',
      'schema/**/*.test.ts',
      'ui-schema/**/*.test.ts',
      'renderer/**/*.test.ts',
      'tests/**/*.test.ts',
    ],
    restoreMocks: true,
  },
});
