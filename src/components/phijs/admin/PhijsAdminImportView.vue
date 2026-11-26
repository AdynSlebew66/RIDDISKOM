<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Import PHIJS</h1>
          <p class="pha-sub">
            Wajib tahun + bulan. Nama file didukung:
            <strong>“Detail dan Rekap &lt;Bulan&gt; &lt;Tahun&gt;.xlsx”</strong>.
            Import membuat ulang seluruh baris periode tersebut.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--outline" type="button" @click="goPeriode">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18v18H3z" opacity="0"></path><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Daftar Periode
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
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadPeriode">
          Muat ulang periode
        </button>
      </div>

      <section class="ds-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Berkas &amp; periode tujuan</h2>
            <p class="ds-section-sub">
              Unggah satu berkas .xlsx / .xls (maks 50 MB) untuk satu bulan.
            </p>
          </div>
        </div>
        <div class="ds-card-body">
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
                placeholder="2026"
              />
            </label>
            <label class="ds-field">
              <span class="ds-label">Bulan *</span>
              <select v-model.number="form.bulan" class="ds-select">
                <option v-for="item in bulanOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </label>
          </div>

          <div v-if="targetPeriode" class="ds-callout ds-callout--amber ds-mt-16">
            <span>
              Periode <strong>{{ periodKey(targetPeriode) }}</strong> sudah ada
              ({{ fmtNum(targetPeriode.total_perusahaan) }} perusahaan,
              {{ targetPeriode.label || 'tanpa label' }}). Import ulang akan
              <strong>menghapus seluruh baris periode ini lalu membuatnya ulang</strong>.
            </span>
          </div>

          <div class="pha-import-card ds-mt-16">
            <div class="pha-import-file">
              <button class="ds-btn ds-btn--outline" type="button" @click="pickFile">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Pilih berkas
              </button>
              <span class="pha-import-name">{{ file ? file.name : 'Belum ada berkas dipilih' }}</span>
              <span v-if="file" class="ds-badge ds-badge--outline">{{ fileSizeLabel }}</span>
              <button
                v-if="file"
                class="ds-btn ds-btn--sm ds-btn--danger-ghost"
                type="button"
                :disabled="uploading"
                @click="clearFile"
              >
                Hapus
              </button>
              <input
                ref="fileInput"
                class="pha-hidden-input"
                type="file"
                accept=".xlsx,.xls"
                @change="onFileChange"
              />
            </div>
            <p class="pha-import-note">
              Format: .xlsx atau .xls, maksimal 50 MB. Berkas harus memuat sheet Detail dan Rekap
              sesuai template resmi. Import besar dapat memakan waktu beberapa menit — jangan tutup
              halaman selama proses berjalan.
            </p>
          </div>

          <label class="pha-confirm ds-mt-16">
            <input v-model="understood" type="checkbox" :disabled="uploading" />
            <span>
              Saya mengerti import ulang periode yang sama menghapus seluruh baris periode itu lalu
              membuatnya ulang, sehingga koreksi manual akan hilang. PHIJS tidak punya penanda
              asal_data.
            </span>
          </label>

          <div class="pha-actions ds-mt-16">
            <button
              class="ds-btn ds-btn--navy"
              type="button"
              :disabled="uploading || !understood"
              @click="submitImport"
            >
              <span v-if="uploading" class="ds-spin"></span>
              {{ uploading ? 'Mengimpor...' : 'Simpan periode' }}
            </button>
            <span v-if="uploading" class="pha-muted">
              Mengunggah dan memproses berkas. Mohon tunggu.
            </span>
          </div>

          <div v-if="formError" class="ds-callout ds-callout--red ds-mt-16">
            <span>{{ formError }}</span>
          </div>

          <div v-if="result" class="pha-import-result">
            <h5>Hasil import</h5>
            <p>{{ resultMessage }}</p>
            <ul class="pha-import-list">
              <li v-for="line in resultLines" :key="line">{{ line }}</li>
            </ul>
            <div class="pha-actions ds-mt-16">
              <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="goPeriode">
                Lihat periode
              </button>
              <button
                v-if="resultPeriodeId"
                class="ds-btn ds-btn--outline ds-btn--sm"
                type="button"
                @click="goPerusahaan"
              >
                Lihat perusahaan periode ini
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="ds-card pha-table-card ds-mt-16">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Periode tersimpan</h2>
            <p class="ds-section-sub">
              Periksa apakah tahun + bulan tujuan sudah ada sebelum mengimpor.
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(periodes.length) }} periode</span>
        </div>

        <div v-if="loadingPeriode" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat periode...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table">
            <thead>
              <tr>
                <th>Periode</th>
                <th>Label</th>
                <th class="is-num">Perusahaan</th>
                <th class="is-num">Baris Excel</th>
                <th>Sumber file</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in periodes" :key="row.id">
                <td class="pha-strong">{{ periodKey(row) }}</td>
                <td>{{ row.label || 'Tanpa label' }}</td>
                <td class="is-num">{{ fmtNum(row.total_perusahaan) }}</td>
                <td class="is-num">{{ fmtNum(row.total_baris_excel) }}</td>
                <td class="pha-muted">{{ row.sumber_file || '—' }}</td>
              </tr>
              <tr v-if="!periodes.length">
                <td colspan="5" class="pha-empty">Belum ada periode tersimpan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPeriode,
  importAdminPhijs,
  getPhijsDashboard,
  fmtNum,
  monthLabel,
  BULAN_OPTIONS
} from '../phijsApi'

