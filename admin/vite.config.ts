import path from 'path';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    tanstackRouter({
      semicolons: true,
    }),
    react({
      jsxImportSource: '@emotion/react',
      babel: {
        plugins: ['@emotion/babel-plugin'],
      },
    }),
    tsconfigPaths(),
  ],
  resolve: {
    alias: {
      '@bombom/shared/env': path.resolve(__dirname, 'src/apis/env.ts'),
    },
  },
  optimizeDeps: {
    exclude: ['@jsquash/avif'],
  },
  // @jsquash/avif 멀티스레드 인코더의 worker는 iife로 묶을 수 없다
  worker: {
    format: 'es',
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
