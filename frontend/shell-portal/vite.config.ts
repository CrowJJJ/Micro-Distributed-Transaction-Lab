import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0'
  },
  define: {
    __DEV__: process.env.NODE_ENV !== 'production'
  },
  build: {
    outDir: 'dist'
  }
});