const MAX_SIZE = 50 * 1024 * 1024
const KNOWN_KEYS = [
  'message', 'periode', 'id', 'tahun', 'bulan', 'label', 'total_perusahaan',
  'perusahaan_count', 'jumlah_perusahaan', 'grand_total', 'total_tk',
  'total_tka', 'tenaga_kerja', 'total_baris_excel', 'jumlah_baris_excel',
  'total_baris', 'nib_ganda', 'perusahaan_nib_ganda', 'baris_duplikat',
  'status', 'sumber_file', 'tanggal_snapshot'
]

function pickNumber(...values) {
  for (const value of values) {
    const n = Number(value)
    if (Number.isFinite(n) && value !== null && value !== undefined && value !== '') return n
  }
  return null
}

export default {
  name: 'PhijsAdminImportView',
  components: { AdminLayout },
  data() {
    const now = new Date()
    return {
      bulanOptions: BULAN_OPTIONS,
      form: { tahun: now.getFullYear(), bulan: now.getMonth() + 1 },
      file: null,
      understood: false,
      uploading: false,
      formError: '',
      notice: '',
      error: '',
      result: null,
      resultTenagaKerja: null,
      periodes: [],
      loadingPeriode: true
    }
  },
  computed: {
    fileSizeLabel() {
      if (!this.file) return ''
      const mb = this.file.size / (1024 * 1024)
      if (mb >= 1) return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(mb)} MB`
      return `${Math.max(1, Math.round(this.file.size / 1024))} KB`
    },
    targetPeriode() {
      return this.periodes.find(
        (row) => Number(row.tahun) === Number(this.form.tahun) && Number(row.bulan) === Number(this.form.bulan)
      ) || null
    },
    resultPeriodeId() {
      const result = this.result
      if (!result) return null
      if (result.periode && result.periode.id) return result.periode.id
      if (result.periode_id) return result.periode_id
      if (result.id && result.tahun) return result.id
      if (this.targetPeriode) return this.targetPeriode.id
      return null
    },
    resultMessage() {
      if (!this.result) return ''
      return this.result.message || 'Import selesai diproses server.'
    },
    resultLines() {
      const result = this.result
      if (!result) return []
      const periodeObj = result.periode || result
      const lines = []
      const tahun = periodeObj.tahun
      const bulan = periodeObj.bulan
      if (tahun || bulan) {
        lines.push(`Periode: ${tahun || '—'}-${String(bulan || '').padStart(2, '0')} (${monthLabel(bulan)})`)
      }
      const perusahaan = pickNumber(
        result.total_perusahaan,
        result.perusahaan_count,
        result.jumlah_perusahaan,
        periodeObj.total_perusahaan
      )
      if (perusahaan !== null) lines.push(`Perusahaan: ${fmtNum(perusahaan)}`)
      const tk = pickNumber(
        result.grand_total,
        result.total_tk,
        result.tenaga_kerja && result.tenaga_kerja.grand_total,
        this.resultTenagaKerja
      )
      if (tk !== null) lines.push(`Tenaga kerja (grand total): ${fmtNum(tk)}`)
      const baris = pickNumber(
        result.total_baris_excel,
        result.jumlah_baris_excel,
        result.total_baris,
        periodeObj.total_baris_excel
      )
      if (baris !== null) lines.push(`Baris Excel: ${fmtNum(baris)}`)
      const nib = pickNumber(result.nib_ganda, result.perusahaan_nib_ganda, result.baris_duplikat)
      if (nib !== null) lines.push(`NIB ganda / baris duplikat: ${fmtNum(nib)}`)
      Object.entries(result).forEach(([key, value]) => {
        if (KNOWN_KEYS.includes(key)) return
        if (value === null || value === undefined || value === '') return
        if (typeof value === 'object') return
        lines.push(`${key}: ${value}`)
      })
      return lines
    }
  },
  async created() {
    await this.loadPeriode()
  },
  methods: {
    fmtNum,
    periodKey(row) {
      if (!row) return '—'
      return `${row.tahun}-${String(row.bulan || '').padStart(2, '0')}`
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    goPeriode() {
      this.$router.push('/admin/phijs/periode')
    },
    goPerusahaan() {
      if (!this.resultPeriodeId) {
        this.goPeriode()
        return
      }
      this.$router.push({ path: '/admin/phijs/perusahaan', query: { periode_id: this.resultPeriodeId } })
    },
    async loadPeriode() {
      this.loadingPeriode = true
      this.error = ''
      try {
        const list = await getAdminPeriode()
        this.periodes = [...list].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat daftar periode.'
        this.periodes = []
      } finally {
        this.loadingPeriode = false
      }
    },
    pickFile() {
      if (this.uploading) return
      this.$refs.fileInput.click()
    },
    onFileChange(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) return
      this.formError = ''
      const name = String(file.name || '').toLowerCase()
      if (!name.endsWith('.xlsx') && !name.endsWith('.xls')) {
        this.formError = 'Berkas harus berformat .xlsx atau .xls.'
        return
      }
      if (file.size > MAX_SIZE) {
        this.formError = 'Ukuran berkas melebihi 50 MB.'
        return
      }
      this.file = file
    },
    clearFile() {
      if (this.uploading) return
      this.file = null
    },
    async submitImport() {
      this.formError = ''
      if (!this.form.tahun || this.form.tahun < 2000 || this.form.tahun > 2100) {
        this.formError = 'Tahun wajib diisi antara 2000 dan 2100.'
        return
      }
      if (!this.form.bulan || this.form.bulan < 1 || this.form.bulan > 12) {
        this.formError = 'Bulan wajib dipilih.'
        return
      }
      if (!this.file) {
        this.formError = 'Pilih berkas .xlsx / .xls terlebih dahulu.'
        return
      }
      if (!this.understood) {
        this.formError = 'Centang peringatan import ulang sebelum mengirim.'
        return
      }
      const fd = new FormData()
      fd.append('tahun', String(this.form.tahun))
      fd.append('bulan', String(this.form.bulan))
      fd.append('file', this.file)
      this.uploading = true
      this.result = null
      this.resultTenagaKerja = null
      try {
        const result = await importAdminPhijs(fd)
        this.result = result && typeof result === 'object' ? result : { message: String(result || '') }
        this.notice = 'Import selesai. Periksa hasil di bawah dan terbitkan periode bila sudah benar.'
        this.file = null
        this.understood = false
        await this.loadPeriode()
        await this.loadResultTenagaKerja()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.formError = err.message || 'Import gagal. Periksa format berkas dan coba lagi.'
      } finally {
        this.uploading = false
      }
    },
    async loadResultTenagaKerja() {
      const periodeObj = (this.result && this.result.periode) || this.result || {}
      const tahun = periodeObj.tahun || this.form.tahun
      const bulan = periodeObj.bulan || this.form.bulan
      if (!tahun || !bulan) return
      try {
        const data = await getPhijsDashboard({ tahun, bulan })
        const tk = (data && data.tenaga_kerja) || {}
        this.resultTenagaKerja = tk.grand_total != null ? tk.grand_total : null
      } catch (err) {
        if (this.authRedirect(err)) return
        this.resultTenagaKerja = null
      }
    }
  }
}
</script>
