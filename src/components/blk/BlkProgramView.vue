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
        <strong>Katalog Program</strong>
      </nav>

      <h1 class="ds-page-title blk-page-title">
        Katalog <span class="is-green">Program</span> <span class="is-orange">BLK</span>
      </h1>
      <p class="ds-page-sub blk-page-desc">
        Daftar program pelatihan BLK Kota Banjarmasin. Urut dari tanggal mulai terbaru; tahun 2024 kosong
        ditandai sebagai celah data.
      </p>

      <BlkSubnav active="program" />

      <div class="blk-filterbar">
        <input
          v-model="filters.q"
          class="blk-input"
          type="text"
          placeholder="Cari judul program..."
          @input="onSearch"
        />
        <select v-model="filters.tahun" class="blk-select" @change="onFilterChange">
          <option value="">Semua tahun</option>
          <option v-for="y in tahunList" :key="y.tahun" :value="String(y.tahun)">
            {{ y.tahun }}{{ y.has_data ? '' : ' (kosong)' }}
          </option>
        </select>
        <select v-model="filters.kejuruan_id" class="blk-select" @change="onFilterChange">
          <option value="">Semua kejuruan</option>
          <option v-for="k in kejuruanList" :key="k.kejuruan_id" :value="String(k.kejuruan_id)">
            {{ k.nama }}
          </option>
        </select>
        <span class="blk-filter-count">
          {{ to || total }} dari {{ fmtNum(total) }} program
        </span>
      </div>

      <section class="blk-list-card">
        <div class="blk-card-head" style="margin-bottom: 0;">
          <div>
            <h2 class="blk-section-title">{{ tahun ? `Program Tahun ${tahun}` : 'Semua Program' }}</h2>
            <p class="blk-section-sub">{{ listCaption }}</p>
          </div>
        </div>

        <div v-if="loading" class="blk-loading">
          <div class="blk-spinner"></div>
          Memuat katalog program...
        </div>

        <div v-else-if="!programs.length" class="blk-empty">
          Tidak ada program yang cocok dengan filter. Coba ubah tahun atau kejuruan.
        </div>

        <div v-else class="blk-program-grid">
          <article
            v-for="p in programs"
            :key="p.id"
            class="blk-program-card"
          >
            <div class="blk-program-top">
              <span class="blk-program-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 3.2 20.8 12 12 20.8 3.2 12z" />
                </svg>
              </span>
              <span class="blk-badge blk-badge--outline-orange">{{ kejuruanShort(p.kejuruan?.nama) }}</span>
            </div>

            <h3 class="blk-program-title">{{ p.nama_program || 'Program tanpa judul' }}</h3>
            <div class="blk-program-meta">
              {{ fmtNum(p.jumlah_peserta) }} peserta · {{ fmtNum(p.durasi_jp) }} JP · {{ fmtPeriode(p.tanggal_mulai, p.tanggal_selesai) }}<template v-if="p.batch"> · {{ p.batch }}</template>
            </div>

            <button class="blk-btn blk-btn--outline" @click="openDetail(p)">
              Lihat detail
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </article>
        </div>

        <div class="blk-pagination">
          <span class="blk-filter-count" style="margin-left: 0;">{{ listCaption }}</span>
          <div class="blk-page-btns">
            <button class="blk-page-btn" :disabled="page <= 1" @click="changePage(page - 1)">‹</button>
            <button
              v-for="n in pageNumbers"
              :key="n"
              class="blk-page-btn"
              :class="{ 'is-active': n === page }"
              @click="changePage(n)"
            >
              {{ n }}
            </button>
            <button class="blk-page-btn" :disabled="page >= lastPage" @click="changePage(page + 1)">›</button>
          </div>
        </div>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import BlkSubnav from './BlkSubnav.vue'
import {
  getTahunList,
  getKejuruanList,
  getProgramList,
  latestYear,
  fmtNum,
  fmtPeriode
} from './blkApi'

const PER_PAGE = 6

export default {
  name: 'BlkProgramView',
  components: { PortalPublicLayout, BlkSubnav },
  data() {
    return {
      loading: true,
      tahunList: [],
      kejuruanList: [],
      programs: [],
      total: 0,
      page: 1,
      lastPage: 1,
      from: 0,
      to: 0,
      filters: {
        tahun: '',
        kejuruan_id: '',
        q: ''
      },
      searchTimer: null
    }
  },
  computed: {
    tahun() {
      return this.filters.tahun
    },
    listCaption() {
      if (!this.total) return 'Tidak ada program untuk filter ini.'
      return `Menampilkan ${this.from}–${this.to} dari ${fmtNum(this.total)} program. Halaman ${this.page} dari ${this.lastPage}.`
    },
    pageNumbers() {
      const pages = []
      const start = Math.max(1, this.page - 2)
      const end = Math.min(this.lastPage, start + 4)
      for (let i = start; i <= end; i += 1) pages.push(i)
      return pages
    }
  },
  async created() {
    const query = this.$route.query || {}
    const [tahunList, kejuruanList] = await Promise.all([getTahunList(), getKejuruanList()])
    this.tahunList = Array.isArray(tahunList) ? tahunList : []
    this.kejuruanList = Array.isArray(kejuruanList) ? kejuruanList : []

    if (query.tahun) this.filters.tahun = String(query.tahun)
    else this.filters.tahun = String(latestYear(this.tahunList) || '')
    if (query.kejuruan_id) this.filters.kejuruan_id = String(query.kejuruan_id)

    await this.loadPrograms()
  },
  methods: {
    fmtNum,
    fmtPeriode,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    kejuruanShort(name) {
      if (!name) return 'TANPA KEJURUAN'
      const map = {
        'Teknologi Informasi dan Komunikasi': 'TIK',
        'Garmen Apparel': 'GARMEN',
        'Teknik Otomotif': 'OTOMOTIF',
        'Teknik Las': 'TEKNIK LAS',
        Processing: 'PROCESSING'
      }
      return map[name] || name.toUpperCase()
    },
    onFilterChange() {
      this.page = 1
      this.loadPrograms()
    },
    onSearch() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.page = 1
        this.loadPrograms()
      }, 350)
    },
    changePage(n) {
      if (n < 1 || n > this.lastPage || n === this.page) return
      this.page = n
      this.loadPrograms()
      window.scrollTo({ top: 220, behavior: 'smooth' })
    },
    async loadPrograms() {
      this.loading = true
      try {
        const res = await getProgramList({
          tahun: this.filters.tahun,
          kejuruan_id: this.filters.kejuruan_id,
          q: this.filters.q,
          page: this.page,
          per_page: PER_PAGE
        })
        this.programs = Array.isArray(res?.data) ? res.data : []
        this.total = Number(res?.total) || 0
        this.lastPage = Number(res?.last_page) || 1
        this.page = Number(res?.current_page) || 1
        this.from = Number(res?.from) || 0
        this.to = Number(res?.to) || 0
      } finally {
        this.loading = false
      }
    },
    openDetail(p) {
      this.$router.push(`/blk/program/${p.id}`)
    },
    goBack() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/blk')
    }
  }
}
</script>
