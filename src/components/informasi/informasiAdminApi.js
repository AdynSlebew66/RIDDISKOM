// =========================================================
// Klien API modul Informasi Terkini (admin tiap bidang + super admin)
// - Admin bidang otomatis ter-scope ke bidangnya oleh server.
// - Super admin melihat semua dan boleh memfilter bidang.
// - Upload thumbnail memakai multipart; ubah + ganti gambar memakai
//   POST + _method=PUT (browser tidak mendukung PUT multipart).
// =========================================================

export const INFORMASI_API_BASE = 'https://harvest-protegee-symptom.ngrok-free.dev/api'
const TOKEN_KEY = 'access_token'
const NGROK_HEADER = '69420'

export class InformasiApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'InformasiApiError'
    this.status = status
    this.payload = payload
  }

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
  if (!qs) return `${INFORMASI_API_BASE}${path}`
  return `${INFORMASI_API_BASE}${path}${path.includes('?') ? '&' : '?'}${qs}`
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

// `body` boleh objek JSON atau FormData. Untuk FormData jangan set
// Content-Type manual agar boundary ditambahkan browser.
async function request(path, options = {}) {
  const { method = 'GET', body, query, isForm = false } = options
  const init = { method, headers: buildHeaders() }
  if (body !== undefined) {
    if (isForm) {
      init.body = body
    } else {
      init.headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
  }

  let res
  try {
    res = await fetch(buildUrl(path, query), init)
  } catch (e) {
    throw new InformasiApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }

  const ctype = (res.headers.get('content-type') || '').toLowerCase()
  const payload = ctype.includes('json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
      throw new InformasiApiError('Sesi admin berakhir. Silakan login ulang.', 401, payload)
    }
    throw new InformasiApiError(extractMessage(payload, res.status), res.status, payload)
  }
  return payload
}

function unwrap(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  return payload
}

// ---------- Label & format ----------

export const KATEGORI_OPTIONS = [
  { value: 'informasi', label: 'Informasi' },
  { value: 'jadwal', label: 'Jadwal' },
  { value: 'kegiatan', label: 'Kegiatan' },
  { value: 'galeri', label: 'Galeri' },
  { value: 'statistik', label: 'Statistik' }
]

export const KATEGORI_LABELS = KATEGORI_OPTIONS.reduce((acc, opt) => {
  acc[opt.value] = opt.label
  return acc
}, {})

export const BIDANG_OPTIONS = [
  { value: 'sekretariat', label: 'Sekretariat' },
  { value: 'koperasi', label: 'Bidang Koperasi' },
  { value: 'umkm', label: 'Bidang Usaha Mikro' },
  { value: 'p3tk', label: 'Bidang P3TK' },
  { value: 'blk', label: 'UPTD BLK' },
  { value: 'phijs', label: 'Bidang HI & Jamsos' }
]

export const BIDANG_LABELS = BIDANG_OPTIONS.reduce((acc, opt) => {
  acc[opt.value] = opt.label
  return acc
}, {})

export function kategoriLabel(value) {
  return KATEGORI_LABELS[value] || String(value || '').toUpperCase()
}

export function bidangLabel(value) {
  if (!value) return ''
  return BIDANG_LABELS[value] || String(value)
}

// Ikon fallback per kategori (dipakai saat thumbnail kosong/gagal).
export const KATEGORI_ICON = {
  jadwal: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
  kegiatan: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
  galeri: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
  statistik: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>',
  informasi: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
}

export function kategoriIcon(value) {
  return KATEGORI_ICON[value] || KATEGORI_ICON.informasi
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function fmtDate(value) {
  if (!value) return '—'
  const d = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

export function isPublished(row) {
  return row && (row.is_publik === true || row.is_publik === 1 || row.is_publik === '1')
}

// ---------- Endpoint admin ----------

export async function getAdminInformasi({
  q = '',
  kategori = '',
  bidang = '',
  isPublik = '',
  page = 1,
  perPage = 15
} = {}) {
  const payload = await request('/admin/informasi', {
    query: {
      q,
      kategori,
      bidang,
      // Server menerima "1"/"0"; "true"/"false" ditolak 422.
      is_publik: isPublik === '' || isPublik === null || isPublik === undefined ? '' : String(isPublik),
      page,
      per_page: perPage
    }
  })
  const pager = unwrap(payload) || {}
  const rows = Array.isArray(pager.data) ? pager.data : []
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

export async function getInformasiDetail(id) {
  const payload = await request(`/admin/informasi/${id}`)
  return unwrap(payload)
}

// Field yang dikirim ke server. Nilai kosong tidak dikirim supaya PUT
// parsial tetap aman dan create memakai default server.
function appendField(target, key, value) {
  if (value === undefined || value === null || value === '') return
  target.append(key, String(value))
}

function toJsonBody(form, { isSuper, includeThumbnail: _ignored } = {}) {
  const body = {
    judul: form.judul.trim(),
    kategori: form.kategori,
    is_publik: Boolean(form.is_publik)
  }
  if (form.ringkasan.trim()) body.ringkasan = form.ringkasan.trim()
  if (form.tanggal) body.tanggal = form.tanggal
  if (form.url_instagram.trim()) body.url_instagram = form.url_instagram.trim()
  if (form.urutan !== '' && form.urutan !== null && form.urutan !== undefined) {
    body.urutan = Number(form.urutan)
  }
  if (isSuper && form.bidang) body.bidang = form.bidang
  return body
}

function toFormData(form, file, { isSuper, method } = {}) {
  const fd = new FormData()
  if (method) fd.append('_method', method)
  fd.append('judul', form.judul.trim())
  fd.append('kategori', form.kategori)
  fd.append('is_publik', form.is_publik ? '1' : '0')
  if (form.ringkasan.trim()) fd.append('ringkasan', form.ringkasan.trim())
  if (form.tanggal) fd.append('tanggal', form.tanggal)
  if (form.url_instagram.trim()) fd.append('url_instagram', form.url_instagram.trim())
  if (form.urutan !== '' && form.urutan !== null && form.urutan !== undefined) {
    fd.append('urutan', String(Number(form.urutan)))
  }
  if (isSuper && form.bidang) fd.append('bidang', form.bidang)
  if (file) fd.append('thumbnail', file)
  return fd
}

export async function createInformasi(form, file, { isSuper = false } = {}) {
  if (file) {
    const payload = await request('/admin/informasi', {
      method: 'POST',
      body: toFormData(form, file, { isSuper }),
      isForm: true
    })
    return unwrap(payload)
  }
  const payload = await request('/admin/informasi', {
    method: 'POST',
    body: toJsonBody(form, { isSuper })
  })
  return unwrap(payload)
}

// Ubah selalu lewat POST + _method=PUT (multipart) agar bisa sekaligus
// mengganti thumbnail. Tanpa file pun aman.
export async function updateInformasi(id, form, file, { isSuper = false } = {}) {
  const payload = await request(`/admin/informasi/${id}`, {
    method: 'POST',
    body: toFormData(form, file, { isSuper, method: 'PUT' }),
    isForm: true
  })
  return unwrap(payload)
}

export async function deleteInformasi(id) {
  return request(`/admin/informasi/${id}`, { method: 'DELETE' })
}
