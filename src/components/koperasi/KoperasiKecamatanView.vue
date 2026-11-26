<template>
  <PortalPublicLayout active="data">
    <main class="ds-container kp-body">
      <div class="ds-breadcrumb ds-mt-24">
        <button class="ds-crumb-back" type="button" @click="go('/koperasi/ringkasan')">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Data</span>
        <span>\</span>
        <button type="button" class="ds-crumb-back" style="margin: 0;" @click="go('/koperasi/ringkasan')">Koperasi</button>
        <span>\</span>
        <strong>Kecamatan</strong>
      </div>

      <h1 class="ds-page-title ds-mt-16">Koperasi per Kecamatan</h1>
      <p class="ds-page-sub">
        Rincian {{ fmtNum(kecamatan.length) }} kecamatan{{ periode.label ? ` pada periode ${periode.label}` : '' }},
        termasuk jumlah aktif dan koperasi baru. Angka per kecamatan tidak dijumlahkan dengan periode lain.
      </p>

      <div class="ds-card kp-filterbar">
        <label class="ds-label" for="periode-kecamatan">Periode</label>
        <select id="periode-kecamatan" v-model="periodeKode" class="ds-select" :disabled="loading || !periodeList.length">
          <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
        </select>
        <span class="kp-filter-tag">Seluruh kota</span>
        <span v-if="periode.tanggal_data" class="kp-filter-meta">Data per {{ fmtDate(periode.tanggal_data) }}</span>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data kecamatan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-20">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <section class="ds-card kp-table-card ds-mt-20">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Rincian Kecamatan</h2>
              <p class="ds-section-sub">Total {{ fmtNum(total.koperasi) }} koperasi · {{ fmtNum(total.aktif) }} aktif</p>
            </div>
            <span class="ds-badge ds-badge--outline">kunci: periode + kecamatan</span>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Kecamatan</th>
                  <th class="is-num">Total</th>
                  <th class="is-num">Aktif</th>
                  <th class="is-num">Tidak aktif</th>
                  <th class="is-num">Baru</th>
                  <th class="is-num">% Aktif</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in kecamatan" :key="row.kecamatan_id">
                  <td>
                    <div class="ds-cell-title">{{ row.kecamatan }}</div>
                    <div v-if="row.has_data === false" class="ds-cell-sub">Belum ada data pada periode ini</div>
                  </td>
                  <td class="is-num">{{ fmtNum(row.total) }}</td>
                  <td class="is-num">{{ fmtNum(row.aktif) }}</td>
                  <td class="is-num">{{ fmtNum(row.tidak_aktif) }}</td>
                  <td class="is-num">{{ fmtNum(row.baru) }}</td>
                  <td class="is-num">{{ fmtPct(row.persen_aktif) }}</td>
                </tr>
                <tr v-if="!kecamatan.length">
                  <td colspan="6" class="ds-empty">Belum ada data kecamatan pada periode ini.</td>
                </tr>
                <tr v-if="kecamatan.length" class="kp-total-row">
                  <td>Total</td>
                  <td class="is-num">{{ fmtNum(total.koperasi) }}</td>
                  <td class="is-num">{{ fmtNum(total.aktif) }}</td>
                  <td class="is-num">{{ fmtNum(total.tidak_aktif) }}</td>
                  <td class="is-num">{{ fmtNum(total.baru) }}</td>
                  <td class="is-num">{{ fmtPct(total.persen_aktif) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div class="kp-grid-2 ds-mt-20">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Sebaran Koperasi</h2>
                <p class="ds-section-sub">Jumlah koperasi per kecamatan</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div v-for="row in kecamatan" :key="`bar-${row.kecamatan_id}`" class="ds-rank-row">
                <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
                <div class="ds-rank-track">
                  <div class="ds-rank-fill" :style="{ width: barWidth(row.total) }"></div>
                </div>
                <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
              </div>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Catatan Cakupan</h2>
                <p class="ds-section-sub">Baca bersama angka di atas</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="kp-list-row">
                <span class="kp-list-label">Koperasi tanpa kecamatan</span>
                <span class="kp-list-value">{{ fmtNum(tanpaKecamatan.total) }}</span>
              </div>
              <div class="kp-list-row">
                <span class="kp-list-label">Di antaranya aktif</span>
                <span class="kp-list-value">{{ fmtNum(tanpaKecamatan.aktif) }}</span>
              </div>
              <div class="kp-list-row">
                <span class="kp-list-label">Kecamatan terdata</span>
                <span class="kp-list-value">{{ fmtNum(kecamatan.length) }}</span>
              </div>
              <p class="ds-note ds-mt-16">
                {{ tanpaKecamatan.catatan || 'Koperasi tanpa kecamatan tidak dimasukkan ke baris kecamatan, tetapi tetap dihitung pada total kota.' }}
                Persentase aktif dihitung dari koperasi pada baris kecamatan yang sama.
              </p>
            </div>
          </section>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getPeriodePublik, getKecamatan, fmtNum, fmtPct, fmtDate } from './koperasiApi'

export default {
  name: 'KoperasiKecamatanView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      data: null
    }
  },
  computed: {
    periode() {
      return this.data?.periode || {}
    },
    total() {
      return this.data?.total || {}
    },
    kecamatan() {
      const rows = Array.isArray(this.data?.kecamatan) ? this.data.kecamatan : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    tanpaKecamatan() {
      return this.data?.tanpa_kecamatan || { total: 0, aktif: 0, catatan: null }
    },
    maxTotal() {
      return Math.max(...this.kecamatan.map((r) => Number(r.total) || 0), 1)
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
      const pct = ((Number(value) || 0) / this.maxTotal) * 100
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
      try {
        const data = await getKecamatan(this.periodeKode ? { periode: this.periodeKode } : {})
        this.data = data
        if (data?.periode?.kode) this.periodeKode = data.periode.kode
      } catch (err) {
        this.error = err.message || 'Gagal memuat data kecamatan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
