<template>
  <PortalPublicLayout>
    <main class="info-page">
      <div class="ds-container info-head">
        <nav class="info-breadcrumb" aria-label="Breadcrumb">
          <button type="button" @click="go('/')">Beranda</button>
          <span aria-hidden="true">/</span>
          <span class="is-active" aria-current="page">Informasi Terkini</span>
        </nav>

        <h1 class="info-title">Informasi Terkini</h1>
        <p class="info-sub">
          Jadwal pelatihan, kegiatan, dan kabar terbaru dari Diskopumker Kota Banjarmasin.
        </p>
      </div>

      <div class="info-toolbar">
        <div class="ds-container info-toolbar-inner">
          <div class="info-tabs" role="tablist" aria-label="Kategori informasi">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              class="info-tab"
              :class="{ 'is-active': activeTab === tab.key }"
              role="tab"
              :aria-selected="activeTab === tab.key"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>

          <label class="info-search">
            <input v-model="query" type="search" placeholder="Cari informasi..." aria-label="Cari informasi" />
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </label>
        </div>
      </div>

      <div class="ds-container info-list" :aria-busy="loading">
        <div v-if="loading" class="info-state">
          Memuat informasi...
        </div>

        <div v-else-if="error" class="info-state info-state--error">
          <strong>Informasi belum dapat dimuat.</strong>
          <span>{{ error }}</span>
          <button class="info-retry" type="button" @click="loadInformasi">Coba lagi</button>
        </div>

        <div v-else-if="items.length" class="info-grid">
          <article v-for="item in items" :key="item.id" class="info-card">
            <span class="info-thumb" :class="{ 'has-image': item.image }" aria-hidden="true">
              <img v-if="item.image" :src="item.image" :alt="item.title" loading="lazy" />
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </span>

            <div class="info-card-body">
              <div class="info-meta">
                <span class="info-tag" :class="tagClass(item.tag)">{{ item.tag }}</span>
                <span v-if="item.date" class="info-date">{{ item.date }}</span>
              </div>
              <h2 class="info-card-title">{{ item.title }}</h2>
              <p v-if="item.desc" class="info-card-desc">{{ item.desc }}</p>
              <button class="info-more" type="button" @click="openDetail(item)">
                Baca selengkapnya
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>
          </article>
        </div>

        <div v-else class="info-empty">
          <strong>{{ hasFilter ? 'Informasi tidak ditemukan.' : 'Belum ada informasi.' }}</strong>
          <span v-if="hasFilter">Coba kata kunci lain atau pilih kategori Semua.</span>
          <span v-else>Informasi akan tampil setelah admin menerbitkannya.</span>
        </div>

        <div v-if="!loading && !error && pagination.total" class="info-foot">
          <p class="info-count">
            Menampilkan {{ rangeStart }}&ndash;{{ rangeEnd }} dari {{ pagination.total }} informasi
          </p>

          <div v-if="totalPages > 1" class="info-pager">
            <button
              type="button"
              class="info-page-btn info-page-btn--wide"
              :disabled="page === 1"
              @click="changePage(page - 1)"
            >
              Sebelumnya
            </button>
            <button
              v-for="n in totalPages"
              :key="n"
              type="button"
              class="info-page-btn"
              :class="{ 'is-active': page === n }"
              :aria-label="`Halaman ${n}`"
              :aria-current="page === n ? 'page' : undefined"
              @click="changePage(n)"
            >
              {{ n }}
            </button>
            <button
              type="button"
              class="info-page-btn info-page-btn--wide"
              :disabled="page === totalPages"
              @click="changePage(page + 1)"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </main>

    <div v-if="selected" class="info-modal" @click.self="selected = null">
      <div class="info-modal-card" role="dialog" aria-modal="true" :aria-label="selected.title">
        <button class="info-modal-close" type="button" aria-label="Tutup" @click="selected = null">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div v-if="selected.image" class="info-modal-image">
          <img :src="selected.image" :alt="selected.title" />
        </div>

        <div class="info-meta">
          <span class="info-tag" :class="tagClass(selected.tag)">{{ selected.tag }}</span>
          <span v-if="selected.date" class="info-date">{{ selected.date }}</span>
        </div>
        <h2 class="info-modal-title">{{ selected.title }}</h2>
        <p v-if="selected.desc" class="info-modal-desc">{{ selected.desc }}</p>
        <p class="info-modal-note">
          Informasi lebih lanjut dapat diperoleh melalui kanal resmi Diskopumker Kota Banjarmasin.
        </p>

        <div class="info-modal-actions">
          <a
            v-if="selected.link"
            class="info-modal-action info-modal-action--ghost"
            :href="selected.link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lihat di Instagram
          </a>
          <button class="info-modal-action" type="button" @click="selected = null">Tutup</button>
        </div>
      </div>
    </div>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from './PortalPublicLayout.vue'
