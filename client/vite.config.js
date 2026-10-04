import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    proxy: {
      // More specific path first — Vite/http-proxy matches in order, so
      // /api/asr must be listed before the general /api rule or every ASR
      // request would be sent to the Express server instead.
      '/api/asr': 'http://localhost:8001',
      '/api': 'http://localhost:4000',
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
    },
  },
})
