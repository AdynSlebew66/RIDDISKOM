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
        <strong>Kelompok Usaha</strong>
      </div>

      <h1 class="ds-page-title ds-mt-16">Kelompok Usaha</h1>
      <p class="ds-page-sub">
        {{ fmtNum(total.kelompok_usaha) }} kelompok usaha koperasi{{ periode.label ? ` pada periode ${periode.label}` : '' }}.
        Sebagian kelompok hanya berisi 1–3 koperasi, jadi persentase 0% bukan data hilang.
      </p>

      <div class="ds-card kp-filterbar">
        <label class="ds-label" for="periode-kelompok">Periode</label>
        <select id="periode-kelompok" v-model="periodeKode" class="ds-select" :disabled="loading || !periodeList.length">
          <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
        </select>
        <span class="kp-filter-tag">Seluruh kota</span>
        <span v-if="periode.tanggal_data" class="kp-filter-meta">Data per {{ fmtDate(periode.tanggal_data) }}</span>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat kelompok usaha...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-20">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <section class="ds-card ds-card--muted kp-summary ds-mt-20">
          <div class="kp-summary-head">
            <div>
              <h2 class="ds-section-title">8 Kelompok Terbesar</h2>
              <p class="ds-section-sub">dari {{ fmtNum(rows.length) }} kelompok usaha</p>
            </div>
            <span class="ds-badge ds-badge--outline">diurutkan menurut jumlah koperasi</span>
          </div>

          <div class="kp-group-grid ds-mt-20">
            <button
              v-for="row in topRows"
              :key="`top-${row.kelompok_usaha_id}`"
              type="button"
              class="kp-group-card"
              :class="{ 'is-selected': String(row.kelompok_usaha_id) === String(selectedId) }"
              @click="selectRow(row)"
            >
              <div>
                <div class="kp-group-count">{{ fmtNum(row.total) }}</div>
                <div class="kp-group-name">{{ row.kelompok_usaha }}</div>
              </div>
              <div class="kp-group-meta">{{ fmtNum(row.aktif) }} aktif · {{ fmtPct(row.persen_aktif) }}</div>
            </button>
          </div>
        </section>

        <section class="ds-card kp-table-card ds-mt-20">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Daftar Kelompok Usaha</h2>
              <p class="ds-section-sub">{{ fmtNum(rows.length) }} kelompok · {{ fmtNum(total.koperasi) }} koperasi</p>
            </div>
            <span v-if="selectedRow" class="ds-badge ds-badge--navy">Terpilih: {{ selectedRow.kelompok_usaha }}</span>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th style="width: 46px;">#</th>
                  <th>Kelompok</th>
                  <th class="is-num">Total</th>
                  <th class="is-num">Aktif</th>
                  <th class="is-num">Tidak aktif</th>
                  <th class="is-num">Baru</th>
                  <th class="is-num">% Aktif</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in rows"
                  :key="row.kelompok_usaha_id"
                  :class="{ 'is-selected-row': String(row.kelompok_usaha_id) === String(selectedId) }"
                >
                  <td class="ds-muted">{{ index + 1 }}</td>
                  <td>
                    <div class="ds-cell-title">{{ row.kelompok_usaha }}</div>
                    <div v-if="row.has_data === false" class="ds-cell-sub">Belum ada data pada periode ini</div>
                  </td>
                  <td class="is-num">{{ fmtNum(row.total) }}</td>
                  <td class="is-num">{{ fmtNum(row.aktif) }}</td>
                  <td class="is-num">{{ fmtNum(row.tidak_aktif) }}</td>
                  <td class="is-num">{{ fmtNum(row.baru) }}</td>
                  <td class="is-num">{{ fmtPct(row.persen_aktif) }}</td>
                </tr>
                <tr v-if="!rows.length">
                  <td colspan="7" class="ds-empty">Belum ada data kelompok usaha pada periode ini.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div class="ds-callout ds-callout--amber ds-mt-20">
          <span>
            Persentase 0% berarti seluruh koperasi pada kelompok tersebut berstatus tidak aktif atau belum
            melaporkan, bukan berarti data hilang. Jumlah koperasi dihitung dari periode terpilih saja.
          </span>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getPeriodePublik, getKelompokUsahaPublik, fmtNum, fmtPct, fmtDate } from './koperasiApi'

export default {
  name: 'KoperasiKelompokView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      data: null,
      selectedId: this.$route.query.kelompok_usaha_id || ''
    }
  },
  computed: {
    periode() {
      return this.data?.periode || {}
    },
    total() {
      return this.data?.total || {}
    },
    rows() {
      const rows = Array.isArray(this.data?.kelompok_usaha) ? this.data.kelompok_usaha : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    topRows() {
      return this.rows.slice(0, 8)
    },
    selectedRow() {
      return this.rows.find((r) => String(r.kelompok_usaha_id) === String(this.selectedId)) || null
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
    selectRow(row) {
      const id = String(row.kelompok_usaha_id)
      this.selectedId = this.selectedId === id ? '' : id
      this.$router.replace({
        path: '/koperasi/kelompok-usaha',
        query: this.selectedId
          ? { periode: this.periodeKode, kelompok_usaha_id: this.selectedId }
          : { periode: this.periodeKode }
      }).catch(() => {})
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
        const data = await getKelompokUsahaPublik(this.periodeKode ? { periode: this.periodeKode } : {})
        this.data = data
        if (data?.periode?.kode) this.periodeKode = data.periode.kode
      } catch (err) {
        this.error = err.message || 'Gagal memuat kelompok usaha.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.kp-group-card.is-selected {
  outline: 2px solid var(--ds-ink);
  outline-offset: 2px;
}

.ds-table tbody tr.is-selected-row td {
  background: #f2f6fc;
}
</style>
