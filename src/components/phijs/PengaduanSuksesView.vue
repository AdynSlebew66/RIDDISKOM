<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs/layanan')">Layanan</button>
        <span>/</span>
        <button type="button" @click="go('/pengaduan')">Pengaduan</button>
        <span>/</span>
        <span>Berhasil</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Pengaduan Terkirim</h1>
          <p class="ph-head-sub">
            Simpan nomor tiket — tanpa nomor tiket dan nomor kontak, status tidak bisa
            dilacak.
          </p>
        </div>
      </div>

      <div v-if="!result" class="ph-alert ph-alert--amber">
        Tidak ada data pengaduan pada sesi ini. Nomor tiket hanya ditampilkan sekali
        setelah pengiriman.
        <div class="ds-mt-12">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/pengaduan')">
            Kembali ke formulir
          </button>
        </div>
      </div>

      <div v-else class="ph-success">
        <span class="ph-success-badge">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Pengaduan berhasil dikirim
        </span>

        <p class="ph-note ds-mt-12">
          Nomor tiket dibuat acak dan tidak berurutan.
        </p>

        <div class="ph-ticket">
          <div class="ph-ticket-label">Nomor Tiket</div>
          <div class="ph-ticket-code">{{ result.nomor_tiket }}</div>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="copyTicket">
            {{ copied ? 'Tersalin' : 'Salin nomor tiket' }}
          </button>
        </div>

        <div class="ph-success-status">
          <span class="ds-badge ds-badge--amber">Baru</span>
          <span class="ph-success-status-text">
            Dikirim {{ fmtDateTime(result.tanggal_pengaduan) }}
            <template v-if="result.nama_perusahaan"> &middot; {{ result.nama_perusahaan }}</template>
          </span>
        </div>

        <div class="ph-success-note">
          <strong>Simpan nomor tiket dan nomor kontak pekerja.</strong>
          Halaman lacak membutuhkan keduanya. Tanpa itu, petugas tidak dapat menemukan
          pengaduan Anda.
        </div>

        <div class="ph-success-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="track">
            Lacak status pengaduan
          </button>
          <button class="ds-btn ds-btn--outline" type="button" @click="go('/phijs')">
            Kembali ke beranda
          </button>
        </div>
      </div>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { fmtDateTime } from './phijsApi'

export default {
  name: 'PengaduanSuksesView',
  components: { PortalPublicLayout },
  data() {
    return {
      result: null,
      copied: false
    }
  },
  created() {
    try {
      const raw = sessionStorage.getItem('phijs_pengaduan_result')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.nomor_tiket) this.result = parsed
      }
    } catch (e) {
      this.result = null
    }
  },
  methods: {
    fmtDateTime,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    track() {
      this.$router.push({ path: '/pengaduan/lacak', query: { tiket: this.result?.nomor_tiket || '' } })
    },
    async copyTicket() {
      const text = this.result?.nomor_tiket || ''
      if (!text) return
      try {
        await navigator.clipboard.writeText(text)
        this.copied = true
      } catch (e) {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        try {
          document.execCommand('copy')
          this.copied = true
        } catch (err) {
          this.copied = false
        }
        area.remove()
      }
    }
  }
}
</script>
