import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// base relative : le site marche aussi bien sur GitHub Pages (/meteo/station/) qu'en local
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {outDir: '../station', emptyOutDir: true, chunkSizeWarningLimit: 900},
});
