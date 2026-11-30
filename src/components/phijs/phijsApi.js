// =========================================================
// Klien API modul Hubungan Industrial & Jaminan Sosial (PHIJS)
// Publik : /statistik/data-phi-js, /pengaduan
// Admin  : /admin/data-phi-js, /admin/data-phi-js-periode,
//          /admin/data-phi-js-master, /admin/pengaduan
// =========================================================

import { API_BASE } from '../../config/api'

export const PHIJS_API_BASE = API_BASE
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'
const STAT_BASE = '/statistik/data-phi-js'

export class PhijsApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'PhijsApiError'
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
  if (!qs) return `${PHIJS_API_BASE}${path}`
  return `${PHIJS_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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
  const { method = 'GET', body, query, responseType = 'json', formData } = options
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
    throw new PhijsApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      if (res.status === 401) clearSession()
      let payload = null
      try {
        payload = await res.json()
      } catch (e) {
        payload = null
      }
      throw new PhijsApiError(
        res.status === 401
          ? 'Sesi admin berakhir. Silakan login ulang.'
          : extractMessage(payload, res.status),
        res.status,
        payload
      )
    }
    const disposition = res.headers.get('content-disposition') || ''
    return { blob: await res.blob(), filename: filenameFrom(disposition) }
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
      throw new PhijsApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new PhijsApiError(extractMessage(payload, res.status), res.status, payload)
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

function filenameFrom(disposition) {
  const text = String(disposition || '')
  const star = text.match(/filename\*=UTF-8''([^;]+)/i)
  if (star && star[1]) {
    try {
      return decodeURIComponent(star[1].trim())
    } catch (e) {
      return star[1].trim()
    }
  }
  const plain = text.match(/filename="?([^";]+)"?/i)
  return plain && plain[1] ? plain[1].trim() : ''
}

/* ------------------------- Publik ------------------------- */

export async function getPhijsPeriode() {
  const payload = await request(`${STAT_BASE}/periode`)
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

export async function getPhijsKecamatan() {
  const payload = await request(`${STAT_BASE}/kecamatan`)
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

export async function getPhijsKelurahan(kecamatanId) {
  if (!kecamatanId) return []
  const payload = await request(`${STAT_BASE}/kelurahan`, { query: { kecamatan_id: kecamatanId } })
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

export async function getPhijsSektor() {
  const payload = await request(`${STAT_BASE}/sektor`)
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

export async function getPhijsDashboard(query) {
  const payload = await request(STAT_BASE, { query })
  return unwrap(payload) || {}
}

export async function getPhijsTenagaKerja(query) {
  const payload = await request(`${STAT_BASE}/tenaga-kerja`, { query })
  return unwrap(payload) || {}
}

export async function getPhijsKlasifikasi(query) {
  const payload = await request(`${STAT_BASE}/klasifikasi`, { query })
  return unwrap(payload) || {}
}

export async function getPhijsHubungan(query) {
  const payload = await request(`${STAT_BASE}/hubungan-industrial`, { query })
  return unwrap(payload) || {}
}

/* ------------------------- Admin PHIJS ------------------------- */

export async function getAdminPhijs(query) {
  const payload = await request('/admin/data-phi-js', { query })
  return normalizePage(unwrap(payload))
}

export async function getAdminPhijsItem(id) {
  const payload = await request(`/admin/data-phi-js/${id}`)
  return unwrap(payload)
}

export async function createAdminPhijs(body) {
  const payload = await request('/admin/data-phi-js', { method: 'POST', body })
  return unwrap(payload)
}

export async function updateAdminPhijs(id, body) {
  const payload = await request(`/admin/data-phi-js/${id}`, { method: 'PUT', body })
  return unwrap(payload)
}

export async function deleteAdminPhijs(id) {
  const payload = await request(`/admin/data-phi-js/${id}`, { method: 'DELETE' })
  return unwrap(payload)
}

export async function exportAdminPhijs(query) {
  return request('/admin/data-phi-js/export', { query, responseType: 'blob' })
}

export async function importAdminPhijs(formData) {
  const payload = await request('/admin/data-phi-js/import', { method: 'POST', formData })
  return unwrap(payload)
}

export async function getAdminPeriode() {
  const payload = await request('/admin/data-phi-js-periode')
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

export async function createAdminPeriode(body) {
  const payload = await request('/admin/data-phi-js-periode', { method: 'POST', body })
  return unwrap(payload)
}

// Server menolak PUT bila `tahun`/`bulan` ikut dikirim (bug validasi server),
// jadi pembaruan hanya mengirim label dan tanggal snapshot.
export async function updateAdminPeriode(id, body) {
  const payload = await request(`/admin/data-phi-js-periode/${id}`, { method: 'PUT', body })
  return unwrap(payload)
}

export async function deleteAdminPeriode(id) {
  const payload = await request(`/admin/data-phi-js-periode/${id}`, { method: 'DELETE' })
  return unwrap(payload)
}

export async function setPeriodePublikasi(id, isPublik) {
  const payload = await request(`/admin/data-phi-js-periode/${id}/publikasi`, {
    method: 'PUT',
    body: { is_publik: !!isPublik }
  })
  return unwrap(payload)
}

export async function getPhijsMaster(kind) {
  const payload = await request(`/admin/data-phi-js-master/${kind}`)
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

/* ------------------------- Pengaduan ------------------------- */

export async function submitPengaduan(formData) {
  const payload = await request('/pengaduan', { method: 'POST', formData })
  return unwrap(payload)
}

export async function trackPengaduan(nomorTiket, noKontakPekerja) {
  const payload = await request('/pengaduan/lacak', {
    query: { nomor_tiket: nomorTiket, no_kontak_pekerja: noKontakPekerja }
  })
  return unwrap(payload)
}

export async function getAdminPengaduan(query) {
  const payload = await request('/admin/pengaduan', { query })
  return normalizePage(unwrap(payload))
}

export async function getAdminPengaduanItem(id) {
  const payload = await request(`/admin/pengaduan/${id}`)
  return unwrap(payload)
}

export async function updateAdminPengaduan(id, body) {
  const payload = await request(`/admin/pengaduan/${id}`, { method: 'PUT', body })
  return unwrap(payload)
}

export async function deleteAdminPengaduan(id) {
  const payload = await request(`/admin/pengaduan/${id}`, { method: 'DELETE' })
  return unwrap(payload)
}

export async function downloadPengaduanLampiran(id) {
  return request(`/admin/pengaduan/${id}/lampiran`, { responseType: 'blob' })
}

export async function getPengaduanRekap(tahun) {
  const payload = await request('/admin/pengaduan/rekap', { query: tahun ? { tahun } : {} })
  return unwrap(payload) || {}
}

export async function exportPengaduan(query) {
  return request('/admin/pengaduan/export', { query, responseType: 'blob' })
}

/* ------------------------- Konstanta & formatter ------------------------- */

export const KLASIFIKASI_LIST = ['Mikro', 'Kecil', 'Menengah', 'Besar', 'Belum Input Data']

export const BULAN_OPTIONS = [
  { value: 1, label: 'Januari', short: 'Jan' },
  { value: 2, label: 'Februari', short: 'Feb' },
  { value: 3, label: 'Maret', short: 'Mar' },
  { value: 4, label: 'April', short: 'Apr' },
  { value: 5, label: 'Mei', short: 'Mei' },
  { value: 6, label: 'Juni', short: 'Jun' },
  { value: 7, label: 'Juli', short: 'Jul' },
  { value: 8, label: 'Agustus', short: 'Agu' },
  { value: 9, label: 'September', short: 'Sep' },
  { value: 10, label: 'Oktober', short: 'Okt' },
  { value: 11, label: 'November', short: 'Nov' },
  { value: 12, label: 'Desember', short: 'Des' }
]

export const PENGADUAN_STATUS = [
  { value: 'baru', label: 'Baru' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'ditolak', label: 'Ditolak' }
]

export function fmtNum(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return new Intl.NumberFormat('id-ID').format(n)
}

export function fmtPct(part, total, digits = 1) {
  const p = Number(part)
  const t = Number(total)
  if (!Number.isFinite(p) || !Number.isFinite(t) || t <= 0) return '—'
  return `${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format((p / t) * 100)}%`
}

export function monthLabel(bulan, short = false) {
  const found = BULAN_OPTIONS.find((b) => Number(b.value) === Number(bulan))
  if (!found) return '—'
  return short ? found.short : found.label
}

export function periodeLabel(periode) {
  if (!periode) return ''
  if (periode.label) return periode.label
  if (periode.tahun && periode.bulan) return `${monthLabel(periode.bulan)} ${periode.tahun}`
  return ''
}

export function fmtDate(value) {
  if (!value) return '—'
  const raw = String(value).slice(0, 10)
  const [y, m, d] = raw.split('-').map(Number)
  if (!y || !m || !d) return '—'
  const date = new Date(Date.UTC(y, m - 1, d))
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export function fmtDateTime(value) {
  if (!value) return '—'
  const date = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return fmtDate(value)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

export function shortSector(value, max = 42) {
  const text = String(value || '').trim()
  if (!text) return 'Sektor tidak tercatat'
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trim()}…`
}

