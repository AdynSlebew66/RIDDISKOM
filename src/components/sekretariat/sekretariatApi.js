// =========================================================
// Klien API modul Sekretariat (Data Pegawai ASN)
// Endpoint publik tidak butuh token; endpoint /admin/* butuh
// Bearer token dari localStorage.
// =========================================================

import { API_BASE } from '../../config/api'

export const SEKRETARIAT_API_BASE = API_BASE
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class SekretariatApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'SekretariatApiError'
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
  if (!qs) return `${SEKRETARIAT_API_BASE}${path}`
  return `${SEKRETARIAT_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  } catch (e) {
    // abaikan
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, query } = options
  const init = { method, headers: buildHeaders() }
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(buildUrl(path, query), init)
  } catch (e) {
    throw new SekretariatApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
      throw new SekretariatApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new SekretariatApiError(extractMessage(payload, res.status), res.status, payload)
  }
  return payload
}

function unwrap(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  return payload
}

// ---------- Label & format ----------

// Urutan resmi struktur organisasi. Unit lain (mis. salah tulis) ditempel
// di belakang agar tetap tampil tanpa merusak urutan baku.
const UNIT_ORDER = [
  'Kepala Dinas',
  'Sekretariat',
  'Bidang Koperasi',
  'Bidang Usaha Mikro',
  'Bidang Pembinaan, Pelatihan, dan Penempatan Tenaga Kerja',
  'Bidang Pembinaan Hubungan Industrial Dan Jaminan Sosial',
  'UPTD Balai Latihan Kerja'
]

const UNIT_SHORT = {
  'Kepala Dinas': 'Kepala Dinas',
  Sekretariat: 'Sekretariat',
  'Bidang Koperasi': 'Bidang Koperasi',
  'Bidang Usaha Mikro': 'Bidang Usaha Mikro',
  'Bidang Pembinaan, Pelatihan, dan Penempatan Tenaga Kerja': 'Bidang P3TK',
  'Bidang Pembinaan Hubungan Industrial Dan Jaminan Sosial': 'Bidang HI & Jamsos',
  'UPTD Balai Latihan Kerja': 'UPTD BLK'
}

export const STATUS_FALLBACK = ['Aktif', 'Tidak Aktif', 'Dipindahtugaskan', 'Pensiun']

// Daftar unit baku untuk combobox form. Server tidak menyediakan endpoint
// master unit kerja, jadi daftar ini hanya saran; teks bebas tetap diterima.
export const UNIT_OPTIONS = [...UNIT_ORDER]

export function shortUnit(name) {
  const key = String(name || '').trim()
  if (!key) return 'Tanpa unit'
  return UNIT_SHORT[key] || key
}

export function unitOrderIndex(name) {
  const idx = UNIT_ORDER.indexOf(String(name || '').trim())
  return idx === -1 ? UNIT_ORDER.length : idx
}

export function initialsOf(name) {
  const raw = String(name || '').trim()
  if (!raw) return '—'
  const titles = new Set([
    'dr', 'dr.', 'drs', 'drs.', 'dra', 'dra.', 'hj', 'hj.', 'h', 'h.',
    'ir', 'ir.', 'prof', 'prof.', 'capt', 'mayor', 'letkol'
  ])
  const words = raw
    .replace(/[.,]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !titles.has(w.toLowerCase()))
  if (!words.length) return raw.charAt(0).toUpperCase()
  return words.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')
}

// NIP adalah PII. Halaman publik hanya menampilkan bentuk tersamarkan
// agar panjang/grup tetap terbaca tanpa membocorkan nomor.
export function maskNip(nip) {
  const raw = String(nip || '').trim()
  if (!raw) return ''
  return raw.replace(/\d/g, '•')
}

export function isActive(pegawai) {
  return String(pegawai?.status_aktif || '').toLowerCase() === 'aktif'
}

export function photoUrl(pegawai) {
  const url = pegawai?.foto_direct_url || pegawai?.foto_url || ''
  if (!url) return ''
  const s = String(url).trim()
  const m = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)
    || s.match(/drive\.google\.com\/open\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/)
    || s.match(/drive\.google\.com\/uc\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/)
  if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w500`
  return s
}

