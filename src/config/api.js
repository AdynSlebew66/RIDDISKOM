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
