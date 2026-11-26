<template>
  <PortalPublicLayout active="data">
    <main class="ds-container p3-body">
      <nav class="p3-crumb" aria-label="Breadcrumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/p3tk')">P3TK</button>
        <span>/</span>
        <span class="is-current">BKK</span>
      </nav>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat daftar BKK...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <section class="p3-bkk-head">
          <div>
            <span class="ds-eyebrow">Bidang P3TK</span>
            <h1 class="ds-page-title">Bursa Kerja Khusus</h1>
            <p class="ds-page-sub">
              Terdaftar {{ fmtNum(total) }} lembaga penyelenggara di Kota Banjarmasin, yang
              terdiri dari {{ fmtNum(smkCount) }} Sekolah Menengah Kejuruan (SMK) dan
              {{ fmtNum(ptCount) }} perguruan tinggi.
            </p>
          </div>
          <div class="p3-bkk-split">
            <div class="p3-bkk-split-item">
              <strong>{{ fmtNum(total) }}</strong>
              <span>Total BKK</span>
            </div>
            <div class="p3-bkk-split-item">
              <strong>{{ fmtNum(smkCount) }}</strong>
              <span>SMK</span>
            </div>
            <div class="p3-bkk-split-item">
              <strong>{{ fmtNum(ptCount) }}</strong>
              <span>Perguruan tinggi</span>
            </div>
          </div>
        </section>

        <div class="p3-section">
          <div class="p3-section-head">
            <div class="p3-tabs" role="tablist" aria-label="Kategori BKK">
              <button
                v-for="tab in tabs"
                :key="tab.key"
                class="p3-tab"
                :class="{ 'is-active': activeTab === tab.key }"
                type="button"
                role="tab"
                :aria-selected="activeTab === tab.key"
                @click="activeTab = tab.key"
              >
                {{ tab.label }}
                <small>{{ tab.count }}</small>
              </button>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(visibleRows.length) }} instansi</span>
          </div>

          <div v-if="visibleRows.length" class="p3-bkk-list">
            <div v-for="row in visibleRows" :key="row.id" class="p3-bkk-row">
              <span class="p3-bkk-mark">{{ initials(row.nama) }}</span>
              <div>
                <div class="p3-bkk-name">{{ row.nama }}</div>
                <div class="p3-bkk-meta">
                  Surat {{ row.surat_tanda_daftar || '—' }} &middot; {{ fmtDate(row.tanggal) }}
                </div>
                <div v-if="row.surat_tanda_daftar_2" class="p3-bkk-meta">
                  Surat kedua {{ row.surat_tanda_daftar_2 }}
                  <template v-if="row.tanggal_2"> &middot; {{ fmtDate(row.tanggal_2) }}</template>
                </div>
                <div v-if="row.ket" class="p3-bkk-meta">{{ row.ket }}</div>
              </div>
              <span class="p3-bkk-tag" :class="{ 'is-pt': row.kategori === 'perguruan_tinggi' }">
                {{ kategoriLabel(row.kategori) }}
              </span>
            </div>
          </div>
          <div v-else class="p3-empty">
            Tidak ada BKK pada kategori ini.
          </div>

          <p class="p3-note">
            Surat kedua hanya tercatat pada sebagian instansi; baris tanpa surat kedua bukan
            data hilang, melainkan belum ada pembaruan. Tanggal ditampilkan tanpa pergeseran
            zona waktu.
          </p>
        </div>

        <div class="p3-datanote p3-section">
          <div>
            <span class="ds-eyebrow">Catatan Data</span>
            <h2>Daftar resmi instansi BKK</h2>
            <p>
              Halaman ini memuat seluruh instansi yang terdaftar, tanpa data kontak pribadi.
              Kategori mengikuti sumber: SMK atau perguruan tinggi. Nomor surat dan tanggal
              ditampilkan apa adanya dari arsip dinas.
            </p>
          </div>
          <div class="p3-datanote-side">
            <div class="p3-datanote-big">{{ fmtNum(total) }}</div>
            <p>
              Instansi terdaftar. Rincian surat kedua dan keterangan hanya muncul bila
              memang tercatat di sumber data.
            </p>
          </div>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getBkkAll,
  fmtNum,
  fmtDate,
  initials,
  kategoriLabel
} from './p3tkApi'

export default {
  name: 'P3tkBkkView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      rows: [],
      activeTab: 'semua'
    }
  },
  computed: {
    total() {
      return this.rows.length
    },
    smkCount() {
      return this.rows.filter((row) => row.kategori === 'smk').length
    },
    ptCount() {
      return this.rows.filter((row) => row.kategori === 'perguruan_tinggi').length
    },
    tabs() {
      return [
        { key: 'semua', label: 'Semua', count: this.total },
        { key: 'smk', label: 'SMK', count: this.smkCount },
        { key: 'perguruan_tinggi', label: 'Perguruan Tinggi', count: this.ptCount }
      ]
    },
    visibleRows() {
      if (this.activeTab === 'semua') return this.rows
      return this.rows.filter((row) => row.kategori === this.activeTab)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtDate,
    initials,
    kategoriLabel,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const result = await getBkkAll()
        this.rows = result.rows
      } catch (err) {
        this.error = err.message || 'Gagal memuat daftar BKK.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
