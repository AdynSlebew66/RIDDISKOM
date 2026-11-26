<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Dasbor Koperasi</h1>
          <p class="kpa-sub">
            <template v-if="periode.label">
              Periode {{ periode.label }} &mdash; {{ fmtNum(total.koperasi) }} koperasi,
              {{ fmtNum(total.aktif) }} aktif ({{ fmtPct(total.persen_aktif) }}).
            </template>
            <template v-else>Ringkasan koperasi pada periode terbit terbaru.</template>
          </p>
        </div>
        <div class="kpa-actions">
          <select v-model="periodeKode" class="ds-select" style="width: auto; min-width: 160px;" :disabled="loading || !periodeList.length">
            <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
          </select>
          <a class="ds-btn ds-btn--outline" href="/koperasi" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Situs Publik
          </a>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadAll">Coba lagi</button>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat dasbor koperasi...
      </div>

      <template v-else-if="ringkasan">
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(total.koperasi) }}</div>
            <div class="ds-kpi-label">Koperasi</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.aktif) }}</div>
            <div class="ds-kpi-label">Aktif</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(anggota.total) }}</div>
            <div class="ds-kpi-label">Anggota</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtPct(rat.persen_sudah_rat) }}</div>
            <div class="ds-kpi-label">Sudah RAT</div>
          </div>
        </div>

        <div class="kpa-dash-grid">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Koperasi per Kecamatan</h2>
                <p class="ds-section-sub">Total {{ fmtNum(total.koperasi) }} koperasi</p>
              </div>
              <button class="ds-link" type="button" @click="go('/admin/koperasi/data')">Buka data →</button>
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
              <p v-if="kecamatan.length" class="ds-note ds-mt-12">
                Koperasi tanpa kecamatan: {{ fmtNum(tanpaKecamatan.total) }} (tetap dihitung pada total kota).
              </p>
            </div>
          </section>

          <section class="kpa-attention">
            <h2 class="kpa-attention-title">Perlu Perhatian</h2>
            <div class="kpa-attention-item">
              <div class="kpa-attention-value">{{ fmtNum(total.tidak_aktif) }}</div>
              <div class="kpa-attention-label">Tidak aktif &mdash; termasuk belum melaporkan</div>
            </div>
            <div class="kpa-attention-item">
              <div class="kpa-attention-value">{{ fmtNum(tanpaKategori.total) }}</div>
              <div class="kpa-attention-label">
                Tanpa kategori usaha ({{ fmtNum(tanpaKategori.aktif) }} aktif)
              </div>
            </div>
            <div class="kpa-attention-item">
              <div class="kpa-attention-value">{{ fmtNum(belumRat) }}</div>
              <div class="kpa-attention-label">Belum RAT dari {{ fmtNum(total.aktif) }} aktif</div>
            </div>
          </section>
        </div>

        <section class="ds-card kpa-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Koperasi Periode Ini</h2>
              <p class="ds-section-sub">
                {{ fmtNum(list.length) }} dari {{ fmtNum(total.koperasi) }} koperasi, urut nama.
                Bukan daftar lengkap &mdash; buka menu Koperasi untuk mencari.
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">kunci unik: nama + badan hukum + periode</span>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table kpa-dash-table">
              <thead>
                <tr>
                  <th>Koperasi</th>
                  <th>Kecamatan</th>
                  <th>Status</th>
                  <th class="kpa-num">Anggota</th>
                  <th>Publik</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in list" :key="row.id">
                  <td>
                    <div class="kpa-name">{{ row.nama }}</div>
                    <div class="kpa-name-sub">{{ badanHukumText(row) }}</div>
                  </td>
                  <td class="kpa-muted">{{ shortKecamatan(row.kecamatan) }}</td>
                  <td>
                    <span class="ds-badge" :class="row.status === 'aktif' ? 'ds-badge--green' : 'ds-badge--gray'">
                      {{ statusLabel(row.status) }}
                    </span>
                  </td>
                  <td class="kpa-num">{{ fmtNum(row.anggota_total) }}</td>
                  <td>
                    <span class="ds-badge" :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--outline'">
                      {{ row.is_publik ? 'Terbit' : 'Draf' }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!list.length">
                  <td colspan="5" class="kpa-empty">Belum ada koperasi pada periode ini.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="kpa-table-foot">
            <span>{{ fmtNum(list.length) }} dari {{ fmtNum(total.koperasi) }} koperasi</span>
            <div class="kpa-foot-right">
              <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/admin/koperasi/data')">
                Lihat semua
              </button>
            </div>
          </div>
        </section>

        <p class="ds-note ds-mt-16">
          Status publik pada tabel mengikuti publikasi periode, bukan per koperasi. Atur di menu Periode.
          Pengurus (PII) hanya ditampilkan pada panel info dan formulir admin.
        </p>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getPeriodeAdmin,
  getRingkasan,
  getKecamatan,
  getStatistik,
  getKoperasiList,
  fmtNum,
  fmtPct,
  statusLabel
} from '../koperasiApi'

