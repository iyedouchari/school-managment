import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  resolve: {
    alias: {
      '@': decodeURIComponent(
        new URL('./src', import.meta.url).pathname,
      ).replace(/^\/(.:)/, '$1'),
    },
  },
  plugins: [tailwindcss()],
  server: { host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:8080' } },
})
