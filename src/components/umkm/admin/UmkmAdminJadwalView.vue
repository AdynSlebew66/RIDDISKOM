<template>
  <AdminLayout group="umkm" title="Admin Usaha Mikro">
    <main class="uma-page">
      <div class="uma-head">
        <div>
          <h1 class="uma-title">Jadwal Kegiatan</h1>
          <p class="uma-sub">
            Jadwal pelatihan dan workshop yang tampil di halaman publik
            <code>/umkm/jadwal</code>.
          </p>
        </div>
        <div class="uma-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Jadwal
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

      <section class="ds-card uma-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Jadwal</h2>
            <p class="ds-section-sub">{{ fmtNum(meta.total) }} kegiatan terjadwal</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(rows.length) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat jadwal...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table uma-jadwal-table">
            <thead>
              <tr>
                <th>Kegiatan</th>
                <th>Tanggal</th>
                <th>Jam</th>
                <th class="uma-num">Peserta</th>
                <th>Pendaftaran</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="uma-name">{{ row.nama_kegiatan || '—' }}</div>
                  <div class="uma-name-sub">{{ keteranganText(row.keterangan) }}</div>
                </td>
                <td class="uma-muted">
                  {{ fmtDateLong(row.tanggal) }}
                  <span class="uma-cell-sub">Jam {{ jamText(row.jam, 'menyusul') }}</span>
                </td>
                <td class="uma-muted">{{ jamText(row.jam, 'menyusul') }}</td>
                <td class="uma-num">{{ pesertaText(row.jumlah_peserta) }}</td>
                <td>
                  <span v-if="row.link_pendaftaran" class="ds-badge ds-badge--green">Dibuka</span>
                  <span v-else class="ds-badge ds-badge--gray">Belum</span>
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
                <td colspan="6" class="uma-empty">Belum ada jadwal kegiatan.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="uma-table-foot">
          <span>Jam kosong disimpan server sebagai 00:00 dan tampil "Jam menyusul" di publik.</span>
          <div class="uma-foot-right">
            <span class="ds-badge ds-badge--outline">{{ fmtNum(meta.total) }} kegiatan</span>
          </div>
        </div>
      </section>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal" style="max-width: 640px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Jadwal' : 'Edit Jadwal' }}</h3>
            <p class="ds-modal-sub">Bulan mengikuti tanggal kegiatan.</p>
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
            <label class="ds-field uma-field-wide">
              <span class="ds-label">Nama kegiatan *</span>
              <input v-model="form.nama_kegiatan" class="ds-input" type="text" placeholder="mis. Digital Entrepreneur Academy" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Tanggal *</span>
              <input v-model="form.tanggal" class="ds-input" type="date" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Jam</span>
              <input v-model="form.jam" class="ds-input" type="time" />
              <span class="uma-hint">Kosongkan bila belum ditentukan.</span>
            </label>
            <label class="ds-field">
              <span class="ds-label">Jumlah peserta</span>
              <input v-model="form.jumlah_peserta" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              <span class="uma-hint">0 ditampilkan sebagai "peserta menyusul".</span>
            </label>
            <label class="ds-field">
              <span class="ds-label">Link pendaftaran</span>
              <input v-model="form.link_pendaftaran" class="ds-input" type="url" placeholder="https://..." />
            </label>
            <label class="ds-field uma-field-wide">
              <span class="ds-label">Keterangan</span>
              <textarea v-model="form.keterangan" class="ds-textarea" rows="2" placeholder="Catatan tambahan (opsional)"></textarea>
            </label>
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
      <div class="ds-modal" style="max-width: 560px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="uma-info-title">{{ info.nama_kegiatan || 'Jadwal kegiatan' }}</h3>
            <p class="uma-info-sub">{{ fmtDateLong(info.tanggal) }} · {{ jamText(info.jam) }}</p>
            <div class="uma-info-badges">
              <span class="ds-badge" :class="info.link_pendaftaran ? 'ds-badge--green' : 'ds-badge--gray'">
                {{ info.link_pendaftaran ? 'Pendaftaran dibuka' : 'Pendaftaran belum dibuka' }}
              </span>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Detail kegiatan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal</div>
                <div class="ds-detail-value">{{ fmtDateLong(info.tanggal) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Bulan</div>
                <div class="ds-detail-value">{{ info.bulan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jam</div>
                <div class="ds-detail-value">{{ jamText(info.jam) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jumlah peserta</div>
                <div class="ds-detail-value">{{ pesertaText(info.jumlah_peserta) }}</div>
              </div>
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Link pendaftaran</div>
                <div class="ds-detail-value uma-link-cell">{{ info.link_pendaftaran || '—' }}</div>
              </div>
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Keterangan</div>
                <div class="ds-detail-value">{{ keteranganText(info.keterangan) }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(info)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(info)">Edit jadwal</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus jadwal?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama_kegiatan || 'Kegiatan ini' }}</strong> akan dihapus dari
            jadwal publik.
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
  getJadwalAdmin,
  createJadwal,
  updateJadwal,
  deleteJadwal,
  fmtNum,
  fmtDateLong,
  jamText
} from '../umkmApi'

const EMPTY_FORM = () => ({
  nama_kegiatan: '',
  tanggal: '',
  jam: '',
  jumlah_peserta: '',
  link_pendaftaran: '',
  keterangan: ''
})

export default {
  name: 'UmkmAdminJadwalView',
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
  async created() {
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtDateLong,
    jamText,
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
    pesertaText(value) {
      const num = Number(value)
      if (!Number.isFinite(num) || num <= 0) return 'menyusul'
      return fmtNum(num)
    },
    keteranganText(value) {
      const text = String(value === null || value === undefined ? '' : value).trim()
      if (!text || text === '-') return 'Belum ada keterangan'
      return text
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getJadwalAdmin({ per_page: 100 })
        this.rows = page.data
        this.meta = { total: page.total }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat jadwal.'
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
      const jam = String(row.jam || '')
      this.form = {
        nama_kegiatan: row.nama_kegiatan || '',
        tanggal: String(row.tanggal || '').slice(0, 10),
        jam: jam.startsWith('00:00') ? '' : jam.slice(0, 5),
        jumlah_peserta:
          row.jumlah_peserta === null || row.jumlah_peserta === undefined || row.jumlah_peserta === '-'
            ? ''
            : Number(row.jumlah_peserta) || '',
        link_pendaftaran: row.link_pendaftaran || '',
        keterangan: String(row.keterangan || '') === '-' ? '' : row.keterangan || ''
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
      if (!this.form.nama_kegiatan.trim()) return 'Nama kegiatan wajib diisi.'
      if (!this.form.tanggal) return 'Tanggal kegiatan wajib diisi.'
      if (this.form.jumlah_peserta !== '' && Number(this.form.jumlah_peserta) < 0) {
        return 'Jumlah peserta tidak boleh negatif.'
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
        nama_kegiatan: this.form.nama_kegiatan.trim(),
        tanggal: this.form.tanggal,
        jam: this.form.jam || '',
        jumlah_peserta: this.form.jumlah_peserta === '' ? 0 : Number(this.form.jumlah_peserta),
        link_pendaftaran: this.form.link_pendaftaran.trim(),
        keterangan: this.form.keterangan.trim()
      }
      try {
        if (this.formMode === 'create') {
          await createJadwal(payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Jadwal berhasil ditambahkan.')
        } else {
          await updateJadwal(this.editingId, payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Jadwal berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan jadwal.'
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
        await deleteJadwal(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        this.setNotice('Jadwal berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus jadwal.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
