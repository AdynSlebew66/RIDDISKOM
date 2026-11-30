// =========================================================
// Klien API modul P3TK (publik + admin)
// Publik: /statistik/pencaker, /statistik/pekerja-migran,
//         /statistik/pekerja-ditempatkan, /bkk
// Admin : /admin/pencaker, /admin/pekerja-migran,
//         /admin/pekerja-ditempatkan, /admin/bkk
// =========================================================

import { API_BASE } from '../../config/api'

export const P3TK_API_BASE = API_BASE
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class P3tkApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'P3tkApiError'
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
  if (!qs) return `${P3TK_API_BASE}${path}`
  return `${P3TK_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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
    throw new P3tkApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      if (res.status === 401) clearSession()
      throw new P3tkApiError(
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
      throw new P3tkApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new P3tkApiError(extractMessage(payload, res.status), res.status, payload)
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

export function getPencakerStats(query = {}) {
  return request('/statistik/pencaker', { query }).then(unwrap)
}

export function getPencakerYears() {
  return request('/statistik/pencaker/tahun')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows.map(Number).filter((n) => n > 0) : []))
}

export function getPmiStats(query = {}) {
  return request('/statistik/pekerja-migran', { query }).then(unwrap)
}

export function getPmiYears() {
  return request('/statistik/pekerja-migran/tahun')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows.map(Number).filter((n) => n > 0) : []))
}

export function getDitempatkanStats(query = {}) {
  return request('/statistik/pekerja-ditempatkan', { query }).then(unwrap)
}

export function getDitempatkanYears() {
  return request('/statistik/pekerja-ditempatkan/tahun')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows.map(Number).filter((n) => n > 0) : []))
}

// Server mengabaikan per_page (selalu 15). Untuk kebutuhan filter di klien,
// ambil seluruh halaman sekali; hanya 2 halaman untuk 20 BKK.
export async function getBkkAll(query = {}) {
  const first = normalizePage(unwrap(await request('/bkk', { query: { ...query, page: 1 } })))
  const rows = [...first.data]
  for (let page = 2; page <= first.last_page; page += 1) {
    const next = normalizePage(unwrap(await request('/bkk', { query: { ...query, page } })))
    rows.push(...next.data)
  }
  return { rows, total: first.total }
}

export function getBkkKategori() {
  return request('/bkk/kategori')
    .then(unwrap)
    .then((rows) => (Array.isArray(rows) ? rows : []))
}

/* ------------------------- Admin ------------------------- */

export function getAdminPencaker(query = {}) {
  return request('/admin/pencaker', { query }).then(unwrap).then(normalizePage)
}

export function getPencakerDetail(id) {
  return request(`/admin/pencaker/${id}`).then(unwrap)
}

export function createPencaker(body) {
  return request('/admin/pencaker', { method: 'POST', body }).then(unwrap)
}

export function updatePencaker(id, body) {
  return request(`/admin/pencaker/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deletePencaker(id) {
  return request(`/admin/pencaker/${id}`, { method: 'DELETE' })
}

export function getAdminPmi(query = {}) {
  return request('/admin/pekerja-migran', { query }).then(unwrap).then(normalizePage)
}

export function getPmiDetail(id) {
  return request(`/admin/pekerja-migran/${id}`).then(unwrap)
}

export function createPmi(body) {
  return request('/admin/pekerja-migran', { method: 'POST', body }).then(unwrap)
}

