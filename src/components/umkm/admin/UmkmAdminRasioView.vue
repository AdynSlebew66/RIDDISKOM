<template>
  <AdminLayout group="umkm" title="Admin Usaha Mikro">
    <main class="uma-page">
      <div class="uma-head">
        <div>
          <h1 class="uma-title">Rasio Kewirausahaan</h1>
          <p class="uma-sub">
            Data jumlah UMKM dan penduduk per tahun. Rasio dihitung server
            (UMKM ÷ penduduk × 100) dan tidak bisa diisi manual.
          </p>
        </div>
        <div class="uma-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Tahun
          </button>
        </div>
      </div>

      <div v-if="notice" class="ds-callout ds-callout--green ds-mb-16">
        <span>{{ notice }}</span>
        <button class="ds-modal-close ds-right" type="button" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadList">Coba lagi</button>
      </div>

      <div class="ds-callout ds-callout--amber ds-mb-16">
        <span>
          Satu tahun data berarti tren belum bisa digambar. Chip "Belum ada pembanding"
          muncul sampai ada minimal dua tahun.
        </span>
      </div>

      <section class="ds-card uma-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Data Rasio per Tahun</h2>
            <p class="ds-section-sub">{{ fmtNum(meta.total) }} tahun tercatat</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(rows.length) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data rasio...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table uma-rasio-table">
            <thead>
              <tr>
                <th>Tahun</th>
                <th class="uma-num">Jumlah UMKM</th>
                <th class="uma-num">Penduduk</th>
                <th class="uma-num">Rasio</th>
                <th>Status</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td class="uma-strong">{{ row.tahun }}</td>
                <td class="uma-num">{{ fmtNum(row.total_umkm) }}</td>
                <td class="uma-num">{{ fmtNum(row.jumlah_penduduk) }}</td>
                <td class="uma-num uma-strong">{{ fmtPct(row.rasio) }}</td>
                <td>
                  <span v-if="rasioRows.length > 1" class="ds-badge ds-badge--green">Ada pembanding</span>
                  <span v-else class="ds-badge ds-badge--amber">Belum ada pembanding</span>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info" @click="openInfo(row)">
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
                <td colspan="6" class="uma-empty">Belum ada data rasio kewirausahaan.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="uma-table-foot">
          <span>{{ fmtNum(meta.total) }} tahun · rasio dihitung otomatis oleh server</span>
          <div class="uma-foot-right">
            <span class="ds-badge ds-badge--outline">read-only: rasio</span>
          </div>
        </div>
      </section>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal" style="max-width: 560px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Data Rasio' : 'Edit Data Rasio' }}</h3>
            <p class="ds-modal-sub">
              Rasio dihitung ulang server dari UMKM dan jumlah penduduk.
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

          <div class="uma-form-grid uma-form-grid--2">
            <label class="ds-field">
              <span class="ds-label">Tahun *</span>
              <input v-model="form.tahun" class="ds-input" type="number" min="2000" max="2100" step="1" placeholder="mis. 2026" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Jumlah UMKM *</span>
              <input v-model="form.total_umkm" class="ds-input" type="number" min="0" step="1" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Jumlah penduduk *</span>
              <input v-model="form.jumlah_penduduk" class="ds-input" type="number" min="0" step="1" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Rasio (otomatis)</span>
              <input class="ds-input" type="text" :value="previewRasio" readonly />
            </label>
          </div>

          <p class="uma-hint">
            Pratinjau rasio hanya perkiraan di layar; angka final tetap dari server.
            Satu tahun hanya bisa dicatat satu kali.
          </p>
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
      <div class="ds-modal" style="max-width: 560px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="uma-info-title">Rasio {{ info.tahun }}</h3>
            <p class="uma-info-sub">Data penduduk dan UMKM yang menjadi basis hitung</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Basis hitung</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun</div>
                <div class="ds-detail-value">{{ info.tahun || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jumlah UMKM</div>
                <div class="ds-detail-value">{{ fmtNum(info.total_umkm) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jumlah penduduk</div>
                <div class="ds-detail-value">{{ fmtNum(info.jumlah_penduduk) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Rasio kewirausahaan</div>
                <div class="ds-detail-value">{{ fmtPct(info.rasio) }}</div>
              </div>
            </div>
          </div>

          <p class="ds-note">
            Rasio adalah field read-only dari server. Nilai tidak dijumlahkan dengan tahun lain;
            setiap tahun berdiri sendiri.
          </p>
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
            <h3 class="ds-modal-title">Hapus data rasio?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            Data tahun <strong>{{ deleteTarget?.tahun }}</strong> akan dihapus. Grafik rasio
            kehilangan satu tahun pembanding.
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
  getPendudukList,
  createPenduduk,
  updatePenduduk,
  deletePenduduk,
  fmtNum,
  fmtPct
} from '../umkmApi'

const EMPTY_FORM = () => ({
  tahun: '',
  total_umkm: '',
  jumlah_penduduk: ''
})

export default {
  name: 'UmkmAdminRasioView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      meta: { total: 0 },
      formOpen: false,
      formMode: 'create',
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      editingId: null,
      infoOpen: false,
      info: {},
      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    rasioRows() {
      return this.rows
    },
    previewRasio() {
      const umkm = Number(this.form.total_umkm)
      const penduduk = Number(this.form.jumlah_penduduk)
      if (!Number.isFinite(umkm) || !Number.isFinite(penduduk) || penduduk <= 0) return '—'
      return `${((umkm / penduduk) * 100).toFixed(2)}%`
    }
  },
  async created() {
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtPct,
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
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getPendudukList({ per_page: 100 })
        this.rows = [...page.data].sort((a, b) => Number(b.tahun) - Number(a.tahun))
        this.meta = { total: page.total }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data rasio.'
        this.rows = []
      } finally {
        this.loading = false
      }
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
        tahun: row.tahun ?? '',
        total_umkm: row.total_umkm ?? '',
        jumlah_penduduk: row.jumlah_penduduk ?? ''
      }
      this.formError = ''
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    validateForm() {
      const tahun = Number(this.form.tahun)
      if (!Number.isFinite(tahun) || tahun < 2000 || tahun > 2100) {
        return 'Tahun harus berupa angka antara 2000 dan 2100.'
      }
      if (Number(this.form.total_umkm) < 0 || this.form.total_umkm === '') {
        return 'Jumlah UMKM wajib diisi (0 atau lebih).'
      }
      if (Number(this.form.jumlah_penduduk) <= 0) {
        return 'Jumlah penduduk wajib lebih dari 0.'
      }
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
      const payload = {
        tahun: Number(this.form.tahun),
        total_umkm: Number(this.form.total_umkm),
        jumlah_penduduk: Number(this.form.jumlah_penduduk)
      }
      try {
        if (this.formMode === 'create') {
          await createPenduduk(payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Data rasio berhasil ditambahkan.')
        } else {
          await updatePenduduk(this.editingId, payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Data rasio berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan data rasio.'
        }
      } finally {
        this.saving = false
      }
    },
    openInfo(row) {
      this.info = row || {}
      this.infoOpen = true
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
        await deletePenduduk(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        this.setNotice('Data rasio berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus data rasio.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
