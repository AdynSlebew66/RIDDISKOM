// =========================================================
// Proxy gambar thumbnail.
//
// ngrok (paket gratis) membalas halaman peringatan HTML untuk permintaan
// yang tidak membawa header "ngrok-skip-browser-warning". Tag <img> tidak
// bisa mengirim header, jadi browser memblokir gambarnya
// (ERR_BLOCKED_BY_ORB). Function ini mengambil gambar dari backend dengan
// header tersebut, lalu meneruskannya ke browser dari domain yang sama.
//
// Dipanggil sebagai: /api/thumb?url=<thumbnail_url>
// =========================================================

const DEFAULT_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'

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

export default async function handler(req, res) {
  const raw = req.query && req.query.url
  const url = Array.isArray(raw) ? raw[0] : raw

  if (!url) {
    res.status(400).json({ message: 'Parameter url wajib diisi.' })
    return
  }

  let target
  try {
    target = new URL(url)
  } catch (e) {
    res.status(400).json({ message: 'URL tidak valid.' })
    return
  }

  // Hanya izinkan host backend sendiri supaya tidak jadi proxy terbuka.
  if (target.protocol !== 'https:' || !allowedHosts().has(target.hostname)) {
    res.status(403).json({ message: 'Host tidak diizinkan.' })
    return
  }

  let upstream
  try {
    upstream = await fetch(target.toString(), {
      headers: { 'ngrok-skip-browser-warning': '69420' }
    })
  } catch (e) {
    res.status(502).json({ message: 'Gagal mengambil gambar dari server.' })
    return
  }

  const type = (upstream.headers.get('content-type') || '').toLowerCase()
  if (!upstream.ok || !type.startsWith('image/')) {
    // Jangan teruskan halaman peringatan HTML sebagai gambar.
    res.status(upstream.status === 200 ? 502 : upstream.status).end()
    return
  }

  const buffer = Buffer.from(await upstream.arrayBuffer())
  res.setHeader('Content-Type', type)
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400')
  res.status(200).send(buffer)
}
