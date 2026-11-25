<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Data Program</h1>
          <p class="blkad-sub">Termasuk program draf dan anomali. Sumber: GET /admin/blk/program.</p>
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
          <button class="blkad-btn blkad-btn--gold" :disabled="exporting" @click="exportRekap">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export Rekap' }}
          </button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

      <div class="blkad-filters">
        <div class="blkad-input-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input v-model="filters.q" class="blkad-input" type="text" placeholder="Cari nama program..." />
        </div>
        <select v-model="filters.tahun" class="blkad-select">
          <option value="">Semua tahun</option>
          <option v-for="row in tahunList" :key="row.id || row.tahun" :value="String(row.tahun)">
            {{ row.tahun }}{{ row.has_data ? '' : ' (kosong)' }}
          </option>
        </select>
        <select v-model="filters.kejuruan_id" class="blkad-select">
          <option value="">Semua kejuruan</option>
          <option v-for="row in kejuruanList" :key="row.id" :value="String(row.id)">
            {{ row.nama }}
          </option>
        </select>
        <select v-model="filters.status" class="blkad-select">
          <option value="">Semua status</option>
          <option value="terbit">Terbit</option>
          <option value="draf">Draf</option>
          <option value="anomali">Anomali</option>
        </select>
        <select v-model="filters.sumber" class="blkad-select">
          <option value="">Semua sumber</option>
          <option value="import">Import</option>
          <option value="manual">Manual</option>
        </select>
      </div>

      <section class="blkad-card blkad-table-card">
        <div class="blkad-card-head">
          <h2 class="blkad-card-title">Daftar Program</h2>
          <span class="blkad-card-note">2 penanda berbeda: Draf (belum terbit) dan Anomali (perlu perbaikan)</span>
        </div>
        <div class="blkad-table-wrap">
          <table class="blkad-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Tahun</th>
                <th>Durasi</th>
                <th>Tanggal</th>
                <th class="blkad-text-center">Peserta</th>
                <th>Status</th>
                <th>Sumber</th>
                <th class="blkad-text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8">
                  <div class="blkad-loading">
                    <div class="blkad-spinner"></div>
                    Memuat daftar program...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!pagedRows.length">
                <td colspan="8" class="blkad-empty">Tidak ada program yang cocok dengan filter.</td>
              </tr>
              <tr v-else v-for="row in pagedRows" :key="row.id">
                <td>
                  <div class="blkad-name">{{ row.nama_program || 'Program tanpa judul' }}</div>
                  <div class="blkad-muted">
                    {{ programKejuruanName(row) }}<template v-if="row.batch"> · {{ row.batch }}</template>
                  </div>
                </td>
                <td class="blkad-name">{{ programTahun(row) || '-' }}</td>
                <td class="blkad-nowrap">{{ row.durasi_jp ? `${fmtNum(row.durasi_jp)} JP` : '-' }}</td>
                <td class="blkad-nowrap">{{ fmtPeriode(row.tanggal_mulai, row.tanggal_selesai) }}</td>
                <td class="blkad-text-center">{{ fmtNum(row.jumlah_peserta) }}</td>
                <td>
                  <span class="blkad-badge" :class="`blkad-badge--${programStatusTone(row).tone}`">
                    {{ programStatusTone(row).label }}
                  </span>
                </td>
                <td>
                  <span class="blkad-badge" :class="row.asal_data === 'manual' ? 'blkad-badge--amber' : 'blkad-badge--navy'">
                    {{ row.asal_data || '-' }}
                  </span>
                </td>
                <td class="blkad-text-right blkad-nowrap">
                  <button class="blkad-link" @click="openDetail(row)">
                    {{ row.is_anomali ? 'Perbaiki' : 'Kelola' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="blkad-footer">
          <span class="blkad-footer-text">
            Menampilkan {{ filteredRows.length ? (page - 1) * perPage + 1 : 0 }}–{{ Math.min(page * perPage, filteredRows.length) }}
            dari {{ filteredRows.length }} program
          </span>
          <div class="blkad-split">
            <select v-model.number="perPage" class="blkad-select" style="height: 32px; min-width: 92px; font-size: 11px;" @change="page = 1">
              <option :value="10">10 / hal</option>
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
            </select>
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
        </div>
      </section>

      <!-- Modal tambah program -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal blkad-modal--wide">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">Tambah Program</h2>
              <p class="blkad-modal-sub">Program baru ditandai sebagai data manual dan tidak akan ditimpa import.</p>
            </div>
            <button class="blkad-modal-close" @click="closeModal" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div class="blkad-modal-body">
            <div v-if="modal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ modal.error }}</div>

            <div class="blkad-form-grid">
              <div class="blkad-field blkad-field--full">
                <label>Nama program *</label>
                <input v-model="modal.form.nama_program" class="blkad-input" type="text" placeholder="Contoh: Processing Dasar" />
              </div>
              <div class="blkad-field">
                <label>Tahun anggaran *</label>
                <select v-model="modal.form.tahun_anggaran_id" class="blkad-select">
                  <option value="">Pilih tahun</option>
                  <option v-for="row in tahunList" :key="row.id" :value="row.id">
                    {{ row.tahun }}{{ row.is_publik ? ' · terbit' : ' · draf' }}
                  </option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Kejuruan</label>
                <select v-model="modal.form.kejuruan_id" class="blkad-select">
                  <option value="">Tanpa kejuruan</option>
                  <option v-for="row in kejuruanList" :key="row.id" :value="row.id">{{ row.nama }}</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Batch</label>
                <input v-model="modal.form.batch" class="blkad-input" type="text" placeholder="Batch 1" />
              </div>
              <div class="blkad-field">
                <label>Metode</label>
                <select v-model="modal.form.metode" class="blkad-select">
                  <option value="Offline">Offline</option>
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Jenis pelatihan</label>
                <select v-model="modal.form.jenis_pelatihan" class="blkad-select">
                  <option value="Non Boarding">Non Boarding</option>
                  <option value="Boarding">Boarding</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Durasi (JP)</label>
                <input v-model="modal.form.durasi_jp" class="blkad-input" type="number" min="0" placeholder="180" />
              </div>
              <div class="blkad-field">
                <label>Tanggal mulai</label>
                <input v-model="modal.form.tanggal_mulai" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field">
                <label>Tanggal selesai</label>
                <input v-model="modal.form.tanggal_selesai" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field">
                <label>Sumber anggaran</label>
                <select v-model="modal.form.sumber_anggaran" class="blkad-select">
                  <option value="APBN">APBN</option>
                  <option value="APBD">APBD</option>
                  <option value="">Lainnya</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Nama lembaga</label>
                <input v-model="modal.form.nama_lembaga" class="blkad-input" type="text" placeholder="BLK Kota Banjarmasin" />
              </div>
              <div class="blkad-field blkad-field--full">
                <label>Catatan</label>
                <textarea v-model="modal.form.catatan" class="blkad-textarea" placeholder="Catatan kualitas data program (opsional)."></textarea>
              </div>
              <div class="blkad-field blkad-field--full">
                <label class="blkad-check">
                  <input v-model="modal.form.is_publik" type="checkbox" />
                  Terbitkan program ini ke situs publik
                </label>
              </div>
            </div>
          </div>

          <div class="blkad-modal-foot">
            <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
            <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="save">
              {{ saving ? 'Menyimpan...' : 'Simpan program' }}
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
  getAllPrograms,
  getTahunList,
  getKejuruanList,
  createProgram,
  exportProgramRekap,
  fmtNum,
  fmtPeriode,
  programTahun,
  programKejuruanName,
  errorMessage,
  downloadBlobFile,
  safeFilePart
} from '../blkAdminApi'

const emptyModal = () => ({
  open: false,
  error: '',
  form: {
    nama_program: '',
    tahun_anggaran_id: '',
    kejuruan_id: '',
    batch: '',
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    catatan: '',
    is_publik: true
  }
})

export default {
  name: 'BlkAdminProgramView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      saving: false,
      exporting: false,
      errorMessage: '',
      successMessage: '',
      programs: [],
      tahunList: [],
      kejuruanList: [],
      filters: { q: '', tahun: '', kejuruan_id: '', status: '', sumber: '' },
      page: 1,
      perPage: 10,
      modal: emptyModal()
    }
  },
  computed: {
    filteredRows() {
      const q = this.filters.q.trim().toLowerCase()
      return this.programs.filter((row) => {
        if (q) {
          const haystack = `${row.nama_program || ''} ${programKejuruanName(row)} ${row.batch || ''}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        if (this.filters.tahun && String(programTahun(row)) !== String(this.filters.tahun)) return false
        if (this.filters.kejuruan_id && String(row.kejuruan_id) !== String(this.filters.kejuruan_id)) return false
        if (this.filters.status === 'anomali' && !row.is_anomali) return false
        if (this.filters.status === 'draf' && (row.is_publik || row.is_anomali)) return false
        if (this.filters.status === 'terbit' && (!row.is_publik || row.is_anomali)) return false
        if (this.filters.sumber && String(row.asal_data || '') !== this.filters.sumber) return false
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
    filters: {
      deep: true,
      handler() { this.page = 1 }
    }
  },
  async created() {
    const query = this.$route.query || {}
    if (query.tahun) this.filters.tahun = String(query.tahun)
    if (query.kejuruan_id) this.filters.kejuruan_id = String(query.kejuruan_id)
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPeriode,
    programTahun,
    programKejuruanName,
    programStatusTone(row) {
      if (row.is_anomali) return { label: 'Anomali', tone: 'red' }
      if (!row.is_publik) return { label: 'Draf', tone: 'gray' }
      return { label: 'Terbit', tone: 'green' }
    },
    flash(message) {
      this.successMessage = message
      setTimeout(() => { this.successMessage = '' }, 4000)
    },
    handleError(err) {
      if (err && err.status === 401) {
        localStorage.removeItem('access_token')
        this.$router.replace('/login')
        return
      }
      const message = errorMessage(err)
      if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    async load() {
      this.loading = true
      this.errorMessage = ''
      try {
        const [programs, tahunList, kejuruanList] = await Promise.all([
          getAllPrograms(),
          getTahunList(),
          getKejuruanList()
        ])
        this.programs = programs
        this.tahunList = tahunList
        this.kejuruanList = kejuruanList
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    openCreate() {
      this.modal = emptyModal()
      this.modal.open = true
      const latest = this.tahunList.find((row) => row.has_data) || this.tahunList[0]
      if (latest) this.modal.form.tahun_anggaran_id = latest.id
      if (this.filters.kejuruan_id) this.modal.form.kejuruan_id = Number(this.filters.kejuruan_id)
    },
    closeModal() {
      this.modal = emptyModal()
    },
    async save() {
      if (!this.modal.form.nama_program.trim()) {
        this.modal.error = 'Nama program wajib diisi.'
        return
      }
      if (!this.modal.form.tahun_anggaran_id) {
        this.modal.error = 'Tahun anggaran wajib dipilih.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        await createProgram({
          nama_program: this.modal.form.nama_program.trim(),
          tahun_anggaran_id: Number(this.modal.form.tahun_anggaran_id),
          kejuruan_id: this.modal.form.kejuruan_id ? Number(this.modal.form.kejuruan_id) : null,
          batch: this.modal.form.batch.trim() || null,
          metode: this.modal.form.metode || null,
          jenis_pelatihan: this.modal.form.jenis_pelatihan || null,
          durasi_jp: this.modal.form.durasi_jp === '' ? null : Number(this.modal.form.durasi_jp),
          tanggal_mulai: this.modal.form.tanggal_mulai || null,
          tanggal_selesai: this.modal.form.tanggal_selesai || null,
          sumber_anggaran: this.modal.form.sumber_anggaran || null,
          nama_lembaga: this.modal.form.nama_lembaga.trim() || null,
          catatan: this.modal.form.catatan.trim() || null,
          is_publik: !!this.modal.form.is_publik
        })
        this.closeModal()
        this.flash('Program baru berhasil ditambahkan.')
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    openDetail(row) {
      this.$router.push(`/admin/blk/program/${row.id}`)
    },
    async exportRekap() {
      if (this.exporting) return
      this.exporting = true
      this.errorMessage = ''
      const query = {}
      if (this.filters.tahun) query.tahun = this.filters.tahun
      if (this.filters.kejuruan_id) query.kejuruan_id = this.filters.kejuruan_id
      if (this.filters.q.trim()) query.q = this.filters.q.trim()
      try {
        const result = await exportProgramRekap(query)
        const parts = ['Rekap_Program_BLK']
        if (this.filters.tahun) parts.push(this.filters.tahun)
        if (this.filters.kejuruan_id) {
          const kj = this.kejuruanList.find((row) => String(row.id) === String(this.filters.kejuruan_id))
          parts.push(safeFilePart(kj && kj.nama) || `Kejuruan_${this.filters.kejuruan_id}`)
        }
        parts.push(new Date().toISOString().slice(0, 10))
        const filename = Object.keys(query).length ? `${parts.join('_')}.xlsx` : (result.filename || `${parts.join('_')}.xlsx`)
        downloadBlobFile(result.blob, filename)
        this.flash('File Excel rekap program berhasil diunduh.')
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        // Fallback: susun rekap dari data yang sedang ditampilkan.
        try {
          const rows = this.filteredRows.map((row) => ({
            Program: row.nama_program || '-',
            Kejuruan: programKejuruanName(row),
            Tahun: programTahun(row) || '-',
            Batch: row.batch || '-',
            'Durasi JP': row.durasi_jp ?? '-',
            'Tanggal Mulai': row.tanggal_mulai ? String(row.tanggal_mulai).slice(0, 10) : '-',
            'Tanggal Selesai': row.tanggal_selesai ? String(row.tanggal_selesai).slice(0, 10) : '-',
            Peserta: row.jumlah_peserta ?? 0,
            Status: this.programStatusTone(row).label,
            Sumber: row.asal_data || '-',
            'Sumber Anggaran': row.sumber_anggaran || '-',
            Lembaga: row.nama_lembaga || '-'
          }))
          if (!rows.length) throw new Error('Tidak ada data untuk diekspor.')
          const XLSX = await import('xlsx')
          const sheet = XLSX.utils.json_to_sheet(rows)
          sheet['!cols'] = [{ wch: 38 }, { wch: 30 }, { wch: 8 }, { wch: 12 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 9 }, { wch: 11 }, { wch: 10 }, { wch: 16 }, { wch: 28 }]
          const book = XLSX.utils.book_new()
          XLSX.utils.book_append_sheet(book, sheet, 'Program BLK')
          XLSX.writeFile(book, `Rekap_Program_BLK_${new Date().toISOString().slice(0, 10)}.xlsx`)
          this.flash('Rekap program dibuat dari data yang tampil.')
        } catch (fallbackErr) {
          this.errorMessage = errorMessage(fallbackErr)
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