import {
  getInformasi,
  getInformasiDetail,
  toInformasiCard
} from './portalApi'

const PER_PAGE = 6
const EMPTY_PAGINATION = {
  currentPage: 1,
  lastPage: 1,
  total: 0,
  from: 0,
  to: 0
}

export default {
  name: 'InformasiView',
  components: { PortalPublicLayout },
  data() {
    return {
      activeTab: 'semua',
      query: '',
      page: 1,
      selected: null,
      items: [],
      loading: false,
      error: '',
      pagination: { ...EMPTY_PAGINATION },
      requestId: 0,
      searchTimer: null,
      tabs: [
        { key: 'semua', label: 'Semua' },
        { key: 'jadwal', label: 'Jadwal' },
        { key: 'kegiatan', label: 'Kegiatan' },
        { key: 'galeri', label: 'Galeri' },
        { key: 'statistik', label: 'Statistik' }
      ]
    }
  },
  computed: {
    hasFilter() {
      return this.activeTab !== 'semua' || this.query.trim() !== ''
    },
    totalPages() {
      return Math.max(1, this.pagination.lastPage || 1)
    },
    rangeStart() {
      return this.pagination.from || 0
    },
    rangeEnd() {
      return this.pagination.to || 0
    }
  },
  watch: {
    activeTab() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.page = 1
      this.loadInformasi()
    },
    query() {
      this.page = 1
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => this.loadInformasi(), 350)
    }
  },
  created() {
    this.loadInformasi()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    tagClass(tag) {
      const key = String(tag || '').toLowerCase()
      return `info-tag--${key}`
    },
    async loadInformasi() {
      const requestId = ++this.requestId
      this.loading = true
      this.error = ''

      const params = { page: this.page, per_page: PER_PAGE }
      if (this.activeTab !== 'semua') params.kategori = this.activeTab
      const keyword = this.query.trim()
      if (keyword) params.q = keyword

      try {
        const result = await getInformasi(params)
        if (requestId !== this.requestId) return

        const rows = result && Array.isArray(result.data) ? result.data : []
        this.items = rows.map(toInformasiCard)
        this.pagination = {
          currentPage: Number(result && result.current_page) || 1,
          lastPage: Number(result && result.last_page) || 1,
          total: Number(result && result.total) || 0,
          from: result && result.from != null ? Number(result.from) : 0,
          to: result && result.to != null ? Number(result.to) : 0
        }
      } catch (err) {
        if (requestId !== this.requestId) return
        this.items = []
        this.pagination = { ...EMPTY_PAGINATION }
        this.error = (err && err.message) || 'Informasi belum dapat dimuat.'
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
    changePage(nextPage) {
      if (nextPage < 1 || nextPage > this.totalPages || nextPage === this.page) return
      this.page = nextPage
      this.loadInformasi()
      this.$nextTick(() => {
        const toolbar = this.$el.querySelector('.info-toolbar')
        if (toolbar) toolbar.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    },
    async openDetail(item) {
      this.selected = item
      try {
        const detail = await getInformasiDetail(item.id)
        if (this.selected && this.selected.id === item.id && detail) {
          this.selected = toInformasiCard(detail)
        }
      } catch (err) {
        // Data dari daftar tetap dipakai sebagai fallback bila detail gagal dimuat.
      }
    }
  }
}
</script>

<style scoped>
/* ---------- Kepala halaman ---------- */
.info-head {
  padding-top: 34px;
  padding-bottom: 28px;
}

.info-breadcrumb {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--ds-muted-2);
}

.info-breadcrumb button {
  background: transparent;
  border: 0;
  padding: 0;
  font-size: inherit;
  color: inherit;
  cursor: pointer;
}

.info-breadcrumb button:hover {
  color: var(--ds-ink);
}

.info-breadcrumb .is-active {
  font-weight: 700;
  color: var(--ds-ink);
}

.info-title {
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -1.2px;
  line-height: 1.15;
  color: var(--ds-ink);
  margin: 16px 0 0;
}

.info-sub {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 10px 0 0;
  max-width: 720px;
}

/* ---------- Toolbar kategori ---------- */
.info-toolbar {
  background: var(--ds-bg-2);
  border-top: 1px solid var(--ds-line-soft);
  border-bottom: 1px solid var(--ds-line-soft);
}

.info-toolbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-top: 16px;
  padding-bottom: 16px;
}

.info-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.info-tab {
  background: #fff;
  border: 1px solid var(--ds-line-strong);
  border-radius: 999px;
  padding: 8px 17px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ds-text);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.info-tab:hover {
  border-color: var(--ds-ink);
}

.info-tab.is-active {
  background: var(--ds-navy);
  border-color: var(--ds-navy);
  color: #fff;
  font-weight: 600;
}

.info-search {
  position: relative;
  display: flex;
  align-items: center;
  width: 320px;
  max-width: 100%;
  flex-shrink: 0;
}

.info-search input {
  width: 100%;
  height: 38px;
  border: 1px solid var(--ds-line-strong);
  border-radius: 6px;
  background: #fff;
  padding: 0 38px 0 13px;
  font-size: 11px;
  font-family: inherit;
  color: var(--ds-text);
  outline: none;
}

.info-search input::placeholder {
  color: var(--ds-muted-2);
}

.info-search input:focus {
  border-color: var(--ds-ink);
}

.info-search svg {
  position: absolute;
  right: 13px;
  color: var(--ds-muted-2);
  pointer-events: none;
}

/* ---------- Daftar informasi ---------- */
.info-list {
  padding-top: 26px;
  padding-bottom: 10px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.info-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #fff;
  border: 1px solid var(--ds-line);
  border-radius: 12px;
  padding: 22px;
  min-height: 168px;
}

.info-thumb {
  width: 104px;
  height: 104px;
  border-radius: 8px;
  background: var(--ds-bg-2);
  color: #b3b3a8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.info-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.info-card-body {
  min-width: 0;
}

.info-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.info-tag {
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.6px;
  padding: 3px 6px;
  border-radius: 3px;
  background: var(--ds-surface-muted);
  color: var(--ds-muted);
}

.info-tag--jadwal,
.info-tag--kegiatan,
.info-tag--galeri {
  background: var(--ds-amber-bg);
  color: var(--ds-amber);
}

.info-tag--statistik {
  background: var(--ds-green-soft);
  color: var(--ds-green-dark);
}

.info-tag--blk {
  background: #e4eaf4;
  color: var(--ds-navy-soft);
}

.info-date {
  font-size: 9.5px;
  color: var(--ds-muted-2);
}

.info-card-title {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: -0.2px;
  color: var(--ds-ink);
  margin: 8px 0 0;
}

.info-card-desc {
  font-size: 10.5px;
  line-height: 1.65;
  color: var(--ds-muted);
  margin: 4px 0 0;
}

.info-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 0;
  padding: 0;
  margin-top: 10px;
  font-size: 10px;
  font-weight: 700;
  color: var(--ds-ink);
  cursor: pointer;
}

