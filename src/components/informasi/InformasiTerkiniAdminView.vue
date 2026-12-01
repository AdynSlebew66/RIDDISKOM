<template>
  <AdminLayout :group="layoutGroup" :title="layoutTitle">
    <main class="inf-page">
      <div class="inf-head">
        <div>
          <h1 class="inf-title">{{ pageTitle }}</h1>
          <p class="inf-sub">{{ pageSub }}</p>
        </div>
        <div v-if="!forbidden" class="inf-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Informasi
          </button>
        </div>
      </div>

      <!-- ============ 403 ============ -->
      <section v-if="forbidden" class="inf-forbidden">
        <span class="inf-forbidden-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </span>
        <h2 class="inf-forbidden-title">Tidak berhak mengakses</h2>
        <p class="inf-forbidden-text">{{ forbiddenMessage }}</p>
        <router-link class="ds-btn ds-btn--navy" :to="homePath">Kembali ke Dashboard</router-link>
      </section>

      <template v-else>
        <div v-if="notice" class="ds-callout ds-callout--green inf-notice" role="status">
          <span>{{ notice }}</span>
          <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="notice = ''">Tutup</button>
        </div>

        <div v-if="error" class="ds-callout ds-callout--red inf-notice" role="alert">
          <span>{{ error }}</span>
          <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="error = ''">Tutup</button>
        </div>

        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Daftar Informasi</h2>
              <p class="ds-section-sub">
                {{ fmtNum(total) }} entri
                <template v-if="isSuper"> dari seluruh bidang</template>
                <template v-if="filtersActive"> &middot; filter aktif</template>
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} entri</span>
          </div>

          <div class="inf-toolbar">
            <label class="ds-search inf-search">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input
                v-model="filters.q"
                class="ds-input"
                type="search"
                placeholder="Cari judul atau ringkasan..."
                aria-label="Cari judul atau ringkasan"
                @input="onSearchInput"
              />
            </label>

            <select v-model="filters.kategori" class="ds-select inf-select" aria-label="Filter kategori" @change="reload(1)">
              <option value="">Semua kategori</option>
              <option v-for="opt in kategoriOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>

            <select v-if="isSuper" v-model="filters.bidang" class="ds-select inf-select inf-select--wide" aria-label="Filter bidang" @change="reload(1)">
              <option value="">Semua bidang</option>
              <option v-for="opt in bidangOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>

            <select v-model="filters.status" class="ds-select inf-select" aria-label="Filter status" @change="reload(1)">
              <option value="">Semua status</option>
              <option value="1">Terbit</option>
              <option value="0">Draf</option>
            </select>

            <button
              v-if="filtersActive"
              class="ds-btn ds-btn--sm ds-btn--outline"
              type="button"
              @click="resetFilters"
            >
              Reset filter
            </button>
          </div>

          <!-- Skeleton baris tabel -->
          <div v-if="loading" class="ds-table-wrap">
            <table class="ds-table inf-table" aria-busy="true" aria-label="Memuat daftar informasi">
              <thead>
                <tr>
                  <th class="inf-col-thumb">Gambar</th>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th v-if="isSuper">Bidang</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th class="inf-col-aksi">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="n in 5" :key="`sk-${n}`" class="inf-skel-row">
                  <td><span class="inf-skel inf-skel--thumb"></span></td>
                  <td><span class="inf-skel inf-skel--title"></span><span class="inf-skel inf-skel--sub"></span></td>
                  <td><span class="inf-skel inf-skel--badge"></span></td>
                  <td v-if="isSuper"><span class="inf-skel inf-skel--field"></span></td>
                  <td><span class="inf-skel inf-skel--date"></span></td>
                  <td><span class="inf-skel inf-skel--badge"></span></td>
                  <td><span class="inf-skel inf-skel--act"></span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <template v-else>
            <div class="ds-table-wrap">
              <table class="ds-table inf-table">
                <thead>
                  <tr>
                    <th class="inf-col-thumb">Gambar</th>
                    <th>Judul</th>
                    <th>Kategori</th>
                    <th v-if="isSuper">Bidang</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th class="inf-col-aksi">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in rows" :key="row.id">
                    <td>
                      <span class="inf-thumb" :class="`inf-thumb--${row.kategori}`">
                        <img
                          v-if="row.thumbnail_url && !brokenThumbs[row.id]"
                          :src="thumbSrc(row.thumbnail_url)"
                          :alt="row.judul"
                          loading="lazy"
                          @error="markThumbBroken(row.id)"
                        />
                        <span v-else class="inf-thumb-fallback" v-html="kategoriIcon(row.kategori)"></span>
                      </span>
                    </td>
                    <td>
                      <div class="inf-title-cell">
                        <span class="inf-row-title">{{ row.judul }}</span>
                        <span v-if="row.ringkasan" class="inf-row-sub">{{ truncate(row.ringkasan, 92) }}</span>
                        <span class="inf-row-meta">
                          <template v-if="isSuper && row.pembuat">Diisi oleh {{ row.pembuat.name }}</template>
                          <template v-else-if="!isSuper && row.pembuat">Oleh {{ row.pembuat.name }}</template>
                          <template v-else>Pembuat tidak tercatat</template>
                          <template v-if="row.url_instagram"> &middot; ada tautan Instagram</template>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span class="ds-badge ds-badge--outline">{{ kategoriLabel(row.kategori) }}</span>
                    </td>
                    <td v-if="isSuper">
                      <span v-if="row.bidang" class="inf-bidang">{{ bidangLabel(row.bidang) }}</span>
                      <span v-else class="inf-muted">Lintas bidang</span>
                    </td>
                    <td class="inf-muted inf-nowrap">{{ fmtDate(row.tanggal) }}</td>
                    <td>
                      <span class="ds-badge" :class="isPublished(row) ? 'ds-badge--green' : 'ds-badge--gray'">
                        {{ isPublished(row) ? 'Terbit' : 'Draf' }}
                      </span>
                    </td>
                    <td>
                      <div class="ds-row-actions">
                        <a
                          v-if="row.url_instagram"
                          class="ds-icon-btn"
                          :href="row.url_instagram"
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Lihat di Instagram"
                          aria-label="Lihat di Instagram"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                        </a>
                        <button class="ds-icon-btn" type="button" title="Ubah" aria-label="Ubah" @click="openEdit(row)">
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                        </button>
                        <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus" aria-label="Hapus" @click="openDelete(row)">
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-if="!rows.length" class="ds-empty">
              <template v-if="filtersActive">
                Tidak ada informasi yang cocok dengan filter ini.
                <button class="ds-btn ds-btn--sm ds-btn--outline" type="button" @click="resetFilters">
                  Reset filter
                </button>
              </template>
              <template v-else>
                Belum ada informasi. Informasi akan tampil setelah admin menerbitkannya.
              </template>
            </div>

            <div v-else class="ds-pagination">
              <span>
                Menampilkan {{ fmtNum(from) }}–{{ fmtNum(to) }} dari {{ fmtNum(total) }} entri
              </span>
              <div class="inf-foot-right">
                <select v-model.number="perPage" class="ds-select inf-perpage" aria-label="Baris per halaman" @change="reload(1)">
                  <option :value="15">15 / halaman</option>
                  <option :value="30">30 / halaman</option>
                  <option :value="50">50 / halaman</option>
                </select>
                <div class="ds-page-btns">
                  <button class="ds-page-btn" type="button" :disabled="page <= 1" aria-label="Halaman sebelumnya" @click="reload(page - 1)">&#8249;</button>
                  <button
                    v-for="p in pageNumbers"
                    :key="p"
                    class="ds-page-btn"
                    :class="{ 'is-active': p === page }"
                    type="button"
                    @click="reload(p)"
                  >
                    {{ p }}
                  </button>
                  <button class="ds-page-btn" type="button" :disabled="page >= lastPage" aria-label="Halaman berikutnya" @click="reload(page + 1)">&#8250;</button>
                </div>
              </div>
            </div>
          </template>
        </section>

        <div class="ds-callout ds-callout--navy ds-mt-16">
          <span v-if="isSuper">
            Super admin melihat informasi dari semua bidang. Kolom Bidang menandai pengisi;
            isi dropdown Bidang hanya bila konten memang milik satu bidang.
          </span>
          <span v-else>
            Entri yang Anda buat otomatis tercatat atas nama {{ myBidangLabel }} dan hanya
            tampil di halaman publik setelah statusnya <strong>Terbit</strong>.
          </span>
        </div>
      </template>
    </main>

    <!-- ============ Form tambah / ubah ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide" role="dialog" aria-modal="true" aria-labelledby="inf-form-title">
        <div class="ds-modal-head">
          <div>
            <h3 id="inf-form-title" class="ds-modal-title">
              {{ formMode === 'create' ? 'Tambah Informasi' : 'Ubah Informasi' }}
            </h3>
            <p class="ds-modal-sub">
              Field bertanda * wajib. Thumbnail JPG/PNG/WebP maksimal 2 MB.
              <template v-if="!isSuper"> Entri tercatat untuk {{ myBidangLabel }}.</template>
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeForm">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <form class="ds-modal-body" @submit.prevent="submitForm">
          <div v-if="formError" class="ds-callout ds-callout--red ds-mb-16" role="alert">
            <span>{{ formError }}</span>
          </div>

          <div class="inf-form-grid">
            <label class="ds-field inf-field-wide">
              <span class="ds-label">Judul *</span>
              <input v-model="form.judul" class="ds-input" type="text" maxlength="255" placeholder="mis. Pelatihan Menjahit Angkatan VII" />
              <span v-if="fieldErrors.judul" class="inf-field-error">{{ fieldErrors.judul }}</span>
            </label>

            <label class="ds-field">
              <span class="ds-label">Kategori *</span>
              <select v-model="form.kategori" class="ds-select">
                <option v-for="opt in kategoriOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <span v-if="fieldErrors.kategori" class="inf-field-error">{{ fieldErrors.kategori }}</span>
            </label>

            <label class="ds-field">
              <span class="ds-label">Tanggal</span>
              <input v-model="form.tanggal" class="ds-input" type="date" />
              <span v-if="fieldErrors.tanggal" class="inf-field-error">{{ fieldErrors.tanggal }}</span>
            </label>

            <label v-if="isSuper" class="ds-field">
              <span class="ds-label">Bidang</span>
              <select v-model="form.bidang" class="ds-select">
                <option value="">Lintas bidang / tidak ditentukan</option>
                <option v-for="opt in bidangOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <span v-if="fieldErrors.bidang" class="inf-field-error">{{ fieldErrors.bidang }}</span>
            </label>

            <label class="ds-field inf-field-wide">
              <span class="ds-label">Tautan Instagram</span>
              <input v-model="form.url_instagram" class="ds-input" type="url" placeholder="https://www.instagram.com/reel/..." />
              <span class="inf-field-hint">
                Tempel tautan postingan (bukan profil). Contoh: instagram.com/reel/…
              </span>
              <span v-if="fieldErrors.url_instagram" class="inf-field-error">{{ fieldErrors.url_instagram }}</span>
            </label>

            <label class="ds-field inf-field-wide">
              <span class="ds-label">Ringkasan</span>
              <textarea v-model="form.ringkasan" class="ds-textarea" rows="3" maxlength="2000" placeholder="Ringkasan singkat yang tampil di kartu beranda."></textarea>
              <span class="inf-field-hint">{{ (form.ringkasan || '').length }}/2000 karakter</span>
              <span v-if="fieldErrors.ringkasan" class="inf-field-error">{{ fieldErrors.ringkasan }}</span>
            </label>

            <label class="ds-field">
              <span class="ds-label">Urutan</span>
              <input v-model="form.urutan" class="ds-input" type="number" min="0" max="9999" placeholder="mis. 1" />
              <span class="inf-field-hint">Kecil = lebih atas. Kosongkan untuk otomatis.</span>
              <span v-if="fieldErrors.urutan" class="inf-field-error">{{ fieldErrors.urutan }}</span>
            </label>

            <div class="ds-field">
              <span class="ds-label">Status</span>
              <label class="ds-toggle inf-toggle">
                <input v-model="form.is_publik" type="checkbox" />
                <span>{{ form.is_publik ? 'Terbit (tampil di publik)' : 'Draf (belum tampil)' }}</span>
              </label>
            </div>
          </div>

          <div class="inf-thumb-field">
            <span class="ds-label">Thumbnail</span>
            <div class="inf-upload">
              <div class="inf-upload-preview" :class="`inf-thumb--${form.kategori}`">
                <img
                  v-if="previewUrl && !previewBroken"
                  :src="previewUrl"
                  alt="Pratinjau thumbnail"
                  @error="previewBroken = true"
                />
                <span v-else class="inf-thumb-fallback" v-html="kategoriIcon(form.kategori)"></span>
              </div>
              <div class="inf-upload-body">
                <p class="inf-upload-title">
                  {{ form.thumbnail ? form.thumbnail.name : existingThumbnailUrl ? 'Thumbnail tersimpan' : 'Belum ada thumbnail' }}
                </p>
                <p class="inf-upload-hint">
                  JPG, PNG, atau WebP — maksimal 2 MB. Mengganti gambar otomatis menghapus
                  berkas lama.
                </p>
                <div class="inf-upload-actions">
                  <label class="ds-btn ds-btn--sm ds-btn--outline inf-file-btn">
                    {{ form.thumbnail || existingThumbnailUrl ? 'Ganti gambar' : 'Pilih gambar' }}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      class="inf-file-input"
                      @change="onFileChange"
                    />
                  </label>
                  <button
                    v-if="form.thumbnail"
                    class="ds-btn ds-btn--sm ds-btn--ghost-light inf-cancel-file"
                    type="button"
                    @click="clearFile"
                  >
                    Batalkan pilihan
                  </button>
                </div>
                <span v-if="fileError" class="inf-field-error">{{ fileError }}</span>
                <span v-if="fieldErrors.thumbnail" class="inf-field-error">{{ fieldErrors.thumbnail }}</span>
              </div>
            </div>
          </div>

          <div class="ds-form-actions inf-form-actions">
            <button class="ds-btn ds-btn--outline" type="button" :disabled="saving" @click="closeForm">
              Batal
            </button>
            <button class="ds-btn ds-btn--navy" type="submit" :disabled="saving">
              <span v-if="saving" class="ds-spin inf-spin"></span>
              {{ saving ? 'Menyimpan...' : formMode === 'create' ? 'Simpan Informasi' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============ Dialog hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal inf-modal-sm" role="dialog" aria-modal="true" aria-labelledby="inf-delete-title">
        <div class="ds-modal-head">
          <div>
            <h3 id="inf-delete-title" class="ds-modal-title">Hapus Informasi</h3>
            <p class="ds-modal-sub">{{ deleteTarget?.judul }}</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mb-16" role="alert">
            <span>{{ deleteError }}</span>
          </div>

          <p class="inf-delete-text">
            Entri ini akan hilang dari daftar admin dan halaman publik.
            <template v-if="deleteTarget && deleteTarget.thumbnail_url">
              Thumbnail miliknya juga ikut terhapus.
            </template>
            Tindakan ini tidak bisa dibatalkan.
          </p>

          <div class="ds-form-actions inf-form-actions">
            <button class="ds-btn ds-btn--outline" type="button" :disabled="deleting" @click="closeDelete">Batal</button>
            <button class="ds-btn ds-btn--navy inf-btn-danger" type="button" :disabled="deleting" @click="confirmDelete">
              <span v-if="deleting" class="ds-spin inf-spin"></span>
              {{ deleting ? 'Menghapus...' : 'Hapus Informasi' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../AdminLayout.vue'
import {
  getAdminInformasi,
  createInformasi,
  updateInformasi,
  deleteInformasi,
  KATEGORI_OPTIONS,
  BIDANG_OPTIONS,
  kategoriLabel,
  bidangLabel,
  kategoriIcon,
  fmtDate,
  isPublished
} from './informasiAdminApi'
import { thumbSrc } from '../../config/api'

const MAX_FILE = 2 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Cek bahwa browser benar-benar bisa men-decode berkas gambar. MIME/ekstensi
// saja tidak cukup: berkas rusak tetap lolos validasi server.
function canDecodeImage(url) {
  return new Promise((resolve) => {
    const probe = new Image()
    probe.onload = () => resolve(probe.naturalWidth > 0 && probe.naturalHeight > 0)
    probe.onerror = () => resolve(false)
    probe.src = url
  })
}

// Petakan bidang akun ke grup sidebar yang sudah ada.
const BIDANG_TO_GROUP = {
  sekretariat: 'pegawai',
  koperasi: 'koperasi',
  umkm: 'umkm',
  p3tk: 'p3tk',
  blk: 'blk',
  phijs: 'phijs'
}

const GROUP_HOME = {
  pegawai: '/admin/sekretariat',
  koperasi: '/admin/koperasi',
  umkm: '/admin/umkm',
  p3tk: '/admin/p3tk',
  blk: '/admin/blk',
  phijs: '/admin/phijs',
  super: '/admin/super'
}

// Judul ringkas per bidang (dipakai di judul layar).
const BIDANG_SHORT = {
  sekretariat: 'Sekretariat',
  koperasi: 'Bidang Koperasi',
  umkm: 'Bidang Usaha Mikro',
  p3tk: 'Bidang P3TK',
  blk: 'UPTD BLK',
  phijs: 'Bidang HI & Jamsos'
}

const EMPTY_FORM = () => ({
  judul: '',
  ringkasan: '',
  kategori: 'informasi',
  tanggal: '',
  url_instagram: '',
  is_publik: true,
  urutan: '',
  bidang: '',
  thumbnail: null
})

function readUser() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const role = String(user.role || '').toLowerCase()
    const bidang = String(user.bidang || '').toLowerCase()
    return { role, bidang }
  } catch (e) {
    return { role: '', bidang: '' }
  }
}

export default {
  name: 'InformasiTerkiniAdminView',
  components: { AdminLayout },
  data() {
    const user = readUser()
    const isSuper = user.role === 'super_admin'
    return {
      role: user.role,
      bidang: user.bidang,
      isSuper,
      layoutGroup: isSuper ? 'super' : BIDANG_TO_GROUP[user.bidang] || 'umkm',
      homePath: isSuper ? GROUP_HOME.super : GROUP_HOME[BIDANG_TO_GROUP[user.bidang]] || '/admin/umkm',
      forbidden: false,
      forbiddenMessage: '',
      loading: true,
      error: '',
      notice: '',
      rows: [],
      total: 0,
      page: 1,
      lastPage: 1,
      from: 0,
      to: 0,
      perPage: 15,
      filters: { q: '', kategori: '', bidang: '', status: '' },
      searchTimer: null,
      kategoriOptions: KATEGORI_OPTIONS,
      bidangOptions: BIDANG_OPTIONS,
      brokenThumbs: {},

      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: EMPTY_FORM(),
      formError: '',
      fieldErrors: {},
      fileError: '',
      previewUrl: '',
      previewBroken: false,
      filePickSeq: 0,
      existingThumbnailUrl: '',
      saving: false,

      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    myBidangLabel() {
      return BIDANG_SHORT[this.bidang] || this.bidang || 'bidang Anda'
    },
    layoutTitle() {
      return this.isSuper ? 'Informasi Terkini' : `Informasi — ${BIDANG_SHORT[this.bidang] || 'Bidang'}`
    },
    pageTitle() {
      return this.isSuper ? 'Informasi Terkini' : `Informasi Terkini — ${BIDANG_SHORT[this.bidang] || this.bidang || 'Bidang'}`
    },
    pageSub() {
      return this.isSuper
        ? 'Kelola kartu informasi, jadwal, kegiatan, galeri, dan statistik dari seluruh bidang. Hanya entri berstatus Terbit yang tampil di situs publik.'
        : `Kelola kartu informasi bidang Anda. Entri otomatis tercatat atas nama ${this.myBidangLabel} dan hanya tampil di situs publik setelah diterbitkan.`
    },
    filtersActive() {
      return Boolean(
        String(this.filters.q || '').trim() ||
        this.filters.kategori ||
        this.filters.status ||
        (this.isSuper && this.filters.bidang)
      )
    },
    pageNumbers() {
      const total = this.lastPage
      const current = this.page
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    }
  },
  async created() {
    await this.reload(1)
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
    this.revokePreview()
  },
  methods: {
    fmtDate,
    kategoriLabel,
    bidangLabel,
    kategoriIcon,
    isPublished,
    thumbSrc,
    fmtNum(value) {
      return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
    },
    truncate(text, max) {
      const value = String(text || '')
      return value.length > max ? `${value.slice(0, max - 1)}…` : value
    },
    markThumbBroken(id) {
      this.brokenThumbs = { ...this.brokenThumbs, [id]: true }
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      if (err && err.status === 403) {
        this.forbidden = true
        this.forbiddenMessage = err.message || 'Akun Anda belum memiliki bidang. Hubungi super admin.'
        this.loading = false
        return true
      }
      return false
    },
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 7000)
    },
    async reload(page = 1) {
      this.loading = true
      this.error = ''
      try {
        const result = await getAdminInformasi({
          q: String(this.filters.q || '').trim(),
          kategori: this.filters.kategori,
          bidang: this.isSuper ? this.filters.bidang : '',
          isPublik: this.filters.status,
          page,
          perPage: this.perPage
        })
        this.rows = result.rows
        this.page = result.page
        this.lastPage = result.lastPage
        this.total = result.total
        this.from = result.from
        this.to = result.to
        this.forbidden = false
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat daftar informasi.'
        this.rows = []
        this.total = 0
        this.from = 0
        this.to = 0
        this.lastPage = 1
      } finally {
        this.loading = false
      }
    },
    onSearchInput() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => this.reload(1), 350)
    },
    resetFilters() {
      this.filters.q = ''
      this.filters.kategori = ''
      this.filters.bidang = ''
      this.filters.status = ''
      this.reload(1)
    },

    // ---------- Form ----------
    resetThumbState() {
      // Batalkan decode yang masih berjalan agar tidak menimpa state form baru.
      this.filePickSeq = (this.filePickSeq || 0) + 1
      this.revokePreview()
      this.previewBroken = false
      this.fileError = ''
      this.existingThumbnailUrl = ''
    },
    revokePreview() {
      if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(this.previewUrl)
      }
      this.previewUrl = ''
    },
    openCreate() {
      this.resetThumbState()
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.fieldErrors = {}
      this.formOpen = true
    },
    openEdit(row) {
      this.resetThumbState()
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        judul: row.judul || '',
        ringkasan: row.ringkasan || '',
        kategori: row.kategori || 'informasi',
        tanggal: row.tanggal ? String(row.tanggal).slice(0, 10) : '',
        url_instagram: row.url_instagram || '',
        is_publik: isPublished(row),
        urutan: row.urutan === null || row.urutan === undefined ? '' : String(row.urutan),
        bidang: row.bidang || '',
        thumbnail: null
      }
      this.existingThumbnailUrl = row.thumbnail_url ? thumbSrc(row.thumbnail_url) : ''
      this.previewUrl = this.existingThumbnailUrl
      this.formError = ''
      this.fieldErrors = {}
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.resetThumbState()
      this.formError = ''
      this.fieldErrors = {}
    },
    async onFileChange(event) {
      const file = event.target.files && event.target.files[0]
      // Reset input agar memilih berkas yang sama dua kali tetap memicu change.
      event.target.value = ''
      if (!file) return
      this.fileError = ''
      if (!ALLOWED_TYPES.includes(file.type)) {
        this.fileError = 'Format harus JPG, PNG, atau WebP.'
        return
      }
      if (file.size > MAX_FILE) {
        this.fileError = 'Ukuran thumbnail maksimal 2 MB.'
        return
      }

      // Pastikan berkas benar-benar gambar yang bisa dibaca browser, bukan
      // sekadar berekstensi/MIME gambar. Tanpa ini berkas rusak tetap lolos
      // ke server dan preview-nya hanya menampilkan ikon fallback.
      const seq = (this.filePickSeq || 0) + 1
      this.filePickSeq = seq
      const objectUrl = URL.createObjectURL(file)
      const decodable = await canDecodeImage(objectUrl)
      // Pilihan lain datang saat decode berjalan: abaikan hasil yang basi.
      if (seq !== this.filePickSeq) {
        URL.revokeObjectURL(objectUrl)
        return
      }
      if (!decodable) {
        URL.revokeObjectURL(objectUrl)
        this.form.thumbnail = null
        this.revokePreview()
        this.previewBroken = false
        this.previewUrl = this.existingThumbnailUrl || ''
        this.fileError = 'Berkas gambar tidak dapat dibaca. Coba pilih gambar lain.'
        return
      }

      this.form.thumbnail = file
      this.revokePreview()
      this.previewBroken = false
      this.previewUrl = objectUrl
    },
    clearFile() {
      this.filePickSeq = (this.filePickSeq || 0) + 1
      this.form.thumbnail = null
      this.revokePreview()
      this.previewBroken = false
      // Kembali menampilkan thumbnail tersimpan (bila ada).
      this.previewUrl = this.existingThumbnailUrl || ''
      this.fileError = ''
    },
    async submitForm() {
      if (this.saving) return
      this.formError = ''
      this.fieldErrors = {}
      this.fileError = ''

      if (!this.form.judul.trim()) {
        this.fieldErrors = { judul: 'Judul wajib diisi.' }
        return
      }
      if (!this.form.kategori) {
        this.fieldErrors = { kategori: 'Kategori wajib dipilih.' }
        return
      }

      this.saving = true
      try {
        if (this.formMode === 'create') {
          await createInformasi(this.form, this.form.thumbnail, { isSuper: this.isSuper })
          this.setNotice('Informasi berhasil dibuat.')
        } else {
          await updateInformasi(this.editingId, this.form, this.form.thumbnail, { isSuper: this.isSuper })
          this.setNotice('Perubahan informasi disimpan.')
        }
        this.formOpen = false
        this.resetThumbState()
        await this.reload(this.formMode === 'create' ? 1 : this.page)
      } catch (err) {
        if (this.authRedirect(err)) return
        this.fieldErrors = err.fieldErrors || {}
        this.formError = Object.keys(this.fieldErrors).length
          ? ''
          : err.message || 'Gagal menyimpan informasi.'
      } finally {
        this.saving = false
      }
    },

    // ---------- Hapus ----------
    openDelete(row) {
      this.deleteTarget = row
      this.deleteError = ''
      this.deleteOpen = true
    },
    closeDelete() {
      if (this.deleting) return
      this.deleteOpen = false
      this.deleteTarget = null
      this.deleteError = ''
    },
    async confirmDelete() {
      if (this.deleting || !this.deleteTarget) return
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteInformasi(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        this.setNotice('Informasi berhasil dihapus.')
        const targetPage = this.rows.length === 1 && this.page > 1 ? this.page - 1 : this.page
        await this.reload(targetPage)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus informasi.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>

<style scoped>
.inf-page {
  padding: 26px 30px 56px;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
}

.inf-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.inf-title {
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.4px;
  line-height: 1.25;
  color: var(--ds-ink);
  margin: 0;
}

.inf-sub {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ds-muted);
  margin: 6px 0 0;
  max-width: 780px;
}

.inf-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.inf-notice {
  margin-bottom: 14px;
}

/* ---------- Toolbar ---------- */
.inf-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 0 16px 14px;
}

