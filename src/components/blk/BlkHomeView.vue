<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="blk-hero">
      <div class="blk-container blk-hero-inner">
        <span class="blk-hero-badge">Tahun Anggaran {{ currentYear || 2026 }}</span>
        <h1 class="blk-hero-title">BALAI LATIHAN KERJA</h1>
        <p class="blk-hero-sub">
          <span class="is-dim">~</span> DISKOPUMKER KOTA BANJARMASIN <span class="is-dim">~</span>
        </p>
        <p class="blk-hero-desc">Pelatihan kerja, sertifikasi, dan penelusuran alumni dalam satu pintu layanan.</p>
        <div class="blk-hero-actions">
          <button class="blk-btn blk-btn--primary" @click="go('/blk/program')">
            Lihat Program
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
          <button class="blk-btn blk-btn--ghost" @click="go('/blk/statistik')">Lihat Statistik</button>
        </div>
      </div>
      <div class="blk-hero-curve"></div>
    </section>

    <div class="blk-container">
      <BlkSubnav active="ringkasan" after-hero />
    </div>

    <main class="blk-container blk-home-body">
      <div v-if="loading" class="blk-loading">
        <div class="blk-spinner"></div>
        Memuat ringkasan BLK...
      </div>

      <template v-else>
        <!-- Ringkasan -->
        <section class="blk-card blk-home-section">
          <div class="blk-card-head">
            <div>
              <h2 class="blk-section-title">Ringkasan BLK</h2>
              <p class="blk-section-sub">{{ ringkasanSubtitle }}</p>
            </div>
          </div>

          <div class="blk-kpi-grid blk-kpi-grid--4">
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(total.peserta) }}</div>
              <div class="blk-kpi-label">Total peserta</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(total.program) }}</div>
              <div class="blk-kpi-label">Program publik</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(total.tahun_terdata) }}/{{ fmtNum(total.tahun_tersedia) }}</div>
              <div class="blk-kpi-label">Tahun terdata</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(total.total_peserta_jp) }}</div>
              <div class="blk-kpi-label">Orang-JP</div>
            </div>
          </div>

          <p class="blk-note" style="margin-top: 22px;">Catatan: {{ catatanJp }}</p>
        </section>

        <!-- Grafik per tahun -->
        <section class="blk-card blk-home-section">
          <div class="blk-card-head">
            <div>
              <h2 class="blk-section-title">Peserta per Tahun Anggaran</h2>
              <p class="blk-section-sub">Tahun 2024 tidak memiliki data pelatihan, ditampilkan sebagai celah data — bukan batang nol.</p>
            </div>
          </div>

          <div class="blk-chart">
            <div
              v-for="row in chartRows"
              :key="row.tahun"
              class="blk-chart-col"
              role="button"
              tabindex="0"
              @click="go(`/blk/statistik?tahun=${row.tahun}`)"
            >
              <span class="blk-chart-value" :style="{ visibility: row.has_data ? 'visible' : 'hidden' }">
                {{ fmtNum(row.total_peserta) }}
              </span>
              <div v-if="row.has_data" class="blk-chart-bar" :class="{ 'is-current': row.tahun === currentYear }" :style="{ height: barHeight(row) + 'px' }"></div>
              <div v-else class="blk-chart-gap">—</div>
              <span class="blk-chart-year" :class="{ 'is-empty': !row.has_data }">{{ row.tahun }}</span>
              <span class="blk-chart-status" :class="`is-${row.status_data || (row.has_data ? 'sebagian' : 'kosong')}`">
                {{ row.has_data ? (row.status_data || '-') : 'kosong' }}
              </span>
            </div>
          </div>
        </section>

        <!-- Kejuruan -->
        <section class="blk-home-section">
          <div class="blk-card-head" style="margin-bottom: 14px;">
            <h2 class="blk-section-title">Kejuruan {{ currentYear }}</h2>
          </div>
          <div class="blk-kejuruan-grid">
            <div
              v-for="k in kejuruanTop"
              :key="k.kejuruan_id"
              class="blk-kejuruan-card"
              @click="openKejuruan(k)"
            >
              <svg class="blk-kejuruan-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 3.2 20.8 12 12 20.8 3.2 12z" />
              </svg>
              <div>
                <div class="blk-kejuruan-name">{{ k.nama }}</div>
                <div class="blk-kejuruan-meta">{{ fmtNum(k.total_peserta) }} peserta · {{ fmtNum(k.total_program) }} program</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Penelusuran alumni -->
        <section v-if="penelusuran" class="blk-band blk-home-section">
          <div>
            <div class="blk-band-label">Penelusuran Kerja {{ penelusuran.tahun || currentYear }}</div>
            <div class="blk-band-value">{{ fmtDecimal(cakupan.persen, 1) }}%</div>
            <div class="blk-band-caption">
              {{ fmtNum(cakupan.terdata) }} dari {{ fmtNum(cakupan.total_peserta) }} alumni terdata
            </div>
            <div class="blk-progress">
              <div class="blk-progress-fill" :style="{ width: `${Math.min(100, Number(cakupan.persen) || 0)}%` }"></div>
            </div>
            <div class="blk-band-note">{{ fmtNum(belumTerdata) }} alumni belum memiliki data penelusuran.</div>
          </div>
          <div>
            <h3>Bukan angka tingkat penempatan resmi</h3>
            <p>
              Alumni dihubungi lewat telepon dan pesan singkat setelah pelatihan. Sebagian tidak dapat
              dihubungi atau menolak menjawab, sehingga angka hanya mewakili yang merespons. Catatan
              metodologi wajib dibaca bersama angka ini.
            </p>
            <span class="blk-band-link" @click="go('/blk/alumni')">Baca catatan metodologi →</span>
          </div>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import BlkSubnav from './BlkSubnav.vue'
