<template>
  <PortalPublicLayout active="data">
    <main class="ds-container p3-body">
      <nav class="p3-crumb" aria-label="Breadcrumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/p3tk')">P3TK</button>
        <span>/</span>
        <span class="is-current">Pekerja Migran</span>
      </nav>

      <div class="p3-page-head">
        <div>
          <h1 class="ds-page-title">Statistik Pekerja Migran</h1>
          <p class="ds-page-sub">{{ intro }}</p>
        </div>
        <div class="p3-filters">
          <span class="p3-filter-label">Filter</span>
          <select v-model="filters.tahun" class="ds-select" @change="loadFiltered">
            <option value="">Semua tahun</option>
            <option v-for="year in years" :key="year" :value="String(year)">{{ year }}</option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat statistik pekerja migran...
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
            <div class="ds-kpi-label">Total PMI</div>
            <div class="ds-kpi-note">{{ filterNote }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(yearTotal(2025)) }}</div>
            <div class="ds-kpi-label">Tahun 2025</div>
            <div class="ds-kpi-note">total resmi per tahun</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(yearTotal(2026)) }}</div>
            <div class="ds-kpi-label">Tahun 2026</div>
            <div class="ds-kpi-note">total resmi per tahun</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(formalTotal) }}</div>
            <div class="ds-kpi-label">Sektor formal</div>
            <div class="ds-kpi-note">{{ formalPct }} dari total</div>
          </div>
        </div>

        <div class="p3-grid-2 p3-section">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Negara Tujuan</h2>
                <p class="ds-section-sub">
                  {{ negaraCount }} negara &middot; {{ topNegaraRows.length }} teratas
                </p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} PMI</span>
            </div>
            <div class="ds-card-body">
              <div v-if="negaraRows.length" class="p3-bar-list">
                <div v-for="row in negaraRows" :key="row.nama" class="p3-bar-row" :title="row.nama">
                  <span class="p3-bar-label">{{ shortCountry(row.nama) }}</span>
                  <div class="p3-bar-track">
                    <div class="p3-bar-fill" :style="{ width: barWidth(row.total, maxNegara) }"></div>
                  </div>
                  <span class="p3-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="p3-empty">Belum ada data negara tujuan pada filter ini.</div>
              <p class="p3-note">
                Nama negara ditampilkan sesuai sumber data (huruf kapital). Bar teratas
                dipisahkan dari kelompok &ldquo;Lainnya&rdquo; agar tetap terbaca.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Sektor Penempatan</h2>
                <p class="ds-section-sub">Formal dan informal menurut sumber data.</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="p3-donut-wrap">
                <div class="p3-donut" :style="{ background: donutBackground }">
                  <div class="p3-donut-center">
                    <strong>{{ formalPct }}</strong>
                    <span>Formal</span>
                  </div>
                </div>
                <div class="p3-legend">
                  <div v-for="row in sektorRows" :key="row.kode" class="p3-legend-row" :title="row.label">
                    <span class="p3-legend-dot" :style="{ background: row.color }"></span>
                    <span>{{ shortSector(row.label) }}</span>
                    <strong>{{ fmtNum(row.total) }}</strong>
                    <span class="pct">{{ row.pct }}</span>
                  </div>
                </div>
              </div>
              <p class="p3-note">
                Label sektor panjang diringkas di legenda; label penuh tersedia saat kursor
                diarahkan ke baris legenda.
              </p>
            </div>
          </section>
        </div>

        <section class="ds-card p3-section">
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
              Rentang tanpa data tidak digambar. Angka kecil tetap ditampilkan apa adanya,
              tanpa pembulatan ke nol.
            </p>
          </div>
        </section>

        <p class="p3-note ds-mt-16">
          <strong>Catatan:</strong> jumlah PMI adalah penempatan yang tercatat, bukan
          jumlah pencari kerja. Data identitas dan nomor paspor tidak ditampilkan di
          halaman publik.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPmiStats,
  getPmiYears,
  fmtNum,
  shortCountry,
  shortSector
} from './p3tkApi'

const SECTOR_COLORS = {
  FORMAL: '#3f8f5f',
  INFORMAL: '#c08a2e'
}

