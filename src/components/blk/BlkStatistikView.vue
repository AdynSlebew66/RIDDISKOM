<template>
  <PortalPublicLayout active="data">
    <main class="blk-container blk-page">
      <nav class="ds-breadcrumb" aria-label="Breadcrumb">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Data</span>
        <span>\</span>
        <button type="button" class="blk-crumb-link" @click="go('/blk')">BLK</button>
        <span>\</span>
        <strong>Statistik</strong>
      </nav>

      <h1 class="ds-page-title blk-page-title">
        Statistik <span class="is-green">BLK</span>
        <span v-if="selected" class="is-orange" style="margin-left: 8px;">{{ selected }}</span>
      </h1>
      <p class="ds-page-sub blk-page-desc">
        Agregat lintas tahun, per tahun, dan per kejuruan. Tahun 2024 tidak punya data sehingga
        ditampilkan sebagai celah, bukan nol.
      </p>

      <BlkSubnav active="statistik" />

      <div class="blk-tabs">
        <button class="blk-tab" :class="{ 'is-active': !selected }" @click="selectYear('')">Semua tahun</button>
        <button
          v-for="y in tahunList"
          :key="y.tahun"
          class="blk-tab"
          :class="{ 'is-active': String(y.tahun) === selected, 'is-empty': !y.has_data }"
          @click="selectYear(String(y.tahun))"
        >
          {{ y.tahun }}<template v-if="!y.has_data"></template>
        </button>
      </div>

      <div v-if="loading" class="blk-loading">
        <div class="blk-spinner"></div>
        Memuat statistik...
      </div>

      <template v-else-if="stat">
        <section class="blk-card">
          <div class="blk-kpi-grid blk-kpi-grid--4">
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(stat.total?.peserta) }}</div>
              <div class="blk-kpi-label">Peserta {{ selected || '(semua tahun)' }}</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(stat.total?.program) }}</div>
              <div class="blk-kpi-label">Program</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(stat.total?.total_peserta_jp) }}</div>
              <div class="blk-kpi-label">Orang-JP</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value is-green">{{ fmtDecimal(cakupanAlumni.persen, 1) }}%</div>
              <div class="blk-kpi-label">Cakupan alumni</div>
            </div>
          </div>
        </section>

        <section class="blk-card" style="margin-top: 20px;">
          <div class="blk-card-head">
            <div>
              <h2 class="blk-section-title">Peserta per Tahun Anggaran</h2>
              <p class="blk-section-sub">Tahun 2024 tidak memiliki data pelatihan (celah data), jadi tidak digambar sebagai batang nol.</p>
            </div>
          </div>
          <div class="blk-chart">
            <div
              v-for="row in chartRows"
              :key="row.tahun"
              class="blk-chart-col"
              @click="selectYear(String(row.tahun))"
            >
              <span class="blk-chart-value" :style="{ visibility: row.has_data ? 'visible' : 'hidden' }">
                {{ fmtNum(row.total_peserta) }}
              </span>
              <div
                v-if="row.has_data"
                class="blk-chart-bar"
                :class="{ 'is-current': String(row.tahun) === selected }"
                :style="{ height: barHeight(row) + 'px' }"
              ></div>
              <div v-else class="blk-chart-gap">—</div>
              <span class="blk-chart-year" :class="{ 'is-empty': !row.has_data }">{{ row.tahun }}</span>
              <span class="blk-chart-status" :class="`is-${row.status_data || (row.has_data ? 'sebagian' : 'kosong')}`">
                {{ row.has_data ? (row.status_data || '-') : 'kosong' }}
              </span>
            </div>
          </div>
        </section>

        <div class="blk-stat-grid">
          <section class="blk-card">
            <div class="blk-card-head" style="margin-bottom: 12px;">
              <div>
                <h2 class="blk-section-title">Sebaran Kejuruan</h2>
                <p class="blk-section-sub">Jumlah peserta per kejuruan{{ selected ? ` tahun ${selected}` : '' }}.</p>
              </div>
            </div>
            <div v-if="!stat.by_kejuruan?.length" class="blk-empty" style="padding: 20px 0;">Belum ada data kejuruan.</div>
            <div v-for="k in stat.by_kejuruan" :key="k.kejuruan_id" class="blk-rank-row">
              <span class="blk-rank-label">{{ k.nama }}</span>
              <div class="blk-rank-track">
                <div class="blk-rank-fill" :style="{ width: `${barPct(k.total_peserta, maxKejuruan)}%` }"></div>
              </div>
              <span class="blk-rank-value">{{ fmtNum(k.total_peserta) }}</span>
            </div>
          </section>

          <section class="blk-card">
            <div class="blk-card-head" style="margin-bottom: 12px;">
              <div>
                <h2 class="blk-section-title">Jenis Kelamin &amp; Disabilitas</h2>
                <p class="blk-section-sub">Komposisi peserta{{ selected ? ` tahun ${selected}` : '' }}.</p>
              </div>
            </div>
            <div v-for="jk in stat.jenis_kelamin || []" :key="jk.nilai" class="blk-rank-row">
              <span class="blk-rank-label">{{ jk.nilai === 'L' ? 'Laki-laki' : jk.nilai === 'P' ? 'Perempuan' : jk.nilai }}</span>
              <div class="blk-rank-track">
                <div class="blk-rank-fill" :style="{ width: `${barPct(jk.total, maxJK)}%` }"></div>
              </div>
              <span class="blk-rank-value">{{ fmtNum(jk.total) }}</span>
            </div>
            <div class="blk-rank-row">
              <span class="blk-rank-label">Disabilitas</span>
              <div class="blk-rank-track">
                <div class="blk-rank-fill is-navy" :style="{ width: `${barPct(stat.disabilitas, maxJK)}%` }"></div>
              </div>
              <span class="blk-rank-value">{{ fmtNum(stat.disabilitas) }}</span>
            </div>
          </section>

          <section class="blk-card">
            <div class="blk-card-head" style="margin-bottom: 12px;">
              <div>
                <h2 class="blk-section-title">Pendidikan Terakhir</h2>
                <p class="blk-section-sub">10 pendidikan terbanyak peserta.</p>
              </div>
            </div>
            <div v-if="!stat.pendidikan?.length" class="blk-empty" style="padding: 20px 0;">Belum ada data pendidikan.</div>
            <div v-for="p in stat.pendidikan" :key="p.nilai" class="blk-rank-row">
              <span class="blk-rank-label">{{ p.nilai }}</span>
              <div class="blk-rank-track">
                <div class="blk-rank-fill is-navy" :style="{ width: `${barPct(p.total, maxPendidikan)}%` }"></div>
              </div>
              <span class="blk-rank-value">{{ fmtNum(p.total) }}</span>
            </div>
          </section>

          <section class="blk-card">
            <div class="blk-card-head" style="margin-bottom: 12px;">
              <div>
                <h2 class="blk-section-title">Kab/Kota Asal</h2>
                <p class="blk-section-sub">10 kabupaten/kota terbanyak peserta.</p>
              </div>
            </div>
            <div v-if="!stat.kab_kota?.length" class="blk-empty" style="padding: 20px 0;">Belum ada data kab/kota.</div>
            <div v-for="k in stat.kab_kota" :key="k.nilai" class="blk-rank-row">
              <span class="blk-rank-label">{{ k.nilai }}</span>
              <div class="blk-rank-track">
                <div class="blk-rank-fill" :style="{ width: `${barPct(k.total, maxKabKota)}%` }"></div>
              </div>
              <span class="blk-rank-value">{{ fmtNum(k.total) }}</span>
            </div>
          </section>
        </div>

        <p class="blk-note" style="margin-top: 18px;">Catatan: {{ stat.catatan_jp }}</p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import BlkSubnav from './BlkSubnav.vue'
