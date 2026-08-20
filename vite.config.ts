import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: Number(process.env.VITE_DEV_PORT) || 8080,
    strictPort: false,
    open: process.env.VITE_NO_OPEN !== '1',
    host: true,
    proxy: {
      '/api/payments/paytech/webhook': {
        target: process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321',
        changeOrigin: true,
        rewrite: () => '/functions/v1/payments-paytech-webhook',
      },
    },
    // Requis pour ngrok : en-tête Host du tunnel accepté par Vite
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'retention-imprudent-whisking.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok-free.dev',
      '.ngrok.io',
      '.ngrok.app',
    ],
  },
  preview: {
    port: 8080,
    strictPort: false,
    host: true,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'retention-imprudent-whisking.ngrok-free.dev',
      '.ngrok-free.dev',
      '.ngrok.io',
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
});
