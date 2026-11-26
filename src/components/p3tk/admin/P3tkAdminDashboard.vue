<template>
  <AdminLayout group="p3tk" title="Admin P3TK">
    <main class="p3a-page">
      <div class="p3a-head">
        <div>
          <h1 class="p3a-title">Dasbor P3TK</h1>
          <p class="p3a-sub">
            Pencari kerja, pekerja migran, pekerja ditempatkan, dan BKK. Angka ringkasan
            memakai total resmi endpoint statistik per periode, bukan penjumlahan ulang
            antarbaris.
          </p>
        </div>
        <div class="p3a-actions">
          <a class="ds-btn ds-btn--outline" href="/p3tk" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Situs Publik
          </a>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/admin/p3tk/pencaker')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
            Kelola Data
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan P3TK...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <button class="ds-kpi-card p3a-kpi-link" type="button" @click="go('/admin/p3tk/pencaker')">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(pencakerTotal) }}</div>
            <div class="ds-kpi-label">Pencaker</div>
            <div class="ds-kpi-note">terdaftar {{ pencakerPeriod }}</div>
          </button>
          <button class="ds-kpi-card p3a-kpi-link" type="button" @click="go('/admin/p3tk/pmi')">
            <div class="ds-kpi-value">{{ fmtNum(pmiTotal) }}</div>
            <div class="ds-kpi-label">PMI</div>
            <div class="ds-kpi-note">penempatan {{ pmiPeriod }}</div>
          </button>
          <button class="ds-kpi-card p3a-kpi-link" type="button" @click="go('/admin/p3tk/ditempatkan')">
            <div class="ds-kpi-value">{{ fmtNum(ditTotal) }}</div>
            <div class="ds-kpi-label">Ditempatkan</div>
            <div class="ds-kpi-note">{{ ditYearsLabel }}</div>
          </button>
          <button class="ds-kpi-card p3a-kpi-link" type="button" @click="go('/admin/p3tk/bkk')">
            <div class="ds-kpi-value">{{ fmtNum(bkkTotal) }}</div>
            <div class="ds-kpi-label">BKK</div>
            <div class="ds-kpi-note">{{ smkCount }} SMK &middot; {{ ptCount }} PT</div>
          </button>
        </div>

        <div class="p3a-dash-grid">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pendaftaran Pencaker {{ chartYear }}</h2>
                <p class="ds-section-sub">
                  12 bulan &middot; total {{ fmtNum(chartTotal) }} &middot; angka resmi server
                </p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ chartYear }}</span>
            </div>
            <div class="ds-card-body">
              <div v-if="chartTotal" class="p3a-chart">
                <div v-for="row in chartRows" :key="row.bulan" class="p3a-chart-col">
                  <span class="p3a-chart-value">{{ row.total }}</span>
                  <div class="p3a-chart-bar-wrap">
                    <div
                      class="p3a-chart-bar"
                      :class="{ 'is-empty': !row.total }"
                      :style="{ height: barHeight(row.total, chartMax) }"
                    ></div>
                  </div>
                  <span class="p3a-chart-label">{{ monthLabel(row.bulan, true) }}</span>
                </div>
              </div>
              <div v-else class="p3a-empty">
                Belum ada pendaftaran pencaker pada {{ chartYear }}.
              </div>
              <p class="ds-note ds-mt-12">
                Bulan tanpa data digambar sebagai batang kosong — itu 0 yang sah, bukan
                data hilang. Total tahunan mengikuti angka resmi server.
              </p>
            </div>
          </section>

          <aside class="p3a-attention">
            <h2 class="p3a-attention-title">Perlu Perhatian</h2>
            <div v-for="item in attention" :key="item.label" class="p3a-attention-item">
              <div class="p3a-attention-value">{{ item.value }}</div>
              <div class="p3a-attention-label">{{ item.label }}</div>
            </div>
            <p class="p3a-attention-note">
              Panel ini hanya memuat angka yang dapat dihitung penuh dari API. Cacah per
              baris pada daftar admin dibatasi 15 baris per halaman, sehingga tidak
              dijadikan angka total.
            </p>
          </aside>
        </div>

        <section class="ds-card p3a-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pratinjau Pencaker {{ previewYear }}</h2>
              <p class="ds-section-sub">
                5 baris pertama dari {{ fmtNum(previewTotal) }} baris tahun {{ previewYear }}
                &middot; urutan mengikuti server (bukan terbaru)
              </p>
            </div>
            <button class="ds-link" type="button" @click="go('/admin/p3tk/pencaker')">
              Lihat semua &rarr;
            </button>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table p3a-dash-table">
              <thead>
                <tr>
                  <th>Pencaker</th>
                  <th>Tahun</th>
                  <th>Bulan</th>
                  <th>Pendidikan</th>
                  <th>Telepon</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in previewRows" :key="row.id">
                  <td>
                    <div class="p3a-name">{{ row.nama || '—' }}</div>
                    <div class="p3a-name-sub">{{ row.tempat_lahir || 'Tempat lahir belum diisi' }}</div>
                    <div class="p3a-cell-sub">
                      {{ row.tahun || '—' }} {{ monthLabel(row.bulan) }}
                      &middot; {{ row.pendidikan?.nama || 'Pendidikan belum diisi' }}
                      &middot; {{ maskPhone(row.telepon) }}
                    </div>
                  </td>
                  <td class="p3a-muted">{{ row.tahun || '—' }}</td>
                  <td class="p3a-muted">{{ monthLabel(row.bulan) }}</td>
                  <td class="p3a-muted">{{ row.pendidikan?.nama || '—' }}</td>
                  <td class="p3a-muted">{{ maskPhone(row.telepon) }}</td>
                </tr>
                <tr v-if="!previewRows.length">
                  <td colspan="5" class="p3a-empty">
                    Belum ada pencaker pada tahun {{ previewYear }}.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p class="ds-note ds-mt-16">
          <strong>Catatan:</strong> nama dan telepon hanya tampil di area admin; telepon
          disamarkan di tabel dan utuh hanya pada panel info. Halaman publik tidak memuat
          identitas pribadi.
        </p>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getPencakerStats,
  getPencakerYears,
  getPmiStats,
  getPmiYears,
  getDitempatkanStats,
  getDitempatkanYears,
  getBkkAll,
  getAdminPencaker,
  fmtNum,
  monthLabel,
  maskPhone
} from '../p3tkApi'