import {
  getTahunList,
  getStatistik,
  latestYear,
  fmtNum,
  fmtDecimal
} from './blkApi'

export default {
  name: 'BlkStatistikView',
  components: { PortalPublicLayout, BlkSubnav },
  data() {
    return {
      loading: true,
      tahunList: [],
      stat: null,
      selected: ''
    }
  },
  computed: {
    chartRows() {
      return [...this.tahunList].sort((a, b) => Number(a.tahun) - Number(b.tahun))
    },
    maxPeserta() {
      return Math.max(...this.chartRows.map((r) => Number(r.total_peserta) || 0), 1)
    },
    cakupanAlumni() {
      if (this.selected) {
        const row = (this.stat?.by_tahun || []).find((r) => String(r.tahun) === String(this.selected))
        return row?.penelusuran?.cakupan || this.stat?.penelusuran?.cakupan || { terdata: 0, total_peserta: 0, persen: 0 }
      }
      const rows = this.stat?.by_tahun || []
      const terdata = rows.reduce((sum, r) => sum + (Number(r.penelusuran?.cakupan?.terdata) || 0), 0)
      const total = rows.reduce((sum, r) => sum + (Number(r.penelusuran?.cakupan?.total_peserta) || 0), 0)
      return { terdata, total_peserta: total, persen: total ? Math.round((terdata / total) * 1000) / 10 : 0 }
    },
    maxKejuruan() {
      return Math.max(...(this.stat?.by_kejuruan || []).map((k) => Number(k.total_peserta) || 0), 1)
    },
    maxJK() {
      return Math.max(...(this.stat?.jenis_kelamin || []).map((k) => Number(k.total) || 0), Number(this.stat?.disabilitas) || 0, 1)
    },
    maxPendidikan() {
      return Math.max(...(this.stat?.pendidikan || []).map((k) => Number(k.total) || 0), 1)
    },
    maxKabKota() {
      return Math.max(...(this.stat?.kab_kota || []).map((k) => Number(k.total) || 0), 1)
    }
  },
  async created() {
    this.tahunList = await getTahunList()
    if (!Array.isArray(this.tahunList)) this.tahunList = []

    const fromQuery = this.$route.query.tahun
    this.selected = fromQuery ? String(fromQuery) : String(latestYear(this.tahunList) || '')
    await this.loadStatistik()
  },
  methods: {
    fmtNum,
    fmtDecimal,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    barHeight(row) {
      return Math.max(10, Math.round(((Number(row.total_peserta) || 0) / this.maxPeserta) * 190))
    },
    barPct(value, max) {
      const v = Number(value) || 0
      const m = Number(max) || 1
      return Math.max(2, Math.round((v / m) * 100))
    },
    async selectYear(year) {
      this.selected = year
      const query = { ...this.$route.query }
      if (year) query.tahun = year
      else delete query.tahun
      this.$router.replace({ path: this.$route.path, query }).catch(() => {})
      await this.loadStatistik()
    },
    async loadStatistik() {
      this.loading = true
      try {
        this.stat = await getStatistik(this.selected)
      } finally {
        this.loading = false
      }
    },
    goBack() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/blk')
    }
  }
}
</script>
