import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// The explorer's sandbox gives the embed an opaque origin. Only the
// committed public font files need to be readable from that origin.
function publicFonts() {
  const allowFonts = server => {
    server.middlewares.use((req, res, next) => {
      if (/^\/fonts\/[a-z0-9-]+\.woff2(?:\?|$)/.test(req.url ?? '')) {
        res.setHeader('Access-Control-Allow-Origin', '*')
      }
      next()
    })
  }
  return { name: 'public-fonts', configureServer: allowFonts, configurePreviewServer: allowFonts }
}

export default defineConfig({
  plugins: [react(), publicFonts()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})