.inf-search {
  flex: 1 1 240px;
}

.inf-select {
  flex: 0 1 160px;
  min-width: 140px;
}

.inf-select--wide {
  flex: 0 1 210px;
  min-width: 170px;
}

/* ---------- Tabel ---------- */
.inf-table {
  min-width: 880px;
}

.inf-table td {
  vertical-align: middle;
}

.inf-col-thumb {
  width: 78px;
}

.inf-col-aksi {
  width: 108px;
}

.inf-thumb {
  width: 54px;
  height: 40px;
  border-radius: 7px;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--ds-bg-2);
  color: #7d8592;
  border: 1px solid var(--ds-line-soft);
}

.inf-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.inf-thumb--jadwal { color: #35608f; background: #eef3fa; }
.inf-thumb--kegiatan { color: #8a6217; background: #fbf3e3; }
.inf-thumb--galeri { color: #7a3f6d; background: #f8edf5; }
.inf-thumb--statistik { color: #2f6b47; background: #eef6f0; }
.inf-thumb--informasi { color: #9c3427; background: #fdf0ee; }

.inf-thumb-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.inf-title-cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.inf-row-title {
  font-weight: 600;
  color: var(--ds-ink);
}

.inf-row-sub {
  font-size: 11px;
  line-height: 1.55;
  color: var(--ds-muted);
}

.inf-row-meta {
  font-size: 10px;
  color: var(--ds-muted-2);
}

.inf-bidang {
  font-size: 11.5px;
  font-weight: 600;
  color: #33455f;
}

.inf-muted {
  color: var(--ds-muted-2);
}

.inf-nowrap {
  white-space: nowrap;
}

.inf-foot-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
}

.inf-perpage {
  min-width: 118px;
}

/* ---------- Skeleton ---------- */
.inf-skel-row td {
  padding-top: 13px;
  padding-bottom: 13px;
}

.inf-skel {
  display: block;
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, #eef0f3 25%, #f6f7f9 50%, #eef0f3 75%);
  background-size: 240% 100%;
  animation: inf-shimmer 1.3s ease-in-out infinite;
}

.inf-skel--thumb { width: 46px; height: 32px; border-radius: 6px; }
.inf-skel--title { width: 70%; height: 12px; }
.inf-skel--sub { width: 88%; height: 8px; margin-top: 6px; }
.inf-skel--badge { width: 62px; height: 16px; border-radius: 999px; }
.inf-skel--field { width: 74%; }
.inf-skel--date { width: 60px; }
.inf-skel--act { width: 72px; height: 18px; }

@keyframes inf-shimmer {
  0% { background-position: 120% 0; }
  100% { background-position: -40% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .inf-skel { animation: none; }
}

/* ---------- Form ---------- */
.inf-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 18px;
}

.inf-field-wide {
  grid-column: 1 / -1;
}

.inf-field-error {
  font-size: 10.5px;
  line-height: 1.5;
  color: #9c3427;
}

.inf-field-hint {
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--ds-muted-2);
}

.inf-toggle {
  min-height: 36px;
}

.inf-thumb-field {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.inf-upload {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  border: 1px dashed var(--ds-line-strong);
  border-radius: 10px;
  padding: 12px;
  background: #fcfcfa;
}

.inf-upload-preview {
  width: 132px;
  height: 96px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ds-line-soft);
  background: var(--ds-bg-2);
}

.inf-upload-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.inf-upload-body {
  min-width: 0;
  flex: 1;
}

.inf-upload-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ds-ink);
  margin: 0;
  word-break: break-word;
}

.inf-upload-hint {
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--ds-muted-2);
  margin: 3px 0 8px;
}

