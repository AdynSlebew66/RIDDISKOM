<template>
  <PortalPublicLayout active="jadwal">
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
        <strong>Jadwal</strong>
      </div>

      <header class="um-page-head">
        <h1 class="ds-page-title">Jadwal Kegiatan</h1>
        <p class="ds-page-sub">Kegiatan pelatihan dan workshop yang terbuka untuk pendaftaran.</p>
      </header>

      <UmkmSubnav active="kegiatan" />

      <div v-if="loading" class="ds-loading ds-mt-24">
        <span class="ds-spin"></span>
        Memuat jadwal kegiatan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <div v-if="jadwal.length" class="um-jadwal-list">
          <article v-for="row in jadwal" :key="row.id" class="um-jadwal-card">
            <div class="um-jadwal-date">
              <div class="um-jadwal-date-day">{{ badge(row.tanggal).day }}</div>
              <div class="um-jadwal-date-month">{{ badge(row.tanggal).month }}</div>
              <div class="um-jadwal-date-year">{{ badge(row.tanggal).year }}</div>
            </div>
            <div>
              <h2 class="um-jadwal-title">{{ row.nama_kegiatan || 'Kegiatan tanpa nama' }}</h2>
              <p class="um-jadwal-meta">
                {{ fmtDateLong(row.tanggal) }} · {{ jamText(row.jam) }} ·
                {{ pesertaText(row.jumlah_peserta) }}
              </p>
              <div class="um-jadwal-badges">
                <span v-if="row.link_pendaftaran" class="ds-badge ds-badge--green">Pendaftaran dibuka</span>
                <span v-else class="ds-badge ds-badge--gray">Pendaftaran belum dibuka</span>
                <span class="ds-badge ds-badge--outline">UMKM</span>
                <button
                  v-if="row.link_pendaftaran"
                  class="um-link-out"
                  type="button"
                  @click="openUrl(row.link_pendaftaran)"
                >
                  Daftar
                  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </button>
              </div>
              <p class="um-jadwal-note">
                Keterangan: {{ keteranganText(row.keterangan) }}
              </p>
            </div>
          </article>
        </div>

        <div v-else class="um-galeri-empty">
          <div class="um-galeri-empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <h2>Belum ada jadwal kegiatan</h2>
          <p>Jadwal pelatihan dan workshop akan tampil di sini setelah admin menambahkannya.</p>
        </div>

        <p class="ds-note ds-mt-24">
          Jam dan jumlah peserta yang belum ditentukan ditampilkan sebagai "Jam menyusul" dan
          "peserta menyusul" — bukan angka nol.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import UmkmSubnav from './UmkmSubnav.vue'
import {
  getJadwalPublik,
  fmtDateLong,
  dateBadge,
  jamText
} from './umkmApi'

export default {
  name: 'UmkmJadwalView',
  components: { PortalPublicLayout, UmkmSubnav },
  data() {
    return {
      loading: true,
      error: '',
      jadwal: []
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtDateLong,
    jamText,
    badge(value) {
      return dateBadge(value)
    },
    pesertaText(value) {
      const num = Number(value)
      if (!Number.isFinite(num) || num <= 0) return 'peserta menyusul'
      return `${new Intl.NumberFormat('id-ID').format(num)} peserta`
    },
    keteranganText(value) {
      const text = String(value === null || value === undefined ? '' : value).trim()
      if (!text || text === '-') return 'belum ada keterangan tambahan untuk kegiatan ini.'
      return text
    },
    openUrl(url) {
      if (url) window.open(url, '_blank', 'noopener')
    },
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        this.jadwal = await getJadwalPublik()
      } catch (err) {
        this.error = err.message || 'Gagal memuat jadwal kegiatan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