import {
  getRingkasan,
  getTahunList,
  getKejuruanList,
  getPenelusuran,
  latestYear,
  fmtNum,
  fmtDecimal
} from './blkApi'

export default {
  name: 'BlkHomeView',
  components: { PortalPublicLayout, BlkSubnav },
  data() {
    return {
      loading: true,
      ringkasan: null,
      tahunList: [],
      kejuruan: [],
      penelusuran: null
    }
  },
  computed: {
    total() {
      return this.ringkasan?.total || {}
    },
    catatanJp() {
      return this.ringkasan?.catatan_jp || 'JP dihitung sebagai durasi program × jumlah peserta (orang-JP), bukan jumlah jam kelas.'
    },
    rentang() {
      return this.ringkasan?.rentang || {}
    },
    ringkasanSubtitle() {
      const r = this.rentang
      const suffix = r.dari && r.sampai ? ` · data publik ${r.dari}–${r.sampai}` : ''
      return `${fmtNum(this.total.tahun_terdata)} tahun terdata dari ${fmtNum(this.total.tahun_tersedia)} tahun anggaran terbit${suffix}`
    },
    chartRows() {
      const rows = this.ringkasan?.tahun?.length ? this.ringkasan.tahun : this.tahunList
      return [...rows].sort((a, b) => Number(a.tahun) - Number(b.tahun))
    },
    maxPeserta() {
      return Math.max(...this.chartRows.map((r) => Number(r.total_peserta) || 0), 1)
    },
    currentYear() {
      return latestYear(this.chartRows) || this.chartRows[this.chartRows.length - 1]?.tahun || new Date().getFullYear()
    },
    kejuruanTop() {
      return [...this.kejuruan]
        .sort((a, b) => (Number(b.total_peserta) || 0) - (Number(a.total_peserta) || 0))
        .slice(0, 5)
    },
    cakupan() {
      return this.penelusuran?.cakupan || { terdata: 0, total_peserta: 0, persen: 0 }
    },
    belumTerdata() {
      return Math.max(0, (Number(this.cakupan.total_peserta) || 0) - (Number(this.cakupan.terdata) || 0))
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtDecimal,
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    barHeight(row) {
      const value = Number(row.total_peserta) || 0
      return Math.max(10, Math.round((value / this.maxPeserta) * 190))
    },
    openKejuruan(k) {
      this.$router.push({ path: '/blk/program', query: { kejuruan_id: k.kejuruan_id } })
    },
    async load() {
      this.loading = true
      try {
        const [ringkasan, tahunList, kejuruan] = await Promise.all([
          getRingkasan(),
          getTahunList(),
          getKejuruanList()
        ])
        this.ringkasan = ringkasan
        this.tahunList = Array.isArray(tahunList) ? tahunList : []
        this.kejuruan = Array.isArray(kejuruan) ? kejuruan : []
        this.penelusuran = await getPenelusuran(this.currentYear)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
