<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="p3-hero">
      <div class="ds-container p3-hero-inner">
        <span class="p3-hero-badge">Bidang P3TK</span>
        <h1 class="p3-hero-title">Pelatihan &amp; Penempatan Tenaga Kerja</h1>
        <p class="p3-hero-sub">
          <span class="is-dim">~</span>
          Pencari Kerja, PMI, BKK
          <span class="is-dim">~</span>
        </p>
        <p class="p3-hero-desc">
          Pembinaan, pelatihan, dan penempatan tenaga kerja Kota Banjarmasin.
        </p>
        <div class="p3-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/p3tk/pencaker')">
            Statistik Ketenagakerjaan
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="go('/p3tk/bkk')">
            Daftar BKK
          </button>
        </div>
      </div>
      <div class="p3-hero-curve"></div>
    </section>

    <main class="ds-container p3-body">
      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan ketenagakerjaan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <section class="p3-section">
          <div class="p3-section-head">
            <div>
              <span class="ds-eyebrow">Ringkasan</span>
              <h2 class="ds-section-title">Ringkasan Ketenagakerjaan</h2>
              <p class="ds-section-sub">
                {{ pencakerPeriod }} &middot; {{ pmiPeriod }} &middot; {{ ditPeriod }}
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">Data per periode</span>
          </div>

          <div class="ds-kpi-grid ds-kpi-grid--4">
            <button class="ds-kpi-card p3-kpi-link" type="button" @click="go('/p3tk/pencaker')">
              <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(pencakerTotal) }}</div>
              <div class="ds-kpi-label">Pencari kerja</div>
              <div class="ds-kpi-note">terdaftar {{ pencakerPeriodShort }}</div>
            </button>
            <button class="ds-kpi-card p3-kpi-link" type="button" @click="go('/p3tk/pmi')">
              <div class="ds-kpi-value">{{ fmtNum(pmiTotal) }}</div>
              <div class="ds-kpi-label">Pekerja migran</div>
              <div class="ds-kpi-note">penempatan {{ pmiPeriodShort }}</div>
            </button>
            <button class="ds-kpi-card p3-kpi-link" type="button" @click="go('/p3tk/ditempatkan')">
              <div class="ds-kpi-value">{{ fmtNum(ditTotal) }}</div>
              <div class="ds-kpi-label">Ditempatkan</div>
              <div class="ds-kpi-note">{{ ditPeriodShort }}</div>
            </button>
            <button class="ds-kpi-card p3-kpi-link" type="button" @click="go('/p3tk/bkk')">
              <div class="ds-kpi-value">{{ fmtNum(bkkTotal) }}</div>
              <div class="ds-kpi-label">BKK</div>
              <div class="ds-kpi-note">{{ smkCount }} SMK &middot; {{ ptCount }} PT</div>
            </button>
          </div>
        </section>

        <section class="ds-card p3-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pendaftaran Pencaker {{ chartYear }}</h2>
              <p class="ds-section-sub">
                12 bulan &middot; total {{ fmtNum(chartTotal) }}
              </p>
            </div>
            <button class="ds-link" type="button" @click="go('/p3tk/pencaker')">
              Lihat statistik &rarr;
            </button>
          </div>
          <div class="ds-card-body">
            <div v-if="chartTotal" class="p3-month-chart">
              <div v-for="row in chartRows" :key="row.bulan" class="p3-month-col">
                <span class="p3-month-value">{{ row.total }}</span>
                <div class="p3-month-bar-wrap">
                  <div
                    class="p3-month-bar"
                    :class="{ 'is-empty': !row.total }"
                    :style="{ height: barHeight(row.total, chartMax) }"
                  ></div>
                </div>
                <span class="p3-month-label">{{ monthLabel(row.bulan, true) }}</span>
              </div>
            </div>
            <div v-else class="p3-empty">
              Belum ada pendaftaran pencaker pada {{ chartYear }}.
            </div>
            <p class="p3-note">
              Bulan tanpa data ditampilkan sebagai 0 yang sah, bukan data hilang. Total
              memakai angka resmi server untuk tahun tersebut.
            </p>
          </div>
        </section>

        <section class="p3-section">
          <div class="p3-section-head">
            <div>
              <span class="ds-eyebrow">Layanan</span>
              <h2 class="ds-section-title">Layanan Ketenagakerjaan</h2>
              <p class="ds-section-sub">
                Statistik dan daftar resmi tiap layanan, diperbarui per periode.
              </p>
            </div>
          </div>

          <div class="p3-link-grid">
            <button class="p3-link-card" type="button" @click="go('/p3tk/pencaker')">
              <span class="p3-link-value">{{ fmtNum(pencakerTotal) }}</span>
              <span class="p3-link-label">Pencari Kerja</span>
              <span class="p3-link-note">terdaftar {{ pencakerPeriodShort }}</span>
              <span class="p3-link-arrow">Statistik &rarr;</span>
            </button>
            <button class="p3-link-card" type="button" @click="go('/p3tk/pmi')">
              <span class="p3-link-value">{{ fmtNum(pmiTotal) }}</span>
              <span class="p3-link-label">Pekerja Migran</span>
              <span class="p3-link-note">penempatan {{ pmiPeriodShort }}</span>
              <span class="p3-link-arrow">Statistik &rarr;</span>
            </button>
            <button class="p3-link-card" type="button" @click="go('/p3tk/ditempatkan')">
              <span class="p3-link-value">{{ fmtNum(ditTotal) }}</span>
              <span class="p3-link-label">Pekerja Ditempatkan</span>
              <span class="p3-link-note">{{ ditPeriodShort }}</span>
              <span class="p3-link-arrow">Statistik &rarr;</span>
            </button>
            <button class="p3-link-card" type="button" @click="go('/p3tk/bkk')">
              <span class="p3-link-value">{{ fmtNum(bkkTotal) }}</span>
              <span class="p3-link-label">BKK</span>
              <span class="p3-link-note">{{ smkCount }} SMK &middot; {{ ptCount }} PT</span>
              <span class="p3-link-arrow">Daftar &rarr;</span>
            </button>
          </div>
        </section>

        <section class="p3-datanote">
          <div>
            <span class="ds-eyebrow">Catatan Data</span>
            <h2>{{ ditYearsLabel }} satu-satunya tahun penempatan</h2>
            <p>
              Data pekerja ditempatkan hanya tersedia untuk {{ ditYearsLabel }}, sehingga
              halaman statistik menampilkan komposisi, bukan tren multi-tahun. Grafik tren
              tidak ditampilkan agar tidak memberi kesan perbandingan antar tahun.
            </p>
            <button class="ds-btn ds-btn--ghost-light ds-btn--sm ds-mt-16" type="button" @click="go('/p3tk/ditempatkan')">
              Lihat Statistik &rarr;
            </button>
          </div>
          <div class="p3-datanote-side">
            <div class="p3-datanote-big">{{ ditYearsLabel }}</div>
            <p>
              Periode resmi data penempatan. Angka kosong pada tahun lain bukan nol, tetapi
              belum tersedia di sumber data.
            </p>
          </div>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPencakerStats,
  getPencakerYears,
  getPmiStats,
  getPmiYears,
  getDitempatkanStats,
  getDitempatkanYears,
  getBkkAll,
  fmtNum,
  monthLabel
} from './p3tkApi'

