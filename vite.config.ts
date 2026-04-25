import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor chunks
          vendor: ['react', 'react-dom', 'react-router-dom'],
          // Split antd chunks
          antd: ['antd', '@ant-design/icons']
          // Removido o lexical temporariamente para evitar problemas de build
        }
      }
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  server: {
    // Configure hot module replacement
    hmr: true,
    // Configure port
    port: 3001
  }
})
