import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site: the app is served from
// https://donnelly34.github.io/mavuno-seedlings/, so every generated asset
// URL must include the repository base path.
export default defineConfig({
  base: '/mavuno-seedlings/',
  plugins: [react()],
});