export default {
  name: 'P3tkAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      pencakerTotal: 0,
      pencakerYears: [],
      pmiTotal: 0,
      pmiYears: [],
      ditTotal: 0,
      ditYears: [],
      ditStats: {},
      bkkRows: [],
      chartYear: 2025,
      chartTotal: 0,
      chartRows: [],
      previewYear: 2025,
      previewTotal: 0,
      previewRows: []
    }
  },
  computed: {
    bkkTotal() {
      return this.bkkRows.length
    },
    smkCount() {
      return this.bkkRows.filter((row) => row.kategori === 'smk').length
    },
    ptCount() {
      return this.bkkRows.filter((row) => row.kategori === 'perguruan_tinggi').length
    },
    chartMax() {
      return this.chartRows.reduce((max, row) => Math.max(max, Number(row.total) || 0), 0)
    },
    pencakerPeriod() {
      return this.periodRange(this.pencakerYears)
    },
    pmiPeriod() {
      return this.periodRange(this.pmiYears)
    },
    ditYearsLabel() {
      if (!this.ditYears.length) return 'belum ada tahun data'
      if (this.ditYears.length === 1) return `hanya tahun ${this.ditYears[0]}`
      return this.periodRange(this.ditYears)
    },
    bkkWithoutSecond() {
      return this.bkkRows.filter((row) => !String(row.surat_tanda_daftar_2 || '').trim()).length
    },
    ditWithoutPendidikan() {
      const rows = Array.isArray(this.ditStats.by_pendidikan) ? this.ditStats.by_pendidikan : []
      const found = rows.find((row) => row.nama === 'Tidak diketahui')
      return found ? Number(found.total) || 0 : 0
    },
    attention() {
      return [
        {
          value: fmtNum(this.pmiYears.length),
          label: `Tahun data PMI${this.pmiYears.length ? ` (${this.periodRange(this.pmiYears)})` : ''}`
        },
        {
          value: fmtNum(this.ditYears.length),
          label: `Tahun data pekerja ditempatkan${this.ditYears.length ? ` (${this.ditYears.join(', ')})` : ''}`
        },
        {
          value: fmtNum(this.ditWithoutPendidikan),
          label: 'Pekerja ditempatkan tanpa pendidikan tercatat'
        },
        {
          value: fmtNum(this.bkkWithoutSecond),
          label: `BKK tanpa surat tanda daftar kedua (dari ${this.bkkTotal} instansi)`
        }
      ]
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    monthLabel,
    maskPhone,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    periodRange(years) {
      if (!years.length) return '—'
      if (years.length === 1) return String(years[0])
      const sorted = [...years].sort((a, b) => a - b)
      return `${sorted[0]}–${sorted[sorted.length - 1]}`
    },
    barHeight(value, max) {
      const n = Number(value) || 0
      if (!max) return '3px'
      return `${Math.max(3, Math.round((n / max) * 100))}%`
    },
    normalizeMonths(rows) {
      const map = new Map()
      ;(Array.isArray(rows) ? rows : []).forEach((row) => {
        map.set(Number(row.bulan), Number(row.total) || 0)
      })
      return Array.from({ length: 12 }, (_, i) => ({
        bulan: i + 1,
        total: map.get(i + 1) || 0
      }))
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [pencaker, pmi, dit, bkk, pYears, mYears, dYears] = await Promise.all([
          getPencakerStats(),
          getPmiStats(),
          getDitempatkanStats(),
          getBkkAll(),
          getPencakerYears(),
          getPmiYears(),
          getDitempatkanYears()
        ])
        this.pencakerTotal = Number(pencaker.total) || 0
        this.pencakerYears = pYears
        this.pmiTotal = Number(pmi.total) || 0
        this.pmiYears = mYears
        this.ditTotal = Number(dit.total) || 0
        this.ditYears = dYears
        this.ditStats = dit || {}
        this.bkkRows = bkk.rows

        this.chartYear = pYears.includes(2025) ? 2025 : Math.max(...pYears, 2025)
        const chart = this.chartYear === 2025 ? pencaker : await getPencakerStats({ tahun: this.chartYear })
        this.chartRows = this.normalizeMonths(chart.by_bulan)
        this.chartTotal = Number(chart.total) || 0

        this.previewYear = pYears.length ? Math.max(...pYears) : this.chartYear
        const preview = await getAdminPencaker({ tahun: this.previewYear })
        this.previewTotal = preview.total
        this.previewRows = preview.data.slice(0, 5)
      } catch (err) {
        if (err && err.status === 401) {
          this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
          return
        }
        this.error = err.message || 'Gagal memuat ringkasan P3TK.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
