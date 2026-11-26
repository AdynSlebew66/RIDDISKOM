<template>
  <AdminLayout group="p3tk" title="Admin P3TK">
    <main class="p3a-page">
      <div class="p3a-head">
        <div>
          <h1 class="p3a-title">Bursa Kerja Khusus</h1>
          <p class="p3a-sub">
            {{ fmtNum(total) }} instansi terdaftar: {{ smkTotal }} SMK dan {{ ptTotal }}
            perguruan tinggi. Data diisi manual — tidak ada import maupun export untuk BKK.
          </p>
        </div>
        <div class="p3a-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
        </div>
      </div>

      <div v-if="notice" class="ds-callout ds-callout--green ds-mb-16">
        <span>{{ notice }}</span>
        <button class="ds-modal-close ds-right" type="button" aria-label="Tutup" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadList">
          Coba lagi
        </button>
      </div>

      <div class="ds-card">
        <div class="p3a-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama instansi..." @input="onSearchInput" />
          </div>
          <select v-model="filters.kategori" class="ds-select" @change="onFilterChange">
            <option value="">Semua kategori</option>
            <option v-for="item in kategoriOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">
            Reset
          </button>
        </div>
        <p class="ds-note" style="padding: 0 16px 14px;">
          Pencarian dan kategori diproses server; tabel menerima 15 baris per halaman.
          Kolom surat kedua hanya terisi pada sebagian instansi.
          <template v-if="allLoaded">
            {{ fmtNum(secondLetterCount) }} dari {{ fmtNum(allTotal) }} instansi memiliki
            surat tanda daftar kedua.
          </template>
        </p>
      </div>

      <section class="ds-card p3a-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar BKK</h2>
            <p class="ds-section-sub">
              {{ fmtNum(total) }} instansi cocok &middot; {{ periodLabel }}
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} instansi</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data BKK...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table p3a-bkk-table">
            <thead>
              <tr>
                <th>Nama instansi</th>
                <th>Kategori</th>
                <th>No</th>
                <th>Surat tanda daftar</th>
                <th>Tanggal</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="p3a-name">{{ row.nama || 'Nama instansi belum diisi' }}</div>
                  <div class="p3a-name-sub">{{ row.ket || 'Tanpa keterangan' }}</div>
                  <div class="p3a-cell-sub">
                    {{ kategoriLabel(row.kategori) }}
                    &middot; No {{ row.no ?? '—' }}
                    &middot; {{ row.surat_tanda_daftar || 'surat —' }}
                    &middot; {{ fmtDate(row.tanggal) }}
                  </div>
                </td>
                <td>
                  <span class="ds-badge" :class="row.kategori === 'smk' ? 'ds-badge--green' : 'ds-badge--outline'">
                    {{ kategoriLabel(row.kategori) }}
                  </span>
                </td>
                <td class="p3a-muted">{{ row.no ?? '—' }}</td>
                <td class="p3a-muted">
                  <div>{{ row.surat_tanda_daftar || '—' }}</div>
                  <div v-if="row.surat_tanda_daftar_2" class="p3a-name-sub">
                    2: {{ row.surat_tanda_daftar_2 }}
                  </div>
                </td>
                <td class="p3a-muted">
                  <div>{{ fmtDate(row.tanggal) }}</div>
                  <div v-if="row.tanggal_2" class="p3a-name-sub">2: {{ fmtDate(row.tanggal_2) }}</div>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info lengkap" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Edit" @click="openEdit(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="6" class="p3a-empty">
                  Tidak ada instansi BKK yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="p3a-table-foot">
          <span>
            Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari
            {{ fmtNum(total) }} instansi
            <template v-if="filtersActive"> (filter aktif)</template>
          </span>
          <div class="p3a-foot-right">
            <span>15 / halaman</span>
            <div class="ds-page-btns">
              <button class="ds-page-btn" type="button" :disabled="safePage <= 1" @click="goPage(safePage - 1)">‹</button>
              <button
                v-for="p in pageNumbers"
                :key="p"
                class="ds-page-btn"
                :class="{ 'is-active': p === safePage }"
                type="button"
                @click="goPage(p)"
              >
                {{ p }}
              </button>
              <button class="ds-page-btn" type="button" :disabled="safePage >= lastPage" @click="goPage(safePage + 1)">›</button>
            </div>
          </div>
        </div>
      </section>

      <div class="ds-callout ds-callout--amber ds-mt-16">
        <span>
          API BKK tidak menyediakan endpoint import maupun export, sehingga data hanya
          dapat diisi satu per satu di form. Surat tanda daftar kedua dan tanggalnya
          opsional — dikosongkan bila instansi belum memperbarui.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah BKK' : 'Edit BKK' }}</h3>
            <p class="ds-modal-sub">
              Kategori dan nama instansi wajib. Surat kedua opsional — kosongkan bila belum
              ada.
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeForm">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="formError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ formError }}</span>
          </div>

          <div class="p3a-form-section">
            <h4>Identitas instansi</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Kategori *</span>
                <select v-model="form.kategori" class="ds-select">
                  <option value="">Pilih kategori...</option>
                  <option v-for="item in kategoriOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">No urut</span>
                <input v-model="form.no" class="ds-input" type="number" min="1" step="1" placeholder="1" />
              </label>
              <label class="ds-field p3a-field-wide">
                <span class="ds-label">Nama instansi *</span>
                <input v-model="form.nama" class="ds-input" type="text" placeholder="mis. SMK Negeri 1 Banjarmasin" />
              </label>
              <label class="ds-field p3a-field-wide">
                <span class="ds-label">Keterangan (maks 100)</span>
                <input v-model="form.ket" class="ds-input" type="text" maxlength="100" placeholder="mis. Kepala sekolah" />
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Surat tanda daftar</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Nomor surat</span>
                <input v-model="form.surat_tanda_daftar" class="ds-input" type="text" placeholder="560/001-BKK/..." />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal</span>
                <input v-model="form.tanggal" class="ds-input" type="date" />
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Surat tanda daftar kedua (opsional)</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Nomor surat kedua</span>
                <input v-model="form.surat_tanda_daftar_2" class="ds-input" type="text" placeholder="560/..." />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal kedua</span>
                <input v-model="form.tanggal_2" class="ds-input" type="date" />
              </label>
            </div>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeForm">Batal</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="saving" @click="submitForm">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Panel info ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ info.nama || 'Instansi BKK' }}</h3>
            <p class="ds-modal-sub">
              {{ kategoriLabel(info.kategori) }} &middot; No {{ info.no ?? '—' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="detailLoading" class="ds-loading" style="padding: 10px 0;">
            <span class="ds-spin"></span>
            Memuat detail...
          </div>
          <div v-else-if="detailError" class="ds-callout ds-callout--amber ds-mb-16">
            <span>{{ detailError }}</span>
          </div>

          <div class="ds-detail-section">
            <h4>Identitas</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama instansi</div>
                <div class="ds-detail-value">{{ info.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kategori</div>
                <div class="ds-detail-value">{{ kategoriLabel(info.kategori) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">No</div>
                <div class="ds-detail-value">{{ info.no ?? '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Keterangan</div>
                <div class="ds-detail-value">{{ info.ket || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Surat tanda daftar</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nomor</div>
                <div class="ds-detail-value">{{ info.surat_tanda_daftar || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal</div>
                <div class="ds-detail-value">{{ fmtDate(info.tanggal) }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Surat kedua</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nomor</div>
                <div class="ds-detail-value">{{ info.surat_tanda_daftar_2 || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal</div>
                <div class="ds-detail-value">{{ info.tanggal_2 ? fmtDate(info.tanggal_2) : '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Catatan sistem</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Dibuat</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.created_at) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.updated_at) }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(info)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(info)">Edit data</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus instansi BKK?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama || 'Instansi ini' }}</strong>
            ({{ kategoriLabel(deleteTarget?.kategori) }}) akan dihapus. Statistik publik BKK
            dihitung ulang oleh server.
          </p>
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mt-12">
            <span>{{ deleteError }}</span>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeDelete">Batal</button>
          <button class="ds-btn ds-btn--primary" type="button" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminBkk,
  getBkkDetail,
  getBkkAll,
  createBkk,
  updateBkk,
  deleteBkk,
  KATEGORI_BKK_OPTIONS,
  fmtNum,
  fmtDate,
  fmtDateTime,
  fmtIsoDate,
  kategoriLabel
} from '../p3tkApi'

const EMPTY_FORM = () => ({
  kategori: '',
  no: '',
  nama: '',
  surat_tanda_daftar: '',
  tanggal: '',
  ket: '',
  surat_tanda_daftar_2: '',
  tanggal_2: ''
})

export default {
  name: 'P3tkAdminBkkView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      total: 0,
      lastPage: 1,
      page: 1,
      rangeFrom: 0,
      rangeTo: 0,
      filters: {
        search: '',
        kategori: ''
      },
      kategoriOptions: KATEGORI_BKK_OPTIONS,
      searchTimer: null,
      smkTotal: 0,
      ptTotal: 0,
      secondLetterCount: 0,
      allTotal: 0,
      allLoaded: false,
      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      infoOpen: false,
      info: {},
      detailLoading: false,
      detailError: '',
      deleteOpen: false,
      deleteTarget: null,
      deleting: false,
      deleteError: ''
    }
  },
  computed: {
    filtersActive() {
      return Boolean(String(this.filters.search || '').trim() || this.filters.kategori)
    },
    periodLabel() {
      if (this.filters.kategori) return `kategori ${kategoriLabel(this.filters.kategori)}`
      return 'seluruh kategori'
    },
    safePage() {
      return Math.min(Math.max(1, this.page), this.lastPage)
    },
    pageNumbers() {
      const total = this.lastPage
      const current = this.safePage
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    }
  },
  async created() {
    await this.loadSummary()
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateTime,
    kategoriLabel,
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 6000)
    },
    // Ringkasan kategori & surat kedua dihitung dari seluruh baris BKK
    // (20 instansi, 2 halaman). Dipakai hanya sebagai catatan, bukan paginasi.
    async loadSummary() {
      try {
        const result = await getBkkAll()
        const rows = result.rows || []
        this.allTotal = rows.length
        this.smkTotal = rows.filter((row) => row.kategori === 'smk').length
        this.ptTotal = rows.filter((row) => row.kategori === 'perguruan_tinggi').length
        this.secondLetterCount = rows.filter((row) =>
          String(row.surat_tanda_daftar_2 || '').trim()
        ).length
        this.allLoaded = true
      } catch (err) {
        if (this.authRedirect(err)) return
        // Catatan tambahan dilewati; daftar utama tetap dimuat.
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getAdminBkk({
          search: String(this.filters.search || '').trim(),
          kategori: this.filters.kategori,
          page: this.page
        })
        this.rows = page.data
        this.total = page.total
        this.lastPage = Math.max(1, page.last_page)
        this.rangeFrom = page.from
        this.rangeTo = page.to
        if (this.page > this.lastPage) {
          this.page = this.lastPage
          await this.loadList()
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data BKK.'
        this.rows = []
        this.total = 0
        this.lastPage = 1
        this.rangeFrom = 0
        this.rangeTo = 0
      } finally {
        this.loading = false
      }
    },
    onSearchInput() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.page = 1
        this.loadList()
      }, 350)
    },
    onFilterChange() {
      this.page = 1
      this.loadList()
    },
    resetFilters() {
      this.filters.search = ''
      this.filters.kategori = ''
      this.page = 1
      this.loadList()
    },
    goPage(page) {
      if (page < 1 || page > this.lastPage || page === this.safePage) return
      this.page = page
      this.loadList()
    },
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.formOpen = true
    },
    openEdit(row) {
      this.infoOpen = false
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        kategori: row.kategori || '',
        no: row.no ?? '',
        nama: row.nama || '',
        surat_tanda_daftar: row.surat_tanda_daftar || '',
        tanggal: fmtIsoDate(row.tanggal),
        ket: row.ket || '',
        surat_tanda_daftar_2: row.surat_tanda_daftar_2 || '',
        tanggal_2: fmtIsoDate(row.tanggal_2)
      }
      this.formError = ''
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    buildPayload() {
      const orNull = (value) => {
        const text = String(value ?? '').trim()
        return text ? text : null
      }
      const no = String(this.form.no ?? '').trim()
      return {
        kategori: this.form.kategori || null,
        no: no ? Number(no) : null,
        nama: String(this.form.nama || '').trim(),
        surat_tanda_daftar: orNull(this.form.surat_tanda_daftar),
        tanggal: orNull(this.form.tanggal),
        ket: orNull(this.form.ket),
        surat_tanda_daftar_2: orNull(this.form.surat_tanda_daftar_2),
        tanggal_2: orNull(this.form.tanggal_2)
      }
    },
    validateForm() {
      if (!this.form.kategori) return 'Kategori wajib dipilih.'
      if (!String(this.form.nama || '').trim()) return 'Nama instansi wajib diisi.'
      const no = String(this.form.no ?? '').trim()
      if (no && (!Number.isFinite(Number(no)) || Number(no) < 1)) {
        return 'No urut harus berupa angka positif.'
      }
      if (String(this.form.ket || '').length > 100) return 'Keterangan maksimal 100 karakter.'
      return ''
    },
    async submitForm() {
      const message = this.validateForm()
      if (message) {
        this.formError = message
        return
      }
      this.saving = true
      this.formError = ''
      try {
        if (this.formMode === 'create') {
          await createBkk(this.buildPayload())
          this.formOpen = false
          this.page = 1
          await this.loadList()
          await this.loadSummary()
          this.setNotice('Instansi BKK berhasil ditambahkan.')
        } else {
          await updateBkk(this.editingId, this.buildPayload())
          this.formOpen = false
          await this.loadList()
          await this.loadSummary()
          this.setNotice('Instansi BKK berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan instansi BKK.'
        }
      } finally {
        this.saving = false
      }
    },
    async openInfo(row) {
      this.info = { ...row }
      this.detailError = ''
      this.detailLoading = true
      this.infoOpen = true
      try {
        const detail = await getBkkDetail(row.id)
        if (detail && typeof detail === 'object') {
          this.info = { ...row, ...detail }
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.detailError = 'Detail terbaru gagal dimuat; menampilkan data baris tabel.'
      } finally {
        this.detailLoading = false
      }
    },
    closeInfo() {
      this.infoOpen = false
    },
    openDelete(row) {
      this.infoOpen = false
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
      if (!this.deleteTarget) return
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteBkk(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        await this.loadSummary()
        this.setNotice('Instansi BKK berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus instansi BKK.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
