<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Hubungan Industrial</h1>
          <p class="pha-sub">
            Perusahaan dengan Perjanjian Kerja (PP) dan Perjanjian Kerja Bersama (PKB) pada satu
            periode. PP/PKB diubah per perusahaan lewat form perusahaan.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--outline" type="button" @click="goPublik">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Halaman publik
          </button>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadData">
          Coba lagi
        </button>
      </div>

      <div class="ds-card">
        <div class="pha-filter-row">
          <select v-model="periodeId" class="ds-select" @change="loadData">
            <option v-for="item in periodes" :key="item.id" :value="item.id">
              {{ periodeOptionLabel(item) }}
            </option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="loadData">
            Muat ulang
          </button>
          <span class="ds-badge" :class="isPublik ? 'ds-badge--green' : 'ds-badge--gray'">
            {{ isPublik ? 'Periode terbit' : 'Periode draf' }}
          </span>
        </div>
        <p class="pha-filter-note">
          Angka PP/PKB berasal dari endpoint statistik periode ini. Daftar perusahaan di bawah
          memuat seluruh pemilik PP/PKB, bukan hanya 15 baris pertama.
        </p>
      </div>

      <div v-if="loading" class="ds-loading ds-mt-16">
        <span class="ds-spin"></span>
        Memuat hubungan industrial...
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4 ds-mt-16">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.pp) }}</div>
            <div class="ds-kpi-label">Pemilik PP</div>
            <div class="ds-kpi-note">{{ fmtPct(total.pp, totalPerusahaan) }} dari perusahaan periode</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.pkb) }}</div>
            <div class="ds-kpi-label">Pemilik PKB</div>
            <div class="ds-kpi-note">{{ fmtPct(total.pkb, totalPerusahaan) }} dari perusahaan periode</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(ppRows.length) }}</div>
            <div class="ds-kpi-label">Baris PP</div>
            <div class="ds-kpi-note">daftar perusahaan dengan PP</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(pkbRows.length) }}</div>
            <div class="ds-kpi-label">Baris PKB</div>
            <div class="ds-kpi-note">daftar perusahaan dengan PKB</div>
          </div>
        </div>

        <section class="ds-card pha-table-card ds-mt-16">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Sebaran per Kecamatan</h2>
              <p class="ds-section-sub">
                Cakupan dihitung terhadap total perusahaan kecamatan pada periode ini.
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(perKecamatan.length) }} kecamatan</span>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Kecamatan</th>
                  <th class="is-num">Perusahaan</th>
                  <th class="is-num">PP</th>
                  <th class="is-num">PKB</th>
                  <th class="is-num">Cakupan PP</th>
                  <th class="is-num">Cakupan PKB</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="kec in perKecamatan" :key="kec.kecamatan_id">
                  <td class="pha-strong">{{ shortKecamatan(kec.kecamatan) }}</td>
                  <td class="is-num">{{ fmtNum(kec.total_perusahaan) }}</td>
                  <td class="is-num">{{ fmtNum(kec.pp) }}</td>
                  <td class="is-num">{{ fmtNum(kec.pkb) }}</td>
                  <td class="is-num">{{ fmtPct(kec.pp, kec.total_perusahaan) }}</td>
                  <td class="is-num">{{ fmtPct(kec.pkb, kec.total_perusahaan) }}</td>
                </tr>
                <tr v-if="!perKecamatan.length">
                  <td colspan="6" class="pha-empty">
                    Data hubungan industrial untuk periode ini belum tersedia.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="ds-card pha-table-card ds-mt-16">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Daftar Perusahaan</h2>
              <p class="ds-section-sub">
                {{ fmtNum(filteredRows.length) }} baris {{ activeTab === 'pp' ? 'PP' : 'PKB' }} cocok.
              </p>
            </div>
            <div class="pha-peng-tabs" style="margin: 0;">
              <button
                class="pha-peng-tab"
                :class="{ 'is-active': activeTab === 'pp' }"
                type="button"
                @click="selectTab('pp')"
              >
                PP <span class="pha-peng-tab-count">{{ fmtNum(ppRows.length) }}</span>
              </button>
              <button
                class="pha-peng-tab"
                :class="{ 'is-active': activeTab === 'pkb' }"
                type="button"
                @click="selectTab('pkb')"
              >
                PKB <span class="pha-peng-tab-count">{{ fmtNum(pkbRows.length) }}</span>
              </button>
            </div>
          </div>

          <div class="pha-filter-row" style="padding-top: 0;">
            <div class="ds-search">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input
                v-model="search"
                class="ds-input"
                type="text"
                placeholder="Cari perusahaan / NIB / kecamatan..."
              />
            </div>
            <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="search = ''">
              Reset
            </button>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Perusahaan</th>
                  <th>Kecamatan / Kelurahan</th>
                  <th>Klasifikasi</th>
                  <th class="is-num">TK</th>
                  <th style="width: 70px;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in pageRows" :key="`${row.nama_perusahaan}-${row.nib}-${row.kelurahan_id}`">
                  <td>
                    <div class="pha-name">{{ row.nama_perusahaan || 'Nama belum diisi' }}</div>
                    <div class="pha-name-sub">NIB {{ row.nib || '—' }}</div>
                  </td>
                  <td class="pha-muted">
                    {{ shortKecamatan(row.kecamatan) }}
                    <div class="pha-name-sub">{{ row.kelurahan || 'Tidak tercatat' }}</div>
                  </td>
                  <td>
                    <span class="ds-badge ds-badge--outline">{{ row.klasifikasi || 'Belum Input Data' }}</span>
                  </td>
                  <td class="is-num pha-strong">{{ fmtNum(row.total_tk) }}</td>
                  <td>
                    <button class="ds-icon-btn" type="button" title="Lihat di daftar perusahaan" @click="goPerusahaan(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </td>
                </tr>
                <tr v-if="!pageRows.length">
                  <td colspan="5" class="pha-empty">
                    Tidak ada perusahaan yang cocok dengan pencarian ini.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="pha-table-foot">
            <span>
              Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari
              {{ fmtNum(filteredRows.length) }} perusahaan
            </span>
            <div class="pha-foot-right">
              <span>15 / halaman</span>
              <div class="ds-page-btns">
                <button class="ds-page-btn" type="button" :disabled="page <= 1" @click="page -= 1">‹</button>
                <button
                  v-for="p in pageNumbers"
                  :key="p"
                  class="ds-page-btn"
                  :class="{ 'is-active': p === page }"
                  type="button"
                  @click="page = p"
                >
                  {{ p }}
                </button>
                <button class="ds-page-btn" type="button" :disabled="page >= lastPage" @click="page += 1">›</button>
              </div>
            </div>
          </div>
        </section>

        <div class="ds-callout ds-callout--amber ds-mt-16">
          <span>
            PP/PKB adalah data per perusahaan. Untuk mengubahnya, buka form perusahaan pada menu
            Perusahaan. Angka di sini tidak dijumlahkan dengan periode lain.
          </span>
        </div>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPeriode,
  getPhijsPeriode,
  getPhijsHubungan,
  fmtNum,
  fmtPct,
  periodeLabel,
  monthLabel
} from '../phijsApi'

