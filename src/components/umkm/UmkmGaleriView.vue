<template>
  <PortalPublicLayout active="galeri">
    <main class="ds-container um-body">
      <div class="ds-breadcrumb um-breadcrumb">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Informasi</span>
        <span>\</span>
        <strong>Galeri</strong>
      </div>

      <header class="um-page-head">
        <h1 class="ds-page-title">Galeri Kegiatan</h1>
        <p class="ds-page-sub">Dokumentasi foto kegiatan pemberdayaan dan pembinaan.</p>
      </header>

      <UmkmSubnav active="galeri" />

      <div v-if="loading" class="ds-loading ds-mt-24">
        <span class="ds-spin"></span>
        Memuat galeri kegiatan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <div v-if="kegiatan.length" class="um-galeri-grid">
          <article v-for="row in kegiatan" :key="row.id" class="um-galeri-card">
            <div class="um-galeri-cover">
              <img
                v-if="cover(row)"
                :src="cover(row)"
                :alt="row.judul_kegiatan || 'Foto kegiatan'"
                loading="lazy"
                referrerpolicy="no-referrer"
                @error="onCoverError(row)"
              />
              <div v-else class="um-galeri-placeholder">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <button
                v-if="photos(row).length"
                type="button"
                :aria-label="`Buka foto ${row.judul_kegiatan || 'kegiatan'}`"
                @click="openLightbox(row, 0)"
              ></button>
            </div>
            <div class="um-galeri-body">
              <h2 class="um-galeri-title">{{ row.judul_kegiatan || 'Kegiatan tanpa judul' }}</h2>
              <p class="um-galeri-meta">{{ fmtDateRange(row.tanggal_mulai, row.tanggal_selesai) }}</p>
              <span v-if="photos(row).length" class="um-galeri-count">
                <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                {{ photos(row).length }} foto
              </span>
            </div>
          </article>
        </div>

        <div v-else class="um-galeri-empty">
          <div class="um-galeri-empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <h2>Belum ada dokumentasi kegiatan</h2>
          <p>Foto akan tampil di sini setelah admin menambahkan kegiatan.</p>
        </div>
      </template>
    </main>

    <div v-if="lightbox.open" class="um-lightbox" @click.self="closeLightbox">
      <div class="um-lightbox-inner">
        <img :src="lightbox.urls[lightbox.index]" :alt="lightbox.title" referrerpolicy="no-referrer" />
        <div class="um-lightbox-bar">
          <span>{{ lightbox.title }}</span>
          <span>
            {{ lightbox.index + 1 }} / {{ lightbox.urls.length }}
          </span>
          <span class="um-lightbox-actions">
            <button type="button" :disabled="lightbox.urls.length < 2" @click="prevPhoto">‹ Sebelumnya</button>
            <button type="button" :disabled="lightbox.urls.length < 2" @click="nextPhoto">Berikutnya ›</button>
            <button type="button" @click="closeLightbox">Tutup</button>
          </span>
        </div>
      </div>
    </div>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import UmkmSubnav from './UmkmSubnav.vue'
import {
  getGaleriPublik,
  galeriFotoList,
  galeriFotoCandidates,
  fmtDateRange
} from './umkmApi'

export default {
  name: 'UmkmGaleriView',
  components: { PortalPublicLayout, UmkmSubnav },
  data() {
    return {
      loading: true,
      error: '',
      kegiatan: [],
      // Berapa kali gambar sampul gagal dimuat per kegiatan; dipakai untuk
      // pindah ke URL cadangan sebelum menampilkan placeholder.
      coverTry: {},
      lightbox: {
        open: false,
        title: '',
        urls: [],
        index: 0
      }
    }
  },
  mounted() {
    window.addEventListener('keydown', this.onKey)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKey)
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtDateRange,
    candidates(row) {
      return galeriFotoCandidates(row)
    },
    photos(row) {
      return galeriFotoList(row)
    },
    cover(row) {
      const group = this.candidates(row)[0] || []
      const index = this.coverTry[row.id] || 0
      return group[index] || ''
    },
    onCoverError(row) {
      const group = this.candidates(row)[0] || []
      const next = (this.coverTry[row.id] || 0) + 1
      this.coverTry = {
        ...this.coverTry,
        [row.id]: Math.min(next, group.length)
      }
    },
    openLightbox(row, index) {
      const urls = this.photos(row)
      if (!urls.length) return
      this.lightbox = {
        open: true,
        title: row.judul_kegiatan || 'Galeri kegiatan',
        urls,
        index
      }
    },
    closeLightbox() {
      this.lightbox = { open: false, title: '', urls: [], index: 0 }
    },
    prevPhoto() {
      if (this.lightbox.urls.length < 2) return
      this.lightbox.index =
        (this.lightbox.index - 1 + this.lightbox.urls.length) % this.lightbox.urls.length
    },
    nextPhoto() {
      if (this.lightbox.urls.length < 2) return
      this.lightbox.index = (this.lightbox.index + 1) % this.lightbox.urls.length
    },
    onKey(event) {
      if (!this.lightbox.open) return
      if (event.key === 'Escape') this.closeLightbox()
      if (event.key === 'ArrowLeft') this.prevPhoto()
      if (event.key === 'ArrowRight') this.nextPhoto()
    },
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        this.kegiatan = await getGaleriPublik()
      } catch (err) {
        this.error = err.message || 'Gagal memuat galeri kegiatan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