export function updatePmi(id, body) {
  return request(`/admin/pekerja-migran/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deletePmi(id) {
  return request(`/admin/pekerja-migran/${id}`, { method: 'DELETE' })
}

export function getAdminDitempatkan(query = {}) {
  return request('/admin/pekerja-ditempatkan', { query }).then(unwrap).then(normalizePage)
}

export function getDitempatkanDetail(id) {
  return request(`/admin/pekerja-ditempatkan/${id}`).then(unwrap)
}

export function createDitempatkan(body) {
  return request('/admin/pekerja-ditempatkan', { method: 'POST', body }).then(unwrap)
}

export function updateDitempatkan(id, body) {
  return request(`/admin/pekerja-ditempatkan/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteDitempatkan(id) {
  return request(`/admin/pekerja-ditempatkan/${id}`, { method: 'DELETE' })
}

export function getAdminBkk(query = {}) {
  return request('/admin/bkk', { query }).then(unwrap).then(normalizePage)
}

export function getBkkDetail(id) {
  return request(`/admin/bkk/${id}`).then(unwrap)
}

export function createBkk(body) {
  return request('/admin/bkk', { method: 'POST', body }).then(unwrap)
}

export function updateBkk(id, body) {
  return request(`/admin/bkk/${id}`, { method: 'PUT', body }).then(unwrap)
}

export function deleteBkk(id) {
  return request(`/admin/bkk/${id}`, { method: 'DELETE' })
}

export function getPendidikanOptions() {
  return request('/admin/pendidikan', { query: { per_page: 100 } })
    .then(unwrap)
    .then((page) => normalizePage(page).data)
}

export async function getPmiMasters() {
  const [negara, sektor, program] = await Promise.all([
    request('/admin/pekerja-migran-master/negara').then(unwrap),
    request('/admin/pekerja-migran-master/sektor').then(unwrap),
    request('/admin/pekerja-migran-master/program').then(unwrap)
  ])
  return {
    negara: Array.isArray(negara) ? negara : [],
    sektor: Array.isArray(sektor) ? sektor : [],
    program: Array.isArray(program) ? program : []
  }
}

/* ------------------------- Import / Export ------------------------- */

async function uploadImport(path, file, tahun) {
  const token = getToken()
  if (!token) throw new P3tkApiError('Sesi admin berakhir. Silakan login ulang.', 401)
  const form = new FormData()
  form.append('file', file)
  if (tahun) form.append('tahun', tahun)

  let res
  try {
    res = await fetch(`${P3TK_API_BASE}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': NGROK_HEADER,
        Authorization: `Bearer ${token}`
      },
      body: form
    })
  } catch (e) {
    throw new P3tkApiError('Tidak dapat terhubung ke server saat mengunggah berkas.', 0)
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (res.status === 401) {
    clearSession()
    throw new P3tkApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
  }
  if (!res.ok) {
    throw new P3tkApiError(extractMessage(payload, res.status), res.status, payload)
  }
  return payload
}

export function importPencaker(file, tahun) {
  return uploadImport('/admin/pencaker/import', file, tahun)
}

export function importPmi(file, tahun) {
  return uploadImport('/admin/pekerja-migran/import', file, tahun)
}

export function importDitempatkan(file, tahun) {
  return uploadImport('/admin/pekerja-ditempatkan/import', file, tahun)
}

function exportFilename(disposition, fallback) {
  if (!disposition) return fallback
  const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';\n]+)["']?/i)
  if (!match || !match[1]) return fallback
  const raw = match[1].trim()
  try {
    return decodeURIComponent(raw)
  } catch (e) {
    return raw
  }
}

async function downloadXlsx(path, query, fallback) {
  const res = await request(path, { query, responseType: 'blob' })
  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  if (ctype.includes('json')) {
    const payload = await res.json().catch(() => null)
    throw new P3tkApiError(extractMessage(payload, res.status), res.status, payload)
  }
  const blob = await res.blob()
  if (!blob || blob.size === 0) throw new P3tkApiError('Berkas kosong dari server.', 0)
  return {
    blob,
    filename: exportFilename(res.headers.get('content-disposition'), fallback)
  }
}

export function exportPencaker(query = {}) {
  return downloadXlsx('/admin/pencaker/export', query, `data-pencaker-${todayISO()}.xlsx`)
}

export function exportPmi(query = {}) {
  return downloadXlsx('/admin/pekerja-migran/export', query, `data-pmi-${todayISO()}.xlsx`)
}

export function exportDitempatkan(query = {}) {
  return downloadXlsx(
    '/admin/pekerja-ditempatkan/export',
    query,
    `data-pekerja-ditempatkan-${todayISO()}.xlsx`
  )
}

export function downloadBlobFile(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => window.URL.revokeObjectURL(url), 1500)
}

/* ------------------------- Konstanta & format ------------------------- */

export const BULAN_OPTIONS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' }
]

export const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// Tidak ada endpoint master agama/status perkawinan. Nilai di bawah
// diverifikasi dari respons API saat baris dibuat (id 2 = KRISTEN,
// id 2 = Kawin), bukan tebakan urutan.
export const AGAMA_OPTIONS = [
  { value: 1, label: 'Islam' },
  { value: 2, label: 'Kristen' },
  { value: 3, label: 'Katolik' },
  { value: 4, label: 'Hindu' },
  { value: 5, label: 'Buddha' },
  { value: 6, label: 'Konghucu' }
]

export const STATUS_PERKAWINAN_OPTIONS = [
  { value: 1, label: 'Belum Kawin' },
  { value: 2, label: 'Kawin' },
  { value: 3, label: 'Cerai Hidup' },
  { value: 4, label: 'Cerai Mati' }
]

export const KATEGORI_BKK_OPTIONS = [
  { value: 'smk', label: 'SMK' },
  { value: 'perguruan_tinggi', label: 'Perguruan Tinggi' }
]

export const JK_OPTIONS = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' }
]

export function toNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function fmtNum(value) {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat('id-ID').format(toNumber(value))
}

export function fmtPct(value, digits = 1) {
  if (value === null || value === undefined || value === '') return '—'
  return `${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(toNumber(value))}%`
}

export function monthLabel(bulan, short = false) {
  const n = Number(bulan)
  if (!n || n < 1 || n > 12) return '—'
  if (short) return BULAN_SINGKAT[n - 1]
  return BULAN_OPTIONS[n - 1].label
}

// Tanggal dari server berupa ISO UTC ("2024-08-28T00:00:00.000000Z").
// Ambil 10 karakter pertama agar hari tidak bergeser oleh zona waktu.
export function fmtDate(value) {
  if (!value) return '—'
  const raw = String(value).slice(0, 10)
  const [y, m, d] = raw.split('-')
  if (!y || !m || !d) return '—'
  return `${Number(d)} ${monthLabel(m, true)} ${y}`
}

export function fmtDateTime(value) {
  if (!value) return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return fmtDate(value)
  const date = `${dt.getDate()} ${BULAN_SINGKAT[dt.getMonth()]} ${dt.getFullYear()}`
  const time = `${String(dt.getHours()).padStart(2, '0')}.${String(dt.getMinutes()).padStart(2, '0')}`
  return `${date} ${time}`
}

export function fmtIsoDate(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

export function maskPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!digits) return '—'
  if (digits.length <= 6) return `${digits.slice(0, 2)}****`
  return `${digits.slice(0, 4)}****${digits.slice(-2)}`
}

export function maskPassport(value) {
  const text = String(value || '').trim()
  if (!text) return '—'
  if (text.length <= 4) return `${text.slice(0, 1)}****`
  return `${text.slice(0, 1)}${'*'.repeat(Math.max(3, text.length - 4))}${text.slice(-2)}`
}

export function maskName(value) {
  const text = String(value || '').trim()
  if (!text) return '—'
  const parts = text.split(/\s+/)
  return parts
    .map((part, i) => (i === 0 ? part : `${part.slice(0, 1)}.`))
    .join(' ')
}

export function ageFrom(tanggalLahir) {
  if (!tanggalLahir) return null
  const raw = String(tanggalLahir).slice(0, 10)
  const [y, m, d] = raw.split('-').map(Number)
  if (!y || !m || !d) return null
  const now = new Date()
  let age = now.getFullYear() - y
  const beforeBirthday = now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)
  if (beforeBirthday) age -= 1
  return age >= 0 && age < 120 ? age : null
}

export function initials(value) {
  return String(value || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toUpperCase())
    .join('') || '?'
}

export function safeFilePart(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'data'
}

export function todayISO() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function shortSector(label) {
  const text = String(label || '')
  if (/formal/i.test(text) && !/informal/i.test(text)) return 'Formal'
  if (/informal/i.test(text)) return 'Informal'
  return text.split('(')[0].trim() || '—'
}

export function shortCountry(name) {
  const text = String(name || '').trim()
  if (!text) return '—'
  if (text.length > 22) return `${text.slice(0, 20)}…`
  return text
}

export function kategoriLabel(kode) {
  const found = KATEGORI_BKK_OPTIONS.find((o) => o.value === kode)
  if (found) return found.label
  return String(kode || '—')
}
