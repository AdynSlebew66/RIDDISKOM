<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Penelusuran Kerja</h1>
          <p class="blkad-sub">
            Satu peserta hanya punya satu baris penelusuran. Tambah ditolak bila sudah ada — gunakan Edit.
            Data diambil dari <code>GET /admin/blk/program/{id}</code> → <code>peserta[].penelusuran</code>.
          </p>
        </div>
        <div class="blkad-actions">
          <button
            class="blkad-btn blkad-btn--navy"
            :disabled="!alumniOptions.length"
            :title="alumniOptions.length ? 'Tambah baris penelusuran baru' : 'Semua alumni pada filter ini sudah punya baris penelusuran'"
            @click="openCreate"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Penelusuran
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
          <input v-model="filters.q" class="blkad-input" type="text" placeholder="Cari nama alumni..." />
        </div>
        <select v-model="filters.tahun" class="blkad-select" @change="onTahunChange">
          <option value="">Semua tahun</option>
          <option v-for="row in tahunList" :key="row.id || row.tahun" :value="String(row.tahun)">
            {{ row.tahun }}{{ row.has_data ? '' : ' (kosong)' }}
          </option>
        </select>
        <select v-model="filters.status_kerja" class="blkad-select">
          <option value="">Semua status kerja</option>
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
        <select v-model="filters.sumber" class="blkad-select">
          <option value="">Semua sumber data</option>
          <option value="import">Import</option>
          <option value="manual">Manual</option>
          <option value="telepon">Telepon</option>
          <option value="kunjungan">Kunjungan</option>
        </select>
      </div>

      <section class="blkad-card blkad-table-card">
        <div class="blkad-card-head">
          <div>
            <h2 class="blkad-card-title">Data Penelusuran {{ filters.tahun || 'Semua Tahun' }}</h2>
            <div class="blkad-card-note">
              Cakupan {{ fmtNum(coverage.terdata) }} dari {{ fmtNum(coverage.total) }} alumni
              ({{ coverage.persen }}%) — angka bukan tingkat penempatan resmi
            </div>
          </div>
          <span class="blkad-card-note">{{ loading ? 'Memuat...' : `${filteredRows.length} baris` }}</span>
        </div>

        <div class="blkad-table-wrap">
          <table class="blkad-table">
            <thead>
              <tr>
                <th>Alumni</th>
                <th>Tahun</th>
                <th>Status kerja</th>
                <th>Perusahaan / bidang usaha</th>
                <th>Gaji</th>
                <th>Sumber data</th>
                <th class="blkad-text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="7">
                  <div class="blkad-loading">
                    <div class="blkad-spinner"></div>
                    Memuat penelusuran dari detail program...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!pagedRows.length">
                <td colspan="7" class="blkad-empty">Tidak ada alumni yang cocok dengan filter.</td>
              </tr>
              <tr v-else v-for="row in pagedRows" :key="row.id">
                <td>
                  <div class="blkad-name">{{ row.nama || '-' }}</div>
                  <div class="blkad-muted">{{ row.program }} {{ row.tahun }}</div>
                </td>
                <td class="blkad-name">{{ row.tahun || '-' }}</td>
                <td>
                  <span class="blkad-badge" :class="`blkad-badge--${statusKerjaMeta(row.status_kerja).tone}`">
                    {{ statusKerjaMeta(row.status_kerja).label }}
                  </span>
                </td>
                <td>
                  <div>{{ row.nama_perusahaan || row.bidang_usaha || '-' }}</div>
                  <div v-if="row.nama_perusahaan && row.bidang_usaha" class="blkad-muted">{{ row.bidang_usaha }}</div>
                  <div v-else-if="row.kab_kota_lokasi" class="blkad-muted">{{ row.kab_kota_lokasi }}</div>
                </td>
                <td class="blkad-nowrap">{{ fmtGaji(row.gaji) }}</td>
                <td>{{ row.sumber_data || row.asal_data || '-' }}</td>
                <td class="blkad-text-right blkad-nowrap">
                  <button v-if="row.penelusuran_id" class="blkad-link" @click="openEdit(row)">Edit</button>
                  <button v-else class="blkad-link" @click="openCreateFor(row)">Tambah</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="blkad-footer">
          <span class="blkad-footer-text">
            Menampilkan {{ filteredRows.length ? (page - 1) * perPage + 1 : 0 }}–{{ Math.min(page * perPage, filteredRows.length) }}
            dari {{ filteredRows.length }} alumni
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
                v-for="n in pageNumbers"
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

      <div class="blkad-info-grid">
        <div class="blkad-info-card">
          <div class="blkad-info-title">Satu baris per peserta</div>
          <div class="blkad-info-text">Menambah dua kali akan ditolak: “Gunakan PUT untuk memperbarui”.</div>
        </div>
        <div class="blkad-info-card">
          <div class="blkad-info-title">Gaji null ditampilkan apa adanya</div>
          <div class="blkad-info-text">“Belum ada data” — bukan Rp0, karena formulir gaji belum diisi.</div>
        </div>
        <div class="blkad-info-card">
          <div class="blkad-info-title">Cakupan bersama angka</div>
          <div class="blkad-info-text">18 bekerja hanya bermakna bila 25/135 terdata ikut terlihat.</div>
        </div>
      </div>

      <!-- ================= MODAL TAMBAH / EDIT ================= -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">{{ modal.mode === 'create' ? 'Tambah Penelusuran' : 'Edit Penelusuran' }}</h2>
              <p class="blkad-modal-sub">
                {{ modal.mode === 'create'
                  ? 'Pilih peserta yang belum memiliki baris penelusuran.'
                  : `${modal.pesertaNama} · ${modal.programLabel}` }}
              </p>
            </div>
            <button class="blkad-modal-close" @click="closeModal" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div class="blkad-modal-body">
            <div v-if="modal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ modal.error }}</div>

            <div class="blkad-form-grid">
              <div v-if="modal.mode === 'create'" class="blkad-field blkad-field--full">
                <label>Peserta *</label>
                <select v-model="modal.peserta_id" class="blkad-select">
                  <option value="">Pilih alumni</option>
                  <option v-for="row in alumniOptions" :key="row.id" :value="row.id">
                    {{ row.nama }} — {{ row.program }} {{ row.tahun }}
                  </option>
                </select>
                <span class="blkad-field-hint">{{ alumniOptions.length }} alumni belum punya baris penelusuran.</span>
              </div>
              <div class="blkad-field">
                <label>Status kerja *</label>
                <select v-model="modal.form.status_kerja" class="blkad-select">
                  <option value="">Pilih status</option>
                  <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Sumber data</label>
                <select v-model="modal.form.sumber_data" class="blkad-select">
                  <option value="">Tidak diketahui</option>
                  <option value="telepon">Telepon</option>
                  <option value="kunjungan">Kunjungan</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Nama perusahaan</label>
                <input v-model="modal.form.nama_perusahaan" class="blkad-input" type="text" placeholder="PT Contoh Karya" />
              </div>
              <div class="blkad-field">
                <label>Bidang usaha</label>
                <input v-model="modal.form.bidang_usaha" class="blkad-input" type="text" placeholder="manufaktur" />
              </div>
              <div class="blkad-field">
                <label>Kab/Kota lokasi</label>
                <input v-model="modal.form.kab_kota_lokasi" class="blkad-input" type="text" placeholder="Kota Banjarmasin" />
              </div>
              <div class="blkad-field">
                <label>Provinsi lokasi</label>
                <input v-model="modal.form.provinsi_lokasi" class="blkad-input" type="text" placeholder="Kalimantan Selatan" />
              </div>
              <div class="blkad-field">
                <label>Tanggal mulai kerja</label>
                <input v-model="modal.form.tanggal_mulai_kerja" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field">
                <label>Gaji (Rp)</label>
                <input v-model="modal.form.gaji" class="blkad-input" type="number" min="0" placeholder="Kosongkan bila belum ada" />
                <span class="blkad-field-hint">Kosong ditampilkan “Belum ada data”, bukan Rp0.</span>
              </div>
            </div>
            <div class="blkad-alert blkad-alert--info" style="margin-top: 4px;">
              Menyimpan menandai baris ini <code>asal_data = manual</code>, sehingga tidak ditimpa import berikutnya.
            </div>
          </div>

          <div class="blkad-modal-foot blkad-modal-foot--between">
            <button
              v-if="modal.mode === 'edit'"
              class="blkad-btn blkad-btn--danger blkad-btn--sm"
              :disabled="saving"
              @click="askDelete"
            >
              Hapus
            </button>
            <span v-else></span>
            <div class="blkad-split">
              <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
              <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="save">
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= KONFIRMASI HAPUS ================= -->
      <div v-if="deleteModal.open" class="blkad-modal-backdrop" @click.self="deleteModal.open = false">
        <div class="blkad-modal" style="max-width: 460px;">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">Hapus baris penelusuran?</h2>
              <p class="blkad-modal-sub">{{ deleteModal.nama }} akan kembali berstatus “Tidak diketahui”.</p>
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
  getTahunList,
  getAllPrograms,
  getProgram,
  createPenelusuran,
  updatePenelusuran,
  deletePenelusuran,
  fmtNum,
  fmtRupiah,
  fmtGaji,
  statusKerjaMeta,
  isPenelusuranTerisi,
  STATUS_KERJA_OPTIONS,
  errorMessage
} from '../blkAdminApi'

