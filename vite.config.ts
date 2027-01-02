import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: './',
  build: { rollupOptions: { input: mode === 'hub' ? ['index.html'] : mode === 'admin' ? ['admin.html'] : ['index.html', 'maile.html'] } },
  server: { proxy: { '/v1': process.env.HUB_DEV_URL ?? 'http://127.0.0.1:8099' } },
}))
