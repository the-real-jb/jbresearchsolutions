import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three'],
          'vendor-framer': ['framer-motion'],
        },
      },
    },
    chunkSizeWarningLimit: 600, // Slightly increase limit to reflect modern bundle sizes
  },
})