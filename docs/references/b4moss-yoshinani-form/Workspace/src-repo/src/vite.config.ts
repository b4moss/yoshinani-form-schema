import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const elementEntries = [
  'yn-form',
  'yn-text-field',
  'yn-textarea-field',
  'yn-smart-checkbox',
  'yn-smart-radio',
  'yn-terms-checkbox',
  'yn-terms-panel',
  'yn-submit-button',
  'yn-fieldset',
] as const;

const libEntries: Record<string, string> = {
  index: path.resolve(rootDir, 'index.ts'),
  'schema/index': path.resolve(rootDir, 'schema/index.ts'),
};

for (const name of elementEntries) {
  libEntries[`elements/${name}`] = path.resolve(rootDir, `elements/${name}.ts`);
}

export default defineConfig({
  root: rootDir,
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: libEntries,
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      output: {
        preserveModules: false,
      },
    },
  },
  server: {
    open: '/demo/index.html',
  },
});
