// =========================================================
// Konfigurasi alamat backend.
//
// SATU-SATUNYA tempat domain API ditulis di frontend.
// Kalau tunnel/domain berganti (mis. ngrok di-restart dan
// subdomain-nya berubah), cukup ubah DEFAULT_API_BASE di bawah
// atau isi VITE_API_BASE di file .env — tidak perlu menyentuh
// 19 file komponen satu per satu.
//
// Contoh .env:
//   VITE_API_BASE=https://domain-baru.ngrok-free.app/api
// =========================================================

const DEFAULT_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'

// import.meta.env selalu tersedia di Vite; pengaman ini hanya untuk
// berjaga-jaga bila modul dipakai di luar konteks Vite (mis. tes Node).
const envBase = (import.meta && import.meta.env && import.meta.env.VITE_API_BASE) || ''

// Buang garis miring di akhir supaya penggabungan path tetap rapi.
export const API_BASE = String(envBase || DEFAULT_API_BASE).replace(/\/+$/, '')

// Nilai header untuk melewati halaman peringatan ngrok pada request API.
export const NGROK_SKIP_HEADER = '69420'

// Host backend (tanpa path), dipakai untuk mengenali URL file/thumbnail.
const API_HOST = (() => {
  try {
    return new URL(API_BASE).hostname
  } catch (e) {
    return ''
  }
})()

// URL gambar thumbnail yang aman dipakai di <img>.
//
// Tag <img> tidak bisa mengirim header "ngrok-skip-browser-warning", sehingga
// ngrok membalas halaman peringatan HTML dan browser memblokirnya
// (ERR_BLOCKED_BY_ORB). Karena itu gambar dari host backend selalu diambil
// lewat /api/thumb yang menambahkan header tersebut:
// - di Vercel: function api/thumb.js
// - di lokal:  middleware dev di vite.config.js
export function thumbSrc(url) {
  if (!url) return ''
  let parsed
  try {
    parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : undefined)
  } catch (e) {
    return url
  }
  // Bukan berkas milik backend (mis. data URL atau host lain) - pakai apa adanya.
  if (parsed.hostname !== API_HOST) return url
  // Kalau halaman ini sendiri disajikan dari host backend, /api/thumb tidak ada.
  if (typeof window !== 'undefined' && window.location && window.location.hostname === API_HOST) {
    return url
  }
  return `/api/thumb?url=${encodeURIComponent(url)}`
}