export function fmtNum(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return new Intl.NumberFormat('id-ID').format(n)
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function parseDate(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d
}

export function fmtDate(value) {
  const d = parseDate(value)
  if (!d) return '—'
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtDateTime(value) {
  const d = parseDate(value)
  if (!d) return '—'
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${fmtDate(d)} ${hh}.${mm}`
}

export function sortPegawai(list) {
  return [...(list || [])].sort((a, b) => {
    const ua = Number(a?.urutan)
    const ub = Number(b?.urutan)
    if (Number.isFinite(ua) && Number.isFinite(ub) && ua !== ub) return ua - ub
    return String(a?.nama_pegawai || '').localeCompare(String(b?.nama_pegawai || ''), 'id')
  })
}

export function normalizeList(list) {
  return sortPegawai(Array.isArray(list) ? list : [])
}

export function groupByUnit(list) {
  const map = new Map()
  normalizeList(list).forEach((p) => {
    const unit = String(p?.unit_kerja || '').trim() || 'Tanpa unit'
    if (!map.has(unit)) map.set(unit, [])
    map.get(unit).push(p)
  })
  return [...map.entries()]
    .map(([name, members]) => ({
      name,
      short: shortUnit(name),
      members,
      count: members.length
    }))
    .sort((a, b) => {
      const oa = unitOrderIndex(a.name)
      const ob = unitOrderIndex(b.name)
      if (oa !== ob) return oa - ob
      if (a.count !== b.count) return b.count - a.count
      return a.name.localeCompare(b.name, 'id')
    })
}

// ---------- Endpoint publik ----------

export async function getPegawaiPublik() {
  const payload = await request('/pegawai')
  const data = unwrap(payload) || {}
  if (Array.isArray(data)) {
    return groupByUnit(data)
  }
  const groups = Object.entries(data).map(([unit, members]) => ({
    name: unit,
    short: shortUnit(unit),
    members: normalizeList(
      (Array.isArray(members) ? members : []).map((p) => ({
        ...p,
        unit_kerja: p?.unit_kerja || unit
      }))
    )
  }))
  return groups
    .map((g) => ({ ...g, count: g.members.length }))
    .sort((a, b) => unitOrderIndex(a.name) - unitOrderIndex(b.name))
}

export async function getStatusOptions() {
  try {
    const payload = await request('/pegawai/status-options')
    const data = unwrap(payload)
    const list = Array.isArray(data)
      ? data
          .map((row) => (typeof row === 'string' ? row : row?.value || row?.label))
          .filter(Boolean)
      : []
    return list.length ? list : [...STATUS_FALLBACK]
  } catch (e) {
    if (e && e.status === 401) throw e
    return [...STATUS_FALLBACK]
  }
}

export async function getGaleri() {
  const payload = await request('/galeri')
  const data = unwrap(payload)
  return Array.isArray(data) ? data : []
}

// ---------- Endpoint admin ----------

export async function getAdminPegawai() {
  const payload = await request('/admin/pegawai')
  const data = unwrap(payload)
  const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
  return normalizeList(list)
}

export async function getPegawaiDetail(id) {
  const payload = await request(`/admin/pegawai/${id}`)
  return unwrap(payload)
}

export async function createPegawai(body) {
  const payload = await request('/admin/pegawai', { method: 'POST', body })
  return unwrap(payload)
}

export async function updatePegawai(id, body) {
  const payload = await request(`/admin/pegawai/${id}`, { method: 'PUT', body })
  return unwrap(payload)
}

export async function deletePegawai(id) {
  return request(`/admin/pegawai/${id}`, { method: 'DELETE' })
}

// Kontrak: kirim seluruh daftar setelah drop. Server menyimpan nilai
// `urutan` apa adanya, jadi jeda kelipatan 10 tetap dipertahankan.
export async function reorderPegawai(items) {
  const payload = await request('/admin/pegawai/reorder', {
    method: 'POST',
    body: { items }
  })
  return unwrap(payload)
}

// Snapshot penduduk terbaru untuk dasbor. Sumber utama tabel penduduk
// admin; bila tidak tersedia, pakai snapshot rasio kewirausahaan publik.
export async function getPendudukSnapshot() {
  try {
    const payload = await request('/admin/penduduk', { query: { per_page: 100 } })
    const data = unwrap(payload)
    const rows = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
    const latest = [...rows].sort((a, b) => Number(b.tahun) - Number(a.tahun))[0]
    if (latest && latest.jumlah_penduduk != null) {
      return { tahun: latest.tahun, jumlah: latest.jumlah_penduduk, sumber: 'admin/penduduk' }
    }
  } catch (e) {
    if (e && e.status === 401) throw e
  }
  const payload = await request('/statistik/rasio-kewirausahaan')
  const data = unwrap(payload)
  const row = Array.isArray(data) ? data[0] : data
  if (row && row.total_penduduk != null) {
    return { tahun: row.tahun, jumlah: row.total_penduduk, sumber: 'statistik/rasio-kewirausahaan' }
  }
  return { tahun: null, jumlah: null, sumber: '' }
}

// ---------- Export klien ----------
// Tidak ada endpoint export pegawai di API (GET /admin/pegawai/export = 404),
// jadi berkas .xlsx disusun di browser dari daftar yang sudah dimuat.

export function todayISO() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function safeFilePart(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'data'
}

export async function exportPegawaiXlsx(rows, filename) {
  const XLSX = await import('xlsx')
  const data = (rows || []).map((p, i) => ({
    No: i + 1,
    Urutan: p.urutan ?? '',
    'Nama Pegawai': p.nama_pegawai || '',
    NIP: p.nip || '',
    Jabatan: p.jabatan || '',
    Golongan: p.golongan || '',
    'Unit Kerja': p.unit_kerja || '',
    Status: p.status_aktif || '',
    'Foto URL': p.foto_url || '',
    'Diperbarui': fmtDateTime(p.updated_at)
  }))
  const worksheet = XLSX.utils.json_to_sheet(data)
  worksheet['!cols'] = [
    { wch: 5 }, { wch: 8 }, { wch: 34 }, { wch: 24 }, { wch: 30 },
    { wch: 20 }, { wch: 44 }, { wch: 18 }, { wch: 44 }, { wch: 18 }
  ]
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Pegawai')
  XLSX.writeFile(workbook, filename)
}
