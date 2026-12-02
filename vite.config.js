import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        landing: resolve(__dirname, 'src/pages/landing/index.html'),
        auth: resolve(__dirname, 'src/pages/auth/index.html'),
        dashboard: resolve(__dirname, 'src/pages/dashboard/index.html'),
      },
    },
  },
});
