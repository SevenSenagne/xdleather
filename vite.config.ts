import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { xdLeatherCmsPlugin } from './server/cmsPlugin';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), xdLeatherCmsPlugin()],
  server: {
    watch: {
      ignored: ['**/data/**', '**/public/assets/uploads/**'],
    },
  },
  build: isSsrBuild
    ? undefined
    : {
        rollupOptions: {
          output: {
            manualChunks: {
              'vendor-react': ['react', 'react-dom'],
              'vendor-motion': ['gsap', 'lenis'],
              'vendor-icons': ['lucide-react'],
            },
          },
        },
      },
}));