export default {
  name: 'P3tkPmiView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      years: [],
      baseStats: {},
      stats: {},
      filters: { tahun: '' }
    }
  },
  computed: {
    intro() {
      const rows = Array.isArray(this.baseStats.by_tahun) ? this.baseStats.by_tahun : []
      if (!rows.length) {
        return 'Penempatan Pekerja Migran Indonesia (PMI) Kota Banjarmasin. Grafik menampilkan distribusi negara tujuan.'
      }
      const total = Number(this.baseStats.total) || 0
      const sorted = rows.slice().sort((a, b) => Number(a.tahun) - Number(b.tahun))
      const detail = sorted.map((row) => `${fmtNum(row.total)} orang pada ${row.tahun}`).join(' dan ')
      return `Tercatat ${fmtNum(total)} penempatan Pekerja Migran Indonesia (PMI) selama periode ${sorted[0].tahun}–${sorted[sorted.length - 1].tahun} (${detail}). Grafik di bawah menampilkan distribusi negara tujuan penempatan.`
    },
    total() {
      return Number(this.stats.total) || 0
    },
    filterNote() {
      if (this.filters.tahun) return `tahun ${this.filters.tahun}`
      return 'seluruh periode'
    },
    sektorRows() {
      const rows = Array.isArray(this.stats.by_sektor) ? this.stats.by_sektor : []
      return rows.map((row) => ({
        kode: row.kode || '',
        label: row.label || row.kode || '—',
        total: Number(row.total) || 0,
        color: SECTOR_COLORS[row.kode] || '#6b7f9e',
        pct: this.total
          ? `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(
              ((Number(row.total) || 0) / this.total) * 100
            )}%`
          : '—'
      }))
    },
    formalTotal() {
      const found = this.sektorRows.find((row) => row.kode === 'FORMAL')
      return found ? found.total : 0
    },
    formalPct() {
      if (!this.total) return '—'
      const pct = (this.formalTotal / this.total) * 100
      return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(pct)}%`
    },
    donutBackground() {
      if (!this.total) return 'conic-gradient(#e7e6de 0 100%)'
      const pct = Math.max(0, Math.min(100, (this.formalTotal / this.total) * 100))
      return `conic-gradient(${SECTOR_COLORS.FORMAL} 0 ${pct}%, #d9d5c9 ${pct}% 100%)`
    },
    negaraRows() {
      const rows = (Array.isArray(this.stats.by_negara) ? this.stats.by_negara : [])
        .map((row) => ({ nama: row.nama || '—', total: Number(row.total) || 0 }))
        .sort((a, b) => b.total - a.total)
      if (rows.length <= 8) return rows
      const head = rows.slice(0, 7)
      const rest = rows.slice(7)
      head.push({
        nama: `Lainnya (${rest.length} negara)`,
        total: rest.reduce((sum, row) => sum + row.total, 0)
      })
      return head
    },
    topNegaraRows() {
      return this.negaraRows.filter((row) => !row.nama.startsWith('Lainnya'))
    },
    negaraCount() {
      return (Array.isArray(this.stats.by_negara) ? this.stats.by_negara : []).length
    },
    maxNegara() {
      return this.negaraRows.reduce((max, row) => Math.max(max, row.total), 0)
    },
    usiaRows() {
      return (Array.isArray(this.stats.by_rentang_usia) ? this.stats.by_rentang_usia : [])
        .filter((row) => Number(row.total) > 0)
        .map((row) => ({ rentang: row.rentang || 'Tidak diketahui', total: Number(row.total) }))
    },
    maxUsia() {
      return this.usiaRows.reduce((max, row) => Math.max(max, row.total), 0)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    shortCountry,
    shortSector,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    yearTotal(year) {
      const rows = Array.isArray(this.baseStats.by_tahun) ? this.baseStats.by_tahun : []
      const found = rows.find((row) => Number(row.tahun) === Number(year))
      return found ? Number(found.total) || 0 : 0
    },
    barWidth(value, max) {
      if (!max) return '0%'
      return `${Math.max(2, Math.round((Number(value) / max) * 100))}%`
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const years = await getPmiYears()
        this.years = [...years].sort((a, b) => b - a)
        const [base, filtered] = await Promise.all([
          getPmiStats(),
          getPmiStats({ tahun: this.filters.tahun })
        ])
        this.baseStats = base || {}
        this.stats = filtered || {}
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik pekerja migran.'
      } finally {
        this.loading = false
      }
    },
    async loadFiltered() {
      this.error = ''
      try {
        this.stats = (await getPmiStats({ tahun: this.filters.tahun })) || {}
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik pekerja migran.'
      }
    }
  }
}
</script>
