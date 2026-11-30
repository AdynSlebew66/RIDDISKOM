// =========================================================
// Klien API admin modul BLK
// Semua endpoint admin wajib Bearer token dari localStorage.
// =========================================================

import { fmtNum, fmtDecimal, fmtDate, fmtPeriode, fmtRupiah } from './blkApi'

import { API_BASE } from '../../config/api'

export const BLK_API_BASE = API_BASE
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class BlkApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'BlkApiError'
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
  const token = getToken()
  const headers = {
    Accept: 'application/json',
    'ngrok-skip-browser-warning': NGROK_HEADER,
    ...extra
  }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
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

function buildUrl(path, query) {
  const params = new URLSearchParams()
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(`${key}[]`, String(v)))
      return
    }
    params.set(key, String(value))
  })
  const qs = params.toString()
  if (!qs) return `${BLK_API_BASE}${path}`
  return `${BLK_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
}

async function rawRequest(path, options = {}) {
  const { method = 'GET', body, formData, query } = options
  const init = {
    method,
    headers: buildHeaders()
  }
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
    throw new BlkApiError('Tidak dapat terhubung ke server BLK. Periksa koneksi internet.', 0)
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      throw new BlkApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new BlkApiError(extractMessage(payload, res.status), res.status, payload)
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

function adminGet(path, query) {
  return rawRequest(path, { query }).then(unwrap)
}

function adminPost(path, body) {
  return rawRequest(path, { method: 'POST', body }).then(unwrap)
}

function adminPut(path, body) {
  return rawRequest(path, { method: 'PUT', body }).then(unwrap)
}

function adminDelete(path) {
  return rawRequest(path, { method: 'DELETE' }).then(unwrap)
}

/* ------------------------- Tahun Anggaran ------------------------- */

export function getTahunList() {
  return adminGet('/admin/blk/tahun').then((rows) => (Array.isArray(rows) ? rows : []))
}

export function createTahun(body) {
  return adminPost('/admin/blk/tahun', body)
}

export function updateTahun(id, body) {
  return adminPut(`/admin/blk/tahun/${id}`, body)
}

export function deleteTahun(id) {
  return adminDelete(`/admin/blk/tahun/${id}`)
}

export function setTahunPublikasi(id, isPublik) {
  return adminPut(`/admin/blk/tahun/${id}/publikasi`, { is_publik: !!isPublik })
}

/* ---------------------------- Kejuruan ---------------------------- */

export function getKejuruanList() {
  return adminGet('/admin/blk/kejuruan').then((rows) => (Array.isArray(rows) ? rows : []))
}

export function createKejuruan(body) {
  return adminPost('/admin/blk/kejuruan', body)
}

export function updateKejuruan(id, body) {
  return adminPut(`/admin/blk/kejuruan/${id}`, body)
}

export function deleteKejuruan(id) {
  return adminDelete(`/admin/blk/kejuruan/${id}`)
}

/* ----------------------------- Program ---------------------------- */

export function getProgramPage(query = {}) {
  return rawRequest('/admin/blk/program', { query }).then(unwrap).then(normalizePage)
}

export function getAllPrograms() {
  return getProgramPage({ per_page: 100 }).then((page) => page.data)
}

export function getProgram(id) {
  return adminGet(`/admin/blk/program/${id}`)
}

export function createProgram(body) {
  return adminPost('/admin/blk/program', body)
}

export function updateProgram(id, body) {
  return adminPut(`/admin/blk/program/${id}`, body)
}

export function deleteProgram(id) {
  return adminDelete(`/admin/blk/program/${id}`)
}

/* ----------------------------- Peserta ---------------------------- */

export function getPesertaPage(query = {}) {
  return rawRequest('/admin/blk/peserta', { query }).then(unwrap).then(normalizePage)
}

export function createPeserta(body) {
  return adminPost('/admin/blk/peserta', body)
}

export function updatePeserta(id, body) {
  return adminPut(`/admin/blk/peserta/${id}`, body)
}

export function deletePeserta(id) {
  return adminDelete(`/admin/blk/peserta/${id}`)
}

export function countPeserta(query = {}) {
  return getPesertaPage({ ...query, per_page: 1 }).then((page) => page.total)
}

/* --------------------------- Penelusuran -------------------------- */

export function createPenelusuran(body) {
  return adminPost('/admin/blk/penelusuran', body)
}

export function updatePenelusuran(id, body) {
  return adminPut(`/admin/blk/penelusuran/${id}`, body)
}

export function deletePenelusuran(id) {
  return adminDelete(`/admin/blk/penelusuran/${id}`)
}

/* ------------------------------ Import ---------------------------- */

export async function importBlkExcel({ file, years = [], dryRun = true }) {
  const formData = new FormData()
  formData.append('file', file)
  years.forEach((year) => formData.append('tahun[]', String(year)))
  formData.append('dry_run', dryRun ? '1' : '0')
  const payload = await rawRequest('/admin/blk/import', { method: 'POST', formData })
  return unwrap(payload)
}

/* ------------------------------ Export ---------------------------- */

function filenameFromDisposition(disposition) {
  if (!disposition) return ''
  const star = disposition.match(/filename\*=UTF-8''([^;]+)/i)
  if (star && star[1]) {
    try {
      return decodeURIComponent(star[1].replace(/["']/g, ''))
    } catch (e) {
      return star[1].replace(/["']/g, '')
    }
  }
  const plain = disposition.match(/filename="?([^";]+)"?/i)
  return plain && plain[1] ? plain[1] : ''
}

export async function downloadExport(path, query = {}) {
  let res
  try {
    res = await fetch(buildUrl(path, query), {
      method: 'GET',
      headers: buildHeaders({
        Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream, */*'
      })
    })
  } catch (e) {
    throw new BlkApiError('Tidak dapat terhubung ke server untuk mengunduh file.', 0)
  }

  if (res.status === 401) {
    throw new BlkApiError('Sesi admin berakhir. Silakan login ulang.', 401)
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  if (ctype.includes('json')) {
    const payload = await res.json().catch(() => null)
    throw new BlkApiError(extractMessage(payload, res.status), res.status, payload)
  }
  if (!res.ok) {
    throw new BlkApiError(`Unduhan gagal (status ${res.status}).`, res.status)
  }

  const blob = await res.blob()
  if (!blob || !blob.size) throw new BlkApiError('File yang diunduh kosong.')
  return {
    blob,
    filename: filenameFromDisposition(res.headers.get('content-disposition'))
  }
}

export function exportProgramRekap(query = {}) {
  return downloadExport('/admin/blk/program/export', query)
}

export function exportPeserta(query = {}) {
  return downloadExport('/admin/blk/export', query)
}

/* --------------------------- Format helper ------------------------ */

export { fmtNum, fmtDecimal, fmtDate, fmtPeriode, fmtRupiah }

export function fmtGaji(value) {
  if (value === null || value === undefined || value === '') return 'Belum ada data'
  const n = Number(value)
  if (!Number.isFinite(n)) return 'Belum ada data'
  return fmtRupiah(n) || 'Belum ada data'
}

export function fmtDateInput(value) {
  if (!value) return ''
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[1]}-${match[2]}-${match[3]}` : ''
}

