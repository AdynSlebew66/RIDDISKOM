<template>
  <PortalPublicLayout active="data">
    <main class="ds-container p3-body">
      <nav class="p3-crumb" aria-label="Breadcrumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/p3tk')">P3TK</button>
        <span>/</span>
        <span class="is-current">Pencari Kerja</span>
      </nav>

      <div class="p3-page-head">
        <div>
          <h1 class="ds-page-title">Statistik Pencari Kerja</h1>
          <p class="ds-page-sub">{{ intro }}</p>
        </div>
        <div class="p3-filters">
          <span class="p3-filter-label">Filter</span>
          <select v-model="filters.tahun" class="ds-select" @change="onFilterChange">
            <option value="">Semua tahun</option>
            <option v-for="year in years" :key="year" :value="String(year)">{{ year }}</option>
          </select>
          <select v-model="filters.bulan" class="ds-select" @change="onFilterChange">
            <option value="">Semua bulan</option>
            <option v-for="bulan in bulanOptions" :key="bulan.value" :value="String(bulan.value)">
              {{ bulan.label }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat statistik pencari kerja...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(total) }}</div>
            <div class="ds-kpi-label">Total pencaker</div>
            <div class="ds-kpi-note">{{ filterNote }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(male) }}</div>
            <div class="ds-kpi-label">Laki-laki</div>
            <div class="ds-kpi-note">{{ pctOf(male) }} dari total</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(female) }}</div>
            <div class="ds-kpi-label">Perempuan</div>
            <div class="ds-kpi-note">{{ pctOf(female) }} dari total</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(years.length) }}</div>
            <div class="ds-kpi-label">Tahun terdata</div>
            <div class="ds-kpi-note">{{ years.length ? years.join(', ') : 'belum ada' }}</div>
          </div>
        </div>

        <div class="p3-grid-2 p3-section">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pendidikan</h2>
                <p class="ds-section-sub">Hanya jenjang yang memiliki data ditampilkan.</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ pendidikanRows.length }} jenjang</span>
            </div>
            <div class="ds-card-body">
              <div v-if="pendidikanRows.length" class="p3-bar-list">
                <div v-for="row in pendidikanRows" :key="row.nama" class="p3-bar-row">
                  <span class="p3-bar-label">{{ row.nama }}</span>
                  <div class="p3-bar-track">
                    <div class="p3-bar-fill" :style="{ width: barWidth(row.total, maxPendidikan) }"></div>
                  </div>
                  <span class="p3-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="p3-empty">Belum ada data pendidikan pada filter ini.</div>
              <p class="p3-note">
                Jenjang tanpa pencaker tidak ditampilkan. Angka mengikuti total resmi
                server, bukan penjumlahan ulang antarbaris.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Rentang Usia</h2>
                <p class="ds-section-sub">Urutan dari usia muda ke tua.</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ usiaRows.length }} rentang</span>
            </div>
            <div class="ds-card-body">
              <div v-if="usiaRows.length" class="p3-bar-list">
                <div v-for="row in usiaRows" :key="row.rentang" class="p3-bar-row">
                  <span class="p3-bar-label">{{ row.rentang }}</span>
                  <div class="p3-bar-track">
                    <div class="p3-bar-fill is-green" :style="{ width: barWidth(row.total, maxUsia) }"></div>
                  </div>
                  <span class="p3-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="p3-empty">Belum ada data usia pada filter ini.</div>
              <p class="p3-note">
                Rentang 65+ dan &ldquo;Tidak diketahui&rdquo; yang bernilai 0 tidak digambar;
                itu bukan data hilang.
              </p>
            </div>
          </section>
        </div>

        <section class="ds-card p3-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pendaftaran per Bulan — {{ chartYearLabel }}</h2>
              <p class="ds-section-sub">
                12 bulan &middot; total {{ fmtNum(chartSum) }}
                <template v-if="filters.bulan"> &middot; filter bulan tidak mengubah grafik tahunan</template>
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ chartYearLabel }}</span>
          </div>
          <div class="ds-card-body">
            <div v-if="chartSum" class="p3-month-chart">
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
              Belum ada pendaftaran pada {{ chartYearLabel }}.
            </div>
            <p class="p3-note">
              Bulan tanpa data = 0 yang sah. Filter bulan boleh dipakai tanpa tahun; grafik
              bulanan tetap memerlukan tahun.
            </p>
          </div>
        </section>

        <p class="p3-note ds-mt-16">
          <strong>Catatan:</strong> data pencaker tidak memuat identitas pribadi di halaman
          publik. Angka tahunan memakai total resmi per tahun; jangan menjumlahkan lintas
          filter atau lintas endpoint.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPencakerStats,
  getPencakerYears,
  BULAN_OPTIONS,
  fmtNum,
  monthLabel
} from './p3tkApi'

