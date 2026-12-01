// =========================================================
// Proxy gambar thumbnail untuk Vercel.
//
// Dipanggil sebagai: /api/thumb?url=<thumbnail_url>
// Logika lengkapnya ada di api/thumbCore.js supaya bisa dipakai ulang
// oleh dev server (lihat vite.config.js).
// =========================================================

import { handleThumbRequest } from './thumbCore.js'

export default function handler(req, res) {
  return handleThumbRequest(req, res)
}
