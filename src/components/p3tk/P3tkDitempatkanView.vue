<template>
  <PortalPublicLayout active="data">
    <main class="ds-container p3-body">
      <nav class="p3-crumb" aria-label="Breadcrumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/p3tk')">P3TK</button>
        <span>/</span>
        <span class="is-current">Pekerja Ditempatkan</span>
      </nav>

      <div class="p3-page-head">
        <div>
          <h1 class="ds-page-title">Statistik Pekerja Ditempatkan</h1>
          <p class="ds-page-sub">{{ intro }}</p>
        </div>
        <div class="p3-filters">
          <span class="ds-badge ds-badge--navy">{{ yearsLabel }}</span>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat statistik pekerja ditempatkan...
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
            <div class="ds-kpi-label">Total ditempatkan</div>
            <div class="ds-kpi-note">tahun {{ yearsLabel }}</div>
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
            <div class="ds-kpi-value">{{ pctOf(male) }}</div>
            <div class="ds-kpi-label">Porsi laki-laki</div>
            <div class="ds-kpi-note">dari {{ fmtNum(total) }} pekerja</div>
          </div>
        </div>

        <div class="p3-grid-2 p3-section">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pendidikan</h2>
                <p class="ds-section-sub">Jenjang terbanyak ditampilkan.</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ knownRows.length }} jenjang</span>
            </div>
            <div class="ds-card-body">
              <div v-if="pendidikanRows.length" class="p3-bar-list">
                <div v-for="row in pendidikanRows" :key="row.nama" class="p3-bar-row">
                  <span class="p3-bar-label" :class="{ 'is-muted': row.unknown }">{{ row.nama }}</span>
                  <div class="p3-bar-track">
                    <div
                      class="p3-bar-fill"
                      :class="{ 'is-amber': row.unknown }"
                      :style="{ width: barWidth(row.total, maxPendidikan) }"
                    ></div>
                  </div>
                  <span class="p3-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="p3-empty">Belum ada data pendidikan.</div>
              <p class="p3-note">
                &ldquo;Tidak diketahui&rdquo; dipisahkan di baris terakhir meskipun angkanya
                besar, agar tidak tercampur dengan jenjang yang tercatat.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Jenis Kelamin</h2>
                <p class="ds-section-sub">Komposisi seluruh pekerja ditempatkan.</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="p3-donut-wrap">
                <div class="p3-donut" :style="{ background: donutBackground }">
                  <div class="p3-donut-center">
                    <strong>{{ pctOf(male) }}</strong>
                    <span>Laki-laki</span>
                  </div>
                </div>
                <div class="p3-legend">
                  <div class="p3-legend-row">
                    <span class="p3-legend-dot" style="background: #1e3a5f;"></span>
                    <span>Laki-laki</span>
                    <strong>{{ fmtNum(male) }}</strong>
                    <span class="pct">{{ pctOf(male) }}</span>
                  </div>
                  <div class="p3-legend-row">
                    <span class="p3-legend-dot" style="background: #c08a2e;"></span>
                    <span>Perempuan</span>
                    <strong>{{ fmtNum(female) }}</strong>
                    <span class="pct">{{ pctOf(female) }}</span>
                  </div>
                </div>
              </div>
              <p class="p3-note">
                Persentase dihitung dari total resmi server, bukan dari penjumlahan ulang
                baris lain.
              </p>
            </div>
          </section>
        </div>

        <section class="p3-datanote p3-section">
          <div>
            <span class="ds-eyebrow">Catatan Data</span>
            <h2>Data hanya tersedia untuk {{ yearsLabel }}</h2>
            <p>
              Endpoint statistik pekerja ditempatkan hanya memuat tahun {{ yearsLabel }}.
              Karena itu halaman ini menampilkan komposisi, bukan tren multi-tahun. Blok
              usia juga tidak ditampilkan karena tidak tersedia di sumber data.
            </p>
            <p class="ds-mt-8">
              Agregat publik per perusahaan belum tersedia; rincian perusahaan hanya ada di
              area admin.
            </p>
          </div>
          <div class="p3-datanote-side">
            <div class="p3-datanote-big">{{ yearsLabel }}</div>
            <p>
              Satu-satunya tahun penempatan yang tercatat. Tahun lain bukan nol, tetapi
              belum tersedia di sumber data.
            </p>
          </div>
        </section>

        <p class="p3-note ds-mt-16">
          <strong>Catatan:</strong> total memakai angka resmi endpoint statistik. Data
          pekerja ditempatkan tidak memuat identitas pribadi di halaman publik.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getDitempatkanStats, getDitempatkanYears, fmtNum } from './p3tkApi'

export default {
  name: 'P3tkDitempatkanView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      years: [],
      stats: {}
    }
  },
  computed: {
    intro() {
      const total = Number(this.stats.total) || 0
      return `Tercatat ${fmtNum(total)} tenaga kerja berhasil ditempatkan sepanjang tahun ${this.yearsLabel}. Rincian distribusi berdasarkan pendidikan dan jenis kelamin disajikan pada grafik di bawah.`
    },
    total() {
      return Number(this.stats.total) || 0
    },
    yearsLabel() {
      if (!this.years.length) return '2025'
      return this.years.slice().sort((a, b) => a - b).join(', ')
    },
    male() {
      return this.genderCount('L')
    },
    female() {
      return this.genderCount('P')
    },
    knownRows() {
      return (Array.isArray(this.stats.by_pendidikan) ? this.stats.by_pendidikan : [])
        .filter((row) => Number(row.total) > 0 && row.nama !== 'Tidak diketahui')
        .map((row) => ({ nama: row.nama || '—', total: Number(row.total), unknown: false }))
        .sort((a, b) => b.total - a.total)
    },
    unknownRow() {
      const rows = Array.isArray(this.stats.by_pendidikan) ? this.stats.by_pendidikan : []
      const found = rows.find((row) => row.nama === 'Tidak diketahui')
      return found && Number(found.total) > 0
        ? { nama: 'Tidak diketahui', total: Number(found.total), unknown: true }
        : null
    },
    pendidikanRows() {
      return this.unknownRow ? [...this.knownRows, this.unknownRow] : this.knownRows
    },
    maxPendidikan() {
      return this.pendidikanRows.reduce((max, row) => Math.max(max, row.total), 0)
    },
    donutBackground() {
      if (!this.total) return 'conic-gradient(#e7e6de 0 100%)'
      const pct = Math.max(0, Math.min(100, (this.male / this.total) * 100))
      return `conic-gradient(#1e3a5f 0 ${pct}%, #c08a2e ${pct}% 100%)`
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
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
      return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(pct)}%`
    },
    barWidth(value, max) {
      if (!max) return '0%'
      return `${Math.max(2, Math.round((Number(value) / max) * 100))}%`
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [years, stats] = await Promise.all([
          getDitempatkanYears(),
          getDitempatkanStats()
        ])
        this.years = Array.isArray(years) ? years : []
        this.stats = stats || {}
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik pekerja ditempatkan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
