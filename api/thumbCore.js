// =========================================================
// Inti proxy thumbnail (dipakai Vercel function dan dev server).
//
// ngrok (paket gratis) membalas halaman peringatan HTML untuk permintaan
// yang tidak membawa header "ngrok-skip-browser-warning". Tag <img> tidak
// bisa mengirim header, jadi browser memblokir gambarnya
// (ERR_BLOCKED_BY_ORB). Fungsi ini mengambil gambar dari backend dengan
// header tersebut, lalu meneruskannya dari domain yang sama.
//
// Ditulis dengan API Node murni (req/res) supaya bisa dipakai baik oleh
// api/thumb.js di Vercel maupun middleware Vite saat `npm run dev`.
// =========================================================

const DEFAULT_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'
const NGROK_SKIP_HEADER = '69420'
const CACHE_CONTROL = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'

function allowedHosts() {
  const base = process.env.VITE_API_BASE || DEFAULT_API_BASE
  const hosts = new Set()
  try {
    hosts.add(new URL(base).hostname)
  } catch (e) {
    // abaikan konfigurasi tidak valid
  }
  return hosts
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

// Ambil nilai parameter `url` dari req.url. Aman untuk dua bentuk:
//   /api/thumb?url=...   (Vercel)
//   /?url=...            (middleware Vite setelah mount /api/thumb)
function readTarget(req) {
  const raw = req.url || '/'
  const parsed = new URL(raw, 'http://localhost')
  const value = parsed.searchParams.get('url')
  return value ? value.trim() : ''
}

export async function handleThumbRequest(req, res) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    sendJson(res, 405, { message: 'Metode tidak didukung.' })
    return
  }

  const rawUrl = readTarget(req)
  if (!rawUrl) {
    sendJson(res, 400, { message: 'Parameter url wajib diisi.' })
    return
  }

  let target
  try {
    target = new URL(rawUrl)
  } catch (e) {
    sendJson(res, 400, { message: 'URL tidak valid.' })
    return
  }

  // Hanya izinkan host backend sendiri supaya tidak jadi proxy terbuka.
  if (target.protocol !== 'https:' || !allowedHosts().has(target.hostname)) {
    sendJson(res, 403, { message: 'Host tidak diizinkan.' })
    return
  }

  let upstream
  try {
    upstream = await fetch(target.toString(), {
      headers: { 'ngrok-skip-browser-warning': NGROK_SKIP_HEADER }
    })
  } catch (e) {
    sendJson(res, 502, { message: 'Gagal mengambil gambar dari server.' })
    return
  }

  const type = (upstream.headers.get('content-type') || '').toLowerCase()
  if (!upstream.ok || !type.startsWith('image/')) {
    // Jangan teruskan halaman peringatan HTML sebagai gambar.
    res.statusCode = upstream.status === 200 ? 502 : upstream.status
    res.end()
    return
  }

  const buffer = Buffer.from(await upstream.arrayBuffer())
  res.statusCode = 200
  res.setHeader('Content-Type', type)
  res.setHeader('Content-Length', String(buffer.length))
  res.setHeader('Cache-Control', CACHE_CONTROL)
  res.end(req.method === 'HEAD' ? undefined : buffer)
}