export function fmtDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fmtDate(value)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function relativeTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  const diff = Date.now() - date.getTime()
  if (diff < 0) return 'baru saja'
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} hari lalu`
  const weeks = Math.round(days / 7)
  if (weeks < 5) return `${weeks} minggu lalu`
  const months = Math.round(days / 30)
  if (months < 12) return `${months} bulan lalu`
  return `${Math.round(days / 365)} tahun lalu`
}

export function maskNik(nik) {
  const value = String(nik || '').trim()
  if (!value) return '-'
  if (value.length <= 6) return '*'.repeat(value.length)
  return `${value.slice(0, 4)}${'*'.repeat(value.length - 6)}${value.slice(-2)}`
}

export function maskPhone(phone) {
  const value = String(phone || '').trim()
  if (!value) return '-'
  if (value.length <= 7) return '*'.repeat(value.length)
  return `${value.slice(0, 4)}${'*'.repeat(value.length - 7)}${value.slice(-3)}`
}

export function statusDataMeta(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'lengkap') return { label: 'Lengkap', tone: 'green' }
  if (value === 'sebagian') return { label: 'Sebagian', tone: 'amber' }
  if (value === 'kosong') return { label: 'Kosong', tone: 'gray' }
  return { label: value ? value : '-', tone: 'gray' }
}

export function programTahun(program) {
  return program && (program.tahun ?? (program.tahun_anggaran && program.tahun_anggaran.tahun))
}

export function programStatusLabel(program) {
  if (!program) return { label: '-', tone: 'gray' }
  if (program.is_anomali) return { label: 'Anomali', tone: 'red' }
  if (program.is_publik === false) return { label: 'Draf', tone: 'gray' }
  return { label: 'Terbit', tone: 'green' }
}

export function programKejuruanName(program) {
  if (!program) return '-'
  if (typeof program.kejuruan === 'string') return program.kejuruan
  if (program.kejuruan && program.kejuruan.nama) return program.kejuruan.nama
  return '-'
}

export function sortTahunDesc(rows = []) {
  return [...rows].sort((a, b) => Number(b.tahun) - Number(a.tahun))
}

export const STATUS_KERJA_OPTIONS = [
  { value: 'bekerja', label: 'Bekerja' },
  { value: 'wiraswasta', label: 'Wiraswasta' },
  { value: 'melanjutkan_pendidikan', label: 'Melanjutkan pendidikan' },
  { value: 'belum_bekerja', label: 'Belum bekerja' },
  { value: 'tidak_diketahui', label: 'Tidak diketahui' }
]

export function statusKerjaMeta(status) {
  const value = String(status || '').toLowerCase()
  const map = {
    bekerja: { label: 'Bekerja', tone: 'green' },
    wiraswasta: { label: 'Wiraswasta', tone: 'navy' },
    melanjutkan_pendidikan: { label: 'Melanjutkan pendidikan', tone: 'amber' },
    belum_bekerja: { label: 'Belum bekerja', tone: 'gray' },
    tidak_diketahui: { label: 'Tidak diketahui', tone: 'gray' }
  }
  return map[value] || { label: value || '-', tone: 'gray' }
}

export function isPenelusuranTerisi(penelusuran) {
  if (!penelusuran) return false
  const status = String(penelusuran.status_kerja || '').toLowerCase()
  return !!status && status !== 'tidak_diketahui'
}

/** Ubah teks bebas jadi bagian nama file yang aman (huruf/angka/strip). */
export function safeFilePart(value, max = 40) {
  const cleaned = String(value || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return cleaned.slice(0, max) || ''
}

export function downloadBlobFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function errorMessage(err) {
  if (!err) return 'Terjadi kesalahan.'
  return err.message || 'Terjadi kesalahan.'
}