.info-more:hover {
  color: var(--ds-red);
}

/* ---------- Kosong & paginasi ---------- */
.info-state {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
  text-align: center;
  background: #fff;
  border: 1px dashed var(--ds-line-strong);
  border-radius: 12px;
  padding: 54px 20px;
  color: var(--ds-muted);
  font-size: 11.5px;
}

.info-state strong {
  font-size: 14px;
  color: var(--ds-ink);
}

.info-state--error strong {
  color: var(--ds-red);
}

.info-retry {
  margin-top: 8px;
  background: transparent;
  border: 1px solid var(--ds-line-strong);
  border-radius: 4px;
  padding: 7px 14px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ds-ink);
  cursor: pointer;
}

.info-retry:hover {
  border-color: var(--ds-ink);
}

.info-empty {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  text-align: center;
  background: #fff;
  border: 1px dashed var(--ds-line-strong);
  border-radius: 12px;
  padding: 54px 20px;
  color: var(--ds-muted);
  font-size: 11.5px;
}

.info-empty strong {
  font-size: 14px;
  color: var(--ds-ink);
}

.info-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 28px;
  padding-bottom: 46px;
}

.info-count {
  font-size: 10.5px;
  color: var(--ds-muted);
  margin: 0;
}

.info-pager {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 10px;
  background: #fff;
  border: 1px solid var(--ds-line-strong);
  border-radius: 4px;
  font-size: 10.5px;
  font-family: inherit;
  font-weight: 600;
  color: var(--ds-text);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.info-page-btn:hover:not(:disabled) {
  border-color: var(--ds-ink);
}

.info-page-btn.is-active {
  background: var(--ds-navy);
  border-color: var(--ds-navy);
  color: #fff;
}

.info-page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.info-page-btn--wide {
  padding: 0 14px;
}

/* ---------- Modal ---------- */
.info-modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(15, 20, 30, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.info-modal-card {
  position: relative;
  width: 100%;
  max-width: 560px;
  max-height: 86vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 12px;
  padding: 30px 30px 26px;
  box-shadow: 0 24px 60px rgba(15, 28, 49, 0.3);
}

.info-modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--ds-bg-2);
  border: 0;
  border-radius: 6px;
  color: var(--ds-text);
  cursor: pointer;
  z-index: 1;
}

