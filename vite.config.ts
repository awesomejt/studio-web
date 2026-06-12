import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const COURSES_URL = process.env.VITE_COURSES_API_URL ?? 'http://localhost:5001';
const PLAYLISTS_URL = process.env.VITE_PLAYLISTS_API_URL ?? 'http://localhost:5002';
const VIDEOS_URL = process.env.VITE_VIDEOS_API_URL ?? 'http://localhost:5003';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    proxy: {
      '/api/courses': { target: COURSES_URL, rewrite: (p) => p.replace('/api/courses', ''), changeOrigin: true },
      '/api/playlists': { target: PLAYLISTS_URL, rewrite: (p) => p.replace('/api/playlists', ''), changeOrigin: true },
      '/api/videos': { target: VIDEOS_URL, rewrite: (p) => p.replace('/api/videos', ''), changeOrigin: true },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
