<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Data Tahun Anggaran</h1>
          <p class="blkad-sub">Kelola tahun anggaran dan publikasi ke situs publik.</p>
        </div>
        <div class="blkad-actions">
          <button class="blkad-btn blkad-btn--navy" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
          <button class="blkad-btn blkad-btn--green" @click="$router.push('/admin/blk/import')">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            Import Excel
          </button>
          <button class="blkad-btn blkad-btn--gold" :disabled="exporting" @click="exportExcel">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export Excel' }}
          </button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

      <div class="blkad-filters">
        <div class="blkad-input-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input v-model="filters.q" class="blkad-input" type="text" placeholder="Cari tahun atau catatan..." />
        </div>
        <select v-model="filters.status" class="blkad-select">
          <option value="">Semua status</option>
          <option value="lengkap">Lengkap</option>
          <option value="sebagian">Sebagian</option>
          <option value="kosong">Kosong</option>
        </select>
        <select v-model="filters.publikasi" class="blkad-select">
          <option value="">Semua publikasi</option>
          <option value="terbit">Terbit</option>
          <option value="draf">Draf</option>
        </select>
        <span class="blkad-count">{{ filteredRows.length }} dari {{ tahunList.length }} tahun</span>
      </div>

      <section class="blkad-card blkad-table-card">
        <div class="blkad-table-wrap">
          <table class="blkad-table">
            <thead>
              <tr>
                <th>Tahun</th>
                <th>Status Data</th>
                <th>Peserta</th>
                <th>Program</th>
                <th>Orang-JP</th>
                <th>Publikasi</th>
                <th>Diperbarui</th>
                <th class="blkad-text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8">
                  <div class="blkad-loading">
                    <div class="blkad-spinner"></div>
                    Memuat tahun anggaran...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!pagedRows.length">
                <td colspan="8" class="blkad-empty">Tidak ada tahun anggaran yang cocok dengan filter.</td>
              </tr>
              <tr v-else v-for="row in pagedRows" :key="row.id">
                <td class="blkad-name">{{ row.tahun }}</td>
                <td>
                  <span class="blkad-badge" :class="`blkad-badge--${statusDataMeta(row.status_data).tone}`">
                    {{ statusDataMeta(row.status_data).label }}
                  </span>
                </td>
                <td>{{ row.has_data ? fmtNum(row.total_peserta) : '-' }}</td>
                <td>{{ row.has_data ? fmtNum(row.total_program) : '-' }}</td>
                <td>{{ row.has_data ? fmtNum(row.total_jp) : '-' }}</td>
                <td>
                  <div class="blkad-pub">
                    <button
                      class="blkad-toggle"
                      :class="{ 'is-on': !!row.is_publik }"
                      :disabled="togglingId === row.id"
                      :title="row.is_publik ? 'Sembunyikan dari publik' : 'Terbitkan ke publik'"
                      @click="togglePublikasi(row)"
                    ></button>
                    <span>{{ row.is_publik ? 'Terbit' : 'Draf' }}</span>
                  </div>
                </td>
                <td class="blkad-nowrap">{{ relativeTime(row.diperbarui) }}</td>
                <td class="blkad-text-right">
                  <button class="blkad-link" @click="openEdit(row)">Kelola</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="blkad-footer">
          <span class="blkad-footer-text">
            Menampilkan {{ filteredRows.length ? (page - 1) * perPage + 1 : 0 }}–{{ Math.min(page * perPage, filteredRows.length) }}
            dari {{ filteredRows.length }} tahun anggaran
          </span>
          <div class="blkad-pagebtns">
            <button class="blkad-pagebtn" :disabled="page <= 1" @click="page -= 1">‹</button>
            <button
              v-for="n in pageCount"
              :key="n"
              class="blkad-pagebtn"
              :class="{ 'is-active': n === page }"
              @click="page = n"
            >
              {{ n }}
            </button>
            <button class="blkad-pagebtn" :disabled="page >= pageCount" @click="page += 1">›</button>
          </div>
        </div>
      </section>

      <!-- Modal tambah / kelola -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">{{ modal.mode === 'create' ? 'Tambah Tahun Anggaran' : `Kelola Tahun ${modal.tahun}` }}</h2>
              <p class="blkad-modal-sub">
                Tahun duplikat akan ditolak. Hapus ditolak bila tahun masih memiliki peserta.
              </p>
            </div>
            <button class="blkad-modal-close" @click="closeModal" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div class="blkad-modal-body">
            <div v-if="modal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ modal.error }}</div>

            <div class="blkad-form-grid">
              <div class="blkad-field">
                <label>Tahun</label>
                <input v-model="modal.tahun" class="blkad-input" type="number" min="2000" max="2100" placeholder="2027" />
                <span class="blkad-field-hint">Rentang 2000–2100.</span>
              </div>
              <div class="blkad-field" v-if="modal.mode === 'create'">
                <label>Publikasi</label>
                <label class="blkad-check" style="height: 40px;">
                  <input v-model="modal.is_publik" type="checkbox" />
                  Terbitkan ke situs publik
                </label>
              </div>
              <div class="blkad-field blkad-field--full">
                <label>Catatan</label>
                <textarea v-model="modal.catatan" class="blkad-textarea" placeholder="Contoh: 3 NIK tidak valid; penelusuran baru mencakup 18,5% peserta."></textarea>
                <span class="blkad-field-hint">Catatan ini tampil sebagai konteks kualitas data di dashboard.</span>
              </div>
            </div>
          </div>

          <div class="blkad-modal-foot blkad-modal-foot--between">
            <div class="blkad-split">
              <button
                v-if="modal.mode === 'edit'"
                class="blkad-btn blkad-btn--danger blkad-btn--sm"
                :disabled="saving"
                @click="askDelete"
              >
                Hapus tahun
              </button>
              <button
                v-if="modal.mode === 'edit'"
                class="blkad-btn blkad-btn--outline blkad-btn--sm"
                @click="openProgramYear"
              >
                Lihat program
              </button>
            </div>
            <div class="blkad-split">
              <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
              <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="save">
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Konfirmasi hapus -->
      <div v-if="deleteModal.open" class="blkad-modal-backdrop" @click.self="deleteModal.open = false">
        <div class="blkad-modal" style="max-width: 460px;">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">Hapus tahun {{ deleteModal.row && deleteModal.row.tahun }}?</h2>
              <p class="blkad-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
            </div>
          </div>
          <div class="blkad-modal-body">
            <div v-if="deleteModal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ deleteModal.error }}</div>
            <div v-else class="blkad-alert blkad-alert--warn" style="margin-top: 0;">
              Tahun yang masih memiliki peserta akan ditolak oleh server.
            </div>
          </div>
          <div class="blkad-modal-foot">
            <button class="blkad-btn blkad-btn--outline" @click="deleteModal.open = false">Batal</button>
            <button class="blkad-btn blkad-btn--danger" :disabled="deleting" @click="confirmDelete">
              {{ deleting ? 'Menghapus...' : 'Hapus' }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getTahunList,
  createTahun,
  updateTahun,
  deleteTahun,
  setTahunPublikasi,
  fmtNum,
  relativeTime,
  statusDataMeta,
  errorMessage
} from '../blkAdminApi'

