import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/admin/' : (process.env.VITE_BASE_PATH || '/'),
  plugins: [react()],
  server: {
    host: true,
    port: 5174,
    strictPort: true,
  },
}));
