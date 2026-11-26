<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="kp-hero">
      <div class="ds-container kp-hero-inner">
        <span class="kp-hero-badge">Bidang Koperasi</span>
        <h1 class="kp-hero-title">KOPERASI</h1>
        <p class="kp-hero-sub">
          <span class="is-dim">~</span>
          {{ total.koperasi ? `${fmtNum(total.koperasi)} KOPERASI KOTA BANJARMASIN` : 'KOPERASI KOTA BANJARMASIN' }}
          <span class="is-dim">~</span>
        </p>
        <p class="kp-hero-desc">
          Pembinaan dan pengawasan koperasi{{ periode.label ? ` pada periode ${periode.label}` : '' }}.
        </p>
        <div class="kp-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/koperasi/ringkasan')">
            Ringkasan Koperasi
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="go('/koperasi/kecamatan')">
            Koperasi per Kecamatan
          </button>
        </div>
      </div>
      <div class="kp-hero-curve"></div>
    </section>

    <main class="ds-container kp-body">
      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data koperasi...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <!-- Ringkasan -->
        <section class="ds-card ds-card--muted kp-section kp-summary">
          <div class="kp-summary-head">
            <div>
              <h2 class="ds-section-title">Ringkasan Koperasi</h2>
              <p class="ds-section-sub">
                {{ periode.label ? `Periode ${periode.label}` : 'Periode terbit terbaru' }}<template v-if="periode.tanggal_data"> · data per {{ fmtDate(periode.tanggal_data) }}</template>
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ cakupanLabel }}</span>
          </div>

          <div class="kp-kpis">
            <div>
              <div class="kp-kpi-value is-green">{{ fmtNum(total.koperasi) }}</div>
              <div class="kp-kpi-label">Koperasi</div>
            </div>
            <div>
              <div class="kp-kpi-value">{{ fmtNum(total.aktif) }}</div>
              <div class="kp-kpi-label">Aktif</div>
            </div>
            <div>
              <div class="kp-kpi-value">{{ fmtNum(anggota.total) }}</div>
              <div class="kp-kpi-label">Anggota</div>
            </div>
            <div>
              <div class="kp-kpi-value">{{ fmtPct(rat.persen_sudah_rat) }}</div>
              <div class="kp-kpi-label">Sudah RAT</div>
            </div>
          </div>
        </section>

        <!-- Kecamatan -->
        <section class="ds-card ds-card--muted kp-section kp-summary">
          <div class="kp-summary-head">
            <div>
              <h2 class="ds-section-title">Koperasi per Kecamatan</h2>
              <p class="ds-section-sub">{{ fmtNum(kecamatan.length) }} kecamatan · total {{ fmtNum(total.koperasi) }}</p>
            </div>
            <button class="ds-link" type="button" @click="go('/koperasi/kecamatan')">Rincian →</button>
          </div>

          <div class="ds-mt-20">
            <div v-for="row in kecamatan" :key="row.kecamatan_id" class="ds-rank-row">
              <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
              <div class="ds-rank-track">
                <div class="ds-rank-fill" :style="{ width: barWidth(row.total) }"></div>
              </div>
              <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
            </div>
            <p v-if="!kecamatan.length" class="ds-note">Belum ada data kecamatan pada periode ini.</p>
          </div>
        </section>

        <!-- Kelompok terbesar -->
        <section class="kp-section">
          <h2 class="ds-section-title ds-mb-16">Kelompok Usaha Terbesar</h2>
          <div class="kp-group-grid">
            <button
              v-for="row in kelompokTop"
              :key="row.kelompok_usaha_id"
              type="button"
              class="kp-group-card"
              @click="goKelompok(row)"
            >
              <div>
                <div class="kp-group-count">{{ fmtNum(row.total) }}</div>
                <div class="kp-group-name">{{ row.kelompok_usaha }}</div>
              </div>
              <div class="kp-group-meta">{{ fmtNum(row.aktif) }} aktif</div>
            </button>
          </div>
          <p v-if="!kelompokTop.length" class="ds-note">Belum ada data kelompok usaha pada periode ini.</p>
        </section>

        <!-- Kelengkapan kategori -->
        <section class="ds-card ds-card--dark kp-section kp-dark-panel">
          <div>
            <div class="ds-eyebrow" style="color: rgba(255,255,255,.45);">Kelengkapan</div>
            <div class="kp-dark-value">{{ fmtNum(tanpaKategori.total) }}</div>
            <div class="kp-dark-caption">koperasi tanpa kategori ({{ fmtNum(tanpaKategori.aktif) }} aktif)</div>
          </div>
          <div>
            <h3>{{ fmtNum(tanpaKategori.total) }} koperasi tanpa kategori</h3>
            <p>
              {{ fmtNum(kategoriTotal) }} kategori usaha bernilai mencakup {{ fmtNum(kategoriCovered) }} koperasi.
              Selisih {{ fmtNum(tanpaKategori.total) }} koperasi dihitung sebagai baris turunan di halaman statistik.
            </p>
            <button class="kp-dark-link" type="button" @click="go('/koperasi/statistik')">
              Lihat Statistik Koperasi →
            </button>
          </div>
        </section>

        <p class="ds-note">
          Data publik hanya agregat: nama, alamat, dan pengurus koperasi tidak ditampilkan.
          {{ total.koperasi ? 'Angka pada halaman ini berasal dari satu periode terpilih, bukan penjumlahan beberapa periode.' : '' }}
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getRingkasan,
  getKecamatan,
  getKelompokUsahaPublik,
  getStatistik,
  fmtNum,
  fmtPct,
  fmtDate
} from './koperasiApi'

