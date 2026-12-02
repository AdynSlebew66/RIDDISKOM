// =========================================================
// Klien API modul Usaha Mikro (publik + admin)
// Endpoint publik tidak butuh token; endpoint /admin/* butuh
// Bearer token dari localStorage.
// =========================================================

import { API_BASE } from '../../config/api'

export const UMKM_API_BASE = API_BASE
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class UmkmApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'UmkmApiError'
    this.status = status
    this.payload = payload
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch (e) {
    return null
  }
}

function buildHeaders(extra = {}) {
  const headers = {
    Accept: 'application/json',
    'ngrok-skip-browser-warning': NGROK_HEADER,
    ...extra
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

function buildUrl(path, query) {
  const params = new URLSearchParams()
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return
    params.set(key, String(value))
  })
  const qs = params.toString()
  if (!qs) return `${UMKM_API_BASE}${path}`
  return `${UMKM_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
}

function extractMessage(payload, status) {
  if (payload && payload.errors && typeof payload.errors === 'object') {
    const first = Object.values(payload.errors)[0]
    const msg = Array.isArray(first) ? first[0] : first
    if (msg) return String(msg)
  }
  if (payload && payload.message) return String(payload.message)
  return `Permintaan gagal (status ${status}).`
}

function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  } catch (e) {
    // abaikan
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, query, responseType = 'json' } = options
  const init = { method, headers: buildHeaders() }
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(buildUrl(path, query), init)
  } catch (e) {
    throw new UmkmApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      if (res.status === 401) clearSession()
      throw new UmkmApiError(
        res.status === 401 ? 'Sesi admin berakhir. Silakan login ulang.' : 'Unduhan gagal.',
        res.status
      )
    }
    return res
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
      throw new UmkmApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new UmkmApiError(extractMessage(payload, res.status), res.status, payload)
  }
  return payload
}

function unwrap(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  return payload
}

function normalizePage(page) {
  if (Array.isArray(page)) {
    return {
      data: page,
      current_page: 1,
      last_page: 1,
      per_page: page.length,
      total: page.length,
      from: page.length ? 1 : 0,
      to: page.length
    }
  }
  return {
    data: Array.isArray(page && page.data) ? page.data : [],
    current_page: Number(page && page.current_page) || 1,
    last_page: Number(page && page.last_page) || 1,
    per_page: Number(page && page.per_page) || 0,
    total: Number(page && page.total) || 0,
    from: Number(page && page.from) || 0,
    to: Number(page && page.to) || 0
  }
}

/* ------------------------- Publik ------------------------- */

export function getRasioKewirausahaan() {
  return request('/statistik/rasio-kewirausahaan')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : rows ? [rows] : []))
}

export function getTenagaKerja() {
  return request('/statistik/tenaga-kerja').then(unwrap)
}

export function getSektor() {
  return request('/statistik/sektor')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : []))
}

export function getWilayah() {
  return request('/statistik/wilayah')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : []))
}

export function getJadwalPublik() {
  return request('/jadwal')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : []))
}

export function getGaleriPublik() {
  return request('/galeri')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : []))
}

// Agregat jumlah UMKM per tahun pengajuan.
// Tidak ada endpoint statistik tahunan, jadi jumlah per tahun dibaca dari
// `pagination.total` daftar publik dengan per_page=1 (bukan mengambil seluruh
// baris). Dipakai hanya untuk grafik agregat; katalog UMKM tidak ditampilkan.
export async function getUmkmTotalPerTahun(years) {
  const list = Array.isArray(years) ? years : []
  return Promise.all(
    list.map(async (tahun) => {
      try {
        const payload = await request('/umkm', { query: { per_page: 1, tahun } })
        const page = payload && payload.pagination ? payload.pagination : null
        return {
          tahun: Number(tahun),
          total: page ? Number(page.total) || 0 : null,
          tersedia: Boolean(page)
        }
      } catch (e) {
        return { tahun: Number(tahun), total: null, tersedia: false }
      }
    })
  )
}

/* ------------------------- Admin: UMKM ------------------------- */

export function getUmkmList(query) {
  return request('/admin/umkm', { query }).then(unwrap).then(normalizePage)
}

export function getUmkmDetail(id) {
  return request(`/admin/umkm/${id}`).then(unwrap)
}

export function createUmkm(body) {
  return request('/admin/umkm', { method: 'POST', body }).then(unwrap)
}

export function updateUmkm(id, body) {
  return request(`/admin/umkm/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteUmkm(id) {
  return request(`/admin/umkm/${id}`, { method: 'DELETE' }).then(unwrap)
}

export async function exportUmkm(query) {
  const res = await request('/admin/umkm/export', { query, responseType: 'blob' })
  return {
    blob: await res.blob(),
    filename: res.headers.get('content-disposition') || ''
  }
}

/* ------------------------- Admin: penduduk & rasio ------------------------- */

export function getPendudukList(query) {
  return request('/admin/penduduk', { query }).then(unwrap).then(normalizePage)
}

export function createPenduduk(body) {
  return request('/admin/penduduk', { method: 'POST', body }).then(unwrap)
}

export function updatePenduduk(id, body) {
  return request(`/admin/penduduk/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deletePenduduk(id) {
  return request(`/admin/penduduk/${id}`, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Admin: jadwal ------------------------- */

export function getJadwalAdmin(query) {
  return request('/admin/jadwal', { query }).then(unwrap).then(normalizePage)
}

export function createJadwal(body) {
  return request('/admin/jadwal', { method: 'POST', body }).then(unwrap)
}

export function updateJadwal(id, body) {
  return request(`/admin/jadwal/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteJadwal(id) {
  return request(`/admin/jadwal/${id}`, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Admin: kegiatan & galeri ------------------------- */

export function getKegiatanAdmin(query) {
  return request('/admin/kegiatan', { query }).then(unwrap).then(normalizePage)
}

export function createKegiatan(body) {
  return request('/admin/kegiatan', { method: 'POST', body }).then(unwrap)
}

export function updateKegiatan(id, body) {
  return request(`/admin/kegiatan/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteKegiatan(id) {
  return request(`/admin/kegiatan/${id}`, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Format ------------------------- */

const numberFmt = new Intl.NumberFormat('id-ID')
const decimalFmt = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
]

const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

export function isBlank(value) {
  return value === null || value === undefined || value === ''
}

export function toNumber(value) {
  if (isBlank(value)) return 0
  const num = Number(String(value).replace(/[^\d.-]/g, ''))
  return Number.isFinite(num) ? num : 0
}

export function fmtNum(value) {
  if (isBlank(value)) return '—'
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return numberFmt.format(num)
}

export function fmtDecimal(value, digits = 2) {
  if (isBlank(value)) return '—'
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  if (digits === 2) return decimalFmt.format(num)
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(num)
}

export function fmtPct(value, digits = 2) {
  if (isBlank(value)) return '—'
  return `${fmtDecimal(value, digits)}%`
}

// "2026-11-30" -> "30 Nov 2026"
export function fmtDate(value) {
  if (isBlank(value)) return '—'
  const text = String(value).slice(0, 10)
  const parts = text.split('-')
  if (parts.length !== 3) return String(value)
  const [y, m, d] = parts
  const monthIndex = Number(m) - 1
  if (!MONTHS[monthIndex]) return String(value)
  return `${Number(d)} ${MONTHS[monthIndex]} ${y}`
}

// "2026-04-21" -> "21 April 2026"
export function fmtDateLong(value) {
  if (isBlank(value)) return '—'
  const text = String(value).slice(0, 10)
  const parts = text.split('-')
  if (parts.length !== 3) return String(value)
  const [y, m, d] = parts
  const monthIndex = Number(m) - 1
  if (!MONTHS_LONG[monthIndex]) return String(value)
  return `${Number(d)} ${MONTHS_LONG[monthIndex]} ${y}`
}

// "2026-12-01" + "2026-12-02" -> "1–2 Des 2026"
export function fmtDateRange(start, end) {
  if (isBlank(start) && isBlank(end)) return '—'
  if (isBlank(end) || String(start).slice(0, 10) === String(end).slice(0, 10)) {
    return fmtDate(start)
  }
  const a = String(start).slice(0, 10).split('-')
  const b = String(end).slice(0, 10).split('-')
  if (a.length !== 3 || b.length !== 3) return `${fmtDate(start)} – ${fmtDate(end)}`
  if (a[0] === b[0] && a[1] === b[1]) {
    return `${Number(a[2])}–${Number(b[2])} ${MONTHS[Number(a[1]) - 1]} ${a[0]}`
  }
  return `${fmtDate(start)} – ${fmtDate(end)}`
}

export function dateBadge(value) {
  if (isBlank(value)) return { day: '—', month: '—', year: '' }
  const parts = String(value).slice(0, 10).split('-')
  if (parts.length !== 3) return { day: '—', month: '—', year: '' }
  return {
    day: String(Number(parts[2])),
    month: (MONTHS[Number(parts[1]) - 1] || '').toUpperCase(),
    year: parts[0]
  }
}

// Jam kosong, "-", atau 00:00 berarti belum ditentukan.
export function jamText(value, emptyText = 'Jam menyusul') {
  if (isBlank(value)) return emptyText
  const text = String(value).trim()
  if (text === '-' || text === '0' || text.startsWith('00:00')) return emptyText
  return text.slice(0, 5)
}

export function shortKecamatan(name) {
  return String(name || '').replace(/^Banjarmasin\s+/i, '') || '—'
}

export function kelurahanLabel(nama) {
  const text = String(nama || '').trim()
  return text || 'tidak tercatat'
}

// Nama jenis badan dipersingkat untuk kolom tabel.
export function shortJenis(value) {
  const text = String(value || '').trim()
  if (!text) return '—'
  if (/perseroan\s+terbatas|^pt\b/i.test(text)) return 'PT'
  if (/komanditer|\bcv\b/i.test(text)) return 'CV'
  if (/perorangan/i.test(text)) return 'Perorangan'
  if (/firma/i.test(text)) return 'Firma'
  if (/koperasi/i.test(text)) return 'Koperasi'
  if (/yayasan/i.test(text)) return 'Yayasan'
  if (/bumn/i.test(text)) return 'BUMN'
  if (/bumd/i.test(text)) return 'BUMD'
  return text
}

// Foto galeri disimpan sebagai tautan Google Drive.
//
// Tautan `drive.google.com/uc?export=view&id=...` sudah tidak bisa dipakai
// di tag <img> (ditolak Google / diblokir browser), sehingga foto tampil
// kosong. Endpoint `drive.google.com/thumbnail?id=...&sz=w1600` masih bisa
// dimuat langsung oleh browser dan ukurannya sudah diperkecil server Google.
const DRIVE_THUMB_SIZE = 'w1600'

// Ambil ID berkas dari berbagai bentuk tautan Drive:
//   /file/d/<id>/view?usp=sharing
//   open?id=<id>
//   uc?export=view&id=<id>
//   drive.google.com/thumbnail?id=<id>&sz=w1600
export function driveFileId(value) {
  const raw = String(value || '')
  const match =
    raw.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/) ||
    raw.match(/[?&]id=([A-Za-z0-9_-]{10,})/) ||
    raw.match(/\/d\/([A-Za-z0-9_-]{10,})/)
  return match ? match[1] : ''
}

// URL gambar yang dikenal baik oleh browser untuk sebuah tautan Drive.
export function driveImageUrl(value, size = DRIVE_THUMB_SIZE) {
  const id = driveFileId(value)
  if (!id) return ''
  return `https://drive.google.com/thumbnail?id=${id}&sz=${size}`
}

// Kandidat URL untuk satu foto, urut dari yang paling ringan.
// Kandidat kedua dipakai bila Google menolak yang pertama.
export function fotoCandidates(item) {
  if (!item) return []
  const raw = String(item.foto_url || item.foto_direct_url || '')
  const id = driveFileId(raw)
  if (id) {
    return [
      `https://drive.google.com/thumbnail?id=${id}&sz=${DRIVE_THUMB_SIZE}`,
      `https://lh3.googleusercontent.com/d/${id}=${DRIVE_THUMB_SIZE}`
    ]
  }
  return [raw].filter(Boolean)
}

// URL tampil utama sebuah foto galeri (dipakai panel admin maupun publik).
export function fotoDirectUrl(item) {
  const list = fotoCandidates(item)
  return list[0] || ''
}

export function fotoUrlList(row) {
  const list = Array.isArray(row && row.galeris) ? row.galeris : []
  return list.map((g) => String(g.foto_url || '')).filter(Boolean)
}

// Daftar URL foto yang bisa langsung ditampilkan untuk satu kegiatan galeri.
export function galeriFotoList(row) {
  if (!row) return []
  const list = Array.isArray(row.galeris) ? row.galeris : []
  const urls = list.map((g) => fotoDirectUrl(g)).filter(Boolean)
  if (!urls.length && row.foto_url) urls.push(fotoDirectUrl(row))
  return urls
}

// Daftar kandidat per foto (array dua tingkat) untuk kegiatan galeri, supaya
// tampilan bisa pindah ke kandidat berikutnya saat gambar gagal dimuat.
export function galeriFotoCandidates(row) {
  if (!row) return []
  const list = Array.isArray(row.galeris) ? row.galeris : []
  const groups = list.map((g) => fotoCandidates(g)).filter((g) => g.length)
  if (!groups.length) {
    const single = fotoCandidates(row)
    if (single.length) groups.push(single)
  }
  return groups
}

export function todayISO() {
  const now = new Date()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${mm}-${dd}`
}

// Nama berkas aman untuk unduhan di klien.
export function safeFilePart(value, fallback = 'semua') {
  const text = String(value === null || value === undefined ? '' : value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return text || fallback
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

// Susun ringkasan teks satu UMKM untuk tombol "Salin ringkasan" (panel publik).
export function umkmSummaryText(row) {
  if (!row) return ''
  const lines = [
    row.nama_perusahaan || '—',
    `Nama proyek: ${row.nama_proyek || '—'}`,
    `Jenis badan: ${shortJenis(row.jenis_perusahaan)}`,
    `Skala usaha: ${row.skala_usaha || '—'}`,
    `Kecamatan: ${row.kecamatan?.nama || '—'}`,
    `Kelurahan: ${kelurahanLabel(row.kelurahan?.nama)}`,
    `KBLI: ${row.kbli_data?.kode || '—'} · ${row.kbli_data?.judul || '—'}`,
    `Sektor pembina: ${row.sektor_pembina || '—'}`,
    `Tenaga kerja: ${fmtNum(row.jumlah_tki)} orang`,
    `Tanggal pengajuan: ${fmtDate(row.tanggal_pengajuan)}`
  ]
  return lines.join('\n')
}
