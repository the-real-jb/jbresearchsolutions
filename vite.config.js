import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { existsSync } from 'fs'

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

// Preview and nginx serve public/<dir>/index.html at the directory URL. The dev
// server does not, and returns the homepage instead.
function publicPages() {
  return {
    name: 'public-pages',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [, path, query = ''] = req.url.match(/^([^?]*)(\?.*)?$/)
        const dir = path.replace(/\/$/, '')
        if (/^(\/[a-z0-9-]+)+$/.test(dir) && existsSync(`${server.config.publicDir}${dir}/index.html`)) {
          req.url = `${dir}/index.html${query}`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), publicFonts(), publicPages()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})