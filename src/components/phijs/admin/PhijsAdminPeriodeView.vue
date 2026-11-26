<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Periode PHIJS</h1>
          <p class="pha-sub">
            Terbitkan satu periode = menerbitkan seluruh perusahaan di dalamnya.
            Publikasi berlaku per periode, bukan per baris perusahaan.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Periode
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
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadAll">
          Coba lagi
        </button>
      </div>

      <section class="ds-card pha-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Periode</h2>
            <p class="ds-section-sub">
              Duplikat tahun + bulan ditolak server. Periode aktif adalah periode terbaru.
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(rows.length) }} periode</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat periode...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table pha-periode-table">
            <thead>
              <tr>
                <th>Periode</th>
                <th>Label</th>
                <th class="is-num">Perusahaan</th>
                <th>Snapshot</th>
                <th>Status</th>
                <th>Publikasi</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pageRows" :key="row.id">
                <td class="pha-strong">{{ periodKey(row) }}</td>
                <td>
                  {{ row.label || 'Tanpa label' }}
                  <div class="pha-name-sub">{{ row.nama_bulan }} {{ row.tahun }}</div>
                </td>
                <td class="is-num">{{ fmtNum(row.total_perusahaan) }}</td>
                <td class="pha-muted">{{ fmtDate(row.tanggal_snapshot) }}</td>
                <td>
                  <span
                    class="ds-badge"
                    :class="row.status === 'aktif' ? 'ds-badge--navy' : 'ds-badge--gray'"
                  >
                    {{ row.status === 'aktif' ? 'Aktif' : 'Arsip' }}
                  </span>
                </td>
                <td>
                  <label class="pha-switch" :title="publikasiHint(row)">
                    <input
                      type="checkbox"
                      :checked="isPublik(row)"
                      :disabled="publishingId === row.id || !row.total_perusahaan"
                      @change="togglePublikasi(row, $event.target.checked)"
                    />
                    <span>{{ isPublik(row) ? 'Terbit' : 'Draf' }}</span>
                  </label>
                  <div v-if="!row.total_perusahaan" class="pha-name-sub">tanpa perusahaan</div>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info periode" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Edit label" @click="openEdit(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus periode" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="7" class="pha-empty">
                  Belum ada periode. Tambahkan periode dari hasil import agar data tampil di publik.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pha-table-foot">
          <span>
            {{ fmtNum(rows.length) }} periode
            <template v-if="rows.length"> &middot; {{ fmtNum(publikCount) }} terbit</template>
          </span>
          <div class="pha-foot-right">
            <span>{{ perPage }} / halaman</span>
            <div class="ds-page-btns">
              <button class="ds-page-btn" type="button" :disabled="page <= 1" @click="goPage(page - 1)">‹</button>
              <button
                v-for="p in pageNumbers"
                :key="p"
                class="ds-page-btn"
                :class="{ 'is-active': p === page }"
                type="button"
                @click="goPage(p)"
              >
                {{ p }}
              </button>
              <button class="ds-page-btn" type="button" :disabled="page >= lastPage" @click="goPage(page + 1)">›</button>
            </div>
          </div>
        </div>
      </section>

      <div class="ds-callout ds-callout--amber ds-mt-16">
        <span>
          Hapus periode ikut menghapus <strong>seluruh perusahaan di dalamnya</strong> — konfirmasi
          menyebutkan jumlah barisnya. Import ulang periode yang sama juga menghapus lalu membuat
          ulang seluruh baris, sehingga koreksi manual akan hilang. PHIJS tidak punya penanda
          asal_data.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit periode ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">
              {{ formMode === 'create' ? 'Tambah Periode PHIJS' : 'Edit Label Periode' }}
            </h3>
            <p class="ds-modal-sub">
              {{ formMode === 'create'
                ? 'Wajib tahun dan bulan. Duplikat tahun + bulan ditolak server.'
                : 'Tahun dan bulan tidak dapat diubah dari form ini (validasi server menolak).' }}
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

          <div class="pha-form-section">
            <h4>Periode</h4>
            <div class="pha-form-grid">
              <label class="ds-field">
                <span class="ds-label">Tahun *</span>
                <input
                  v-model.number="form.tahun"
                  class="ds-input"
                  type="number"
                  min="2000"
                  max="2100"
                  step="1"
                  :disabled="formMode === 'edit'"
                  placeholder="2026"
                />
              </label>
              <label class="ds-field">
                <span class="ds-label">Bulan *</span>
                <select v-model.number="form.bulan" class="ds-select" :disabled="formMode === 'edit'">
                  <option v-for="item in bulanOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Label</span>
                <input
                  v-model="form.label"
                  class="ds-input"
                  type="text"
                  maxlength="120"
                  placeholder="mis. Awal Okt 2026"
                />
                <span class="pha-form-hint">
                  Label tampil di dropdown periode publik dan dasbor.
                </span>
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal snapshot</span>
                <input v-model="form.tanggal_snapshot" class="ds-input" type="date" />
              </label>
            </div>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="saving" @click="closeForm">Batal</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="saving" @click="saveForm">
            <span v-if="saving" class="ds-spin"></span>
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Panel info periode ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ infoRow ? (infoRow.label || periodKey(infoRow)) : 'Periode' }}</h3>
            <p class="ds-modal-sub">
              Periode PHIJS &middot; {{ infoRow ? periodKey(infoRow) : '—' }} &middot;
              {{ infoRow && infoRow.status === 'aktif' ? 'Aktif' : 'Arsip' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div v-if="infoRow" class="ds-modal-body">
          <p class="ds-note ds-mb-16">
            Publikasi per periode menerbitkan seluruh perusahaan di dalamnya. Angka tenaga kerja
            diambil dari statistik publik dengan filter tahun + bulan periode ini.
          </p>

          <div class="pha-form-section">
            <h4>Periode</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun / bulan</div>
                <div class="ds-detail-value">{{ periodKey(infoRow) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Label</div>
                <div class="ds-detail-value">{{ infoRow.label || 'Tanpa label' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Snapshot</div>
                <div class="ds-detail-value">{{ fmtDate(infoRow.tanggal_snapshot) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status</div>
                <div class="ds-detail-value">
                  {{ infoRow.status === 'aktif' ? 'Aktif' : 'Arsip' }}
                  &middot; {{ isPublik(infoRow) ? 'Terbit' : 'Draf' }}
                </div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Statistik</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Perusahaan</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.total_perusahaan) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tenaga kerja (grand total)</div>
                <div class="ds-detail-value">
                  <template v-if="infoStatsLoading">memuat…</template>
                  <template v-else-if="infoStatsError">—</template>
                  <template v-else>{{ fmtNum(infoStats.grand_total) }}</template>
                </div>
              </div>
            </div>
            <p v-if="infoStatsError" class="pha-form-hint">
              Statistik tenaga kerja tidak dapat dimuat: {{ infoStatsError }}
            </p>
          </div>

          <div class="pha-form-section">
            <h4>Informasi tambahan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Sumber file</div>
                <div class="ds-detail-value">{{ infoRow.sumber_file || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jumlah baris Excel</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.total_baris_excel) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(infoRow.updated_at) }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(infoRow)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="openEdit(infoRow)">Edit label</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="goPerusahaan(infoRow)">Lihat perusahaan</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus periode ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus Periode</h3>
            <p class="ds-modal-sub">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ deleteError }}</span>
          </div>
          <p class="ds-note">
            Hapus periode <strong>{{ deleteRow ? periodKey(deleteRow) : '—' }}</strong>
            ({{ deleteRow?.label || 'tanpa label' }}) beserta
            <strong>{{ fmtNum(deleteRow?.total_perusahaan) }} perusahaan</strong> di dalamnya?
            Server menghapus seluruh baris periode ini secara permanen.
          </p>
          <div v-if="deleteRow && isPublik(deleteRow)" class="ds-callout ds-callout--amber ds-mt-16">
            <span>
              Periode ini sedang <strong>terbit</strong>. Setelah dihapus, data periode ini
              langsung hilang dari halaman publik.
            </span>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="deleting" @click="closeDelete">Batal</button>
          <button class="ds-btn ds-btn--danger-ghost" type="button" :disabled="deleting" @click="confirmDelete">
            <span v-if="deleting" class="ds-spin"></span>
            {{ deleting ? 'Menghapus...' : 'Hapus periode' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPeriode,
  createAdminPeriode,
  updateAdminPeriode,
  deleteAdminPeriode,
  setPeriodePublikasi,
  getPhijsPeriode,
  getPhijsDashboard,
  fmtNum,
  fmtDate,
  fmtDateTime,
  BULAN_OPTIONS
} from '../phijsApi'

function datePart(value) {
  return value ? String(value).slice(0, 10) : ''
}

export default {
  name: 'PhijsAdminPeriodeView',
  components: { AdminLayout },
  data() {
    const now = new Date()
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      publicIds: [],
      perPage: 10,
      page: 1,
      publishingId: null,
      bulanOptions: BULAN_OPTIONS,
      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: { tahun: now.getFullYear(), bulan: 1, label: '', tanggal_snapshot: '' },
      formError: '',
      saving: false,
      infoOpen: false,
      infoRow: null,
      infoStats: {},
      infoStatsLoading: false,
      infoStatsError: '',
      deleteOpen: false,
      deleteRow: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    lastPage() {
      return Math.max(1, Math.ceil(this.rows.length / this.perPage))
    },
    pageRows() {
      const start = (this.page - 1) * this.perPage
      return this.rows.slice(start, start + this.perPage)
    },
    pageNumbers() {
      const total = this.lastPage
      const current = this.page
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    },
    publikCount() {
      return this.rows.filter((row) => this.isPublik(row)).length
    }
  },
  async created() {
    await this.loadAll()
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateTime,
    periodKey(row) {
      if (!row) return '—'
      const bulan = String(row.bulan || '').padStart(2, '0')
      return `${row.tahun}-${bulan}`
    },
    isPublik(row) {
      return Boolean(row) && this.publicIds.includes(row.id)
    },
    publikasiHint(row) {
      if (row && !row.total_perusahaan) {
        return 'Periode belum berisi perusahaan — publikasi tidak berpengaruh ke halaman publik'
      }
      return this.isPublik(row)
        ? 'Klik untuk menarik periode dari publik'
        : 'Klik untuk menerbitkan seluruh perusahaan periode ini'
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        const [list, publik] = await Promise.all([getAdminPeriode(), getPhijsPeriode()])
        this.rows = [...list].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.publicIds = publik.map((item) => item.id)
        if (this.page > this.lastPage) this.page = this.lastPage
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat daftar periode.'
        this.rows = []
        this.publicIds = []
      } finally {
        this.loading = false
      }
    },
    goPage(page) {
      if (page < 1 || page > this.lastPage || page === this.page) return
      this.page = page
    },
    openCreate() {
      const now = new Date()
      const latest = this.rows[0]
      this.formMode = 'create'
      this.editingId = null
      this.form = {
        tahun: latest ? Number(latest.tahun) : now.getFullYear(),
        bulan: latest ? Number(latest.bulan) : now.getMonth() + 1,
        label: '',
        tanggal_snapshot: ''
      }
      this.formError = ''
      this.formOpen = true
    },
    openEdit(row) {
      if (!row) return
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        tahun: Number(row.tahun) || 0,
        bulan: Number(row.bulan) || 1,
        label: row.label || '',
        tanggal_snapshot: datePart(row.tanggal_snapshot)
      }
      this.formError = ''
      this.infoOpen = false
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    validateForm() {
      if (this.formMode === 'create') {
        if (!this.form.tahun || this.form.tahun < 2000 || this.form.tahun > 2100) {
          return 'Tahun wajib diisi antara 2000 dan 2100.'
        }
        if (!this.form.bulan || this.form.bulan < 1 || this.form.bulan > 12) {
          return 'Bulan wajib dipilih.'
        }
      }
      return ''
    },
    async saveForm() {
      this.formError = ''
      const message = this.validateForm()
      if (message) {
        this.formError = message
        return
      }
      this.saving = true
      try {
        if (this.formMode === 'create') {
          const created = await createAdminPeriode({
            tahun: Number(this.form.tahun),
            bulan: Number(this.form.bulan),
            label: this.form.label.trim() || null,
            tanggal_snapshot: this.form.tanggal_snapshot || null
          })
          this.notice = `Periode ${this.periodKey(created || this.form)} berhasil ditambahkan.`
        } else {
          const updated = await updateAdminPeriode(this.editingId, {
            label: this.form.label.trim() || null,
            tanggal_snapshot: this.form.tanggal_snapshot || null
          })
          this.notice = `Periode ${this.periodKey(updated || this.form)} berhasil diperbarui (label & snapshot).`
        }
        this.formOpen = false
        await this.loadAll()
      } catch (err) {
        if (this.authRedirect(err)) return
        if (err.status === 422 && /already been taken/i.test(err.message || '')) {
          this.formError = 'Kombinasi tahun + bulan ini sudah dipakai periode lain. Pilih bulan/tahun lain.'
        } else {
          this.formError = err.message || 'Gagal menyimpan periode.'
        }
      } finally {
        this.saving = false
      }
    },
    async togglePublikasi(row, checked) {
      if (!row) return
      if (!row.total_perusahaan) {
        this.error = 'Periode ini belum berisi perusahaan. Import data dulu sebelum menerbitkan.'
        return
      }
      this.publishingId = row.id
      this.error = ''
      try {
        const result = await setPeriodePublikasi(row.id, checked)
        const jumlah = result && result.jumlah_perusahaan != null
          ? result.jumlah_perusahaan
          : row.total_perusahaan
        this.notice = checked
          ? `Periode ${this.periodKey(row)} diterbitkan (${fmtNum(jumlah)} perusahaan tampil di publik).`
          : `Periode ${this.periodKey(row)} ditarik dari publik.`
        await this.loadAll()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal mengubah publikasi periode.'
      } finally {
        this.publishingId = null
      }
    },
    async openInfo(row) {
      if (!row) return
      this.infoRow = row
      this.infoOpen = true
      this.infoStats = {}
      this.infoStatsError = ''
      this.infoStatsLoading = true
      try {
        const data = await getPhijsDashboard({ tahun: row.tahun, bulan: row.bulan })
        const tk = (data && data.tenaga_kerja) || {}
        this.infoStats = { grand_total: tk.grand_total }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.infoStatsError = err.message || 'gagal memuat statistik'
      } finally {
        this.infoStatsLoading = false
      }
    },
    closeInfo() {
      this.infoOpen = false
      this.infoRow = null
      this.infoStats = {}
      this.infoStatsError = ''
    },
    goPerusahaan(row) {
      if (!row) return
      this.$router.push({ path: '/admin/phijs/perusahaan', query: { periode_id: row.id } })
    },
    openDelete(row) {
      if (!row) return
      this.infoOpen = false
      this.deleteRow = row
      this.deleteError = ''
      this.deleteOpen = true
    },
    closeDelete() {
      if (this.deleting) return
      this.deleteOpen = false
      this.deleteRow = null
      this.deleteError = ''
    },
    async confirmDelete() {
      if (!this.deleteRow) return
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteAdminPeriode(this.deleteRow.id)
        this.notice = `Periode ${this.periodKey(this.deleteRow)} beserta ${fmtNum(this.deleteRow.total_perusahaan)} perusahaan dihapus.`
        this.deleteOpen = false
        this.deleteRow = null
        this.infoRow = null
        if (this.page > 1 && this.pageRows.length === 1) this.page -= 1
        await this.loadAll()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.deleteError = err.message || 'Gagal menghapus periode.'
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
