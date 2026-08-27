import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  // Preserve the public folder so direct previews and deployed builds share paths.
  base: './',
  publicDir: false,
  plugins: [{
    name: 'copy-public-assets',
    generateBundle() {
      const publicDirectory = resolve(process.cwd(), 'public');
      for (const fileName of readdirSync(publicDirectory)) {
        this.emitFile({
          type: 'asset',
          fileName: `public/${fileName}`,
          source: readFileSync(resolve(publicDirectory, fileName))
        });
      }
    }
  }],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});