export default {
  name: 'P3tkPencakerView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      years: [],
      baseStats: {},
      stats: {},
      filters: {
        tahun: '',
        bulan: ''
      },
      chartYear: 2025,
      chartData: {},
      bulanOptions: BULAN_OPTIONS
    }
  },
  computed: {
    intro() {
      const rows = Array.isArray(this.baseStats.by_tahun) ? this.baseStats.by_tahun : []
      if (!rows.length) {
        return 'Statistik pencari kerja terdaftar di Kota Banjarmasin. Filter bulan boleh tanpa tahun.'
      }
      const total = Number(this.baseStats.total) || 0
      const parts = rows
        .slice()
        .sort((a, b) => Number(a.tahun) - Number(b.tahun))
        .map((row) => `${row.tahun}: ${fmtNum(row.total)}`)
      return `${fmtNum(total)} pencari kerja terdaftar (${parts.join(', ')}). Filter bulan boleh tanpa tahun.`
    },
    total() {
      return Number(this.stats.total) || 0
    },
    male() {
      return this.genderCount('L')
    },
    female() {
      return this.genderCount('P')
    },
    filterNote() {
      if (this.filters.tahun && this.filters.bulan) {
        return `${monthLabel(this.filters.bulan)} ${this.filters.tahun}`
      }
      if (this.filters.tahun) return `tahun ${this.filters.tahun}`
      if (this.filters.bulan) return `${monthLabel(this.filters.bulan)}, semua tahun`
      return 'seluruh periode'
    },
    pendidikanRows() {
      const rows = (Array.isArray(this.stats.by_pendidikan) ? this.stats.by_pendidikan : [])
        .filter((row) => Number(row.total) > 0)
        .map((row) => ({ nama: row.nama || 'Tidak diketahui', total: Number(row.total) }))
        .sort((a, b) => b.total - a.total)
      if (rows.length <= 10) return rows
      const head = rows.slice(0, 9)
      const rest = rows.slice(9)
      const restTotal = rest.reduce((sum, row) => sum + row.total, 0)
      head.push({ nama: `Lainnya (${rest.length} jenjang)`, total: restTotal })
      return head
    },
    maxPendidikan() {
      return this.pendidikanRows.reduce((max, row) => Math.max(max, row.total), 0)
    },
    usiaRows() {
      return (Array.isArray(this.stats.by_rentang_usia) ? this.stats.by_rentang_usia : [])
        .filter((row) => Number(row.total) > 0)
        .map((row) => ({ rentang: row.rentang || 'Tidak diketahui', total: Number(row.total) }))
    },
    maxUsia() {
      return this.usiaRows.reduce((max, row) => Math.max(max, row.total), 0)
    },
    chartYearLabel() {
      return this.filters.tahun || String(this.chartYear)
    },
    chartRows() {
      const map = new Map()
      const rows = Array.isArray(this.chartData.by_bulan) ? this.chartData.by_bulan : []
      rows.forEach((row) => map.set(Number(row.bulan), Number(row.total) || 0))
      return Array.from({ length: 12 }, (_, i) => ({
        bulan: i + 1,
        total: map.get(i + 1) || 0
      }))
    },
    chartSum() {
      return this.chartRows.reduce((sum, row) => sum + row.total, 0)
    },
    chartMax() {
      return this.chartRows.reduce((max, row) => Math.max(max, row.total), 0)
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
    genderCount(kode) {
      const rows = Array.isArray(this.stats.by_jenis_kelamin) ? this.stats.by_jenis_kelamin : []
      const found = rows.find((row) => row.kode === kode)
      return found ? Number(found.total) || 0 : 0
    },
    pctOf(value) {
      if (!this.total) return '—'
      const pct = ((Number(value) || 0) / this.total) * 100
      return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(pct)}%`
    },
    barWidth(value, max) {
      if (!max) return '0%'
      return `${Math.max(2, Math.round((Number(value) / max) * 100))}%`
    },
    barHeight(value, max) {
      if (!max) return '3px'
      return `${Math.max(3, Math.round((Number(value) / max) * 100))}%`
    },
    onFilterChange() {
      this.loadFiltered()
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const years = await getPencakerYears()
        this.years = [...years].sort((a, b) => b - a)
        this.chartYear = years.includes(2025) ? 2025 : Math.max(...years, 2025)
        const [base, filtered, chart] = await Promise.all([
          getPencakerStats(),
          getPencakerStats({ tahun: this.filters.tahun, bulan: this.filters.bulan }),
          getPencakerStats({ tahun: this.chartYear })
        ])
        this.baseStats = base || {}
        this.stats = filtered || {}
        this.chartData = chart || {}
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik pencari kerja.'
      } finally {
        this.loading = false
      }
    },
    async loadFiltered() {
      this.error = ''
      try {
        const year = this.filters.tahun || this.chartYear
        const [filtered, chart] = await Promise.all([
          getPencakerStats({ tahun: this.filters.tahun, bulan: this.filters.bulan }),
          getPencakerStats({ tahun: year })
        ])
        this.stats = filtered || {}
        this.chartData = chart || {}
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik pencari kerja.'
      }
    }
  }
}
</script>