export default {
  name: 'KoperasiAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      ringkasan: null,
      statistik: null,
      kecamatanData: null,
      list: []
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
    belumRat() {
      return Math.max(0, (Number(this.total.aktif) || 0) - (Number(this.rat.sudah_rat) || 0))
    },
    kategori() {
      return Array.isArray(this.statistik?.kategori_usaha) ? this.statistik.kategori_usaha : []
    },
    kategoriCovered() {
      return this.kategori.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
    },
    tanpaKategori() {
      const coveredAktif = this.kategori.reduce((sum, row) => sum + (Number(row.aktif) || 0), 0)
      return {
        total: Math.max(0, (Number(this.total.koperasi) || 0) - this.kategoriCovered),
        aktif: Math.max(0, (Number(this.total.aktif) || 0) - coveredAktif)
      }
    },
    kecamatan() {
      const rows = Array.isArray(this.kecamatanData?.kecamatan) ? this.kecamatanData.kecamatan : []
      return [...rows].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    tanpaKecamatan() {
      return this.kecamatanData?.tanpa_kecamatan || { total: 0, aktif: 0 }
    },
    maxKecamatan() {
      return Math.max(...this.kecamatan.map((r) => Number(r.total) || 0), 1)
    },
    periodeId() {
      const found = this.periodeList.find((p) => p.kode === this.periodeKode)
      return found ? found.id : null
    }
  },
  watch: {
    periodeKode(value, old) {
      if (old && value && value !== old) this.loadAll()
    }
  },
  async created() {
    await this.loadPeriode()
    await this.loadAll()
  },
  methods: {
    fmtNum,
    fmtPct,
    statusLabel,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace('/login')
        return true
      }
      return false
    },
    shortKecamatan(name) {
      return String(name || '').replace(/^Banjarmasin\s+/i, '') || '—'
    },
    barWidth(value) {
      const pct = ((Number(value) || 0) / this.maxKecamatan) * 100
      return `${Math.max(4, Math.round(pct))}%`
    },
    badanHukumText(row) {
      if (row.badan_hukum) return `Badan hukum ${row.badan_hukum}`
      if (row.tahun_badan_hukum) return `Badan hukum ${row.tahun_badan_hukum}`
      return 'Badan hukum belum diisi'
    },
    async loadPeriode() {
      try {
        const rows = await getPeriodeAdmin()
        this.periodeList = [...rows].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
        this.periodeKode = this.periodeList[0]?.kode || ''
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal memuat daftar periode.'
        }
      }
    },
    async loadAll() {
      this.loading = true
      this.error = ''
      const query = this.periodeKode ? { periode: this.periodeKode } : {}
      try {
        const tasks = [getRingkasan(query), getKecamatan(query), getStatistik(query)]
        if (this.periodeId) tasks.push(getKoperasiList({ periode_id: this.periodeId, per_page: 5 }))
        const [ringkasan, kecamatan, statistik, page] = await Promise.all(tasks)
        this.ringkasan = ringkasan
        this.kecamatanData = kecamatan
        this.statistik = statistik
        this.list = page ? page.data : []
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal memuat dasbor koperasi.'
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
@import './koperasiAdmin.css';
</style>
