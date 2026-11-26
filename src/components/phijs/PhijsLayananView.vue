<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs/layanan')">Layanan</button>
        <span>/</span>
        <span>Hubungan Industrial &amp; Jamsos</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Bidang Hubungan Industrial &amp; Jamsos</h1>
          <p class="ph-head-sub">
            Pembinaan hubungan industrial dan jaminan sosial{{ periodLabel ? ` pada periode ${periodLabel}` : '' }}.
            Pilih layanan yang Anda butuhkan di bawah ini.
          </p>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan layanan...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(stats.total_perusahaan) }}</div>
            <div class="ds-kpi-label">Perusahaan</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(tk.grand_total) }}</div>
            <div class="ds-kpi-label">Tenaga kerja</div>
            <div class="ph-kpi-note">termasuk {{ fmtNum(tk.total_tka) }} TKA</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pp) }}</div>
            <div class="ds-kpi-label">Pemilik PP</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pkb) }}</div>
            <div class="ds-kpi-label">Pemilik PKB</div>
          </div>
        </div>

        <section class="ph-section">
          <div class="ph-section-head">
            <div>
              <span class="ds-eyebrow">Layanan</span>
              <h2 class="ds-section-title">Layanan Hubungan Industrial</h2>
              <p class="ds-section-sub">
                Formulir yang sama dipakai untuk seluruh layanan; sebutkan jenis layanan
                pada uraian permasalahan.
              </p>
            </div>
          </div>

          <div class="ph-service-grid">
            <button
              v-for="service in services"
              :key="service.key"
              class="ph-service-card"
              type="button"
              @click="openForm(service)"
            >
              <span class="ph-service-no">Layanan {{ service.no }}</span>
              <span class="ph-service-title">{{ service.title }}</span>
              <span class="ph-service-desc">{{ service.desc }}</span>
              <span class="ph-service-link">Isi Formulir &rarr;</span>
            </button>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-section-head">
            <div>
              <span class="ds-eyebrow">Alur</span>
              <h2 class="ds-section-title">Alur Pengajuan Layanan</h2>
              <p class="ds-section-sub">Ikuti tiga langkah berikut.</p>
            </div>
          </div>
          <div class="ph-flow">
            <div class="ph-flow-step">
              <span class="ph-flow-no">1</span>
              <div class="ph-flow-title">Konsultasi</div>
              <p class="ph-flow-desc">Sampaikan permasalahan hubungan industrial Anda.</p>
            </div>
            <div class="ph-flow-step">
              <span class="ph-flow-no">2</span>
              <div class="ph-flow-title">Pengajuan Berkas</div>
              <p class="ph-flow-desc">Lengkapi dokumen pendukung permohonan.</p>
            </div>
            <div class="ph-flow-step">
              <span class="ph-flow-no">3</span>
              <div class="ph-flow-title">Mediasi / Tindak Lanjut</div>
              <p class="ph-flow-desc">Petugas menjadwalkan mediasi dan menindaklanjuti.</p>
            </div>
          </div>
        </section>

        <section class="ph-section ph-cta">
          <div>
            <span class="ds-eyebrow">Statistik</span>
            <h2>Dashboard PHIJS</h2>
            <p>Tenaga kerja, klasifikasi usaha, dan kepemilikan PP/PKB.</p>
          </div>
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/phijs/dashboard')">
            Lihat Dashboard PHIJS &rarr;
          </button>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPhijsPeriode,
  getPhijsDashboard,
  getPhijsHubungan,
  fmtNum,
  periodeLabel
} from './phijsApi'

const SERVICES = [
  {
    key: 'serikat',
    no: '01',
    title: 'Pendaftaran Serikat',
    desc: 'Pencatatan serikat pekerja/federasi di wilayah kota.',
    intro: 'Layanan Pendaftaran Serikat Pekerja/Federasi.'
  },
  {
    key: 'pkb',
    no: '02',
    title: 'Perjanjian Kerja Bersama',
    desc: 'Fasilitasi penyusunan dan pendaftaran PKB.',
    intro: 'Layanan Perjanjian Kerja Bersama (PKB).'
  },
  {
    key: 'mediasi',
    no: '03',
    title: 'Mediasi Perselisihan',
    desc: 'Permohonan mediasi perselisihan hak dan kepentingan.',
    intro: 'Permohonan mediasi perselisihan hubungan industrial.'
  },
  {
    key: 'jamsos',
    no: '04',
    title: 'Jaminan Sosial',
    desc: 'Pendataan kepesertaan BPJS Ketenagakerjaan.',
    intro: 'Layanan pendataan kepesertaan jaminan sosial ketenagakerjaan.'
  },
  {
    key: 'kecelakaan',
    no: '05',
    title: 'Laporan Kecelakaan Kerja',
    desc: 'Pelaporan dan pendampingan kasus kecelakaan kerja.',
    intro: 'Laporan kecelakaan kerja.'
  },
  {
    key: 'konsultasi',
    no: '06',
    title: 'Konsultasi HI',
    desc: 'Konsultasi hubungan industrial pekerja dan pengusaha.',
    intro: 'Konsultasi hubungan industrial.'
  }
]

export default {
  name: 'PhijsLayananView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      stats: { total_perusahaan: 0, tenaga_kerja: {} },
      hi: { total: { pp: 0, pkb: 0 } },
      services: SERVICES
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    tk() {
      return this.stats.tenaga_kerja || {}
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    openForm(service) {
      const text = `${service.intro}\n\nJelaskan kronologi, tuntutan, dan upaya yang sudah dilakukan: `
      this.$router.push({ path: '/pengaduan', query: { layanan: service.key, awal: text } })
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [stats, hi] = await Promise.all([getPhijsDashboard(query), getPhijsHubungan(query)])
        this.stats = {
          total_perusahaan: Number(stats.total_perusahaan) || 0,
          tenaga_kerja: stats.tenaga_kerja || {}
        }
        this.hi = { total: { pp: Number(hi.total?.pp) || 0, pkb: Number(hi.total?.pkb) || 0 } }
      } catch (err) {
        this.error = err.message || 'Gagal memuat ringkasan layanan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
