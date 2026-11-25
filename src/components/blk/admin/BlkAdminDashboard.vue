<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Dashboard BLK</h1>
          <p class="blkad-sub">
            Ringkasan dari master tahun anggaran. API tidak punya endpoint dashboard khusus, jadi
            semua angka diambil dari <strong>GET /admin/blk/tahun</strong>.
          </p>
        </div>
        <div class="blkad-actions">
          <button class="blkad-btn blkad-btn--outline" @click="$router.push('/admin/blk/tahun')">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Tahun Anggaran
          </button>
          <button class="blkad-btn blkad-btn--green" @click="$router.push('/admin/blk/import')">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            Import Excel
          </button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>

      <div v-if="loading" class="blkad-card" style="margin-top: 20px;">
        <div class="blkad-loading">
          <div class="blkad-spinner"></div>
          Memuat ringkasan admin BLK...
        </div>
      </div>

      <template v-else>
        <section class="blkad-kpis">
          <div class="blkad-kpi">
            <div class="blkad-kpi-label">Total Peserta</div>
            <div class="blkad-kpi-value">{{ fmtNum(total.peserta) }}</div>
            <div class="blkad-kpi-note">{{ tahunTerdata }} tahun terdata dari {{ tahunList.length }} tahun terbit</div>
          </div>
          <div class="blkad-kpi">
            <div class="blkad-kpi-label">Program Publik</div>
            <div class="blkad-kpi-value">{{ fmtNum(total.program) }}</div>
            <div class="blkad-kpi-note">{{ programTahunIni }} di {{ latestYear }}, {{ anomaliCount }} anomali</div>
          </div>
          <div class="blkad-kpi">
            <div class="blkad-kpi-label">Orang-JP</div>
            <div class="blkad-kpi-value blkad-kpi-value--gold">{{ fmtNum(total.jp) }}</div>
            <div class="blkad-kpi-note">bukan jumlah jam kelas</div>
          </div>
          <div class="blkad-kpi">
            <div class="blkad-kpi-label">Tahun Terdata</div>
            <div class="blkad-kpi-value">{{ tahunTerdata }}/{{ tahunList.length }}</div>
            <div class="blkad-kpi-note">{{ tahunKosong ? `${tahunKosong} kosong by design (celah data)` : 'semua tahun memiliki data' }}</div>
          </div>
        </section>

        <div class="blkad-dash-grid">
          <section class="blkad-card">
            <div class="blkad-card-head">
              <div>
                <h2 class="blkad-card-title">Peserta per Tahun Anggaran</h2>
                <div class="blkad-card-note">2024 tidak digambar sebagai batang nol</div>
              </div>
            </div>
            <div class="blkad-chart">
              <div v-for="row in chartRows" :key="row.tahun" class="blkad-bar-col">
                <span class="blkad-bar-value" :style="{ visibility: row.has_data ? 'visible' : 'hidden' }">
                  {{ fmtNum(row.total_peserta) }}
                </span>
                <div
                  v-if="row.has_data"
                  class="blkad-bar"
                  :class="{ 'is-current': Number(row.tahun) === Number(latestYear) }"
                  :style="{ height: `${barHeight(row)}px` }"
                ></div>
                <div v-else class="blkad-bar-gap">—</div>
                <span class="blkad-bar-year" :class="{ 'is-empty': !row.has_data }">{{ row.tahun }}</span>
              </div>
            </div>
          </section>

          <section class="blkad-pub-card">
            <h2 class="blkad-pub-title">Status Publikasi</h2>
            <p class="blkad-pub-note">
              Terbit berarti seluruh program, peserta, dan penelusuran tahun itu tampil.
            </p>
            <div class="blkad-pub-value">{{ publikasi.terbit }}</div>
            <div class="blkad-pub-label">tahun terbit</div>
            <div class="blkad-pub-track">
              <div class="blkad-pub-fill" :style="{ width: `${publikasi.persen}%` }"></div>
            </div>
            <div class="blkad-pub-alert">
              <template v-if="publikasi.draf.length">
                {{ publikasi.draf.length }} tahun masih draft ({{ publikasi.draf.join(', ') }}) — tidak tampil di publik
              </template>
              <template v-else>Semua tahun sudah terbit di situs publik</template>
            </div>
          </section>
        </div>

        <div class="blkad-mini-grid">
          <div class="blkad-mini">
            <div class="blkad-mini-value blkad-mini-value--red">{{ fmtNum(nikInvalid) }}</div>
            <div class="blkad-mini-title">NIK tidak valid pada import terakhir</div>
            <div class="blkad-mini-note">{{ lastImportAt ? `Import ${lastImportAt}` : 'Dihitung dari data saat ini · menunggu perbaikan admin' }}</div>
          </div>
          <div class="blkad-mini">
            <div class="blkad-mini-value">{{ fmtNum(anomaliCount) }}</div>
            <div class="blkad-mini-title">Program anomali</div>
            <div class="blkad-mini-note">Judul/kejuruan tidak terbaca dari sumber</div>
          </div>
          <div class="blkad-mini">
            <div class="blkad-mini-value">{{ fmtNum(tahunKosong ? 1 : 0) }}</div>
            <div class="blkad-mini-title">Tahun kosong{{ tahunKosong ? ` (${tahunKosong})` : '' }}</div>
            <div class="blkad-mini-note">Ditampilkan sebagai celah data</div>
          </div>
        </div>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getTahunList,
  getProgramPage,
  countPeserta,
  fmtNum,
  sortTahunDesc,
  errorMessage
} from '../blkAdminApi'

