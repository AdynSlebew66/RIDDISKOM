<template>
  <PortalPublicLayout active="data">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs')">Hubungan Industrial</button>
        <span>/</span>
        <span>Klasifikasi</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Klasifikasi Usaha</h1>
          <p class="ph-head-sub">
            {{ rows.length }} klasifikasi{{ periodLabel ? ` pada periode ${periodLabel}` : '' }}.
            Klasifikasi mengikuti data per perusahaan, bukan master terpisah.
          </p>
        </div>
        <div class="ph-head-side">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/dashboard')">
            Dashboard
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/tenaga-kerja')">
            Tenaga Kerja
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat klasifikasi usaha...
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
            <div class="ds-kpi-value">{{ fmtNum(totalPerusahaan) }}</div>
            <div class="ds-kpi-label">Perusahaan</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(belumTotal) }}</div>
            <div class="ds-kpi-label">Belum Input Data</div>
            <div class="ph-kpi-note">{{ fmtPct(belumTotal, totalPerusahaan) }} dari perusahaan</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(sudahTotal) }}</div>
            <div class="ds-kpi-label">Sudah berklasifikasi</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtPct(sudahTotal, totalPerusahaan) }}</div>
            <div class="ds-kpi-label">Terklasifikasi</div>
            <div class="ph-kpi-note">dari seluruh perusahaan</div>
          </div>
        </div>

        <section class="ds-card ph-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Sebaran Klasifikasi</h2>
              <p class="ds-section-sub">
                Persentase dihitung dari {{ fmtNum(totalPerusahaan) }} perusahaan
              </p>
            </div>
            <label class="ph-toggle">
              <input v-model="hideBelum" type="checkbox" />
              Sembunyikan "Belum Input Data"
            </label>
          </div>
          <div class="ds-card-body">
            <div v-if="visibleRows.length" class="ph-bars">
              <div v-for="row in visibleRows" :key="row.klasifikasi" class="ph-bar-row ph-bar-row--wide">
                <span class="ph-bar-label">{{ row.klasifikasi }}</span>
                <div class="ph-bar-track">
                  <div
                    class="ph-bar-fill"
                    :class="klasFill(row.klasifikasi)"
                    :style="{ width: barWidth(row.total, maxTotal) }"
                  ></div>
                </div>
                <span class="ph-bar-value">{{ fmtPct(row.total, totalPerusahaan) }}</span>
              </div>
            </div>
            <div v-else class="ph-empty">
              Seluruh klasifikasi disembunyikan. Matikan opsi sembunyikan untuk menampilkan
              kembali.
            </div>
            <p class="ph-note">
              "Belum Input Data" bukan klasifikasi usaha dan bukan nol; nilainya adalah
              perusahaan yang belum diisi klasifikasinya.
            </p>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-section-head">
            <div>
              <span class="ds-eyebrow">Usaha</span>
              <h2 class="ds-section-title">Perusahaan Terklasifikasi</h2>
              <p class="ds-section-sub">
                {{ fmtNum(sudahTotal) }} perusahaan ({{ fmtPct(sudahTotal, totalPerusahaan) }})
                memiliki klasifikasi usaha.
              </p>
            </div>
          </div>

          <div class="ph-klas-cards">
            <div v-for="row in classifiedRows" :key="row.klasifikasi" class="ph-klas-card">
              <span class="ph-klas-card-name">{{ row.klasifikasi }}</span>
              <span class="ph-klas-card-value">{{ fmtNum(row.total) }}</span>
              <span class="ph-klas-card-sub">perusahaan</span>
              <span class="ph-klas-card-pct">
                {{ fmtPct(row.total, sudahTotal) }} dari yang terklasifikasi
              </span>
            </div>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-note-panel">
            <h3>Catatan Data</h3>
            <ul>
              <li>
                {{ fmtPct(belumTotal, totalPerusahaan) }} perusahaan masih "Belum Input Data".
                Angka ini bukan penilaian kepatuhan dan tidak boleh dibaca sebagai usaha mikro.
              </li>
              <li>
                Persentase kartu memakai penyebut {{ fmtNum(sudahTotal) }} (yang sudah
                terklasifikasi), sedangkan persentase sebaran memakai penyebut seluruh
                perusahaan.
              </li>
              <li>
                Perubahan klasifikasi dilakukan per perusahaan melalui form admin, bukan dari
                master klasifikasi terpisah.
              </li>
            </ul>
          </div>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPhijsPeriode,
  getPhijsDashboard,
  getPhijsKlasifikasi,
  fmtNum,
  fmtPct,
  periodeLabel,
  barWidth,
  maxOf
} from './phijsApi'

const ORDER = ['Mikro', 'Kecil', 'Menengah', 'Besar', 'Belum Input Data']

export default {
  name: 'PhijsKlasifikasiView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      totalPerusahaan: 0,
      rows: [],
      hideBelum: false
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    sortedRows() {
      return [...this.rows].sort((a, b) => ORDER.indexOf(a.klasifikasi) - ORDER.indexOf(b.klasifikasi))
    },
    visibleRows() {
      const rows = this.sortedRows
      if (!this.hideBelum) return rows
      return rows.filter((row) => row.klasifikasi !== 'Belum Input Data')
    },
    maxTotal() {
      return maxOf(this.visibleRows, 'total')
    },
    belumTotal() {
      const found = this.rows.find((row) => row.klasifikasi === 'Belum Input Data')
      return found ? Number(found.total) || 0 : 0
    },
    sudahTotal() {
      if (!this.totalPerusahaan) return 0
      return Math.max(0, this.totalPerusahaan - this.belumTotal)
    },
    classifiedRows() {
      return this.sortedRows.filter((row) => row.klasifikasi !== 'Belum Input Data')
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    barWidth,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    klasFill(name) {
      if (name === 'Mikro') return 'is-green'
      if (name === 'Kecil') return 'is-amber'
      if (name === 'Menengah') return 'is-red'
      if (name === 'Besar') return ''
      return 'is-muted'
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [data, dash] = await Promise.all([getPhijsKlasifikasi(query), getPhijsDashboard(query)])
        this.rows = Array.isArray(data.total_per_klasifikasi) ? data.total_per_klasifikasi : []
        this.totalPerusahaan = Number(dash.total_perusahaan) || 0
      } catch (err) {
        this.error = err.message || 'Gagal memuat klasifikasi usaha.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