const emptyForm = () => ({
  status_kerja: '',
  sumber_data: '',
  nama_perusahaan: '',
  bidang_usaha: '',
  kab_kota_lokasi: '',
  provinsi_lokasi: '',
  tanggal_mulai_kerja: '',
  gaji: ''
})

const emptyModal = () => ({
  open: false,
  mode: 'create',
  error: '',
  peserta_id: '',
  pesertaNama: '',
  programLabel: '',
  programTahun: '',
  programId: null,
  penelusuranId: null,
  form: emptyForm()
})

export default {
  name: 'BlkAdminPenelusuranView',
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
      programs: [],
      rows: [],
      filters: { q: '', tahun: '', status_kerja: '', sumber: '' },
      page: 1,
      perPage: 10,
      modal: emptyModal(),
      deleteModal: { open: false, id: null, nama: '', error: '' },
      statusOptions: STATUS_KERJA_OPTIONS
    }
  },
  computed: {
    filteredRows() {
      const q = this.filters.q.trim().toLowerCase()
      return this.rows.filter((row) => {
        if (q && !`${row.nama || ''} ${row.nik || ''}`.toLowerCase().includes(q)) return false
        if (this.filters.status_kerja && String(row.status_kerja || '') !== this.filters.status_kerja) return false
        if (this.filters.sumber && String(row.sumber_data || row.asal_data || '') !== this.filters.sumber) return false
        return true
      })
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.perPage))
    },
    pageNumbers() {
      const total = this.pageCount
      const current = this.page || 1
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const out = []
      for (let i = start; i <= end; i += 1) out.push(i)
      return out
    },
    pagedRows() {
      const start = (this.page - 1) * this.perPage
      return this.filteredRows.slice(start, start + this.perPage)
    },
    coverage() {
      const total = this.rows.length
      const terdata = this.rows.filter((row) => isPenelusuranTerisi({ status_kerja: row.status_kerja })).length
      return {
        total,
        terdata,
        persen: total ? Math.round((terdata / total) * 1000) / 10 : 0
      }
    },
    alumniOptions() {
      return this.rows
        .filter((row) => !row.penelusuran_id)
        .sort((a, b) => String(a.nama).localeCompare(String(b.nama)))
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
    const [tahunList, programs] = await Promise.all([
      getTahunList().catch(() => []),
      getAllPrograms().catch(() => [])
    ])
    this.tahunList = tahunList
    this.programs = programs
    this.filters.tahun = query.tahun ? String(query.tahun) : this.defaultTahun(programs)
    await this.loadRows()
    if (query.peserta) {
      const row = this.rows.find((item) => String(item.id) === String(query.peserta))
      if (row) {
        if (row.penelusuran_id) this.openEdit(row)
        else this.openCreateFor(row)
      }
    }
  },
  methods: {
    fmtNum,
    fmtRupiah,
    fmtGaji,
    statusKerjaMeta,
    defaultTahun(programs) {
      const years = programs
        .map((row) => Number(row.tahun ?? (row.tahun_anggaran && row.tahun_anggaran.tahun)))
        .filter((year) => Number.isFinite(year))
      if (!years.length) return ''
      return String(Math.max(...years))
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
      if (this.deleteModal.open) this.deleteModal.error = message
      else if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    programYear(program) {
      return Number(program.tahun ?? (program.tahun_anggaran && program.tahun_anggaran.tahun))
    },
    async onTahunChange() {
      await this.loadRows()
    },
    async loadRows() {
      this.loading = true
      this.errorMessage = ''
      try {
        const target = this.filters.tahun ? String(this.filters.tahun) : ''
        const targets = this.programs.filter((program) => !target || String(this.programYear(program)) === target)
        const details = await Promise.all(
          targets.map((program) => getProgram(program.id).catch(() => null))
        )
        const rows = []
        details.forEach((detail, index) => {
          if (!detail) return
          const base = targets[index]
          const tahun = detail.tahun || this.programYear(base)
          const pesertaList = Array.isArray(detail.peserta) ? detail.peserta : []
          pesertaList.forEach((peserta) => {
            const pen = peserta.penelusuran || null
            rows.push({
              id: peserta.id,
              nama: peserta.nama,
              nik: peserta.nik,
              program: detail.nama_program || base.nama_program,
              program_id: detail.id || base.id,
              tahun,
              penelusuran_id: pen ? pen.id : null,
              status_kerja: pen ? pen.status_kerja : 'tidak_diketahui',
              nama_perusahaan: pen ? pen.nama_perusahaan : null,
              bidang_usaha: pen ? pen.bidang_usaha : null,
              kab_kota_lokasi: pen ? pen.kab_kota_lokasi : null,
              provinsi_lokasi: pen ? pen.provinsi_lokasi : null,
              tanggal_mulai_kerja: pen ? pen.tanggal_mulai_kerja : null,
              gaji: pen ? pen.gaji : null,
              sumber_data: pen ? (pen.sumber_data || pen.asal_data) : null,
              asal_data: pen ? pen.asal_data : null
            })
          })
        })
        this.rows = rows
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    openCreate() {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'create'
    },
    openCreateFor(row) {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'create'
      this.modal.peserta_id = row.id
      this.modal.pesertaNama = row.nama
      this.modal.programLabel = `${row.program} ${row.tahun}`
      this.modal.programTahun = row.tahun
      this.modal.programId = row.program_id
    },
    openEdit(row) {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'edit'
      this.modal.peserta_id = row.id
      this.modal.pesertaNama = row.nama
      this.modal.programLabel = `${row.program} ${row.tahun}`
      this.modal.programTahun = row.tahun
      this.modal.programId = row.program_id
      this.modal.penelusuranId = row.penelusuran_id
      this.modal.form = {
        status_kerja: row.status_kerja && row.status_kerja !== 'tidak_diketahui' ? row.status_kerja : '',
        sumber_data: row.sumber_data || '',
        nama_perusahaan: row.nama_perusahaan || '',
        bidang_usaha: row.bidang_usaha || '',
        kab_kota_lokasi: row.kab_kota_lokasi || '',
        provinsi_lokasi: row.provinsi_lokasi || '',
        tanggal_mulai_kerja: (row.tanggal_mulai_kerja || '').slice(0, 10),
        gaji: row.gaji === null || row.gaji === undefined ? '' : String(row.gaji)
      }
    },
    closeModal() {
      this.modal = emptyModal()
    },
    tahunAnggaranId(tahun) {
      const found = this.tahunList.find((row) => Number(row.tahun) === Number(tahun))
      return found ? found.id : null
    },
    buildPayload() {
      const form = this.modal.form
      return {
        status_kerja: form.status_kerja,
        bidang_usaha: form.bidang_usaha.trim() || null,
        nama_perusahaan: form.nama_perusahaan.trim() || null,
        kab_kota_lokasi: form.kab_kota_lokasi.trim() || null,
        provinsi_lokasi: form.provinsi_lokasi.trim() || null,
        tanggal_mulai_kerja: form.tanggal_mulai_kerja || null,
        gaji: form.gaji === '' ? null : Number(form.gaji),
        sumber_data: form.sumber_data || null
      }
    },
    async save() {
      if (this.modal.mode === 'create' && !this.modal.peserta_id) {
        this.modal.error = 'Pilih peserta terlebih dahulu.'
        return
      }
      if (!this.modal.form.status_kerja) {
        this.modal.error = 'Status kerja wajib dipilih.'
        return
      }
      if (this.modal.form.gaji !== '' && (!Number.isFinite(Number(this.modal.form.gaji)) || Number(this.modal.form.gaji) < 0)) {
        this.modal.error = 'Gaji harus berupa angka ≥ 0, atau dikosongkan.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        const payload = this.buildPayload()
        if (this.modal.mode === 'create') {
          const row = this.rows.find((item) => String(item.id) === String(this.modal.peserta_id))
          const tahun = this.modal.programTahun || (row && row.tahun)
          const tahunId = this.tahunAnggaranId(tahun)
          await createPenelusuran({
            peserta_id: Number(this.modal.peserta_id),
            ...(tahunId ? { tahun_anggaran_id: Number(tahunId) } : {}),
            ...payload
          })
          this.flash('Baris penelusuran berhasil ditambahkan.')
        } else {
          await updatePenelusuran(this.modal.penelusuranId, payload)
          this.flash('Baris penelusuran berhasil diperbarui.')
        }
        this.closeModal()
        await this.loadRows()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    askDelete() {
      this.deleteModal = {
        open: true,
        id: this.modal.penelusuranId,
        nama: this.modal.pesertaNama,
        error: ''
      }
    },
    async confirmDelete() {
      if (!this.deleteModal.id) return
      this.deleting = true
      this.deleteModal.error = ''
      try {
        await deletePenelusuran(this.deleteModal.id)
        this.flash('Baris penelusuran berhasil dihapus.')
        this.deleteModal = { open: false, id: null, nama: '', error: '' }
        this.closeModal()
        await this.loadRows()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.deleting = false
      }
    },
    async exportRekap() {
      if (this.exporting) return
      this.exporting = true
      this.errorMessage = ''
      try {
        const rows = this.filteredRows.map((row) => ({
          Alumni: row.nama || '-',
          Program: `${row.program || '-'} ${row.tahun || ''}`.trim(),
          Tahun: row.tahun || '-',
          'Status Kerja': statusKerjaMeta(row.status_kerja).label,
          Perusahaan: row.nama_perusahaan || '-',
          'Bidang Usaha': row.bidang_usaha || '-',
          'Kab/Kota Lokasi': row.kab_kota_lokasi || '-',
          Provinsi: row.provinsi_lokasi || '-',
          'Mulai Kerja': row.tanggal_mulai_kerja ? String(row.tanggal_mulai_kerja).slice(0, 10) : '-',
          Gaji: fmtGaji(row.gaji),
          'Sumber Data': row.sumber_data || row.asal_data || '-'
        }))
        if (!rows.length) throw new Error('Tidak ada data untuk diekspor.')
        const XLSX = await import('xlsx')
        const sheet = XLSX.utils.json_to_sheet(rows)
        sheet['!cols'] = [
          { wch: 26 }, { wch: 34 }, { wch: 8 }, { wch: 20 }, { wch: 26 },
          { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 12 }
        ]
        const book = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(book, sheet, 'Penelusuran BLK')
        XLSX.writeFile(book, `Rekap_Penelusuran_BLK_${new Date().toISOString().slice(0, 10)}.xlsx`)
        this.flash('Rekap penelusuran berhasil diunduh.')
      } catch (err) {
        this.errorMessage = errorMessage(err)
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
