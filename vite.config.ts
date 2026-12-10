import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  build: {
    // three.js ships as its own lazily loaded chunk (~530 kB raw, ~130 kB gz);
    // it never blocks first paint, so don't flag it as an oversized bundle
    chunkSizeWarningLimit: 600,
  },
});
