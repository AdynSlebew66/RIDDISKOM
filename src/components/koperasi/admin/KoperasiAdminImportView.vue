<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Import Koperasi</h1>
          <p class="kpa-sub">
            Wajib periode. Opsional lengkapi data dan pratinjau (dry run).
            Berkas dikirim sebagai <code>file[]</code> &mdash; satu berkas per kecamatan diperbolehkan.
          </p>
        </div>
        <div class="kpa-actions">
          <button class="ds-btn ds-btn--outline" type="button" @click="go('/admin/koperasi/data')">
            Buka data
          </button>
          <button class="ds-btn ds-btn--amber" type="button" :disabled="exporting || !periodeKode" @click="exportData">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export .xlsx' }}
          </button>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="error = ''">Tutup</button>
      </div>

      <div v-if="notice" class="ds-callout ds-callout--green ds-mb-16">
        <span>{{ notice }}</span>
        <button class="ds-modal-close ds-right" type="button" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div class="kpa-import-grid">
        <div class="kpa-import-main">
          <!-- ============ Berkas & periode ============ -->
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">1. Berkas &amp; periode</h2>
                <p class="ds-section-sub">Unggah file keragaan, pilih periode tujuan, lalu jalankan pratinjau.</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ files.length }} berkas</span>
            </div>
            <div class="ds-card-body">
              <div
                class="kpa-dropzone"
                :class="{ 'is-dragging': dragOver }"
                @click="triggerPick"
                @dragover.prevent="dragOver = true"
                @dragleave.prevent="dragOver = false"
                @drop.prevent="onDrop"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: #7b8494;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                <div class="kpa-dropzone-title">Lepas file Excel di sini, atau klik untuk memilih</div>
                <div class="kpa-dropzone-sub">
                  .xlsx / .xls &middot; boleh beberapa berkas &middot; maks 50 MB per berkas &middot; belum diunggah ke server
                </div>
                <input ref="fileInput" type="file" accept=".xlsx,.xls" multiple style="display: none;" @change="onPick" />
              </div>

              <div v-if="files.length" class="kpa-file-list">
                <div v-for="(file, index) in files" :key="`${file.name}-${index}`" class="kpa-file-row">
                  <span class="kpa-file-icon">XLS</span>
                  <span class="kpa-file-name">{{ file.name }}</span>
                  <span class="kpa-file-size">{{ humanSize(file.size) }}</span>
                  <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus berkas" @click="removeFile(index)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              </div>

              <div class="kpa-form-grid kpa-form-grid--2 ds-mt-16">
                <label class="ds-field">
                  <span class="ds-label">Periode tujuan *</span>
                  <select v-model="periodeKode" class="ds-select" :disabled="loadingPeriode || !periodeList.length">
                    <option v-for="p in periodeList" :key="p.kode" :value="p.kode">
                      {{ p.label }} ({{ p.kode }})
                    </option>
                  </select>
                </label>
                <div class="ds-field">
                  <span class="ds-label">Mode import</span>
                  <label class="kpa-check">
                    <input v-model="lengkapi" type="checkbox" />
                    Lengkapi data yang sudah ada
                  </label>
                  <p class="kpa-hint" style="margin-top: 4px;">
                    Tanpa centang: mode <strong>ganti</strong>. Dengan centang: mode <strong>lengkapi</strong>.
                  </p>
                </div>
              </div>

              <div class="ds-row ds-gap-8 ds-wrap ds-mt-16">
                <button class="ds-btn ds-btn--navy" type="button" :disabled="busy || !files.length || !periodeKode" @click="runDryRun">
                  {{ busy ? 'Memproses...' : 'Jalankan pratinjau (dry run)' }}
                </button>
                <button class="ds-btn ds-btn--outline" type="button" :disabled="busy" @click="resetAll">Bersihkan</button>
                <span v-if="preview" class="ds-badge ds-badge--amber ds-right">DRY RUN &mdash; belum disimpan</span>
              </div>

              <p class="kpa-hint">
                Server hanya menerima field <code>file[]</code>; field <code>files[]</code> atau <code>files</code>
                ditolak 422. Gunakan template keragaan asli: kolom dibaca berdasarkan posisi, bukan nama header.
              </p>
            </div>
          </section>

          <!-- ============ Hasil simpan ============ -->
          <section v-if="saved" class="ds-card ds-mt-16">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Import selesai</h2>
                <p class="ds-section-sub">
                  {{ saved.label_periode || periodeLabel }} &middot; {{ fmtNum(saved.total?.baris_valid) }} baris valid
                </p>
              </div>
              <span class="ds-badge ds-badge--green">Tersimpan</span>
            </div>
            <div class="ds-card-body">
              <div v-if="saved.ringkasan_periode" class="kpa-result-grid">
                <div class="kpa-result-item">
                  <div class="kpa-result-value">{{ fmtNum(saved.ringkasan_periode.total) }}</div>
                  <div class="kpa-result-label">Total koperasi periode</div>
                </div>
                <div class="kpa-result-item">
                  <div class="kpa-result-value">{{ fmtNum(saved.ringkasan_periode.aktif) }}</div>
                  <div class="kpa-result-label">Aktif</div>
                </div>
                <div class="kpa-result-item">
                  <div class="kpa-result-value">{{ fmtNum(saved.ringkasan_periode.tidak_aktif) }}</div>
                  <div class="kpa-result-label">Tidak aktif</div>
                </div>
                <div class="kpa-result-item">
                  <div class="kpa-result-value">{{ fmtNum(saved.ringkasan_periode.baru) }}</div>
                  <div class="kpa-result-label">Baru</div>
                </div>
              </div>
              <div class="ds-row ds-gap-8 ds-wrap ds-mt-16">
                <button class="ds-btn ds-btn--navy" type="button" @click="go('/admin/koperasi/data')">
                  Lihat data koperasi
                </button>
                <button class="ds-btn ds-btn--outline" type="button" @click="resetAll">Import lagi</button>
              </div>
            </div>
          </section>

          <!-- ============ Pratinjau ============ -->
          <template v-if="preview">
            <section class="ds-card ds-mt-16">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">2. Pratinjau</h2>
                  <p class="ds-section-sub">
                    {{ preview.label_periode || periodeLabel }} &middot; mode {{ preview.mode || '—' }} &middot;
                    {{ preview.periode_ada ? 'periode sudah ada' : 'periode akan dibuat' }}
                  </p>
                </div>
                <span class="ds-badge" :class="validCount > 0 ? 'ds-badge--green' : 'ds-badge--amber'">
                  {{ fmtNum(validCount) }} baris valid
                </span>
              </div>
              <div class="ds-card-body">
                <div v-if="validCount === 0" class="ds-callout ds-callout--amber ds-mb-16">
                  <span>
                    Pratinjau tidak menemukan baris valid. Pastikan sheet bernama “keragaan” dan urutan kolom
                    sesuai template import asli sebelum menyimpan.
                  </span>
                </div>

                <div class="kpa-result-grid">
                  <div class="kpa-result-item">
                    <div class="kpa-result-value">{{ fmtNum(total.baris_dibaca) }}</div>
                    <div class="kpa-result-label">Baris dibaca</div>
                  </div>
                  <div class="kpa-result-item">
                    <div class="kpa-result-value">{{ fmtNum(total.baris_valid) }}</div>
                    <div class="kpa-result-label">Baris valid</div>
                  </div>
                  <div class="kpa-result-item">
                    <div class="kpa-result-value" style="color: var(--ds-green);">{{ fmtNum(total.dibuat) }}</div>
                    <div class="kpa-result-label">Dibuat</div>
                  </div>
                  <div class="kpa-result-item">
                    <div class="kpa-result-value">{{ fmtNum(total.diperbarui) }}</div>
                    <div class="kpa-result-label">Diperbarui</div>
                  </div>
                </div>

                <div v-if="proyeksi" class="kpa-projection ds-mt-16">
                  <div>
                    <div class="kpa-projection-title">Proyeksi periode setelah disimpan</div>
                    <div class="kpa-projection-sub">
                      Angka dihitung server dari data saat ini + baris valid pada pratinjau.
                    </div>
                  </div>
                  <div class="kpa-projection-values">
                    <span><strong>{{ fmtNum(proyeksi.total) }}</strong> total</span>
                    <span><strong>{{ fmtNum(proyeksi.aktif) }}</strong> aktif</span>
                    <span><strong>{{ fmtNum(proyeksi.tidak_aktif) }}</strong> tidak aktif</span>
                    <span><strong>{{ fmtNum(proyeksi.baru) }}</strong> baru</span>
                  </div>
                </div>

                <h3 class="kpa-preview-sub">Rincian pemeriksaan</h3>
                <div class="kpa-total-grid">
                  <div v-for="item in totalRows" :key="item.key" class="kpa-total-item">
                    <span class="kpa-total-label">{{ item.label }}</span>
                    <span class="kpa-total-value" :class="{ 'is-warn': item.warn && Number(total[item.key]) > 0 }">
                      {{ fmtNum(total[item.key]) }}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section v-if="berkas.length" class="ds-card ds-mt-16">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Berkas terbaca</h2>
                  <p class="ds-section-sub">Nama berkas sementara berasal dari server; nama asli ada pada daftar unggahan.</p>
                </div>
              </div>
              <div class="ds-table-wrap">
                <table class="ds-table">
                  <thead>
                    <tr>
                      <th>Berkas (server)</th>
                      <th>Sheet</th>
                      <th>Format</th>
                      <th class="kpa-num">Baris</th>
                      <th class="kpa-num">Galat</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in berkas" :key="index">
                      <td class="kpa-muted">{{ row.file || '—' }}</td>
                      <td>{{ row.sheet || '—' }}</td>
                      <td>{{ row.format || '—' }}</td>
                      <td class="kpa-num">{{ fmtNum(row.baris) }}</td>
                      <td class="kpa-num">
                        <span class="ds-badge" :class="(row.errors || []).length ? 'ds-badge--red' : 'ds-badge--green'">
                          {{ (row.errors || []).length }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section v-if="issues.length" class="ds-card ds-mt-16">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Galat baris</h2>
                  <p class="ds-section-sub">Baris dengan galat dilewati dan tidak disimpan.</p>
                </div>
                <span class="ds-badge ds-badge--red">{{ issues.length }}</span>
              </div>
              <div class="ds-table-wrap">
                <table class="ds-table">
                  <thead>
                    <tr>
                      <th>Baris</th>
                      <th>Nama</th>
                      <th>Pesan</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in issues" :key="index">
                      <td class="kpa-muted">{{ row.baris ?? row.row ?? '—' }}</td>
                      <td>{{ row.nama || '—' }}</td>
                      <td>{{ row.pesan || row.message || row.error || row.masalah || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section v-if="tanpaKecamatan.length || tanggalInvalid.length" class="ds-card ds-mt-16">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Perlu dilengkapi</h2>
                  <p class="ds-section-sub">
                    Baris tetap disimpan, tetapi kecamatan atau tanggal tidak terbaca.
                  </p>
                </div>
                <div class="ds-row ds-gap-8">
                  <span v-if="tanpaKecamatan.length" class="ds-badge ds-badge--amber">
                    {{ tanpaKecamatan.length }} tanpa kecamatan
                  </span>
                  <span v-if="tanggalInvalid.length" class="ds-badge ds-badge--amber">
                    {{ tanggalInvalid.length }} tanggal
                  </span>
                </div>
              </div>
              <div class="ds-table-wrap">
                <table class="ds-table">
                  <thead>
                    <tr>
                      <th>Jenis</th>
                      <th>Baris</th>
                      <th>Nama</th>
                      <th>Nilai terbaca</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in tanpaKecamatan" :key="`k-${index}`">
                      <td><span class="ds-badge ds-badge--amber">Kecamatan</span></td>
                      <td class="kpa-muted">{{ row.baris ?? '—' }}</td>
                      <td>{{ row.nama || '—' }}</td>
                      <td class="kpa-muted">{{ row.nilai || '—' }}</td>
                    </tr>
                    <tr v-for="(row, index) in tanggalInvalid" :key="`t-${index}`">
                      <td><span class="ds-badge ds-badge--amber">Tanggal</span></td>
                      <td class="kpa-muted">{{ row.baris ?? '—' }}</td>
                      <td>{{ row.nama || '—' }}</td>
                      <td class="kpa-muted">{{ row.nilai || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <div class="kpa-save-bar ds-mt-16">
              <div>
                <div class="kpa-save-title">
                  {{ fmtNum(validCount) }} baris siap disimpan ke periode {{ preview.label_periode || periodeLabel }}
                </div>
                <div class="kpa-save-sub">
                  Baris manual tidak ditimpa. Import ulang baris yang sama akan dilewati, bukan digandakan.
                </div>
              </div>
              <div class="ds-row ds-gap-8 ds-wrap">
                <button class="ds-btn ds-btn--outline" type="button" :disabled="busy" @click="resetPreview">Batal</button>
                <button class="ds-btn ds-btn--green" type="button" :disabled="busy || !canSave" @click="saveImport">
                  {{ busy ? 'Menyimpan...' : `Simpan ${fmtNum(validCount)} baris` }}
                </button>
              </div>
            </div>
          </template>
        </div>

        <!-- ============ Kolom panduan ============ -->
        <aside class="kpa-import-side">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Panduan singkat</h2>
                <p class="ds-section-sub">Urutan aman: unggah → pratinjau → simpan.</p>
              </div>
            </div>
            <div class="ds-card-body">
              <ol class="kpa-guide-list">
                <li><strong>Unggah</strong> satu atau beberapa berkas keragaan.</li>
                <li><strong>Pratinjau</strong> memakai <code>dry_run=1</code>; tidak ada yang disimpan.</li>
                <li><strong>Simpan</strong> memakai <code>dry_run=0</code> setelah angka valid diperiksa.</li>
              </ol>
              <div class="kpa-guide-block">
                <h4>Kunci unik</h4>
                <p>Nama + badan hukum + periode. Baris dengan kunci sama akan dilewati.</p>
              </div>
              <div class="kpa-guide-block">
                <h4>Mode ganti vs lengkapi</h4>
                <p>
                  Mode ganti (tanpa centang) memperbarui data hasil import. Mode lengkapi hanya mengisi
                  bagian yang kosong. Baris <strong>manual</strong> selalu dilewati.
                </p>
              </div>
              <div class="kpa-guide-block">
                <h4>Template</h4>
                <p>
                  Sheet harus mengandung kata “keragaan”. Kolom dibaca sesuai posisi template asli;
                  file hasil export belum tentu bisa diimpor ulang.
                </p>
              </div>
              <div class="kpa-guide-block">
                <h4>Privasi</h4>
                <p>Kolom kontak dibuang saat import. Pengurus hanya disimpan untuk admin.</p>
              </div>
            </div>
          </section>

          <section class="ds-card ds-mt-16">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Export</h2>
                <p class="ds-section-sub">Unduh data periode terpilih sebagai .xlsx.</p>
              </div>
            </div>
            <div class="ds-card-body">
              <label class="ds-field">
                <span class="ds-label">Periode</span>
                <select v-model="periodeKode" class="ds-select" :disabled="!periodeList.length">
                  <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
                </select>
              </label>
              <button class="ds-btn ds-btn--amber ds-mt-12" type="button" :disabled="exporting || !periodeKode" @click="exportData">
                {{ exporting ? 'Mengekspor...' : 'Unduh .xlsx' }}
              </button>
              <p class="kpa-hint">
                Nama unduhan disusun dari periode aktif karena server selalu menamai berkas
                “koperasi-periode-&lt;id&gt;”.
              </p>
            </div>
          </section>

          <div class="ds-callout ds-callout--amber ds-mt-16">
            <span>
              Menghapus periode yang masih berisi koperasi akan ditolak server. Hapus datanya lebih dulu
              melalui menu Koperasi.
            </span>
          </div>
        </aside>
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getPeriodeAdmin,
  importKoperasi,
  exportKoperasi,
  fmtNum,
  safeFilePart,
  downloadBlob
} from '../koperasiApi'

const MAX_SIZE = 50 * 1024 * 1024

const TOTAL_LABELS = [
  { key: 'baris_dibaca', label: 'Baris dibaca' },
  { key: 'baris_valid', label: 'Baris valid' },
  { key: 'dibuat', label: 'Dibuat' },
  { key: 'diperbarui', label: 'Diperbarui' },
  { key: 'dilewati_manual', label: 'Dilewati (manual)' },
  { key: 'dilewati_sudah_ada', label: 'Dilewati (sudah ada)' },
  { key: 'dihapus', label: 'Dihapus' },
  { key: 'tanpa_kecamatan', label: 'Tanpa kecamatan', warn: true },
  { key: 'tanpa_kelompok', label: 'Tanpa kelompok', warn: true },
  { key: 'tanggal_tidak_terbaca', label: 'Tanggal tidak terbaca', warn: true },
  { key: 'kontak_dibuang', label: 'Kontak dibuang (PII)' },
  { key: 'duplikat_dalam_berkas', label: 'Duplikat dalam berkas', warn: true },
  { key: 'cocok_badan_hukum', label: 'Cocok badan hukum' }
]

export default {
  name: 'KoperasiAdminImportView',
  components: { AdminLayout },
  data() {
    return {
      TOTAL_LABELS,
      loadingPeriode: true,
      periodeList: [],
      periodeKode: '',
      files: [],
      dragOver: false,
      lengkapi: false,
      busy: false,
      exporting: false,
      preview: null,
      saved: null,
      error: '',
      notice: ''
    }
  },
  computed: {
    periodeLabel() {
      const found = this.periodeList.find((p) => p.kode === this.periodeKode)
      return found ? found.label : ''
    },
    total() {
      return (this.preview && this.preview.total) || {}
    },
    validCount() {
      return Number(this.total.baris_valid) || 0
    },
    canSave() {
      return !!this.preview && this.validCount > 0 && !this.busy
    },
    proyeksi() {
      return (this.preview && this.preview.proyeksi_periode) || null
    },
    berkas() {
      return Array.isArray(this.preview?.berkas) ? this.preview.berkas : []
    },
    issues() {
      return Array.isArray(this.preview?.errors) ? this.preview.errors : []
    },
    tanpaKecamatan() {
      return Array.isArray(this.preview?.tanpa_kecamatan) ? this.preview.tanpa_kecamatan : []
    },
    tanggalInvalid() {
      return Array.isArray(this.preview?.tanggal_tidak_terbaca) ? this.preview.tanggal_tidak_terbaca : []
    },
    totalRows() {
      return TOTAL_LABELS
    }
  },
  async created() {
    await this.loadPeriode()
  },
  methods: {
    fmtNum,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    humanSize(bytes) {
      const size = Number(bytes)
      if (!Number.isFinite(size) || size <= 0) return '0 KB'
      if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`
      return `${Math.max(1, Math.round(size / 1024))} KB`
    },
    handleAuthError(err) {
      if (err && err.status === 401) {
        this.$router.replace('/login')
        return true
      }
      return false
    },
    async loadPeriode() {
      this.loadingPeriode = true
      try {
        const rows = await getPeriodeAdmin()
        this.periodeList = [...rows].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
        if (!this.periodeKode) this.periodeKode = this.periodeList[0]?.kode || ''
      } catch (err) {
        if (!this.handleAuthError(err)) {
          this.error = err.message || 'Gagal memuat daftar periode.'
        }
      } finally {
        this.loadingPeriode = false
      }
    },
    triggerPick() {
      if (this.busy) return
      if (this.$refs.fileInput) this.$refs.fileInput.click()
    },
    onPick(event) {
      const picked = Array.from(event.target.files || [])
      picked.forEach((file) => this.acceptFile(file))
      event.target.value = ''
    },
    onDrop(event) {
      this.dragOver = false
      const dropped = Array.from((event.dataTransfer && event.dataTransfer.files) || [])
      dropped.forEach((file) => this.acceptFile(file))
    },
    acceptFile(file) {
      this.error = ''
      this.notice = ''
      if (!/\.(xlsx|xls)$/i.test(file.name)) {
        this.error = `“${file.name}” bukan .xlsx atau .xls.`
        return
      }
      if (file.size > MAX_SIZE) {
        this.error = `“${file.name}” melebihi 50 MB.`
        return
      }
      const duplicate = this.files.some(
        (row) => row.name === file.name && row.size === file.size && row.lastModified === file.lastModified
      )
      if (duplicate) return
      this.files = [...this.files, file]
      this.preview = null
      this.saved = null
    },
    removeFile(index) {
      this.files = this.files.filter((_, i) => i !== index)
      this.preview = null
      this.saved = null
    },
    resetPreview() {
      this.preview = null
      this.notice = ''
    },
    resetAll() {
      if (this.busy) return
      this.files = []
      this.preview = null
      this.saved = null
      this.error = ''
      this.notice = ''
      this.lengkapi = false
    },
    async runDryRun() {
      if (this.busy || !this.files.length) return
      if (!this.periodeKode) {
        this.error = 'Periode tujuan wajib dipilih.'
        return
      }
      this.busy = true
      this.error = ''
      this.notice = ''
      this.saved = null
      try {
        const result = await importKoperasi({
          files: this.files,
          periode: this.periodeKode,
          lengkapi: this.lengkapi,
          dryRun: true
        })
        this.preview = result
        if (result && result.message) this.notice = result.message
      } catch (err) {
        if (!this.handleAuthError(err)) {
          this.error = err.message || 'Pratinjau import gagal.'
        }
      } finally {
        this.busy = false
      }
    },
    async saveImport() {
      if (!this.canSave) return
      this.busy = true
      this.error = ''
      this.notice = ''
      try {
        const result = await importKoperasi({
          files: this.files,
          periode: this.periodeKode,
          lengkapi: this.lengkapi,
          dryRun: false
        })
        this.saved = result
        this.preview = null
        this.notice = result?.message || 'Import koperasi selesai.'
      } catch (err) {
        if (!this.handleAuthError(err)) {
          this.error = err.message || 'Import gagal disimpan.'
        }
      } finally {
        this.busy = false
      }
    },
    async exportData() {
      if (this.exporting || !this.periodeKode) return
      this.exporting = true
      this.error = ''
      try {
        const periode = this.periodeList.find((p) => p.kode === this.periodeKode)
        const { blob } = await exportKoperasi({ periode_id: periode?.id })
        const name = `koperasi-${safeFilePart(this.periodeLabel, 'semua-periode')}.xlsx`
        downloadBlob(blob, name)
        this.notice = `Export dimulai: ${name}.`
      } catch (err) {
        if (!this.handleAuthError(err)) {
          this.error = err.message || 'Export gagal.'
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>

<style scoped>
@import './koperasiAdmin.css';
</style>
