<template>
  <AdminLayout group="super" title="Manajemen Pengguna">
    <main class="mp-page">
      <div class="mp-head">
        <div>
          <h1 class="mp-title">Manajemen Pengguna Admin</h1>
          <p class="mp-sub">
            Kelola akun admin tiap bidang. Hanya super admin yang dapat menambah akun,
            memindahkan admin antar bidang, mereset password, dan menghapus akun.
          </p>
        </div>
        <div v-if="!forbidden" class="mp-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Akun
          </button>
        </div>
      </div>

      <!-- ============ 403: bukan super admin ============ -->
      <section v-if="forbidden" class="mp-forbidden">
        <span class="mp-forbidden-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </span>
        <h2 class="mp-forbidden-title">Tidak berhak mengakses</h2>
        <p class="mp-forbidden-text">
          Halaman Manajemen Pengguna hanya untuk super admin. Hubungi super admin
          DISKOPUMKER bila Anda perlu perubahan akun.
        </p>
        <router-link class="ds-btn ds-btn--navy" to="/admin/super">Kembali ke Semua Modul</router-link>
      </section>

      <template v-else>
        <div v-if="notice" class="ds-callout ds-callout--green mp-notice" role="status">
          <span>{{ notice }}</span>
          <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="notice = ''">Tutup</button>
        </div>

        <div v-if="error" class="ds-callout ds-callout--red mp-notice" role="alert">
          <span>{{ error }}</span>
          <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="error = ''">Tutup</button>
        </div>

        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Daftar Akun</h2>
              <p class="ds-section-sub">
                {{ fmtNum(total) }} akun terdaftar
                <template v-if="filtersActive"> &middot; filter aktif</template>
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} akun</span>
          </div>

          <div class="mp-toolbar">
            <label class="ds-search mp-search">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input
                v-model="filters.q"
                class="ds-input"
                type="search"
                placeholder="Cari nama atau email..."
                aria-label="Cari nama atau email"
                @input="onSearchInput"
              />
            </label>

            <select v-model="filters.role" class="ds-select mp-select" aria-label="Filter peran" @change="reload(1)">
              <option value="">Semua peran</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
            </select>

            <select v-model="filters.bidang" class="ds-select mp-select mp-select--wide" aria-label="Filter bidang" @change="reload(1)">
              <option value="">Semua bidang</option>
              <option v-for="opt in bidangOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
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

          <!-- Skeleton saat memuat: baris tabel, bukan spinner penuh halaman -->
          <div v-if="loading" class="ds-table-wrap">
            <table class="ds-table mp-table" aria-busy="true" aria-label="Memuat daftar akun">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Peran</th>
                  <th>Bidang</th>
                  <th>Dibuat</th>
                  <th class="mp-col-aksi">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="n in 5" :key="`sk-${n}`" class="mp-skel-row">
                  <td><span class="mp-skel mp-skel--name"></span></td>
                  <td><span class="mp-skel mp-skel--email"></span></td>
                  <td><span class="mp-skel mp-skel--badge"></span></td>
                  <td><span class="mp-skel mp-skel--field"></span></td>
                  <td><span class="mp-skel mp-skel--date"></span></td>
                  <td><span class="mp-skel mp-skel--act"></span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <template v-else>
            <div class="ds-table-wrap">
              <table class="ds-table mp-table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Peran</th>
                    <th>Bidang</th>
                    <th>Dibuat</th>
                    <th class="mp-col-aksi">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in rows" :key="row.id">
                    <td>
                      <div class="mp-name-cell">
                        <span class="mp-avatar" :class="{ 'mp-avatar--super': row.role === 'super_admin' }" aria-hidden="true">
                          {{ initialsOf(row.name) }}
                        </span>
                        <span class="mp-name-text">
                          <span class="mp-name">
                            {{ row.name || 'Nama belum diisi' }}
                            <span v-if="row.id === currentUserId" class="mp-you">Anda</span>
                          </span>
                          <span class="mp-name-sub">ID {{ row.id }}</span>
                        </span>
                      </div>
                    </td>
                    <td class="mp-email">{{ row.email }}</td>
                    <td>
                      <span class="ds-badge" :class="row.role === 'super_admin' ? 'ds-badge--navy' : 'ds-badge--gray'">
                        {{ roleLabel(row.role) }}
                      </span>
                    </td>
                    <td>
                      <span v-if="row.bidang" class="mp-bidang">{{ bidangShort(row.bidang) }}</span>
                      <span v-else class="mp-muted">Semua bidang</span>
                    </td>
                    <td class="mp-muted mp-nowrap">{{ fmtDate(row.created_at) }}</td>
                    <td>
                      <div class="ds-row-actions">
                        <button
                          class="ds-icon-btn"
                          type="button"
                          title="Reset password"
                          aria-label="Reset password"
                          @click="openReset(row)"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        </button>
                        <button
                          class="ds-icon-btn"
                          type="button"
                          title="Ubah akun"
                          aria-label="Ubah akun"
                          @click="openEdit(row)"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                        </button>
                        <button
                          class="ds-icon-btn ds-icon-btn--danger"
                          type="button"
                          title="Hapus akun"
                          aria-label="Hapus akun"
                          @click="openDelete(row)"
                        >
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
                Tidak ada akun yang cocok dengan filter ini.
                <button class="ds-btn ds-btn--sm ds-btn--outline" type="button" @click="resetFilters">
                  Reset filter
                </button>
              </template>
              <template v-else>
                Belum ada akun admin. Akun akan tampil di sini setelah super admin
                menambahkannya.
              </template>
            </div>

            <div v-else class="ds-pagination">
              <span>
                Menampilkan {{ fmtNum(from) }}–{{ fmtNum(to) }} dari {{ fmtNum(total) }} akun
              </span>
              <div class="mp-foot-right">
                <select v-model.number="perPage" class="ds-select mp-perpage" aria-label="Baris per halaman" @change="reload(1)">
                  <option :value="10">10 / halaman</option>
                  <option :value="25">25 / halaman</option>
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
          <span>
            Reset password langsung mencabut semua sesi login akun tersebut.
            Menghapus akun tidak menghapus entri Informasi Terkini miliknya — entri itu
            tetap tampil dengan pembuat &ldquo;—&rdquo;.
          </span>
        </div>
      </template>
    </main>

    <!-- ============ Form tambah / ubah akun ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal" role="dialog" aria-modal="true" aria-labelledby="mp-form-title">
        <div class="ds-modal-head">
          <div>
            <h3 id="mp-form-title" class="ds-modal-title">
              {{ formMode === 'create' ? 'Tambah Akun Admin' : 'Ubah Akun Admin' }}
            </h3>
            <p class="ds-modal-sub">
              Field bertanda * wajib diisi.
              <template v-if="formMode === 'edit'">Password tidak diubah di sini — pakai tombol reset password.</template>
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

          <div class="mp-form-grid">
            <label class="ds-field mp-field-wide">
              <span class="ds-label">Nama *</span>
              <input v-model="form.name" class="ds-input" type="text" placeholder="mis. Admin Usaha Mikro" autocomplete="off" />
              <span v-if="fieldErrors.name" class="mp-field-error">{{ fieldErrors.name }}</span>
            </label>

            <label class="ds-field mp-field-wide">
              <span class="ds-label">Email *</span>
              <input v-model="form.email" class="ds-input" type="email" placeholder="admin@contoh.go.id" autocomplete="off" />
              <span v-if="fieldErrors.email" class="mp-field-error">{{ fieldErrors.email }}</span>
            </label>

            <label class="ds-field">
              <span class="ds-label">Peran *</span>
              <select v-model="form.role" class="ds-select" :disabled="isSelf" @change="onRoleChange">
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <span v-if="isSelf" class="mp-field-hint">Peran akun sendiri tidak bisa diubah.</span>
              <span v-else-if="fieldErrors.role" class="mp-field-error">{{ fieldErrors.role }}</span>
            </label>

            <label v-if="form.role === 'admin'" class="ds-field">
              <span class="ds-label">Bidang *</span>
              <select v-model="form.bidang" class="ds-select">
                <option value="">Pilih bidang</option>
                <option v-for="opt in bidangOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <span v-if="fieldErrors.bidang" class="mp-field-error">{{ fieldErrors.bidang }}</span>
            </label>

            <template v-if="formMode === 'create'">
              <label class="ds-field">
                <span class="ds-label">Password *</span>
                <input v-model="form.password" class="ds-input" type="password" placeholder="Minimal 8 karakter" autocomplete="new-password" />
                <span v-if="fieldErrors.password" class="mp-field-error">{{ fieldErrors.password }}</span>
              </label>

              <label class="ds-field">
                <span class="ds-label">Konfirmasi password *</span>
                <input v-model="form.password_confirmation" class="ds-input" type="password" placeholder="Ulangi password" autocomplete="new-password" />
                <span v-if="passwordMismatch" class="mp-field-error">Konfirmasi password belum sama.</span>
              </label>
            </template>
          </div>

          <p v-if="form.role === 'super_admin'" class="ds-callout ds-callout--amber mp-form-note">
            <span>
              Super admin memegang seluruh bidang. Kolom bidang dikosongkan otomatis
              oleh server.
            </span>
          </p>

          <div class="ds-form-actions mp-form-actions">
            <button class="ds-btn ds-btn--outline" type="button" :disabled="saving" @click="closeForm">
              Batal
            </button>
            <button class="ds-btn ds-btn--navy" type="submit" :disabled="saving">
              <span v-if="saving" class="ds-spin mp-spin"></span>
              {{ saving ? 'Menyimpan...' : formMode === 'create' ? 'Simpan Akun' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============ Dialog reset password ============ -->
    <div v-if="resetOpen" class="ds-modal-backdrop" @click.self="closeReset">
      <div class="ds-modal mp-modal-sm" role="dialog" aria-modal="true" aria-labelledby="mp-reset-title">
        <div class="ds-modal-head">
          <div>
            <h3 id="mp-reset-title" class="ds-modal-title">Reset Password</h3>
            <p class="ds-modal-sub">{{ resetTarget?.name }} &middot; {{ resetTarget?.email }}</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeReset">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <form class="ds-modal-body" @submit.prevent="submitReset">
          <div class="ds-callout ds-callout--red ds-mb-16">
            <span>
              <strong>Semua sesi login pengguna ini akan langsung keluar.</strong>
              <template v-if="resetTarget && resetTarget.id === currentUserId">
                Ini akun Anda sendiri — Anda juga akan ter-logout setelah password direset.
              </template>
            </span>
          </div>

          <div v-if="resetError" class="ds-callout ds-callout--red ds-mb-16" role="alert">
            <span>{{ resetError }}</span>
          </div>

          <div class="mp-form-grid mp-form-grid--1">
            <label class="ds-field">
              <span class="ds-label">Password baru *</span>
              <input v-model="resetForm.password" class="ds-input" type="password" placeholder="Minimal 8 karakter" autocomplete="new-password" />
              <span v-if="resetFieldErrors.password" class="mp-field-error">{{ resetFieldErrors.password }}</span>
            </label>

            <label class="ds-field">
              <span class="ds-label">Konfirmasi password baru *</span>
              <input v-model="resetForm.password_confirmation" class="ds-input" type="password" placeholder="Ulangi password baru" autocomplete="new-password" />
              <span v-if="resetMismatch" class="mp-field-error">Konfirmasi password belum sama.</span>
            </label>
          </div>

          <div class="ds-form-actions mp-form-actions">
            <button class="ds-btn ds-btn--outline" type="button" :disabled="resetting" @click="closeReset">Batal</button>
            <button class="ds-btn ds-btn--navy" type="submit" :disabled="resetting">
              <span v-if="resetting" class="ds-spin mp-spin"></span>
              {{ resetting ? 'Mereset...' : 'Reset Password' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============ Dialog hapus akun ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal mp-modal-sm" role="dialog" aria-modal="true" aria-labelledby="mp-delete-title">
        <div class="ds-modal-head">
          <div>
            <h3 id="mp-delete-title" class="ds-modal-title">Hapus Akun</h3>
            <p class="ds-modal-sub">{{ deleteTarget?.name }} &middot; {{ deleteTarget?.email }}</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mb-16" role="alert">
            <span>{{ deleteError }}</span>
          </div>

          <p class="mp-delete-text">
            Akun ini tidak akan bisa login lagi. Entri Informasi Terkini miliknya
            <strong>tetap tersimpan</strong>, tetapi tercatat tanpa pembuat (&ldquo;—&rdquo;).
          </p>

          <p v-if="deleteTarget && deleteTarget.id === currentUserId" class="ds-callout ds-callout--amber">
            <span>Ini akun Anda sendiri. Server menolak menghapus akun sendiri.</span>
          </p>
          <p v-else-if="deleteTarget && deleteTarget.role === 'super_admin'" class="ds-callout ds-callout--amber">
            <span>
              Bila ini super admin terakhir, server akan menolak penghapusan. Pastikan
              masih ada super admin lain.
            </span>
          </p>

          <div class="ds-form-actions mp-form-actions">
            <button class="ds-btn ds-btn--outline" type="button" :disabled="deleting" @click="closeDelete">Batal</button>
            <button
              class="ds-btn ds-btn--navy mp-btn-danger"
              type="button"
              :disabled="deleting || (deleteTarget && deleteTarget.id === currentUserId)"
              @click="confirmDelete"
            >
              <span v-if="deleting" class="ds-spin mp-spin"></span>
              {{ deleting ? 'Menghapus...' : 'Hapus Akun' }}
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
  getUsers,
  createUser,
  updateUser,
  resetUserPassword,
  deleteUser,
  BIDANG_OPTIONS,
  bidangShort,
  roleLabel,
  initialsOf,
  fmtDate
} from './manajemenPenggunaApi'

const EMPTY_FORM = () => ({
  name: '',
  email: '',
  role: 'admin',
  bidang: '',
  password: '',
  password_confirmation: ''
})

function readCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const id = Number(user.id)
    return Number.isFinite(id) ? id : null
  } catch (e) {
    return null
  }
}

export default {
  name: 'ManajemenPenggunaView',
  components: { AdminLayout },
  data() {
    return {
      forbidden: false,
      loading: true,
      error: '',
      notice: '',
      rows: [],
      total: 0,
      page: 1,
      lastPage: 1,
      from: 0,
      to: 0,
      perPage: 25,
      filters: { q: '', role: '', bidang: '' },
      searchTimer: null,
      currentUserId: readCurrentUserId(),
      bidangOptions: BIDANG_OPTIONS,

      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: EMPTY_FORM(),
      formError: '',
      fieldErrors: {},
      saving: false,

      resetOpen: false,
      resetTarget: null,
      resetForm: { password: '', password_confirmation: '' },
      resetError: '',
      resetFieldErrors: {},
      resetting: false,

      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    filtersActive() {
      return Boolean(
        String(this.filters.q || '').trim() || this.filters.role || this.filters.bidang
      )
    },
    isSelf() {
      return this.formMode === 'edit' && this.editingId === this.currentUserId
    },
    passwordMismatch() {
      return Boolean(
        this.form.password_confirmation &&
        this.form.password !== this.form.password_confirmation
      )
    },
    resetMismatch() {
      return Boolean(
        this.resetForm.password_confirmation &&
        this.resetForm.password !== this.resetForm.password_confirmation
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
    await this.load()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    fmtDate,
    initialsOf,
    roleLabel,
    bidangShort,
    fmtNum(value) {
      return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      if (err && err.status === 403) {
        this.forbidden = true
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
    async load() {
      await this.reload(this.page)
    },
    async reload(page = 1) {
      this.loading = true
      this.error = ''
      try {
        const result = await getUsers({
          q: String(this.filters.q || '').trim(),
          role: this.filters.role,
          bidang: this.filters.bidang,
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
        this.error = err.message || 'Gagal memuat daftar akun.'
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
      this.filters.role = ''
      this.filters.bidang = ''
      this.reload(1)
    },

    // ---------- Form tambah / ubah ----------
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.fieldErrors = {}
      this.formOpen = true
    },
    openEdit(row) {
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        name: row.name || '',
        email: row.email || '',
        role: row.role === 'super_admin' ? 'super_admin' : 'admin',
        bidang: row.bidang || '',
        password: '',
        password_confirmation: ''
      }
      this.formError = ''
      this.fieldErrors = {}
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
      this.fieldErrors = {}
    },
    onRoleChange() {
      // Bidang hanya berlaku untuk admin; super_admin selalu null di server.
      if (this.form.role !== 'admin') this.form.bidang = ''
    },
    async submitForm() {
      if (this.saving) return
      this.formError = ''
      this.fieldErrors = {}

      if (this.formMode === 'create') {
        if (this.form.password !== this.form.password_confirmation) {
          this.formError = 'Konfirmasi password belum sama.'
          return
        }
      }

      const body =
        this.formMode === 'create'
          ? {
              name: this.form.name.trim(),
              email: this.form.email.trim(),
              role: this.form.role,
              bidang: this.form.role === 'admin' ? this.form.bidang : null,
              password: this.form.password,
              password_confirmation: this.form.password_confirmation
            }
          : {
              name: this.form.name.trim(),
              email: this.form.email.trim(),
              role: this.form.role,
              bidang: this.form.role === 'admin' ? this.form.bidang : null
            }

      this.saving = true
      try {
        if (this.formMode === 'create') {
          await createUser(body)
          this.setNotice('Akun admin berhasil dibuat.')
        } else {
          await updateUser(this.editingId, body)
          this.setNotice('Perubahan akun disimpan.')
        }
        this.formOpen = false
        await this.reload(this.formMode === 'create' ? 1 : this.page)
      } catch (err) {
        if (this.authRedirect(err)) return
        this.fieldErrors = err.fieldErrors || {}
        this.formError = Object.keys(this.fieldErrors).length
          ? ''
          : err.message || 'Gagal menyimpan akun.'
      } finally {
        this.saving = false
      }
    },

    // ---------- Reset password ----------
    openReset(row) {
      this.resetTarget = row
      this.resetForm = { password: '', password_confirmation: '' }
      this.resetError = ''
      this.resetFieldErrors = {}
      this.resetOpen = true
    },
    closeReset() {
      if (this.resetting) return
      this.resetOpen = false
      this.resetTarget = null
      this.resetError = ''
      this.resetFieldErrors = {}
    },
    async submitReset() {
      if (this.resetting || !this.resetTarget) return
      this.resetError = ''
      this.resetFieldErrors = {}

      if (this.resetForm.password !== this.resetForm.password_confirmation) {
        this.resetError = 'Konfirmasi password belum sama.'
        return
      }

      const target = this.resetTarget
      this.resetting = true
      try {
        await resetUserPassword(target.id, {
          password: this.resetForm.password,
          password_confirmation: this.resetForm.password_confirmation
        })
        this.resetOpen = false
        this.resetTarget = null
        this.setNotice(
          `Password ${target.email} direset. Semua sesi lama akun itu sudah dicabut.`
        )
      } catch (err) {
        if (this.authRedirect(err)) return
        this.resetFieldErrors = err.fieldErrors || {}
        this.resetError = Object.keys(this.resetFieldErrors).length
          ? ''
          : err.message || 'Gagal mereset password.'
      } finally {
        this.resetting = false
      }
    },

    // ---------- Hapus akun ----------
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
      if (this.deleteTarget.id === this.currentUserId) {
        this.deleteError = 'Tidak bisa menghapus akun sendiri.'
        return
      }
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteUser(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        this.setNotice('Akun berhasil dihapus.')
        const targetPage = this.rows.length === 1 && this.page > 1 ? this.page - 1 : this.page
        await this.reload(targetPage)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus akun.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>

<style scoped>
.mp-page {
  padding: 26px 30px 56px;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
}

.mp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.mp-title {
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.4px;
  line-height: 1.25;
  color: var(--ds-ink);
  margin: 0;
}

.mp-sub {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ds-muted);
  margin: 6px 0 0;
  max-width: 760px;
}

.mp-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.mp-notice {
  margin-bottom: 14px;
}

/* ---------- Toolbar filter ---------- */
.mp-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 0 16px 14px;
}

.mp-search {
  flex: 1 1 260px;
}

.mp-select {
  flex: 0 1 160px;
  min-width: 140px;
}

.mp-select--wide {
  flex: 0 1 220px;
  min-width: 180px;
}

/* ---------- Tabel ---------- */
/* Di layar sempit tabel digeser horizontal (bukan dipecah per huruf). */
.mp-table {
  min-width: 860px;
}

.mp-table td {
  vertical-align: middle;
}

.mp-col-aksi {
  width: 108px;
}

.mp-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.mp-avatar {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--ds-bg-2);
  color: var(--ds-navy);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mp-avatar--super {
  background: #13233d;
  color: #fff;
}

.mp-name-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mp-name {
  font-weight: 600;
  color: var(--ds-ink);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.mp-you {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #2f6b47;
  background: var(--ds-green-pale);
  border: 1px solid #d6e8dc;
  border-radius: 999px;
  padding: 1px 6px;
}

.mp-name-sub {
  font-size: 10px;
  color: var(--ds-muted-2);
  margin-top: 1px;
}

.mp-email {
  color: var(--ds-muted);
  word-break: break-word;
}

.mp-bidang {
  font-size: 11.5px;
  font-weight: 600;
  color: #33455f;
}

.mp-muted {
  color: var(--ds-muted-2);
}

.mp-nowrap {
  white-space: nowrap;
}

.mp-foot-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
}

.mp-perpage {
  min-width: 108px;
}

/* ---------- Skeleton ---------- */
.mp-skel-row td {
  padding-top: 13px;
  padding-bottom: 13px;
}

.mp-skel {
  display: block;
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, #eef0f3 25%, #f6f7f9 50%, #eef0f3 75%);
  background-size: 240% 100%;
  animation: mp-shimmer 1.3s ease-in-out infinite;
}

.mp-skel--name { width: 68%; height: 12px; }
.mp-skel--email { width: 82%; }
.mp-skel--badge { width: 62px; height: 16px; border-radius: 999px; }
.mp-skel--field { width: 74%; }
.mp-skel--date { width: 56px; }
.mp-skel--act { width: 72px; height: 18px; }

@keyframes mp-shimmer {
  0% { background-position: 120% 0; }
  100% { background-position: -40% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .mp-skel { animation: none; }
}

/* ---------- Form / dialog ---------- */
.mp-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 18px;
}

.mp-form-grid--1 {
  grid-template-columns: 1fr;
}

.mp-field-wide {
  grid-column: 1 / -1;
}

.mp-field-error {
  font-size: 10.5px;
  line-height: 1.5;
  color: #9c3427;
}

.mp-field-hint {
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--ds-muted-2);
}

.mp-form-note {
  margin: 16px 0 0;
}

.mp-form-actions {
  margin-top: 20px;
}

.mp-modal-sm {
  max-width: 520px;
}

.mp-spin {
  width: 12px;
  height: 12px;
  border-width: 2px;
  border-color: rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
}

.mp-delete-text {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 0 0 14px;
}

.mp-btn-danger {
  background: #b93a2b;
  border-color: #b93a2b;
}

.mp-btn-danger:hover:not(:disabled) {
  background: #a23224;
  border-color: #a23224;
}

/* ---------- 403 ---------- */
.mp-forbidden {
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

.mp-forbidden-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #fdf0ee;
  color: #b93a2b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mp-forbidden-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 4px 0 0;
}

.mp-forbidden-text {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 0 0 8px;
  max-width: 440px;
}

@media (max-width: 768px) {
  .mp-page {
    padding: 18px 16px 40px;
  }

  .mp-title {
    font-size: 21px;
  }

  .mp-actions {
    width: 100%;
  }

  .mp-actions .ds-btn {
    width: 100%;
    justify-content: center;
  }

  .mp-toolbar {
    padding: 0 16px 12px;
  }

  .mp-select,
  .mp-select--wide,
  .mp-search {
    flex: 1 1 100%;
    min-width: 0;
  }

  .mp-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
