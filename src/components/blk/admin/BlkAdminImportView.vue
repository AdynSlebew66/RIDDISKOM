<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Import Data Excel</h1>
          <p class="blkad-sub">
            Unggah, jalankan pratinjau (dry run), lalu simpan. Import idempoten: file sama memperbarui,
            bukan menggandakan. Baris manual tidak pernah ditimpa.
          </p>
        </div>
        <div class="blkad-actions" v-if="saved">
          <button class="blkad-btn blkad-btn--outline" @click="resetAll">Import lagi</button>
          <button class="blkad-btn blkad-btn--navy" @click="$router.push('/admin/blk/program')">Lihat program</button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

      <!-- Step indicator -->
      <div class="blkad-steps">
        <span class="blkad-step" :class="{ 'is-active': step === 1 }">
          <span class="blkad-step-num">1</span>
          Unggah file
        </span>
        <span class="blkad-step" :class="{ 'is-active': step === 2 }">
          <span class="blkad-step-num">2</span>
          Pratinjau (dry run)
        </span>
        <span class="blkad-step" :class="{ 'is-active': step === 3 }">
          <span class="blkad-step-num">3</span>
          Simpan
        </span>
      </div>

      <!-- Saved state -->
      <section v-if="saved" class="blkad-card" style="margin-top: 16px;">
        <div class="blkad-card-head">
          <div>
            <h2 class="blkad-card-title">Import selesai</h2>
            <div class="blkad-card-note">Ringkasan hasil simpan terakhir tersimpan di perangkat ini.</div>
          </div>
          <span class="blkad-badge blkad-badge--green">Tersimpan</span>
        </div>
        <div style="padding: 18px 20px;">
          <div class="blkad-import-summary" style="margin-top: 0;">
            <div>
              <div class="blkad-import-summary-text">{{ fileName || 'File import' }}</div>
              <div class="blkad-import-summary-sub">{{ savedLabel }}</div>
            </div>
            <div class="blkad-split">
              <span class="blkad-badge blkad-badge--green">{{ savedSummary.total_peserta || 0 }} peserta</span>
              <span class="blkad-badge blkad-badge--navy">{{ savedSummary.total_program || 0 }} program</span>
              <span v-if="savedSummary.nik_invalid" class="blkad-badge blkad-badge--red">{{ savedSummary.nik_invalid }} NIK invalid</span>
            </div>
          </div>
          <div class="blkad-alert blkad-alert--info" style="margin-top: 14px;">
            Data lama diperbarui berdasarkan kode unik. Baris dengan <strong>asal_data = manual</strong> tetap utuh.
            Periksa halaman Program dan Peserta untuk memastikan hasilnya.
          </div>
        </div>
      </section>

      <template v-else>
        <!-- ============ STEP 1 : DROPZONE / FILE CARD ============ -->
        <div
          v-if="!file"
          class="blkad-dropzone"
          :class="{ 'is-drag': dragOver }"
          style="margin-top: 16px;"
          @click="triggerPick"
          @dragover.prevent="dragOver = true"
          @dragleave.prevent="dragOver = false"
          @drop.prevent="onDrop"
        >
          <div class="blkad-dropzone-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          </div>
          <div class="blkad-dropzone-title">Lepas file Excel di sini, atau klik untuk memilih</div>
          <div class="blkad-dropzone-sub">Format .xlsx / .xls · maksimal 50 MB · belum ada yang diunggah ke server</div>
          <input ref="fileInput" type="file" accept=".xlsx,.xls" style="display: none;" @change="onPick" />
        </div>

        <div v-else class="blkad-filecard">
          <div class="blkad-file-icon">XLS</div>
          <div style="min-width: 0;">
            <div class="blkad-file-name">{{ file.name }}</div>
            <div class="blkad-file-meta">{{ humanSize(file.size) }} · siap divalidasi</div>
          </div>
          <div class="blkad-file-actions">
            <span v-if="preview && preview.dry_run !== false" class="blkad-badge blkad-badge--amber">
              DRY RUN — belum disimpan
            </span>
            <button class="blkad-btn blkad-btn--outline blkad-btn--sm" :disabled="busy" @click="resetAll">
              Ganti file
            </button>
            <button
              v-if="!preview"
              class="blkad-btn blkad-btn--navy blkad-btn--sm"
              :disabled="busy"
              @click="runDryRun"
            >
              {{ busy ? 'Memvalidasi...' : 'Jalankan pratinjau' }}
            </button>
          </div>
        </div>

        <!-- ============ STEP 2 : PREVIEW ============ -->
        <template v-if="preview">
          <div
            v-if="summary.peserta === 0 && !issueRows.length"
            class="blkad-alert blkad-alert--warn"
          >
            Pratinjau tidak menemukan baris peserta. Pastikan file memakai template import BLK yang benar
            sebelum menyimpan.
          </div>
          <div class="blkad-kpis" style="grid-template-columns: repeat(4, 1fr);">
            <div class="blkad-kpi">
              <div class="blkad-kpi-label">Siap disimpan</div>
              <div class="blkad-kpi-value blkad-kpi-value--green">{{ displayNum(summary.ready) }}</div>
              <div class="blkad-kpi-note">lolos semua pemeriksaan</div>
            </div>
            <div class="blkad-kpi">
              <div class="blkad-kpi-label">Peringatan</div>
              <div class="blkad-kpi-value blkad-kpi-value--gold">{{ displayNum(summary.warning) }}</div>
              <div class="blkad-kpi-note">tetap disimpan, perlu dilengkapi</div>
            </div>
            <div class="blkad-kpi">
              <div class="blkad-kpi-label">Galat</div>
              <div class="blkad-kpi-value" style="color: var(--blkad-red);">{{ displayNum(summary.error) }}</div>
              <div class="blkad-kpi-note">dilewati, tidak disimpan</div>
            </div>
            <div class="blkad-kpi">
              <div class="blkad-kpi-label">Penelusuran terhubung</div>
              <div class="blkad-kpi-value">{{ displayNum(summary.penelusuran) }}</div>
              <div class="blkad-kpi-note">dari baris alumni di file</div>
            </div>
          </div>

          <div v-if="hasStructuralPreview" class="blkad-info-grid">
            <div class="blkad-info-card">
              <div class="blkad-info-title">Total peserta</div>
              <div class="blkad-kpi-value" style="font-size: 22px; margin-top: 4px;">{{ displayNum(summary.peserta) }}</div>
              <div class="blkad-info-text">{{ summary.years.length }} tahun anggaran terbaca</div>
            </div>
            <div class="blkad-info-card">
              <div class="blkad-info-title">Total program</div>
              <div class="blkad-kpi-value" style="font-size: 22px; margin-top: 4px;">{{ displayNum(summary.program) }}</div>
              <div class="blkad-info-text">idempoten berdasarkan kode unik</div>
            </div>
            <div class="blkad-info-card">
              <div class="blkad-info-title">NIK tidak valid</div>
              <div class="blkad-kpi-value" style="font-size: 22px; margin-top: 4px; color: var(--blkad-red);">{{ displayNum(summary.nikInvalid) }}</div>
              <div class="blkad-info-text">bukan 16 digit · tetap disimpan</div>
            </div>
          </div>

          <section class="blkad-card" style="margin-top: 16px;">
            <div class="blkad-card-head">
              <h2 class="blkad-card-title">Baris yang perlu diperiksa</h2>
              <span class="blkad-card-note">
                {{ displayNum(summary.error) }} galat dilewati; {{ displayNum(summary.warning) }} peringatan tetap disimpan
              </span>
            </div>
            <div class="blkad-table-wrap">
              <table class="blkad-table">
                <thead>
                  <tr>
                    <th>Baris</th>
                    <th>Kolom</th>
                    <th>Nilai</th>
                    <th>Masalah</th>
                    <th class="blkad-text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!issueRows.length">
                    <td colspan="5" class="blkad-empty">
                      Tidak ada baris bermasalah pada pratinjau ini. Semua baris siap disimpan.
                    </td>
                  </tr>
                  <tr v-else v-for="(row, index) in issueRows" :key="index">
                    <td class="blkad-name">{{ row.baris || '-' }}</td>
                    <td>{{ row.kolom || '-' }}</td>
                    <td class="blkad-mono">{{ row.nilai || '-' }}</td>
                    <td>{{ row.masalah || '-' }}</td>
                    <td class="blkad-text-right">
                      <span class="blkad-badge" :class="row.tindakan === 'Perbaiki' ? 'blkad-badge--amber' : 'blkad-badge--gray'">
                        {{ row.tindakan || 'Lewati' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section v-if="summary.years.length" class="blkad-card" style="margin-top: 16px;">
            <div class="blkad-card-head">
              <h2 class="blkad-card-title">Ringkasan per tahun</h2>
              <span class="blkad-card-note">Dihitung dari respons pratinjau</span>
            </div>
            <div class="blkad-table-wrap">
              <table class="blkad-table">
                <thead>
                  <tr>
                    <th>Tahun</th>
                    <th class="blkad-text-center">Peserta</th>
                    <th class="blkad-text-center">Program</th>
                    <th class="blkad-text-center">JP</th>
                    <th class="blkad-text-center">NIK invalid</th>
                    <th class="blkad-text-center">Penelusuran terhubung</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in summary.years" :key="row.tahun">
                    <td class="blkad-name">{{ row.tahun }}</td>
                    <td class="blkad-text-center">{{ displayNum(row.peserta) }}</td>
                    <td class="blkad-text-center">{{ displayNum(row.program) }}</td>
                    <td class="blkad-text-center">{{ displayNum(row.jp) }}</td>
                    <td class="blkad-text-center">{{ displayNum(row.nikInvalid) }}</td>
                    <td class="blkad-text-center">{{ displayNum(row.penelusuran) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div class="blkad-import-summary">
            <div>
              <div class="blkad-import-summary-text">
                {{ displayNum(summary.ready) }} baris siap disimpan · {{ displayNum(summary.error) }} galat dilewati
              </div>
              <div class="blkad-import-summary-sub">
                Baris manual tidak pernah ditimpa import; baris hasil import ditandai asal_data = import.
              </div>
            </div>
            <div class="blkad-split">
              <button class="blkad-btn blkad-btn--outline" :disabled="busy" @click="resetAll">Batal</button>
              <button class="blkad-btn blkad-btn--green" :disabled="busy || saved || !canSave" @click="saveImport">
                {{ busy ? 'Menyimpan...' : `Simpan ${displayNum(summary.ready)} baris valid` }}
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
            </div>
          </div>
        </template>

        <!-- Helper card when preview response shape is unexpected -->
        <div v-if="preview && !hasStructuralPreview" class="blkad-alert blkad-alert--warn">
          Respons pratinjau tidak memuat struktur <code>tahun</code>/<code>total</code> yang dikenal.
          Periksa pesan server di atas sebelum menyimpan.
        </div>
      </template>

      <div class="blkad-alert blkad-alert--info">
        <strong>Aturan import:</strong> unggah → <code>dry_run=1</code> → pratinjau → <code>dry_run=0</code>.
        File .xlsx / .xls maksimal 50 MB. Import ulang file yang sama memperbarui data lama, tidak menggandakan.
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import { importBlkExcel, fmtNum, errorMessage } from '../blkAdminApi'

const MAX_SIZE = 50 * 1024 * 1024

function toNum(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function pickNum(...values) {
  for (const value of values) {
    const n = toNum(value)
    if (n !== null) return n
  }
  return null
}

function sumNum(values) {
  const list = values.map(toNum).filter((n) => n !== null)
  if (!list.length) return null
  return list.reduce((acc, n) => acc + n, 0)
}

function normalizeIssue(row, tahun) {
  if (!row || typeof row !== 'object') {
    return { baris: '-', kolom: '-', nilai: '-', masalah: String(row || '-'), tindakan: 'Lewati', tahun }
  }
  const baris = row.baris ?? row.row ?? row.line ?? row.nomor_baris ?? '-'
  const kolom = row.kolom ?? row.column ?? row.field ?? row.atribut ?? '-'
  const nilai = row.nilai ?? row.value ?? row.isi ?? '-'
  const masalah = row.masalah ?? row.message ?? row.problem ?? row.error ?? row.keterangan ?? '-'
  const tindakan = row.tindakan ?? row.action ?? 'Lewati'
  return { baris, kolom, nilai, masalah, tindakan, tahun }
}

export default {
  name: 'BlkAdminImportView',
  components: { AdminLayout },
  data() {
    return {
      step: 1,
      file: null,
      dragOver: false,
      busy: false,
      preview: null,
      saved: false,
      savedLabel: '',
      savedSummary: {},
      errorMessage: '',
      successMessage: ''
    }
  },
  computed: {
    fileName() {
      return this.file ? this.file.name : ''
    },
    parsed() {
      return this.normalizePreview(this.preview)
    },
    hasStructuralPreview() {
      return !!this.preview && (this.parsed.hasTahun || this.parsed.hasTotal)
    },
    summary() {
      return this.parsed.summary
    },
    issueRows() {
      return this.parsed.issues
    },
    canSave() {
      return !!this.preview && this.summary.ready !== null && this.summary.ready > 0
    }
  },
  methods: {
    fmtNum,
    displayNum(value) {
      if (value === null || value === undefined) return '-'
      return fmtNum(value)
    },
    humanSize(bytes) {
      const size = Number(bytes)
      if (!Number.isFinite(size) || size <= 0) return '0 KB'
      if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`
      return `${Math.max(1, Math.round(size / 1024))} KB`
    },
    normalizePreview(raw) {
      const data = raw && typeof raw === 'object' ? raw : {}
      const rawYears = data.tahun
      const yearsObj = rawYears && typeof rawYears === 'object' && !Array.isArray(rawYears) ? rawYears : {}
      let yearKeys = Object.keys(yearsObj)
      const arrayYears = Array.isArray(rawYears) ? rawYears : []
      if (arrayYears.length) {
        yearKeys = arrayYears.map((block, index) => String((block && block.tahun) || index))
      }
      const yearBlocks = yearKeys.map((key, index) =>
        Array.isArray(rawYears) ? rawYears[index] : yearsObj[key]
      )
      const total = data.total && typeof data.total === 'object' ? data.total : {}

      const issues = []
      if (Array.isArray(data.errors)) data.errors.forEach((row) => issues.push(normalizeIssue(row)))
      if (Array.isArray(data.galat)) data.galat.forEach((row) => issues.push(normalizeIssue(row)))
      yearBlocks.forEach((block, index) => {
        if (!block || typeof block !== 'object') return
        const key = yearKeys[index]
        ;['errors', 'galat', 'dilewati'].forEach((field) => {
          if (Array.isArray(block[field])) {
            block[field].forEach((row) => issues.push(normalizeIssue(row, key)))
          }
        })
      })

      const years = yearBlocks.map((block, index) => {
        const key = yearKeys[index]
        if (!block || typeof block !== 'object') {
          return { tahun: key, peserta: null, program: null, jp: null, nikInvalid: null, tanggalInvalid: null, penelusuran: null }
        }
        return {
          tahun: block.tahun || key,
          peserta: pickNum(block.total_peserta, block.peserta),
          program: pickNum(block.total_program, block.program),
          jp: pickNum(block.total_jp, block.jp),
          nikInvalid: pickNum(
            Array.isArray(block.nik_invalid) ? block.nik_invalid.length : null,
            block.nik_invalid_count
          ),
          tanggalInvalid: pickNum(
            Array.isArray(block.tanggal_invalid) ? block.tanggal_invalid.length : null,
            block.tanggal_invalid_count
          ),
          penelusuran: pickNum(
            block.penelusuran && block.penelusuran.terhubung,
            block.penelusuran_terhubung
          )
        }
      })

      const peserta = pickNum(total.peserta, data.peserta, sumNum(years.map((row) => row.peserta)))
      const program = pickNum(total.program, data.program, sumNum(years.map((row) => row.program)))
      const jp = pickNum(total.jp, data.jp, sumNum(years.map((row) => row.jp)))
      const nikInvalid = pickNum(
        total.nik_invalid,
        data.nik_invalid,
        Array.isArray(data.nik_invalid) ? data.nik_invalid.length : null,
        sumNum(years.map((row) => row.nikInvalid))
      )
      const tanggalInvalid = pickNum(
        total.tanggal_invalid,
        sumNum(years.map((row) => row.tanggalInvalid))
      )
      const explicitError = pickNum(total.galat, total.error, data.galat_count, data.error_count)
      const explicitWarning = pickNum(total.peringatan, total.warning, data.peringatan_count)
      const error = explicitError !== null ? explicitError : issues.filter((row) => String(row.tindakan).toLowerCase() !== 'perbaiki').length
      const warning = explicitWarning !== null
        ? explicitWarning
        : (nikInvalid || 0) + (tanggalInvalid || 0)
      const ready = peserta !== null
        ? Math.max(0, peserta - error - warning)
        : (issues.length ? null : null)
      const penelusuran = pickNum(
        total.penelusuran_terhubung,
        data.penelusuran_terhubung,
        sumNum(years.map((row) => row.penelusuran))
      )

      return {
        hasTahun: yearKeys.length > 0,
        hasTotal: !!(data.total && typeof data.total === 'object'),
        issues,
        summary: {
          peserta,
          program,
          jp,
          nikInvalid,
          error,
          warning,
          ready,
          penelusuran,
          years
        }
      }
    },
    triggerPick() {
      if (this.$refs.fileInput) this.$refs.fileInput.click()
    },
    onPick(event) {
      const file = event.target.files && event.target.files[0]
      if (file) this.acceptFile(file)
      event.target.value = ''
    },
    onDrop(event) {
      this.dragOver = false
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]
      if (file) this.acceptFile(file)
    },
    acceptFile(file) {
      this.errorMessage = ''
      this.successMessage = ''
      if (!/\.(xlsx|xls)$/i.test(file.name)) {
        this.errorMessage = 'Format file harus .xlsx atau .xls.'
        return
      }
      if (file.size > MAX_SIZE) {
        this.errorMessage = 'Ukuran file melebihi 50 MB.'
        return
      }
      this.file = file
      this.preview = null
      this.saved = false
      this.step = 1
    },
    resetAll() {
      this.file = null
      this.preview = null
      this.saved = false
      this.busy = false
      this.errorMessage = ''
      this.successMessage = ''
      this.step = 1
    },
    async runDryRun() {
      if (!this.file || this.busy) return
      this.busy = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        const result = await importBlkExcel({ file: this.file, dryRun: true })
        this.preview = result
        this.step = 2
        if (result && typeof result === 'object' && typeof result.message === 'string') {
          this.successMessage = result.message
        }
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        this.errorMessage = errorMessage(err)
      } finally {
        this.busy = false
      }
    },
    async saveImport() {
      if (!this.file || this.busy) return
      this.busy = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        const result = await importBlkExcel({ file: this.file, dryRun: false })
        const summary = this.normalizePreview(result).summary
        const payload = {
          file: this.file.name,
          label: `${this.file.name} · ${new Date().toLocaleString('id-ID')}`,
          saved_at: new Date().toISOString(),
          total_peserta: summary.peserta ?? this.summary.peserta ?? 0,
          total_program: summary.program ?? this.summary.program ?? 0,
          total_jp: summary.jp ?? this.summary.jp ?? 0,
          nik_invalid: summary.nikInvalid ?? this.summary.nikInvalid ?? 0,
          penelusuran_terhubung: summary.penelusuran ?? this.summary.penelusuran ?? 0
        }
        try {
          localStorage.setItem('blk-last-import', JSON.stringify(payload))
        } catch (e) {
          // localStorage penuh / diblokir — ringkasan tetap tampil di halaman ini.
        }
        this.savedSummary = payload
        this.savedLabel = payload.label
        this.saved = true
        this.step = 3
        this.preview = null
        this.successMessage = 'Import berhasil disimpan. Baris manual tidak tersentuh.'
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        this.errorMessage = errorMessage(err)
      } finally {
        this.busy = false
      }
    }
  }
}
</script>
