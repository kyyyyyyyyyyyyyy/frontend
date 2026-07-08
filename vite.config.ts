import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
  ,
  server: {
    proxy: {
      // Proxy /rajaongkir -> https://rajaongkir.komerce.id to avoid CORS in dev
      '/rajaongkir': {
        target: 'https://rajaongkir.komerce.id',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/rajaongkir/, '')
      }
    }
  }
})
