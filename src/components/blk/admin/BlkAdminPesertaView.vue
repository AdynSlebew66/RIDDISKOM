<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Data Peserta</h1>
          <p class="blkad-sub">
            Daftar lintas program. Tidak memuat no HP, email, alamat, atau rekening —
            buka detail program untuk data sensitif.
          </p>
        </div>
        <div class="blkad-actions">
          <button class="blkad-btn blkad-btn--navy" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Peserta
          </button>
          <button class="blkad-btn blkad-btn--danger" :disabled="exporting" @click="exportPii">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export Peserta (PII)' }}
          </button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

      <div class="blkad-filters">
        <div class="blkad-input-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input v-model="filters.q" class="blkad-input" type="text" placeholder="Cari nama atau kab/kota..." @input="onSearch" />
        </div>
        <select v-model="filters.tahun" class="blkad-select" @change="onFilterChange">
          <option value="">Semua tahun</option>
          <option v-for="row in tahunList" :key="row.id || row.tahun" :value="String(row.tahun)">
            {{ row.tahun }}{{ row.has_data ? '' : ' (kosong)' }}
          </option>
        </select>
        <select v-model="filters.program_id" class="blkad-select" @change="onFilterChange">
          <option value="">Semua program</option>
          <option v-for="row in programOptions" :key="row.id" :value="String(row.id)">
            {{ row.nama_program }}
          </option>
        </select>
        <select v-model="filters.nik_valid" class="blkad-select" @change="onFilterChange">
          <option value="">Semua NIK</option>
          <option value="1">NIK valid</option>
          <option value="0">NIK tidak valid</option>
        </select>
      </div>

      <section class="blkad-card blkad-table-card">
        <div class="blkad-card-head">
          <h2 class="blkad-card-title">Peserta {{ filters.tahun || 'Semua Tahun' }}</h2>
          <label class="blkad-checkline">
            <input v-model="showNik" type="checkbox" />
            Tampilkan NIK penuh
          </label>
        </div>
        <div class="blkad-table-wrap">
          <table class="blkad-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>NIK</th>
                <th>JK</th>
                <th>Pendidikan</th>
                <th>Kab/Kota</th>
                <th>Tahun</th>
                <th>Program</th>
                <th>Sumber</th>
                <th class="blkad-text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="9">
                  <div class="blkad-loading">
                    <div class="blkad-spinner"></div>
                    Memuat data peserta...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!rows.length">
                <td colspan="9" class="blkad-empty">Tidak ada peserta yang cocok dengan filter.</td>
              </tr>
              <tr v-else v-for="row in rows" :key="row.id">
                <td>
                  <div class="blkad-name">{{ row.nama || '-' }}</div>
                </td>
                <td>
                  <div class="blkad-mono">{{ showNik ? (row.nik || '-') : maskNik(row.nik) }}</div>
                  <div class="blkad-muted">{{ row.nik_valid ? 'NIK valid' : 'NIK tidak valid' }}</div>
                </td>
                <td>{{ row.jenis_kelamin || '-' }}</td>
                <td>{{ row.pendidikan || '-' }}</td>
                <td>{{ row.kab_kota || '-' }}</td>
                <td class="blkad-name">{{ row.tahun || '-' }}</td>
                <td>{{ row.program || '-' }}</td>
                <td>
                  <span class="blkad-badge" :class="row.asal_data === 'manual' ? 'blkad-badge--amber' : 'blkad-badge--navy'">
                    {{ row.asal_data || '-' }}
                  </span>
                </td>
                <td class="blkad-text-right blkad-nowrap">
                  <button class="blkad-link" @click="openParticipant(row)">Buka</button>
                  <span class="blkad-link-sep">·</span>
                  <button class="blkad-link" @click="openEdit(row)">Edit</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="blkad-footer">
          <span class="blkad-footer-text">
            Menampilkan {{ page.from || 0 }}–{{ page.to || 0 }} dari {{ fmtNum(page.total) }} peserta
          </span>
          <div class="blkad-split">
            <select v-model.number="perPage" class="blkad-select" style="height: 32px; min-width: 92px; font-size: 11px;" @change="onPerPageChange">
              <option :value="10">10 / hal</option>
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
            </select>
            <div class="blkad-pagebtns">
              <button class="blkad-pagebtn" :disabled="page.current_page <= 1" @click="goToPage(page.current_page - 1)">‹</button>
              <button
                v-for="n in pageNumbers"
                :key="n"
                class="blkad-pagebtn"
                :class="{ 'is-active': n === page.current_page }"
                @click="goToPage(n)"
              >
                {{ n }}
              </button>
              <button class="blkad-pagebtn" :disabled="page.current_page >= page.last_page" @click="goToPage(page.current_page + 1)">›</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Modal tambah/edit peserta -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal blkad-modal--wide">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">{{ modal.mode === 'create' ? 'Tambah Peserta' : 'Edit Peserta' }}</h2>
              <p class="blkad-modal-sub">
                Peserta manual ditandai <strong>asal_data = manual</strong> dan tidak ditimpa import.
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
                <label>Nama *</label>
                <input v-model="modal.form.nama" class="blkad-input" type="text" placeholder="Nama lengkap peserta" />
              </div>
              <div class="blkad-field">
                <label>Program *</label>
                <select v-model="modal.form.program_id" class="blkad-select">
                  <option value="">Pilih program</option>
                  <option v-for="row in allProgramOptions" :key="row.id" :value="row.id">
                    {{ row.tahun }} · {{ row.nama_program }}
                  </option>
                </select>
              </div>
              <div class="blkad-field">
                <label>NIK</label>
                <input v-model="modal.form.nik" class="blkad-input" type="text" inputmode="numeric" maxlength="20" placeholder="16 digit" />
                <span class="blkad-field-hint">Kosongkan bila belum ada. Validitas dihitung server.</span>
              </div>
              <div class="blkad-field">
                <label>Jenis kelamin</label>
                <select v-model="modal.form.jenis_kelamin" class="blkad-select">
                  <option value="L">Laki-laki (L)</option>
                  <option value="P">Perempuan (P)</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Tempat lahir</label>
                <input v-model="modal.form.tempat_lahir" class="blkad-input" type="text" placeholder="Banjarmasin" />
              </div>
              <div class="blkad-field">
                <label>Tanggal lahir</label>
                <input v-model="modal.form.tanggal_lahir" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field">
                <label>Pendidikan</label>
                <input v-model="modal.form.pendidikan" class="blkad-input" type="text" placeholder="SMA / SMK / D3 / S1" />
              </div>
              <div class="blkad-field">
                <label>Kab/Kota</label>
                <input v-model="modal.form.kab_kota" class="blkad-input" type="text" placeholder="Kota Banjarmasin" />
              </div>
              <div class="blkad-field">
                <label>Provinsi</label>
                <input v-model="modal.form.provinsi" class="blkad-input" type="text" placeholder="Kalimantan Selatan" />
              </div>
              <div class="blkad-field">
                <label>No HP</label>
                <input v-model="modal.form.no_hp" class="blkad-input" type="text" placeholder="08xxxxxxxxxx" />
              </div>
              <div class="blkad-field">
                <label>Email</label>
                <input v-model="modal.form.email" class="blkad-input" type="email" placeholder="nama@email.com" />
              </div>
              <div class="blkad-field">
                <label>Status kelulusan</label>
                <select v-model="modal.form.status_kelulusan" class="blkad-select">
                  <option value="">Belum ditentukan</option>
                  <option value="lulus">Lulus</option>
                  <option value="tidak_lulus">Tidak lulus</option>
                </select>
              </div>
              <div class="blkad-field blkad-field--full">
                <label>Alamat</label>
                <textarea v-model="modal.form.alamat" class="blkad-textarea" placeholder="Alamat lengkap (opsional)."></textarea>
              </div>
              <div class="blkad-field">
                <label class="blkad-check">
                  <input v-model="modal.form.disabilitas" type="checkbox" />
                  Penyandang disabilitas
                </label>
              </div>
              <div class="blkad-field">
                <label class="blkad-check">
                  <input v-model="modal.form.is_publik" type="checkbox" />
                  Tampilkan di publik
                </label>
              </div>
            </div>
          </div>

          <div class="blkad-modal-foot blkad-modal-foot--between">
            <button
              v-if="modal.mode === 'edit'"
              class="blkad-btn blkad-btn--danger blkad-btn--sm"
              @click="askDelete"
            >
              Hapus peserta
            </button>
            <span v-else></span>
            <div class="blkad-split">
              <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
              <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="save">
                {{ saving ? 'Menyimpan...' : 'Simpan peserta' }}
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
              <h2 class="blkad-modal-title">Hapus peserta {{ deleteModal.row && deleteModal.row.nama }}?</h2>
              <p class="blkad-modal-sub">Data penelusuran peserta juga akan ikut terhapus.</p>
            </div>
          </div>
          <div class="blkad-modal-body">
            <div v-if="deleteModal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ deleteModal.error }}</div>
            <div v-else class="blkad-alert blkad-alert--warn" style="margin-top: 0;">Tindakan ini tidak bisa dibatalkan.</div>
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
  getPesertaPage,
  getAllPrograms,
  getProgram,
  getTahunList,
  createPeserta,
  updatePeserta,
  deletePeserta,
  exportPeserta,
  fmtNum,
  maskNik,
  programTahun,
  errorMessage,
  downloadBlobFile,
  safeFilePart
} from '../blkAdminApi'

