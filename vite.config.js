import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Der Build erzeugt EINE index.html (JS + CSS eingebettet) – passend für die Chat-Version und die Web-App.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { target: 'es2020', outDir: 'dist', emptyOutDir: true },
});