export default {
  name: 'KoperasiHomeView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      ringkasan: null,
      kecamatanData: null,
      kelompokData: null,
      statistik: null
    }
  },
  computed: {
    periode() {
      return this.ringkasan?.periode || {}
    },
    total() {
      return this.ringkasan?.total || {}
    },
    anggota() {
      return this.statistik?.anggota || {}
    },
    rat() {
      return this.statistik?.rat || {}
    },
    cakupanLabel() {
      const cakupan = this.ringkasan?.filter?.cakupan
      if (cakupan === 'seluruh_kota' || !cakupan) return 'Seluruh kota'
      return this.ringkasan?.filter?.kecamatan || 'Kecamatan terpilih'
    },
    kecamatan() {
      const rows = Array.isArray(this.kecamatanData?.kecamatan) ? this.kecamatanData.kecamatan : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    maxKecamatan() {
      return Math.max(...this.kecamatan.map((r) => Number(r.total) || 0), 1)
    },
    kelompok() {
      const rows = Array.isArray(this.kelompokData?.kelompok_usaha) ? this.kelompokData.kelompok_usaha : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    kelompokTop() {
      return this.kelompok.slice(0, 4)
    },
    kategori() {
      return Array.isArray(this.statistik?.kategori_usaha) ? this.statistik.kategori_usaha : []
    },
    kategoriTotal() {
      return this.kategori.length
    },
    kategoriCovered() {
      return this.kategori.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
    },
    tanpaKategori() {
      const total = Number(this.total.koperasi) || 0
      const aktif = Number(this.total.aktif) || 0
      const covered = this.kategoriCovered
      const coveredAktif = this.kategori.reduce((sum, row) => sum + (Number(row.aktif) || 0), 0)
      return {
        total: Math.max(0, total - covered),
        aktif: Math.max(0, aktif - coveredAktif)
      }
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    fmtDate,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    goKelompok(row) {
      this.$router.push({
        path: '/koperasi/kelompok-usaha',
        query: { kelompok_usaha_id: row.kelompok_usaha_id }
      })
    },
    shortKecamatan(name) {
      return String(name || '').replace(/^Banjarmasin\s+/i, '') || '—'
    },
    barWidth(value) {
      const pct = ((Number(value) || 0) / this.maxKecamatan) * 100
      return `${Math.max(4, Math.round(pct))}%`
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [ringkasan, kecamatan, kelompok, statistik] = await Promise.all([
          getRingkasan(),
          getKecamatan(),
          getKelompokUsahaPublik(),
          getStatistik()
        ])
        this.ringkasan = ringkasan
        this.kecamatanData = kecamatan
        this.kelompokData = kelompok
        this.statistik = statistik
      } catch (err) {
        this.error = err.message || 'Gagal memuat data koperasi.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
