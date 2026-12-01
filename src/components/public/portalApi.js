// =========================================================
// Klien API ringkasan portal publik (beranda).
// Semua endpoint di sini publik (tanpa token) dan hanya
// mengembalikan agregat - tidak ada data pribadi.
//
// Aturan data:
// - Tiap bidang memakai endpoint resminya sendiri; angka
//   antarbidang TIDAK dijumlahkan.
// - Angka yang tidak tersedia dibiarkan kosong (null), bukan 0.
// =========================================================

import { API_BASE, thumbSrc } from '../../config/api'

export const PORTAL_API_BASE = API_BASE
const NGROK_HEADER = '69420'
const DEFAULT_TIMEOUT = 20000

function buildUrl(path, query) {
  const params = new URLSearchParams()
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return
    params.set(key, String(value))
  })
  const qs = params.toString()
  if (!qs) return `${PORTAL_API_BASE}${path}`
  return `${PORTAL_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
}

async function publicGet(path, query) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT)
  try {
    const res = await fetch(buildUrl(path, query), {
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': NGROK_HEADER
      },
      signal: controller.signal
    })
    const payload = await res.json().catch(() => null)
    if (!res.ok) {
      const message = payload && payload.message ? String(payload.message) : `Permintaan gagal (status ${res.status}).`
      throw new Error(message)
    }
    if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
    return payload
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('Waktu permintaan habis.')
    // TypeError dari fetch berarti jaringan gagal; pesan aslinya ("Failed to fetch")
    // tidak layak ditampilkan ke pengunjung.
    if (err instanceof TypeError) throw new Error('Tidak dapat terhubung ke server.')
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/* ------------------------- Ringkasan per bidang ------------------------- */

// Struktur pegawai dikirim sebagai objek per unit kerja (bukan array).
export async function getSekretariatRingkas() {
  const data = await publicGet('/pegawai')
  const groups = data && typeof data === 'object' && !Array.isArray(data) ? Object.values(data) : []
  let pegawai = 0
  let unit = 0
  groups.forEach((list) => {
    if (!Array.isArray(list)) return
    unit += 1
    pegawai += list.length
  })
  return { pegawai, unit }
}

export async function getUmkmRingkas() {
  const rows = await publicGet('/statistik/rasio-kewirausahaan')
  const row = Array.isArray(rows) ? rows[0] : rows
  return {
    tahun: row && row.tahun != null ? Number(row.tahun) : null,
    umkm: toNumber(row && row.total_umkm),
    penduduk: toNumber(row && row.total_penduduk),
    rasioText: (row && row.rasio_format) || (row && row.rasio != null ? `${row.rasio}%` : '')
  }
}

// Pencaker: tahun terbaru diambil dari /statistik/pencaker/tahun,
// lalu total + jenis kelamin dari /statistik/pencaker?tahun=...
export async function getP3tkRingkas() {
  const years = await publicGet('/statistik/pencaker/tahun')
  const list = (Array.isArray(years) ? years : [])
    .map((item) => Number(item))
    .filter((n) => Number.isFinite(n) && n > 0)
  const tahun = list.length ? Math.max(...list) : null
  const stats = await publicGet('/statistik/pencaker', tahun ? { tahun } : undefined)
  const jk = Array.isArray(stats && stats.by_jenis_kelamin) ? stats.by_jenis_kelamin : []
  const pick = (code) => {
    const row = jk.find((item) => String(item.kode || '').toUpperCase() === code)
    return toNumber(row && row.total)
  }
  return {
    tahun,
    pencaker: toNumber(stats && stats.total),
    laki: pick('L'),
    perempuan: pick('P')
  }
}

// PHIJS: periode publik terbit terakhir, lalu ringkasan periode tersebut.
export async function getPhijsRingkas() {
  const periods = await publicGet('/statistik/data-phi-js/periode')
  const sorted = (Array.isArray(periods) ? periods : [])
    .slice()
    .sort((a, b) => Number(b.tahun) - Number(a.tahun) || Number(b.bulan) - Number(a.bulan))
  const periode = sorted[0] || null
  const stats = await publicGet(
    '/statistik/data-phi-js',
    periode ? { tahun: periode.tahun, bulan: periode.bulan } : undefined
  )
  const label = periode
    ? `${periode.nama_bulan || ''} ${periode.tahun}`.trim() || `Periode ${periode.tahun}`
    : ''
  return {
    label,
    perusahaan: toNumber(stats && stats.total_perusahaan),
    tenagaKerja: toNumber(stats && stats.tenaga_kerja && stats.tenaga_kerja.grand_total),
    pp: toNumber(stats && stats.hubungan_industrial && stats.hubungan_industrial.pp),
    pkb: toNumber(stats && stats.hubungan_industrial && stats.hubungan_industrial.pkb)
  }
}

export async function getKoperasiRingkas() {
  const data = await publicGet('/koperasi/ringkasan')
  const total = (data && data.total) || {}
  return {
    label: (data && data.periode && data.periode.label) || '',
    koperasi: toNumber(total.koperasi),
    aktif: toNumber(total.aktif),
    persenAktif: total.persen_aktif != null ? Number(total.persen_aktif) : null
  }
}

export async function getBlkRingkas() {
  const data = await publicGet('/blk/ringkasan')
  const total = (data && data.total) || {}
  const rentang = (data && data.rentang) || {}
  return {
    peserta: toNumber(total.peserta),
    program: toNumber(total.program),
    jp: toNumber(total.total_peserta_jp),
    dari: rentang.dari != null ? Number(rentang.dari) : null,
    sampai: rentang.sampai != null ? Number(rentang.sampai) : null,
    catatanJp: (data && data.catatan_jp) || ''
  }
}

/* ------------------------- Jadwal kegiatan ------------------------- */

export async function getJadwalRingkas() {
  const rows = await publicGet('/jadwal')
  return Array.isArray(rows) ? rows : []
}

/* ------------------------- Informasi terkini ------------------------- */

// Mengembalikan objek paginasi Laravel: { data: [...], current_page, last_page, ... }.
export async function getInformasi(params = {}) {
  return publicGet('/informasi', params)
}

export async function getInformasiDetail(id) {
  return publicGet(`/informasi/${encodeURIComponent(id)}`)
}

/* ------------------------- Gabungan ------------------------- */

// Dipakai beranda: tiap bidang dimuat terpisah supaya satu bidang gagal
// tidak menjatuhkan kartu bidang lain.
export const PORTAL_BIDANG_LOADERS = {
  sekretariat: getSekretariatRingkas,
  umkm: getUmkmRingkas,
  p3tk: getP3tkRingkas,
  phijs: getPhijsRingkas,
  koperasi: getKoperasiRingkas,
  blk: getBlkRingkas
}

/* ------------------------- Formatter ------------------------- */

export function toNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function fmtNum(value) {
  return new Intl.NumberFormat('id-ID').format(toNumber(value))
}

export function fmtPct(value, digits = 1) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '-'
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(n)}%`
}