export default {
  name: 'PhijsAdminHubunganView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodes: [],
      publicIds: [],
      periodeId: '',
      total: { pp: 0, pkb: 0 },
      perKecamatan: [],
      ppRows: [],
      pkbRows: [],
      activeTab: 'pp',
      search: '',
      page: 1,
      perPage: 15
    }
  },
  computed: {
    selectedPeriode() {
      return this.periodes.find((item) => String(item.id) === String(this.periodeId)) || null
    },
    isPublik() {
      return Boolean(this.selectedPeriode) && this.publicIds.includes(this.selectedPeriode.id)
    },
    totalPerusahaan() {
      return this.perKecamatan.reduce((sum, kec) => sum + (Number(kec.total_perusahaan) || 0), 0)
    },
    activeRows() {
      return this.activeTab === 'pkb' ? this.pkbRows : this.ppRows
    },
    filteredRows() {
      const term = this.search.trim().toLowerCase()
      if (!term) return this.activeRows
      return this.activeRows.filter((row) => {
        const haystack = [
          row.nama_perusahaan,
          row.nib,
          row.kecamatan,
          row.kelurahan,
          row.klasifikasi
        ].join(' ').toLowerCase()
        return haystack.includes(term)
      })
    },
    lastPage() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.perPage))
    },
    pageRows() {
      const start = (this.page - 1) * this.perPage
      return this.filteredRows.slice(start, start + this.perPage)
    },
    rangeFrom() {
      return this.filteredRows.length ? (this.page - 1) * this.perPage + 1 : 0
    },
    rangeTo() {
      return Math.min(this.page * this.perPage, this.filteredRows.length)
    },
    pageNumbers() {
      const total = this.lastPage
      const current = Math.min(this.page, total)
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    }
  },
  watch: {
    search() {
      this.page = 1
    }
  },
  async created() {
    await this.loadPeriode()
    await this.loadData()
  },
  methods: {
    fmtNum,
    fmtPct,
    periodeOptionLabel(item) {
      return `${item.tahun}-${String(item.bulan).padStart(2, '0')} · ${periodeLabel(item) || monthLabel(item.bulan)}`
    },
    shortKecamatan(value) {
      return String(value || '—').replace('Banjarmasin ', '')
    },
    selectTab(tab) {
      this.activeTab = tab
      this.page = 1
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    async loadPeriode() {
      try {
        const [list, publik] = await Promise.all([getAdminPeriode(), getPhijsPeriode()])
        this.periodes = [...list].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.publicIds = publik.map((item) => item.id)
        if (!this.periodeId && this.periodes.length) this.periodeId = this.periodes[0].id
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat daftar periode.'
      }
    },
    async loadData() {
      if (!this.periodeId) {
        this.loading = false
        return
      }
      this.loading = true
      this.error = ''
      try {
        const periode = this.selectedPeriode
        const data = await getPhijsHubungan(periode ? { tahun: periode.tahun, bulan: periode.bulan } : {})
        this.total = { pp: 0, pkb: 0, ...(data.total || {}) }
        this.perKecamatan = Array.isArray(data.per_kecamatan) ? data.per_kecamatan : []
        this.ppRows = Array.isArray(data.perusahaan_pp) ? data.perusahaan_pp : []
        this.pkbRows = Array.isArray(data.perusahaan_pkb) ? data.perusahaan_pkb : []
        this.page = 1
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data hubungan industrial.'
        this.total = { pp: 0, pkb: 0 }
        this.perKecamatan = []
        this.ppRows = []
        this.pkbRows = []
      } finally {
        this.loading = false
      }
    },
    goPublik() {
      this.$router.push('/phijs/hubungan-industrial')
    },
    goPerusahaan(row) {
      const query = { search: row.nama_perusahaan || row.nib || '' }
      if (this.selectedPeriode) query.periode_id = this.selectedPeriode.id
      this.$router.push({ path: '/admin/phijs/perusahaan', query })
    }
  }
}
</script>