export default {
  name: 'P3tkHomeView',
  components: { PortalPublicLayout },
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
      bkkRows: [],
      chartYear: 2025,
      chartTotal: 0,
      chartRows: []
    }
  },
  computed: {
    bkkTotal() {
      return this.bkkRows.length
    },
    smkCount() {
      return this.bkkRows.filter((r) => r.kategori === 'smk').length
    },
    ptCount() {
      return this.bkkRows.filter((r) => r.kategori === 'perguruan_tinggi').length
    },
    chartMax() {
      return this.chartRows.reduce((max, row) => Math.max(max, Number(row.total) || 0), 0)
    },
    pencakerPeriod() {
      return `Pencaker ${this.periodRange(this.pencakerYears)}`
    },
    pmiPeriod() {
      return `PMI ${this.periodRange(this.pmiYears)}`
    },
    ditPeriod() {
      return `Ditempatkan ${this.periodRange(this.ditYears)}`
    },
    pencakerPeriodShort() {
      return this.periodRange(this.pencakerYears)
    },
    pmiPeriodShort() {
      return this.periodRange(this.pmiYears)
    },
    ditPeriodShort() {
      const years = this.ditYears
      if (!years.length) return 'belum ada tahun data'
      if (years.length === 1) return `hanya tahun ${years[0]}`
      return this.periodRange(years)
    },
    ditYearsLabel() {
      if (!this.ditYears.length) return '2025'
      return this.ditYears.join(', ')
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    monthLabel,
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
        this.bkkRows = bkk.rows

        const preferred = pYears.includes(2025) ? 2025 : Math.max(...pYears, 2025)
        this.chartYear = preferred
        const chart = preferred === 2025 ? pencaker : await getPencakerStats({ tahun: preferred })
        this.chartRows = this.normalizeMonths(chart.by_bulan)
        this.chartTotal = Number(chart.total) || 0
      } catch (err) {
        this.error = err.message || 'Gagal memuat ringkasan P3TK.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
