<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container kp-body">
      <div class="ds-breadcrumb ds-mt-24">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Layanan</span>
        <span>\</span>
        <strong>Bidang Koperasi</strong>
      </div>

      <h1 class="ds-page-title ds-mt-16">Bidang Koperasi</h1>
      <p class="ds-page-sub">
        Pembinaan dan pengawasan {{ fmtNum(total.koperasi) }} koperasi Kota Banjarmasin
        <template v-if="periode.label">pada periode {{ periode.label }}</template>
        — {{ fmtNum(total.aktif) }} aktif dan {{ fmtNum(total.tidak_aktif) }} tidak aktif.
      </p>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan koperasi...
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4 ds-mt-20">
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
            <div class="ds-kpi-value">{{ fmtPct(total.persen_aktif) }}</div>
            <div class="ds-kpi-label">Persentase aktif</div>
          </div>
        </div>

        <section class="ds-card ds-card--muted kp-summary ds-mt-20">
          <div class="kp-summary-head">
            <div>
              <h2 class="ds-section-title">Layanan</h2>
              <p class="ds-section-sub">Pilih layanan yang Anda butuhkan di bawah ini.</p>
            </div>
          </div>

          <div class="kp-service-grid">
            <article v-for="(item, index) in layanan" :key="item.kode" class="kp-service-card">
              <div class="kp-service-top">
                <span class="kp-service-code">{{ item.kode }}</span>
                <span class="kp-service-num">Layanan {{ String(index + 1).padStart(2, '0') }}</span>
              </div>
              <h3 class="kp-service-title">{{ item.title }}</h3>
              <p class="kp-service-desc">{{ item.desc }}</p>
              <button class="kp-service-link" type="button" @click="isiFormulir(item)">Isi Formulir →</button>
            </article>
          </div>
        </section>

        <section class="ds-card ds-mt-20">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Alur Layanan Koperasi</h2>
              <p class="ds-section-sub">Ikuti tiga langkah berikut.</p>
            </div>
          </div>
          <div class="ds-card-body">
            <div class="kp-steps">
              <div class="kp-step">
                <span class="kp-step-num">1</span>
                <div>
                  <h4>Pilih Layanan</h4>
                  <p>Tentukan layanan koperasi yang dibutuhkan.</p>
                </div>
              </div>
              <div class="kp-step">
                <span class="kp-step-num">2</span>
                <div>
                  <h4>Lengkapi Berkas</h4>
                  <p>Siapkan dokumen badan hukum dan kepengurusan.</p>
                </div>
              </div>
              <div class="kp-step">
                <span class="kp-step-num">3</span>
                <div>
                  <h4>Verifikasi &amp; Pembinaan</h4>
                  <p>Petugas memverifikasi dan menjadwalkan pembinaan.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div class="kp-cta ds-mt-20">
          <div>
            <h3>Dashboard Koperasi</h3>
            <p>Anggota, keuangan, RAT, dan sebaran per kecamatan pada periode terpilih.</p>
          </div>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/koperasi/ringkasan')">
            Lihat Dashboard Koperasi →
          </button>
        </div>

        <p class="ds-note ds-mt-20">
          Halaman layanan ini tidak menampilkan data pribadi. Nama koperasi, alamat, dan pengurus hanya
          tersedia di aplikasi admin.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getRingkasan, getStatistik, fmtNum, fmtPct } from './koperasiApi'

export default {
  name: 'KoperasiLayananView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      ringkasan: null,
      statistik: null,
      layanan: [
        { kode: 'PK', title: 'Pendaftaran Koperasi', desc: 'Pendataan dan pendaftaran badan hukum koperasi baru.' },
        { kode: 'PBH', title: 'Perubahan Badan Hukum', desc: 'Perubahan anggaran dasar, pengurus, dan status koperasi.' },
        { kode: 'RTP', title: 'RAT & Pembinaan', desc: 'Pembinaan RAT dan penilaian kesehatan koperasi.' },
        { kode: 'KIU', title: 'Klasifikasi Usaha', desc: 'Penetapan klasifikasi dan kategori usaha koperasi.' },
        { kode: 'KUA', title: 'Kelompok Usaha', desc: 'Pendataan kelompok usaha koperasi di kota.' },
        { kode: 'KK', title: 'Konsultasi Keuangan', desc: 'Pendampingan modal, aset, volume usaha, dan SHU.' }
      ]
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
    }
  },
  async created() {
    try {
      const [ringkasan, statistik] = await Promise.all([getRingkasan(), getStatistik()])
      this.ringkasan = ringkasan
      this.statistik = statistik
    } catch (e) {
      // Halaman layanan tetap bisa dibaca walau ringkasan gagal dimuat.
      this.ringkasan = null
      this.statistik = null
    } finally {
      this.loading = false
    }
  },
  methods: {
    fmtNum,
    fmtPct,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    isiFormulir(item) {
      this.$router.push({ path: '/layanan', query: { bidang: 'koperasi', layanan: item.kode } })
    }
  }
}
</script>
