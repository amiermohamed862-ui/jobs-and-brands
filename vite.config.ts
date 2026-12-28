import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/jobs-and-brands/',
  build: { outDir: 'docs', emptyOutDir: true },
});