const MONTHS_LONG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
]

// "2026-04-21" -> "21 April 2026" (tanpa geser hari karena zona waktu).
export function fmtDateLong(value) {
  const text = String(value == null ? '' : value).slice(0, 10)
  const parts = text.split('-')
  if (parts.length !== 3) return '-'
  const [y, m, d] = parts
  const month = MONTHS_LONG[Number(m) - 1]
  if (!month) return '-'
  return `${Number(d)} ${month} ${y}`
}

// Adapter respons API Informasi Terkini ke model kartu yang dipakai UI lama.
export function toInformasiCard(item = {}) {
  const kategori = String(item.kategori || 'informasi').toLowerCase()
  return {
    id: item.id,
    title: item.judul || '',
    desc: item.ringkasan || '',
    tag: kategori.toUpperCase(),
    date: item.tanggal ? fmtDateLong(item.tanggal) : '',
    image: item.thumbnail_url ? thumbSrc(item.thumbnail_url) : null,
    link: item.url_instagram || null,
    source: item.bidang || null
  }
}

export function jamText(value, emptyText = 'Jam menyusul') {
  const text = String(value == null ? '' : value).trim()
  if (!text || text === '-' || text === '0' || text.startsWith('00:00')) return emptyText
  return text.slice(0, 5)
}

export function pesertaText(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return 'peserta menyusul'
  return `${fmtNum(n)} peserta`
}

export function keteranganText(value) {
  const text = String(value == null ? '' : value).trim()
  if (!text || text === '-') return ''
  return text
}
