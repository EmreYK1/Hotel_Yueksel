import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite Setup für lokale Dev + Build (absichtlich kurz gehalten).
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000
  },
  build: {
    outDir: 'dist'
  }
})
