<template>
  <PortalPublicLayout active="data">
    <main class="ds-container kp-body">
      <div class="ds-breadcrumb ds-mt-24">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Data</span>
        <span>\</span>
        <strong>Koperasi</strong>
      </div>

      <h1 class="ds-page-title ds-mt-16">Dashboard Koperasi</h1>
      <p class="ds-page-sub">
        <template v-if="periode.label">
          Periode {{ periode.label }}: {{ fmtNum(total.koperasi) }} koperasi, {{ fmtNum(total.aktif) }} aktif
          ({{ fmtPct(total.persen_aktif) }}).<template v-if="otherPeriod"> Periode {{ otherPeriod.label }}
          ({{ fmtNum(otherPeriod.total?.koperasi) }}) tidak dijumlahkan.</template>
        </template>
        <template v-else>Anggota, keuangan, RAT, dan sebaran per kecamatan pada periode terpilih.</template>
      </p>

      <div class="ds-card kp-filterbar">
        <label class="ds-label" for="periode-ringkasan">Periode</label>
        <select id="periode-ringkasan" v-model="periodeKode" class="ds-select" :disabled="loading || !periodeList.length">
          <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
        </select>
        <span class="kp-filter-tag">{{ cakupanLabel }}</span>
        <span v-if="periode.tanggal_data" class="kp-filter-meta">Data per {{ fmtDate(periode.tanggal_data) }}</span>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-20">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4 ds-mt-20">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(total.koperasi) }}</div>
            <div class="ds-kpi-label">Koperasi</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.aktif) }}</div>
            <div class="ds-kpi-label">Aktif</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.tidak_aktif) }}</div>
            <div class="ds-kpi-label">Tidak aktif</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtPct(total.persen_aktif) }}</div>
            <div class="ds-kpi-label">Persentase aktif</div>
          </div>
        </div>

        <div class="kp-grid-2 ds-mt-20">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Status Koperasi</h2>
                <p class="ds-section-sub">{{ fmtNum(total.aktif) }} aktif dari {{ fmtNum(total.koperasi) }} koperasi</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="kp-big-value is-green">{{ fmtPct(total.persen_aktif) }}</div>
              <div class="kp-big-caption">Persentase koperasi aktif</div>

              <div class="kp-stack-bar ds-mt-16">
                <div class="kp-stack-fill is-active" :style="{ width: aktifPct + '%' }"></div>
              </div>
              <div class="kp-legend">
                <span><i class="kp-dot kp-dot--green"></i> Aktif ({{ fmtNum(total.aktif) }})</span>
                <span><i class="kp-dot kp-dot--gray"></i> Tidak aktif ({{ fmtNum(total.tidak_aktif) }})</span>
              </div>

              <p class="ds-note ds-mt-20">
                {{ catatanStatus }}
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Koperasi per Kecamatan</h2>
                <p class="ds-section-sub">{{ fmtNum(kecamatan.length) }} kecamatan · total {{ fmtNum(total.koperasi) }}</p>
              </div>
              <button class="ds-link" type="button" @click="go('/koperasi/kecamatan')">Rincian →</button>
            </div>
            <div class="ds-card-body">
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
        </div>

        <div class="ds-callout ds-callout--amber ds-mt-20">
          <span>
            Koperasi baru dihitung dari tahun badan hukum yang sama dengan tahun periode data, bukan dari
            pendaftaran bulan ini. Angka tidak aktif mencakup koperasi yang dibubarkan, dalam proses
            pembubaran, dan belum melaporkan kegiatan.
          </span>
        </div>

        <div class="ds-toolbar ds-mt-20">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/koperasi/kelompok-usaha')">
            Lihat Kelompok Usaha
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/koperasi/statistik')">
            Lihat Statistik Koperasi
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/koperasi/layanan')">
            Layanan Koperasi
          </button>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPeriodePublik,
  getRingkasan,
  getKecamatan,
  fmtNum,
  fmtPct,
  fmtDate
} from './koperasiApi'

export default {
  name: 'KoperasiRingkasanView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      ringkasan: null,
      kecamatanData: null
    }
  },
  computed: {
    periode() {
      return this.ringkasan?.periode || {}
    },
    total() {
      return this.ringkasan?.total || {}
    },
    cakupanLabel() {
      const cakupan = this.ringkasan?.filter?.cakupan
      if (cakupan === 'seluruh_kota' || !cakupan) return 'Seluruh kota'
      return this.ringkasan?.filter?.kecamatan || 'Kecamatan terpilih'
    },
    catatanStatus() {
      return this.ringkasan?.catatan?.status || 'Koperasi tidak aktif mencakup koperasi yang dibubarkan, dalam proses pembubaran, dan koperasi yang belum melaporkan kegiatan.'
    },
    otherPeriod() {
      if (!this.periodeKode) return null
      return this.periodeList.find((p) => p.kode !== this.periodeKode) || null
    },
    kecamatan() {
      const rows = Array.isArray(this.kecamatanData?.kecamatan) ? this.kecamatanData.kecamatan : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    maxKecamatan() {
      return Math.max(...this.kecamatan.map((r) => Number(r.total) || 0), 1)
    },
    aktifPct() {
      const total = Number(this.total.koperasi) || 0
      if (!total) return 0
      return Math.min(100, Math.round(((Number(this.total.aktif) || 0) / total) * 100))
    }
  },
  watch: {
    periodeKode(value, old) {
      if (old && value && value !== old) this.load()
    }
  },
  async created() {
    await this.loadPeriode()
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    fmtDate,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    shortKecamatan(name) {
      return String(name || '').replace(/^Banjarmasin\s+/i, '') || '—'
    },
    barWidth(value) {
      const pct = ((Number(value) || 0) / this.maxKecamatan) * 100
      return `${Math.max(4, Math.round(pct))}%`
    },
    async loadPeriode() {
      try {
        const rows = await getPeriodePublik()
        this.periodeList = rows
        const query = String(this.$route.query.periode || '')
        const found = rows.find((p) => p.kode === query)
        this.periodeKode = found ? found.kode : rows[0]?.kode || ''
      } catch (err) {
        this.error = err.message || 'Gagal memuat daftar periode.'
      }
    },
    async load() {
      this.loading = true
      this.error = ''
      const query = this.periodeKode ? { periode: this.periodeKode } : {}
      try {
        const [ringkasan, kecamatan] = await Promise.all([
          getRingkasan(query),
          getKecamatan(query)
        ])
        this.ringkasan = ringkasan
        this.kecamatanData = kecamatan
        if (ringkasan?.periode?.kode) this.periodeKode = ringkasan.periode.kode
      } catch (err) {
        this.error = err.message || 'Gagal memuat ringkasan koperasi.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
