import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const now = new Date();

export default defineConfig({
  base: '/',
  define: {
    __BUILD_MONTH__: JSON.stringify([now.getFullYear(), now.getMonth() + 1]),
  },
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler', { target: '19' }]],
      },
    }),
  ],
});