const emptyModal = () => ({
  open: false,
  mode: 'create',
  id: null,
  tahun: '',
  is_publik: true,
  catatan: '',
  error: ''
})

export default {
  name: 'BlkAdminTahunView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      saving: false,
      deleting: false,
      exporting: false,
      errorMessage: '',
      successMessage: '',
      tahunList: [],
      togglingId: null,
      filters: { q: '', status: '', publikasi: '' },
      page: 1,
      perPage: 10,
      modal: emptyModal(),
      deleteModal: { open: false, row: null, error: '' }
    }
  },
  computed: {
    filteredRows() {
      const q = this.filters.q.trim().toLowerCase()
      return this.tahunList.filter((row) => {
        if (q) {
          const haystack = `${row.tahun} ${row.catatan || ''}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        if (this.filters.status && String(row.status_data || '').toLowerCase() !== this.filters.status) return false
        if (this.filters.publikasi === 'terbit' && !row.is_publik) return false
        if (this.filters.publikasi === 'draf' && row.is_publik) return false
        return true
      })
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.perPage))
    },
    pagedRows() {
      const start = (this.page - 1) * this.perPage
      return this.filteredRows.slice(start, start + this.perPage)
    }
  },
  watch: {
    'filters.q'() { this.page = 1 },
    'filters.status'() { this.page = 1 },
    'filters.publikasi'() { this.page = 1 }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    relativeTime,
    statusDataMeta,
    flash(message) {
      this.successMessage = message
      setTimeout(() => { this.successMessage = '' }, 4000)
    },
    async load() {
      this.loading = true
      this.errorMessage = ''
      try {
        this.tahunList = await getTahunList()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    handleError(err) {
      if (err && err.status === 401) {
        localStorage.removeItem('access_token')
        this.$router.replace('/login')
        return
      }
      const message = errorMessage(err)
      if (this.deleteModal.open) this.deleteModal.error = message
      else if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    async togglePublikasi(row) {
      this.togglingId = row.id
      const previous = row.is_publik
      row.is_publik = !previous
      try {
        await setTahunPublikasi(row.id, row.is_publik)
        this.flash(`Tahun ${row.tahun} ${row.is_publik ? 'diterbitkan' : 'disimpan sebagai draft'}.`)
      } catch (err) {
        row.is_publik = previous
        this.errorMessage = errorMessage(err)
      } finally {
        this.togglingId = null
      }
    },
    openCreate() {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'create'
      this.modal.tahun = new Date().getFullYear() + 1
    },
    openEdit(row) {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'edit'
      this.modal.id = row.id
      this.modal.tahun = row.tahun
      this.modal.is_publik = !!row.is_publik
      this.modal.catatan = row.catatan || ''
    },
    closeModal() {
      this.modal = emptyModal()
    },
    async save() {
      const tahun = Number(this.modal.tahun)
      if (!tahun || tahun < 2000 || tahun > 2100) {
        this.modal.error = 'Tahun wajib diisi dengan angka 2000–2100.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        if (this.modal.mode === 'create') {
          await createTahun({
            tahun,
            is_publik: !!this.modal.is_publik,
            catatan: this.modal.catatan.trim() || null
          })
          this.flash(`Tahun ${tahun} berhasil ditambahkan.`)
        } else {
          await updateTahun(this.modal.id, {
            tahun,
            catatan: this.modal.catatan.trim() || null
          })
          this.flash(`Tahun ${tahun} berhasil diperbarui.`)
        }
        this.closeModal()
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    askDelete() {
      this.deleteModal = { open: true, row: { ...this.modal }, error: '' }
    },
    async confirmDelete() {
      const id = this.deleteModal.row && this.deleteModal.row.id
      if (!id) return
      this.deleting = true
      this.deleteModal.error = ''
      try {
        await deleteTahun(id)
        this.flash(`Tahun ${this.deleteModal.row.tahun} berhasil dihapus.`)
        this.deleteModal = { open: false, row: null, error: '' }
        this.closeModal()
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.deleting = false
      }
    },
    openProgramYear() {
      const tahun = this.modal.tahun
      this.closeModal()
      this.$router.push({ path: '/admin/blk/program', query: { tahun: String(tahun) } })
    },
    async exportExcel() {
      if (this.exporting) return
      this.exporting = true
      this.errorMessage = ''
      try {
        const rows = this.filteredRows.map((row) => ({
          Tahun: row.tahun,
          'Status Data': statusDataMeta(row.status_data).label,
          Peserta: row.has_data ? Number(row.total_peserta) : '-',
          Program: row.has_data ? Number(row.total_program) : '-',
          'Orang-JP': row.has_data ? Number(row.total_jp) : '-',
          Publikasi: row.is_publik ? 'Terbit' : 'Draf',
          Catatan: row.catatan || '-'
        }))
        if (!rows.length) throw new Error('Tidak ada data untuk diekspor.')
        const XLSX = await import('xlsx')
        const sheet = XLSX.utils.json_to_sheet(rows)
        sheet['!cols'] = [{ wch: 8 }, { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 60 }]
        const book = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(book, sheet, 'Tahun Anggaran')
        XLSX.writeFile(book, `Rekap_Tahun_Anggaran_BLK_${new Date().toISOString().slice(0, 10)}.xlsx`)
        this.flash('File Excel berhasil diunduh.')
      } catch (err) {
        this.errorMessage = errorMessage(err)
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
