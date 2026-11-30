import { defineConfig } from 'vite';

// base relativa: funciona en GitHub Pages sin importar el nombre del repositorio.
export default defineConfig({
  base: './',
  server: { host: true },
  // Three.js pesa ~200 KB comprimido; es normal para una escena 3D.
  build: { chunkSizeWarningLimit: 1600 },
});
