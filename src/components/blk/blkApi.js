// Klien API modul BLK - selalu punya fallback ke data contoh
// sehingga halaman publik tetap bisa dibuka walau backend tidak aktif.

import {
  MOCK_RINGKASAN,
  MOCK_TAHUN,
  MOCK_KEJURUAN,
  mockProgramList,
  mockProgramDetail,
  mockStatistik,
  mockPenelusuran
} from './blkMock'

export const BLK_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'

const DEFAULT_TIMEOUT = 9000

function headers() {
  return {
    Accept: 'application/json',
    'ngrok-skip-browser-warning': '69420'
  }
}

async function request(path, fallback, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), options.timeout || DEFAULT_TIMEOUT)
  try {
    const res = await fetch(`${BLK_API_BASE}${path}`, {
      method: 'GET',
      headers: headers(),
      signal: controller.signal
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (json && typeof json === 'object' && 'data' in json) return json.data
    return json
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`[BLK] Gagal memuat ${path}, memakai data contoh.`, err?.message || err)
    return typeof fallback === 'function' ? fallback() : fallback
  } finally {
    clearTimeout(timer)
  }
}

export function getRingkasan() {
  return request('/blk/ringkasan', MOCK_RINGKASAN)
}

export function getTahunList() {
  return request('/blk/tahun', MOCK_TAHUN)
}

export function getKejuruanList() {
  return request('/blk/kejuruan', MOCK_KEJURUAN)
}

export function getProgramList(params = {}) {
  const query = new URLSearchParams()
  if (params.tahun) query.set('tahun', params.tahun)
  if (params.kejuruan_id) query.set('kejuruan_id', params.kejuruan_id)
  if (params.q) query.set('q', params.q)
  query.set('page', params.page || 1)
  query.set('per_page', params.per_page || 6)

  return request(`/blk/program?${query.toString()}`, () => mockProgramList(params))
}

export function getProgramDetail(id) {
  return request(`/blk/program/${encodeURIComponent(id)}`, () => mockProgramDetail(id))
}

export function getStatistik(tahun) {
  const query = tahun ? `?tahun=${encodeURIComponent(tahun)}` : ''
  return request(`/blk/statistik${query}`, () => mockStatistik(tahun))
}

export function getPenelusuran(tahun) {
  const query = tahun ? `?tahun=${encodeURIComponent(tahun)}` : ''
  return request(`/blk/penelusuran-kerja${query}`, () => mockPenelusuran(tahun))
}

/* ------------------------- Formatter ------------------------- */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function fmtNum(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '0'
  return new Intl.NumberFormat('id-ID').format(n)
}

export function fmtDecimal(value, digits = 1) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '0'
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits
  }).format(n)
}

function parseIso(iso) {
  if (!iso || typeof iso !== 'string') return null
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) }
}

export function fmtDate(iso) {
  const p = parseIso(iso)
  if (!p) return '-'
  return `${p.d} ${MONTHS[p.m - 1]} ${p.y}`
}

export function fmtPeriode(start, end) {
  const a = parseIso(start)
  const b = parseIso(end)
  if (!a && !b) return '-'
  if (a && !b) return fmtDate(start)
  if (!a && b) return fmtDate(end)
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTHS[b.m - 1]} ${b.y}`
  if (a.y === b.y) return `${a.d} ${MONTHS[a.m - 1]}–${b.d} ${MONTHS[b.m - 1]} ${b.y}`
  return `${a.d} ${MONTHS[a.m - 1]} ${a.y}–${b.d} ${MONTHS[b.m - 1]} ${b.y}`
}

export function fmtRupiah(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return null
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(n)
}

const TODAY = new Date()

export function programStatus(program) {
  const start = parseIso(program?.tanggal_mulai)
  const end = parseIso(program?.tanggal_selesai)
  if (!start) return { label: 'TANPA JADWAL', tone: 'gray' }
  const now = TODAY
  const before = (p) => new Date(p.y, p.m - 1, p.d).getTime() > now.getTime()
  const after = (p) => new Date(p.y, p.m - 1, p.d).getTime() < now.getTime()
  if (before(start)) return { label: 'AKAN DATANG', tone: 'amber' }
  if (end && after(end)) return { label: 'SELESAI', tone: 'green' }
  return { label: 'BERJALAN', tone: 'green' }
}

export function latestYear(tahunList = []) {
  const rows = tahunList.filter((t) => t && t.has_data !== false)
  if (!rows.length) return null
  return rows.reduce((max, t) => (Number(t.tahun) > Number(max.tahun) ? t : max), rows[0]).tahun
}

export function statusLabel(status) {
  const map = {
    lengkap: 'lengkap',
    sebagian: 'sebagian',
    kosong: 'kosong'
  }
  return map[status] || status || '-'
}

export function pct(part, total) {
  const p = Number(part)
  const t = Number(total)
  if (!t) return 0
  return Math.round((p / t) * 1000) / 10
}
