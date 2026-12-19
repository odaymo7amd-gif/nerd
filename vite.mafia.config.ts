import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'mafia-dist',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(process.cwd(), 'mafia-card.html'),
    },
  },
});
