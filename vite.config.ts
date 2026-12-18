import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const target = loadEnv(mode, process.cwd()).VITE_API_URL?.trim() || 'http://127.0.0.1:8000';
  return {
    base: command === 'build' ? '/bandrastreet/' : '/',
    plugins: [react()],
    server: {
      port: 7689,
      strictPort: true,
      proxy: {
        '/api/v1/': {
          target,
          changeOrigin: true,
          headers: /\.ngrok-free\.dev\/*$/i.test(target)
            ? { 'ngrok-skip-browser-warning': 'true' }
            : {},
        },
      },
    },
  };
});
