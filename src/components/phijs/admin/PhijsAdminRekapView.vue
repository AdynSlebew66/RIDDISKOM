<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Rekap Pengaduan</h1>
          <p class="pha-sub">
            12 baris bulan selalu tampil; bulan tanpa data = 0 yang sah (bukan celah data).
            Angka diambil dari rekap resmi server untuk tahun terpilih.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--amber" type="button" :disabled="exporting" @click="exportData">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export' }}
          </button>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <div class="ds-card">
        <div class="pha-filter-row">
          <label class="ds-field pha-date-field">
            <span class="ds-label">Tahun</span>
            <select v-model="tahun" class="ds-select" @change="loadYear">
              <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
            </select>
          </label>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="goArsip">
            Buka arsip pengaduan
          </button>
        </div>
        <p class="pha-filter-note">
          Rekap mengikuti tahun pengaduan dibuat. Tahun tanpa pengaduan tetap ditampilkan agar
          terlihat jelas bahwa angkanya nol.
        </p>
      </div>

      <div v-if="loading" class="ds-loading ds-mt-16">
        <span class="ds-spin"></span>
        Memuat rekap pengaduan...
      </div>

      <template v-else>
        <div class="pha-rekap-grid ds-mt-16">
          <article class="pha-klas-card">
            <div class="pha-klas-name">Total {{ tahun }}</div>
            <div class="pha-klas-value">{{ fmtNum(total) }}</div>
            <div class="pha-klas-pct">pengaduan masuk</div>
          </article>
          <article class="pha-klas-card">
            <div class="pha-klas-name">Baru</div>
            <div class="pha-klas-value">{{ fmtNum(perStatus.baru) }}</div>
            <div class="pha-klas-pct">{{ fmtPct(perStatus.baru, total) }} dari total</div>
          </article>
          <article class="pha-klas-card">
            <div class="pha-klas-name">Diproses</div>
            <div class="pha-klas-value">{{ fmtNum(perStatus.diproses) }}</div>
            <div class="pha-klas-pct">{{ fmtPct(perStatus.diproses, total) }} dari total</div>
          </article>
          <article class="pha-klas-card">
            <div class="pha-klas-name">Selesai</div>
            <div class="pha-klas-value ds-kpi-value--green">{{ fmtNum(perStatus.selesai) }}</div>
            <div class="pha-klas-pct">{{ fmtPct(perStatus.selesai, total) }} dari total</div>
          </article>
          <article class="pha-klas-card">
            <div class="pha-klas-name">Ditolak</div>
            <div class="pha-klas-value">{{ fmtNum(perStatus.ditolak) }}</div>
            <div class="pha-klas-pct">{{ fmtPct(perStatus.ditolak, total) }} dari total</div>
          </article>
        </div>

        <div class="pha-rekap-layout">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pengaduan per Bulan — {{ tahun }}</h2>
                <p class="ds-section-sub">
                  {{ fmtNum(total) }} pengaduan pada {{ tahun }}.
                  <template v-if="activeMonths"> {{ activeMonths }} bulan berisi data.</template>
                </p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="pha-chart">
                <div v-for="row in perBulan" :key="row.bulan" class="pha-chart-col">
                  <span class="pha-chart-value">{{ fmtNum(row.total) }}</span>
                  <div class="pha-chart-bar-wrap">
                    <div
                      class="pha-chart-bar"
                      :class="{ 'is-empty': !row.total }"
                      :style="{ height: barHeight(row.total) }"
                      :title="`${row.nama_bulan}: ${fmtNum(row.total)} pengaduan`"
                    ></div>
                  </div>
                  <span class="pha-chart-label">{{ monthShort(row.bulan) }}</span>
                </div>
              </div>
              <p class="pha-note">
                Bulan tanpa batang tetap ditampilkan sebagai 0. Bar bertingkat menandakan tidak ada
                pengaduan pada bulan tersebut.
              </p>
            </div>
          </section>

          <aside class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Status &amp; Jenis Kelamin</h2>
                <p class="ds-section-sub">Ringkasan tahun {{ tahun }}</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="pha-rekap-status">
                <div class="pha-rekap-status-row">
                  <span class="pha-rekap-dot is-amber"></span>
                  <span class="pha-rekap-status-name">Baru</span>
                  <span class="pha-rekap-status-value">{{ fmtNum(perStatus.baru) }}</span>
                </div>
                <div class="pha-rekap-status-row">
                  <span class="pha-rekap-dot is-navy"></span>
                  <span class="pha-rekap-status-name">Diproses</span>
                  <span class="pha-rekap-status-value">{{ fmtNum(perStatus.diproses) }}</span>
                </div>
                <div class="pha-rekap-status-row">
                  <span class="pha-rekap-dot is-green"></span>
                  <span class="pha-rekap-status-name">Selesai</span>
                  <span class="pha-rekap-status-value">{{ fmtNum(perStatus.selesai) }}</span>
                </div>
                <div class="pha-rekap-status-row">
                  <span class="pha-rekap-dot is-red"></span>
                  <span class="pha-rekap-status-name">Ditolak</span>
                  <span class="pha-rekap-status-value">{{ fmtNum(perStatus.ditolak) }}</span>
                </div>
              </div>
              <div class="ds-detail-grid ds-mt-16">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Laki-laki (L)</div>
                  <div class="ds-detail-value">{{ fmtNum(perJenisKelamin.L) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Perempuan (P)</div>
                  <div class="ds-detail-value">{{ fmtNum(perJenisKelamin.P) }}</div>
                </div>
              </div>
              <p class="pha-note">
                Jenis kelamin hanya yang tercatat pada form pengaduan.
              </p>
            </div>
          </aside>
        </div>

        <section class="ds-card pha-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Rincian 12 Bulan</h2>
              <p class="ds-section-sub">Selalu 12 baris, termasuk bulan bernilai nol.</p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} pengaduan</span>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Bulan</th>
                  <th class="is-num">Total</th>
                  <th class="is-num">Baru</th>
                  <th class="is-num">Diproses</th>
                  <th class="is-num">Selesai</th>
                  <th class="is-num">Ditolak</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in perBulan" :key="row.bulan">
                  <td class="pha-strong">{{ row.nama_bulan || monthLabel(row.bulan) }}</td>
                  <td class="is-num pha-strong">{{ fmtNum(row.total) }}</td>
                  <td class="is-num">{{ fmtNum(row.baru) }}</td>
                  <td class="is-num">{{ fmtNum(row.diproses) }}</td>
                  <td class="is-num">{{ fmtNum(row.selesai) }}</td>
                  <td class="is-num">{{ fmtNum(row.ditolak) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td class="pha-strong">Total {{ tahun }}</td>
                  <td class="is-num pha-strong">{{ fmtNum(total) }}</td>
                  <td class="is-num">{{ fmtNum(perStatus.baru) }}</td>
                  <td class="is-num">{{ fmtNum(perStatus.diproses) }}</td>
                  <td class="is-num">{{ fmtNum(perStatus.selesai) }}</td>
                  <td class="is-num">{{ fmtNum(perStatus.ditolak) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getPengaduanRekap,
  exportPengaduan,
  fmtNum,
  fmtPct,
  monthLabel,
  BULAN_OPTIONS,
  downloadBlob,
  exportFilename
} from '../phijsApi'

function emptyMonths() {
  return BULAN_OPTIONS.map((item) => ({
    bulan: item.value,
    nama_bulan: item.label,
    total: 0,
    baru: 0,
    diproses: 0,
    selesai: 0,
    ditolak: 0
  }))
}

export default {
  name: 'PhijsAdminRekapView',
  components: { AdminLayout },
  data() {
    const now = new Date()
    return {
      loading: true,
      error: '',
      exporting: false,
      yearOptions: [now.getFullYear()],
      tahun: now.getFullYear(),
      total: 0,
      perStatus: { baru: 0, diproses: 0, selesai: 0, ditolak: 0 },
      perJenisKelamin: { L: 0, P: 0 },
      perBulan: emptyMonths()
    }
  },
  computed: {
    activeMonths() {
      return this.perBulan.filter((row) => Number(row.total) > 0).length
    },
    maxBulan() {
      return this.perBulan.reduce((max, row) => Math.max(max, Number(row.total) || 0), 0)
    }
  },
  async created() {
    const queryTahun = Number(this.$route.query.tahun)
    if (Number.isFinite(queryTahun) && queryTahun > 0) {
      this.tahun = queryTahun
      if (!this.yearOptions.includes(queryTahun)) this.yearOptions.push(queryTahun)
    }
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    monthLabel,
    monthShort(bulan) {
      return monthLabel(bulan, true)
    },
    barHeight(value) {
      const max = this.maxBulan
      if (!max) return '3px'
      const pct = Math.max(3, Math.round(((Number(value) || 0) / max) * 100))
      return `${pct}%`
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    applyRekap(data) {
      const payload = data || {}
      this.total = Number(payload.total) || 0
      this.perStatus = { baru: 0, diproses: 0, selesai: 0, ditolak: 0, ...(payload.per_status || {}) }
      this.perJenisKelamin = { L: 0, P: 0, ...(payload.per_jenis_kelamin || {}) }
      const months = Array.isArray(payload.per_bulan) ? payload.per_bulan : []
      if (months.length) {
        const byMonth = new Map(months.map((row) => [Number(row.bulan), row]))
        this.perBulan = BULAN_OPTIONS.map((item) => {
          const found = byMonth.get(Number(item.value))
          return {
            bulan: item.value,
            nama_bulan: (found && found.nama_bulan) || item.label,
            total: Number(found && found.total) || 0,
            baru: Number(found && found.baru) || 0,
            diproses: Number(found && found.diproses) || 0,
            selesai: Number(found && found.selesai) || 0,
            ditolak: Number(found && found.ditolak) || 0
          }
        })
      } else {
        this.perBulan = emptyMonths()
      }
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const overview = await getPengaduanRekap()
        const years = (overview.per_tahun || [])
          .map((item) => Number(item && item.tahun))
          .filter((year) => Number.isFinite(year) && year > 0)
        const set = new Set([...this.yearOptions, ...years])
        this.yearOptions = [...set].sort((a, b) => b - a)
        if (years.length && !years.includes(Number(this.tahun))) {
          this.tahun = Math.max(...years)
        }
        await this.fetchYear()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat rekap pengaduan.'
        this.applyRekap(null)
      } finally {
        this.loading = false
      }
    },
    async loadYear() {
      this.loading = true
      this.error = ''
      try {
        await this.fetchYear()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat rekap pengaduan.'
        this.applyRekap(null)
      } finally {
        this.loading = false
      }
    },
    async fetchYear() {
      const data = await getPengaduanRekap(Number(this.tahun))
      this.applyRekap(data)
    },
    goArsip() {
      this.$router.push({ path: '/admin/phijs/pengaduan', query: { tahun: this.tahun } })
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const result = await exportPengaduan({ tahun: this.tahun })
        const filename = exportFilename('pengaduan', [this.tahun])
        downloadBlob(result.blob, filename)
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal mengekspor rekap pengaduan.'
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
