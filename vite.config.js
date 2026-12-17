import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'gsap-vendor': ['gsap'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
  server: {
    host: true,
  },
  preview: {
    allowedHosts: ['anajak.dev', 'localhost', '127.0.0.1'],
  },
});
