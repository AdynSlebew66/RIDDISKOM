// =========================================================
// Klien API modul Koperasi (publik + admin)
// Endpoint publik tidak butuh token; endpoint /admin/* butuh
// Bearer token dari localStorage.
// =========================================================

export const KOPERASI_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class KoperasiApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'KoperasiApiError'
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
  if (!qs) return `${KOPERASI_API_BASE}${path}`
  return `${KOPERASI_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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
  const { method = 'GET', body, formData, query, responseType = 'json' } = options
  const init = { method, headers: buildHeaders() }
  if (formData) {
    init.body = formData
  } else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(buildUrl(path, query), init)
  } catch (e) {
    throw new KoperasiApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      if (res.status === 401) clearSession()
      throw new KoperasiApiError(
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
      throw new KoperasiApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new KoperasiApiError(extractMessage(payload, res.status), res.status, payload)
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

export function getPeriodePublik() {
  return request('/koperasi/periode').then(unwrap).then((rows) => (Array.isArray(rows) ? rows : []))
}

export function getRingkasan(query) {
  return request('/koperasi/ringkasan', { query }).then(unwrap)
}

export function getKecamatan(query) {
  return request('/koperasi/kecamatan', { query }).then(unwrap)
}

export function getKelompokUsahaPublik(query) {
  return request('/koperasi/kelompok-usaha', { query }).then(unwrap)
}

export function getStatistik(query) {
  return request('/koperasi/statistik', { query }).then(unwrap)
}

/* ------------------------- Admin: koperasi ------------------------- */

export function getKoperasiList(query) {
  return request('/admin/koperasi', { query }).then(unwrap).then(normalizePage)
}

export function getKoperasiDetail(id) {
  return request(`/admin/koperasi/${id}`).then(unwrap)
}

export function createKoperasi(body) {
  return request('/admin/koperasi', { method: 'POST', body }).then(unwrap)
}

export function updateKoperasi(id, body) {
  return request(`/admin/koperasi/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteKoperasi(id) {
  return request(`/admin/koperasi/${id}`, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Admin: periode ------------------------- */

export function getPeriodeAdmin() {
  return request('/admin/koperasi/periode').then(unwrap).then((rows) => (Array.isArray(rows) ? rows : []))
}

export function createPeriode(body) {
  return request('/admin/koperasi/periode', { method: 'POST', body }).then(unwrap)
}

export function updatePeriode(id, body) {
  return request(`/admin/koperasi/periode/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deletePeriode(id) {
  return request(`/admin/koperasi/periode/${id}`, { method: 'DELETE' }).then(unwrap)
}

export function setPeriodePublikasi(id, isPublik) {
  return request(`/admin/koperasi/periode/${id}/publikasi`, {
    method: 'PUT',
    body: { is_publik: !!isPublik }
  }).then(unwrap)
}

/* ------------------------- Admin: kelompok usaha ------------------------- */

export function getKelompokAdmin() {
  return request('/admin/koperasi/kelompok-usaha').then(unwrap).then((rows) => (Array.isArray(rows) ? rows : []))
}

export function createKelompok(body) {
  return request('/admin/koperasi/kelompok-usaha', { method: 'POST', body }).then(unwrap)
}

export function updateKelompok(id, body) {
  return request(`/admin/koperasi/kelompok-usaha/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteKelompok(id) {
  return request(`/admin/koperasi/kelompok-usaha/${id}`, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Admin: import / export ------------------------- */

// API mengharapkan berkas dikirim sebagai array (file[]).
export function importKoperasi({ files, periode, lengkapi = false, dryRun = false }) {
  const fd = new FormData()
  Array.from(files || []).forEach((file) => fd.append('file[]', file, file.name))
  fd.append('periode', periode)
  fd.append('lengkapi', lengkapi ? '1' : '0')
  fd.append('dry_run', dryRun ? '1' : '0')
  return request('/admin/koperasi/import', { method: 'POST', formData: fd }).then(unwrap)
}

export async function exportKoperasi(query) {
  const res = await request('/admin/koperasi/export', { query, responseType: 'blob' })
  return {
    blob: await res.blob(),
    filename: res.headers.get('content-disposition') || ''
  }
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

// Angka rupiah penuh: Rp 475.675.750.530
export function fmtRupiahFull(value) {
  if (isBlank(value)) return 'Belum ada data'
  const num = Number(value)
  if (!Number.isFinite(num)) return 'Belum ada data'
  const sign = num < 0 ? '-' : ''
  return `${sign}Rp ${numberFmt.format(Math.abs(Math.round(num)))}`
}

// Ringkas miliar/juta untuk tabel: Rp 475,68 M
export function fmtRupiahShort(value) {
  if (isBlank(value)) return '—'
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  const abs = Math.abs(num)
  const sign = num < 0 ? '-' : ''
  if (abs >= 1e12) return `${sign}Rp ${fmtDecimal(abs / 1e12, 2)} T`
  if (abs >= 1e9) return `${sign}Rp ${fmtDecimal(abs / 1e9, 2)} M`
  if (abs >= 1e6) return `${sign}Rp ${fmtDecimal(abs / 1e6, 2)} jt`
  if (abs >= 1e3) return `${sign}Rp ${fmtDecimal(abs / 1e3, 1)} rb`
  return `${sign}Rp ${numberFmt.format(abs)}`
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

// "2026-11" -> "November 2026"
export function fmtPeriodeKode(kode) {
  if (!kode) return '—'
  const [y, m] = String(kode).split('-')
  const monthIndex = Number(m) - 1
  if (!MONTHS_LONG[monthIndex]) return String(kode)
  return `${MONTHS_LONG[monthIndex]} ${y}`
}

export function periodeLabel(periode) {
  if (!periode) return '—'
  if (periode.label) return periode.label
  if (periode.kode) return fmtPeriodeKode(periode.kode)
  if (periode.tahun && periode.bulan) {
    return `${MONTHS_LONG[Number(periode.bulan) - 1] || periode.bulan} ${periode.tahun}`
  }
  return '—'
}

export function statusLabel(status) {
  if (status === 'aktif') return 'Aktif'
  if (status === 'tidak_aktif') return 'Tidak Aktif'
  return status || '—'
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
