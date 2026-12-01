import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { handleThumbRequest } from './api/thumbCore.js'

// Middleware dev/preview untuk /api/thumb.
//
// Di Vercel endpoint ini berupa function (api/thumb.js). Saat `npm run dev`
// atau `npm run preview` function itu tidak berjalan, jadi middleware ini
// meniru perilakunya supaya thumbnail tetap tampil di lokal tanpa bergantung
// pada cookie "Visit Site" ngrok.
function thumbProxyPlugin() {
  const attach = (middlewares) => {
    middlewares.use('/api/thumb', (req, res) => {
      handleThumbRequest(req, res).catch(() => {
        if (!res.headersSent) {
          res.statusCode = 502
          res.end()
        }
      })
    })
  }
  return {
    name: 'thumb-proxy-dev',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    }
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Teruskan VITE_API_BASE dari .env ke proses Node agar daftar host yang
  // diizinkan proxy thumbnail sama dengan yang dipakai frontend.
  const env = loadEnv(mode, process.cwd(), '')
  if (env.VITE_API_BASE) process.env.VITE_API_BASE = env.VITE_API_BASE

  return {
    plugins: [vue(), thumbProxyPlugin()]
  }
})
