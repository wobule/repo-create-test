import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isCodespaces = process.env.CODESPACES === 'true';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    hmr: isCodespaces
      ? { clientPort: 443, protocol: 'wss' }
      : undefined,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
    },
  },
});