.inf-upload-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.inf-file-btn {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.inf-file-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.inf-cancel-file {
  color: #9c3427;
  border-color: #f5d9d4;
  background: #fdf0ee;
}

.inf-form-actions {
  margin-top: 20px;
}

.inf-modal-sm {
  max-width: 520px;
}

.inf-spin {
  width: 12px;
  height: 12px;
  border-width: 2px;
  border-color: rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
}

.inf-delete-text {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 0 0 14px;
}

.inf-btn-danger {
  background: #b93a2b;
  border-color: #b93a2b;
}

.inf-btn-danger:hover:not(:disabled) {
  background: #a23224;
  border-color: #a23224;
}

/* ---------- 403 ---------- */
.inf-forbidden {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  background: #fff;
  border: 1px solid var(--ds-line-soft);
  border-radius: 14px;
  padding: 56px 24px;
}

.inf-forbidden-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #fdf0ee;
  color: #b93a2b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.inf-forbidden-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 4px 0 0;
}

.inf-forbidden-text {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 0 0 8px;
  max-width: 460px;
}

@media (max-width: 768px) {
  .inf-page {
    padding: 18px 16px 40px;
  }

  .inf-title {
    font-size: 21px;
  }

  .inf-actions {
    width: 100%;
  }

  .inf-actions .ds-btn {
    width: 100%;
    justify-content: center;
  }

  .inf-toolbar {
    padding: 0 16px 12px;
  }

  .inf-select,
  .inf-select--wide,
  .inf-search {
    flex: 1 1 100%;
    min-width: 0;
  }

  .inf-form-grid {
    grid-template-columns: 1fr;
  }

  .inf-upload {
    flex-direction: column;
  }

  .inf-upload-preview {
    width: 100%;
    height: 150px;
  }
}
</style>