export default {
  name: 'BlkAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      errorMessage: '',
      tahunList: [],
      anomaliCount: 0,
      nikInvalid: 0,
      lastImportAt: ''
    }
  },
  computed: {
    sortedRows() {
      return sortTahunDesc(this.tahunList)
    },
    chartRows() {
      return [...this.tahunList].sort((a, b) => Number(a.tahun) - Number(b.tahun))
    },
    total() {
      return this.tahunList.reduce(
        (acc, row) => {
          acc.peserta += Number(row.total_peserta) || 0
          acc.program += Number(row.total_program) || 0
          acc.jp += Number(row.total_jp) || 0
          return acc
        },
        { peserta: 0, program: 0, jp: 0 }
      )
    },
    tahunTerdata() {
      return this.tahunList.filter((row) => row.has_data).length
    },
    tahunKosong() {
      const row = this.tahunList.find((item) => !item.has_data)
      return row ? row.tahun : null
    },
    latestYear() {
      const rows = this.tahunList.filter((row) => row.has_data)
      if (!rows.length) return this.tahunList[0] ? this.tahunList[0].tahun : new Date().getFullYear()
      return rows.reduce((max, row) => (Number(row.tahun) > Number(max) ? row.tahun : max), rows[0].tahun)
    },
    programTahunIni() {
      const row = this.tahunList.find((item) => Number(item.tahun) === Number(this.latestYear))
      return row ? fmtNum(row.total_program) : '0'
    },
    publikasi() {
      const terbit = this.tahunList.filter((row) => row.is_publik).length
      const draf = this.tahunList.filter((row) => !row.is_publik).map((row) => row.tahun)
      return {
        terbit,
        draf,
        persen: this.tahunList.length ? Math.round((terbit / this.tahunList.length) * 100) : 0
      }
    },
    maxPeserta() {
      return Math.max(...this.chartRows.map((row) => Number(row.total_peserta) || 0), 1)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    barHeight(row) {
      const value = Number(row.total_peserta) || 0
      return Math.max(8, Math.round((value / this.maxPeserta) * 158))
    },
    readLastImport() {
      try {
        const raw = localStorage.getItem('blk-last-import')
        if (!raw) return null
        return JSON.parse(raw)
      } catch (e) {
        return null
      }
    },
    async load() {
      this.loading = true
      this.errorMessage = ''
      try {
        const [tahunList, anomaliPage, nikInvalid] = await Promise.all([
          getTahunList(),
          getProgramPage({ anomali: 1, per_page: 1 }),
          countPeserta({ nik_valid: 0 })
        ])
        this.tahunList = tahunList
        this.anomaliCount = anomaliPage.total
        this.nikInvalid = nikInvalid

        const last = this.readLastImport()
        if (last && typeof last.nik_invalid === 'number') {
          this.nikInvalid = last.nik_invalid
          this.lastImportAt = last.label || ''
        }
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        this.errorMessage = errorMessage(err)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
