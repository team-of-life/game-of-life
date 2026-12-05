import { defineConfig } from 'vite';

// Two pages: the illustrated game (index.html) and the text-only decision simulation (sim.html).
export default defineConfig({
  build: {
    rollupOptions: {
      input: { main: 'index.html', sim: 'sim.html' },
    },
  },
});