.info-modal-image {
  margin: -30px -30px 20px;
  overflow: hidden;
  background: var(--ds-bg-2);
}

.info-modal-image img {
  display: block;
  width: 100%;
  max-height: 260px;
  object-fit: cover;
}

.info-modal-title {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.4px;
  color: var(--ds-ink);
  margin: 12px 0 0;
}

.info-modal-desc {
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--ds-text);
  margin: 12px 0 0;
}

.info-modal-note {
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--ds-muted-2);
  margin: 18px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--ds-line-soft);
}

.info-modal-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--ds-navy);
  color: #fff;
  border: 0;
  border-radius: 4px;
  padding: 10px 18px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.info-modal-action:hover {
  background: var(--ds-navy-deep);
}

.info-modal-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.info-modal-action--ghost {
  background: #fff;
  color: var(--ds-ink);
  border: 1px solid var(--ds-line-strong);
}

.info-modal-action--ghost:hover {
  background: var(--ds-bg-2);
}

/* ---------- Responsif ---------- */
@media (max-width: 900px) {
  .info-head {
    padding-top: 28px;
    padding-bottom: 22px;
  }

  .info-title {
    font-size: 30px;
    letter-spacing: -0.8px;
  }

  .info-toolbar-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .info-search {
    width: 100%;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .info-card {
    min-height: 0;
  }
}

@media (max-width: 640px) {
  .info-title {
    font-size: 26px;
  }

  .info-tab {
    padding: 7px 13px;
    font-size: 10.5px;
  }

  .info-card {
    gap: 12px;
    padding: 16px;
    min-height: 0;
  }

  .info-thumb {
    width: 74px;
    height: 74px;
  }

  .info-card-title {
    font-size: 14px;
  }

  .info-foot {
    align-items: flex-start;
  }

  .info-modal-card {
    padding: 24px 20px 22px;
  }

  .info-modal-image {
    margin: -24px -20px 18px;
  }
}
</style>
