import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3007,
    strictPort: true,
  },
  build: {
    target: 'es2020',
    cssTarget: 'chrome100',
  },
});
