<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container um-body">
      <div class="ds-breadcrumb um-breadcrumb">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Layanan</span>
        <span>\</span>
        <strong>Bidang Usaha Mikro</strong>
      </div>

      <header class="um-page-head">
        <h1 class="ds-page-title">Bidang Usaha Mikro</h1>
        <p class="ds-page-sub">
          Pendampingan, perizinan, dan penguatan usaha mikro Kota Banjarmasin.
          <template v-if="totalUmkm">
            {{ fmtNum(totalUmkm) }} UMKM terdata dengan {{ fmtNum(totalTk) }} tenaga kerja
            dan rasio kewirausahaan {{ fmtPct(rasio) }}.
          </template>
        </p>
      </header>

      <UmkmSubnav active="layanan" />

      <div v-if="loading" class="ds-loading ds-mt-20">
        <span class="ds-spin"></span>
        Memuat ringkasan Usaha Mikro...
      </div>

      <div v-else-if="loadError" class="ds-callout ds-callout--amber ds-mt-20">
        <span>
          Angka ringkasan belum dapat dimuat. Halaman layanan tetap bisa digunakan.
        </span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <div v-else class="ds-kpi-grid ds-kpi-grid--4 ds-mt-20">
        <div class="ds-kpi-card">
          <div class="ds-kpi-value">{{ fmtNum(totalUmkm) }}</div>
          <div class="ds-kpi-label">UMKM terdata</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value">{{ fmtNum(totalTk) }}</div>
          <div class="ds-kpi-label">Tenaga kerja</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value ds-kpi-value--green">{{ fmtPct(rasio) }}</div>
          <div class="ds-kpi-label">Rasio kewirausahaan</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value">{{ fmtNum(jumlahKecamatan) }}</div>
          <div class="ds-kpi-label">Kecamatan</div>
        </div>
      </div>

      <section class="um-section">
        <div class="um-section-head">
          <div>
            <h2 class="ds-section-title">Layanan</h2>
            <p class="ds-section-sub">Pilih layanan yang Anda butuhkan di bawah ini.</p>
          </div>
        </div>

        <div class="um-layanan-grid">
          <article v-for="(item, i) in layanan" :key="item.title" class="um-layanan-card">
            <span class="um-layanan-num">Layanan {{ String(i + 1).padStart(2, '0') }}</span>
            <h3 class="um-layanan-title">{{ item.title }}</h3>
            <p class="um-layanan-desc">{{ item.desc }}</p>
            <button class="um-layanan-link" type="button" @click="openUrl(item.url)">
              Isi Formulir
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </article>
        </div>
      </section>

      <section class="um-section">
        <div class="um-section-head">
          <div>
            <h2 class="ds-section-title">Alur Pengajuan Layanan</h2>
            <p class="ds-section-sub">Ikuti tiga langkah mudah berikut untuk mengajukan layanan.</p>
          </div>
        </div>
        <div class="um-steps">
          <div class="um-step">
            <span class="um-step-num">1</span>
            <h3>Pilih Layanan</h3>
            <p>Pilih jenis formulir permohonan yang sesuai kebutuhan usaha.</p>
          </div>
          <div class="um-step">
            <span class="um-step-num">2</span>
            <h3>Lengkapi Data</h3>
            <p>Isi data diri dan berkas persyaratan pada form permohonan.</p>
          </div>
          <div class="um-step">
            <span class="um-step-num">3</span>
            <h3>Verifikasi Tim</h3>
            <p>Petugas memverifikasi berkas dan memproses permohonan.</p>
          </div>
        </div>
      </section>

      <section class="um-cta-card">
        <div>
          <h2>Data UMKM Kota Banjarmasin</h2>
          <p>Lihat ringkasan jumlah usaha, sebaran wilayah, tenaga kerja, dan rasio kewirausahaan.</p>
        </div>
        <button class="ds-btn ds-btn--navy" type="button" @click="go('/umkm')">
          Lihat Data UMKM
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import UmkmSubnav from './UmkmSubnav.vue'
import {
  getRasioKewirausahaan,
  getTenagaKerja,
  getWilayah,
  fmtNum,
  fmtPct,
  toNumber
} from './umkmApi'

export default {
  name: 'UmkmLayananView',
  components: { PortalPublicLayout, UmkmSubnav },
  data() {
    return {
      loading: true,
      loadError: '',
      rasioRows: [],
      tenagaKerja: {},
      wilayah: [],
      layanan: [
        {
          title: 'Perizinan NIB',
          desc: 'Fasilitasi pendaftaran Nomor Induk Berusaha.',
          url: 'https://www.rumara.id/nib.html'
        },
        {
          title: 'Pendaftaran UMARA',
          desc: 'Pendaftaran merek dan perlindungan HKI usaha.',
          url: 'https://www.rumara.id/umara.html'
        },
        {
          title: 'Sertifikasi Halal',
          desc: 'Bimbingan teknis dan pendaftaran sertifikasi halal.',
          url: 'https://www.rumara.id/halal.html'
        },
        {
          title: 'Sertifikat P-IRT',
          desc: 'Fasilitasi perizinan Pangan Industri Rumah Tangga.',
          url: 'https://www.rumara.id/pirt.html'
        },
        {
          title: 'Permohonan HKI',
          desc: 'Konsultasi dan bantuan pengajuan kekayaan intelektual.',
          url: 'https://www.rumara.id/hki.html'
        },
        {
          title: 'Bantuan Usaha',
          desc: 'Informasi program bantuan dan penguatan modal.',
          url: 'https://www.rumara.id/'
        }
      ]
    }
  },
  computed: {
    snapshot() {
      return this.rasioRows[0] || {}
    },
    totalUmkm() {
      return this.wilayah.reduce((sum, row) => sum + toNumber(row.total), 0)
    },
    totalTk() {
      return toNumber(this.tenagaKerja.total_keseluruhan)
    },
    rasio() {
      return this.snapshot.rasio
    },
    jumlahKecamatan() {
      return this.wilayah.length
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    async load() {
      this.loading = true
      this.loadError = ''
      try {
        const [rasio, tk, wilayah] = await Promise.all([
          getRasioKewirausahaan(),
          getTenagaKerja(),
          getWilayah()
        ])
        this.rasioRows = Array.isArray(rasio) ? rasio : []
        this.tenagaKerja = tk || {}
        this.wilayah = Array.isArray(wilayah) ? wilayah : []
      } catch (e) {
        // Angka KPI bersifat pelengkap; halaman layanan tetap tampil.
        this.loadError = e.message || 'Gagal memuat ringkasan.'
      } finally {
        this.loading = false
      }
    },
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    openUrl(url) {
      if (url) window.open(url, '_blank', 'noopener')
    }
  }
}
</script>