const emptyForm = () => ({
  nama: '',
  program_id: '',
  nik: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  pendidikan: '',
  kab_kota: 'Kota Banjarmasin',
  provinsi: 'Kalimantan Selatan',
  no_hp: '',
  email: '',
  alamat: '',
  status_kelulusan: '',
  disabilitas: false,
  is_publik: true
})

const emptyModal = () => ({ open: false, mode: 'create', id: null, error: '', form: emptyForm() })

export default {
  name: 'BlkAdminPesertaView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      saving: false,
      deleting: false,
      exporting: false,
      errorMessage: '',
      successMessage: '',
      rows: [],
      tahunList: [],
      programs: [],
      showNik: false,
      filters: { q: '', tahun: '', program_id: '', nik_valid: '' },
      perPage: 10,
      page: { current_page: 1, last_page: 1, from: 0, to: 0, total: 0 },
      searchTimer: null,
      modal: emptyModal(),
      deleteModal: { open: false, row: null, error: '' }
    }
  },
  computed: {
    allProgramOptions() {
      return [...this.programs].sort((a, b) => Number(programTahun(b)) - Number(programTahun(a)))
    },
    programOptions() {
      const list = this.filters.tahun
        ? this.programs.filter((row) => String(programTahun(row)) === String(this.filters.tahun))
        : this.programs
      return [...list].sort((a, b) => String(a.nama_program).localeCompare(String(b.nama_program)))
    },
    pageNumbers() {
      const total = this.page.last_page || 1
      const current = this.page.current_page || 1
      const start = Math.max(1, current - 2)
      const end = Math.min(total, start + 4)
      const out = []
      for (let i = start; i <= end; i += 1) out.push(i)
      return out
    }
  },
  async created() {
    const query = this.$route.query || {}
    if (query.tahun) this.filters.tahun = String(query.tahun)
    if (query.program_id) this.filters.program_id = String(query.program_id)
    if (query.nik_valid !== undefined && query.nik_valid !== '') this.filters.nik_valid = String(query.nik_valid)
    await this.loadReference()
    await this.loadPage(1)
  },
  methods: {
    fmtNum,
    maskNik,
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
      if (this.deleteModal.open) this.deleteModal.error = message
      else if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    async loadReference() {
      try {
        const [tahunList, programs] = await Promise.all([getTahunList(), getAllPrograms()])
        this.tahunList = tahunList
        this.programs = programs
      } catch (err) {
        this.handleError(err)
      }
    },
    buildQuery(page) {
      return {
        page,
        per_page: this.perPage,
        tahun: this.filters.tahun,
        program_id: this.filters.program_id,
        q: this.filters.q.trim(),
        nik_valid: this.filters.nik_valid
      }
    },
    async loadPage(page = 1) {
      this.loading = true
      this.errorMessage = ''
      try {
        this.page = await getPesertaPage(this.buildQuery(page))
        this.rows = this.page.data
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    onSearch() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => this.loadPage(1), 350)
    },
    onFilterChange() {
      if (this.filters.program_id && this.filters.tahun) {
        const selected = this.programs.find((row) => String(row.id) === String(this.filters.program_id))
        if (selected && String(programTahun(selected)) !== String(this.filters.tahun)) {
          this.filters.program_id = ''
        }
      }
      this.loadPage(1)
    },
    onPerPageChange() {
      this.loadPage(1)
    },
    goToPage(n) {
      if (n < 1 || n > this.page.last_page || n === this.page.current_page) return
      this.loadPage(n)
    },
    resolveProgramId(row) {
      const candidates = this.programs.filter(
        (program) =>
          String(program.nama_program) === String(row.program) &&
          String(programTahun(program)) === String(row.tahun)
      )
      if (!candidates.length) return null
      if (row.batch) {
        const byBatch = candidates.find((program) => String(program.batch || '') === String(row.batch))
        if (byBatch) return byBatch.id
      }
      return candidates[0].id
    },
    openParticipant(row) {
      const programId = this.resolveProgramId(row)
      if (!programId) {
        this.errorMessage = `Program "${row.program}" tahun ${row.tahun} tidak ditemukan di daftar program.`
        return
      }
      this.$router.push({ path: `/admin/blk/program/${programId}`, query: { tab: 'peserta', peserta: String(row.id) } })
    },
    openCreate() {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'create'
      if (this.filters.program_id) this.modal.form.program_id = Number(this.filters.program_id)
    },
    async openEdit(row) {
      const programId = this.resolveProgramId(row)
      let full = row
      if (programId) {
        try {
          const detail = await getProgram(programId)
          const found = (Array.isArray(detail.peserta) ? detail.peserta : [])
            .find((item) => String(item.id) === String(row.id))
          if (found) full = { ...row, ...found }
        } catch (err) {
          // Tetap buka dengan data terbatas bila detail gagal dimuat.
        }
      }
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'edit'
      this.modal.id = row.id
      this.modal.form = {
        ...emptyForm(),
        nama: full.nama || '',
        program_id: programId || '',
        nik: full.nik || '',
        jenis_kelamin: full.jenis_kelamin || 'L',
        tempat_lahir: full.tempat_lahir || '',
        tanggal_lahir: (full.tanggal_lahir || '').slice(0, 10),
        pendidikan: full.pendidikan || '',
        kab_kota: full.kab_kota || '',
        provinsi: full.provinsi || '',
        no_hp: full.no_hp || '',
        email: full.email || '',
        alamat: full.alamat || '',
        status_kelulusan: full.status_kelulusan || '',
        disabilitas: !!full.disabilitas,
        is_publik: full.is_publik !== false
      }
    },
    closeModal() {
      this.modal = emptyModal()
    },
    buildPayload() {
      const form = this.modal.form
      return {
        program_id: Number(form.program_id),
        nama: form.nama.trim(),
        nik: form.nik.trim() || null,
        jenis_kelamin: form.jenis_kelamin || null,
        tempat_lahir: form.tempat_lahir.trim() || null,
        tanggal_lahir: form.tanggal_lahir || null,
        pendidikan: form.pendidikan.trim() || null,
        kab_kota: form.kab_kota.trim() || null,
        provinsi: form.provinsi.trim() || null,
        no_hp: form.no_hp.trim() || null,
        email: form.email.trim() || null,
        alamat: form.alamat.trim() || null,
        status_kelulusan: form.status_kelulusan || null,
        disabilitas: !!form.disabilitas,
        is_publik: !!form.is_publik
      }
    },
    async save() {
      if (!this.modal.form.nama.trim()) {
        this.modal.error = 'Nama peserta wajib diisi.'
        return
      }
      if (!this.modal.form.program_id) {
        this.modal.error = 'Program wajib dipilih. Jika program tidak dikenali, buka peserta dari halaman detail program.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        if (this.modal.mode === 'create') {
          await createPeserta(this.buildPayload())
          this.flash('Peserta baru berhasil ditambahkan.')
        } else {
          await updatePeserta(this.modal.id, this.buildPayload())
          this.flash('Data peserta berhasil diperbarui.')
        }
        this.closeModal()
        await this.loadPage(this.page.current_page || 1)
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    askDelete() {
      this.deleteModal = { open: true, row: { ...this.modal.form, id: this.modal.id }, error: '' }
    },
    async confirmDelete() {
      const id = this.deleteModal.row && this.deleteModal.row.id
      if (!id) return
      this.deleting = true
      this.deleteModal.error = ''
      try {
        await deletePeserta(id)
        this.flash('Peserta berhasil dihapus.')
        this.deleteModal = { open: false, row: null, error: '' }
        this.closeModal()
        await this.loadPage(1)
      } catch (err) {
        this.handleError(err)
      } finally {
        this.deleting = false
      }
    },
    async exportPii() {
      if (this.exporting) return
      this.exporting = true
      this.errorMessage = ''
      try {
        const result = await exportPeserta({
          tahun: this.filters.tahun,
          program_id: this.filters.program_id,
          q: this.filters.q.trim(),
          nik_valid: this.filters.nik_valid
        })
        // Nama file dari server tidak menyertakan filter program, jadi susun
        // sendiri bila export dipersempit ke satu program.
        let filename = result.filename
        if (this.filters.program_id) {
          const program = this.programs.find((row) => String(row.id) === String(this.filters.program_id))
          const namePart = safeFilePart(program && program.nama_program) || `Program_${this.filters.program_id}`
          const yearPart = this.filters.tahun ? `_${this.filters.tahun}` : ''
          filename = `Peserta_${namePart}${yearPart}.xlsx`
        }
        downloadBlobFile(result.blob, filename || `Data_Peserta_BLK_${new Date().toISOString().slice(0, 10)}.xlsx`)
        this.flash('File peserta (PII) berhasil diunduh. Simpan dan bagikan dengan hati-hati.')
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        this.errorMessage = errorMessage(err)
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
