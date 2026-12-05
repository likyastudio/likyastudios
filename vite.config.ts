import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // The public site and the owner panel (/panel) are separate pages sharing one build.
      input: {main: 'index.html', panel: 'panel.html'},
    },
  },
  server: {
    // During `npm run dev`, send API and guest-menu requests to `wrangler pages dev` on 8788.
    proxy: {'/api': 'http://localhost:8788', '/m/': 'http://localhost:8788'},
  },
});