export function shortName(value, max = 44) {
  const text = String(value || '').trim()
  if (!text) return 'Nama tidak tercatat'
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).trim()}…`
}

export function maskPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!digits) return '—'
  if (digits.length <= 6) return `${digits.slice(0, 2)}****`
  return `${digits.slice(0, 4)}****${digits.slice(-2)}`
}

export function maskIp(value) {
  const text = String(value || '').trim()
  if (!text) return '—'
  const parts = text.split('.')
  if (parts.length !== 4) return '—'
  return `${parts[0]}.***.***.${parts[3]}`
}

export function statusPengaduanLabel(status) {
  const found = PENGADUAN_STATUS.find((s) => s.value === String(status || '').toLowerCase())
  return found ? found.label : '—'
}

export function statusPengaduanClass(status) {
  const key = String(status || '').toLowerCase()
  if (key === 'baru') return 'ds-badge--amber'
  if (key === 'diproses') return 'ds-badge--navy'
  if (key === 'selesai') return 'ds-badge--green'
  if (key === 'ditolak') return 'ds-badge--red'
  return 'ds-badge--gray'
}

export function safeFilePart(value) {
  return String(value || '')
    .trim()
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function todayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename || 'unduhan.xlsx'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function maxOf(rows, key) {
  return rows.reduce((max, row) => Math.max(max, Number(row && row[key]) || 0), 0)
}

export function barWidth(value, max) {
  const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
  return `${Math.max(2, Math.round(pct))}%`
}

// Nama file export disusun di klien karena server selalu menamai "semua-periode".
export function exportFilename(prefix, parts, ext = 'xlsx') {
  const segments = [prefix, ...(parts || [])]
    .filter((part) => part !== '' && part !== null && part !== undefined)
    .map(safeFilePart)
    .filter(Boolean)
  return `${segments.join('-')}-${todayISO()}.${ext}`
}
