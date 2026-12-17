import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'

/* `vite preview` only: serve prerendered pages the way public/.htaccess
   does on Hostinger: real files as they are, /about and /about/ ->
   dist/_p/about.html, anything else -> dist/404.html with status 404. */
const prerenderedPages = {
  name: 'prerendered-pages-preview',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      let path
      try { path = decodeURIComponent(req.url.split('?')[0]).replace(/\/+$/, '') } catch { return next() }
      if (!path || path.includes('..') || existsSync(`dist${path}`)) return next()
      if (existsSync(`dist/_p${path}.html`)) { req.url = `/_p${path}.html`; return next() }
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(readFileSync('dist/404.html'))
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerenderedPages],
  /* Absolute base: relative './' broke hard loads on nested routes
     (/services/dot-exams, /blog/:slug) — assets resolved against the
     subdirectory and the SPA rewrite served index.html as JS. */
  base: '/',
})
