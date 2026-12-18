import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Where the Django server runs. Requests from the React app to /api, /media
// and /admin are forwarded there, so the browser only ever talks to
// http://localhost:5173 (no CORS setup needed, login cookies just work).
// If you change the port 5173, add the new address to CSRF_TRUSTED_ORIGINS
// in snippet_share/settings.py, or Django will refuse POST requests.
const DJANGO_URL = process.env.DJANGO_URL || 'http://127.0.0.1:8000'

export default defineConfig(({ command }) => ({
  // In the built site (npm run build) Django serves these files under /static/.
  base: command === 'build' ? '/static/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': DJANGO_URL,
      '/media': DJANGO_URL,
      '/admin': DJANGO_URL,
      '/static': DJANGO_URL,
    },
  },
}))
