// =========================================================
// Klien API modul Manajemen Pengguna Admin (khusus super admin)
// Semua endpoint /admin/users memerlukan Bearer token super admin.
// Admin bidang akan menerima 403 dan menunya disembunyikan.
// =========================================================

export const MANAJEMEN_PENGGUNA_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class ManajemenPenggunaApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'ManajemenPenggunaApiError'
    this.status = status
    this.payload = payload
  }

  // Pesan per field dari `errors` Laravel (422). Dipakai form untuk
  // menempelkan pesan di bawah input yang bermasalah.
  get fieldErrors() {
    const errors = this.payload && this.payload.errors
    if (!errors || typeof errors !== 'object') return {}
    const out = {}
    Object.entries(errors).forEach(([key, value]) => {
      const msg = Array.isArray(value) ? value[0] : value
      if (msg) out[key] = String(msg)
    })
    return out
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
  if (!qs) return `${MANAJEMEN_PENGGUNA_API_BASE}${path}`
  return `${MANAJEMEN_PENGGUNA_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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
    throw new ManajemenPenggunaApiError(
      'Tidak dapat terhubung ke server. Periksa koneksi internet.',
      0
    )
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
      throw new ManajemenPenggunaApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new ManajemenPenggunaApiError(extractMessage(payload, res.status), res.status, payload)
  }
  return payload
}

function unwrap(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  return payload
}

// ---------- Label & format ----------

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin'
}

// Urutan mengikuti struktur organisasi (sama dengan kartu layanan beranda).
export const BIDANG_OPTIONS = [
  { value: 'sekretariat', label: 'Sekretariat' },
  { value: 'koperasi', label: 'Bidang Koperasi' },
  { value: 'umkm', label: 'Bidang Usaha Mikro' },
  { value: 'p3tk', label: 'Bidang Pembinaan, Pelatihan, dan Penempatan Tenaga Kerja' },
  { value: 'blk', label: 'UPTD Balai Latihan Kerja' },
  { value: 'phijs', label: 'Bidang Pembinaan Hubungan dan Jaminan Sosial' }
]

// Label ringkas untuk sel tabel yang sempit.
export const BIDANG_SHORT = {
  sekretariat: 'Sekretariat',
  koperasi: 'Bidang Koperasi',
  umkm: 'Bidang Usaha Mikro',
  p3tk: 'Bidang P3TK',
  blk: 'UPTD BLK',
  phijs: 'Bidang HI & Jamsos'
}

export function bidangLabel(value) {
  if (!value) return ''
  const found = BIDANG_OPTIONS.find((opt) => opt.value === value)
  return found ? found.label : String(value)
}

export function bidangShort(value) {
  if (!value) return ''
  return BIDANG_SHORT[value] || bidangLabel(value)
}

export function roleLabel(value) {
  return ROLE_LABELS[value] || String(value || '')
}

export function initialsOf(name) {
  const raw = String(name || '').trim()
  if (!raw) return '?'
  const words = raw.split(/\s+/).filter(Boolean)
  if (!words.length) return raw.charAt(0).toUpperCase()
  return words.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function fmtDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

// ---------- Endpoint admin ----------

// GET /admin/users — respons berupa paginator Laravel yang dibungkus `data`.
// Mengembalikan baris + metadata halaman apa adanya agar UI bisa memakai
// pagination server (bukan pagination palsu di sisi klien).
export async function getUsers({ q = '', role = '', bidang = '', page = 1, perPage = 25 } = {}) {
  const payload = await request('/admin/users', {
    query: { q, role, bidang, page, per_page: perPage }
  })
  const pager = unwrap(payload) || {}
  const rows = Array.isArray(pager.data) ? pager.data : Array.isArray(pager) ? pager : []
  return {
    rows,
    page: Number(pager.current_page) || 1,
    lastPage: Number(pager.last_page) || 1,
    total: Number(pager.total) || rows.length,
    from: pager.from ?? (rows.length ? 1 : 0),
    to: pager.to ?? rows.length,
    perPage: Number(pager.per_page) || perPage
  }
}

export async function getUserDetail(id) {
  const payload = await request(`/admin/users/${id}`)
  return unwrap(payload)
}

export async function createUser(body) {
  const payload = await request('/admin/users', { method: 'POST', body })
  return unwrap(payload)
}

export async function updateUser(id, body) {
  const payload = await request(`/admin/users/${id}`, { method: 'PUT', body })
  return unwrap(payload)
}

// Reset password mencabut SELURUH token akun tersebut. Dialog konfirmasi
// wajib memperingatkan hal ini sebelum memanggil endpoint.
export async function resetUserPassword(id, { password, password_confirmation }) {
  const payload = await request(`/admin/users/${id}/password`, {
    method: 'PUT',
    body: { password, password_confirmation }
  })
  return payload
}

export async function deleteUser(id) {
  return request(`/admin/users/${id}`, { method: 'DELETE' })
}
