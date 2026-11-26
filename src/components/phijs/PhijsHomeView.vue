<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="ph-hero">
      <div class="ds-container ph-hero-inner">
        <span class="ph-hero-badge">Bidang Hubungan &amp; Jamsos</span>
        <h1 class="ph-hero-title">Hubungan Industrial<br />&amp; Jaminan Sosial</h1>
        <p class="ph-hero-sub">
          <span class="is-dim">~</span>
          PHIJS {{ periodLabel || 'Kota Banjarmasin' }}
          <span class="is-dim">~</span>
        </p>
        <p class="ph-hero-desc">
          Pembinaan hubungan industrial dan jaminan sosial tenaga kerja Kota Banjarmasin.
        </p>
        <div class="ph-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/phijs/dashboard')">
            Dashboard PHIJS
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="go('/pengaduan')">
            Kirim Pengaduan
          </button>
        </div>
      </div>
      <div class="ph-hero-curve"></div>
    </section>

    <main class="ds-container ph-body">
      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan PHIJS...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <section class="ph-section">
          <div class="ph-section-head">
            <div>
              <span class="ds-eyebrow">Ringkasan PHIJS</span>
              <h2 class="ds-section-title">Ringkasan {{ periodLabel }}</h2>
              <p class="ds-section-sub">
                Angka resmi periode terbit terakhir, bukan penjumlahan antarbaris.
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">Data per periode</span>
          </div>

          <div class="ds-kpi-grid ds-kpi-grid--4">
            <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/dashboard')">
              <div class="ds-kpi-value">{{ fmtNum(stats.total_perusahaan) }}</div>
              <div class="ds-kpi-label">Perusahaan</div>
              <div class="ph-kpi-note">
                {{ meta.perusahaan_nib_ganda ? `${fmtNum(meta.perusahaan_nib_ganda)} NIB ganda digabung` : 'tercatat pada periode' }}
              </div>
            </button>
            <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/tenaga-kerja')">
              <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(tk.grand_total) }}</div>
              <div class="ds-kpi-label">Tenaga kerja</div>
              <div class="ph-kpi-note">termasuk {{ fmtNum(tk.total_tka) }} TKA</div>
            </button>
            <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/hubungan-industrial')">
              <div class="ds-kpi-value">{{ fmtNum(hi.total.pp) }}</div>
              <div class="ds-kpi-label">Pemilik PP</div>
              <div class="ph-kpi-note">peraturan perusahaan</div>
            </button>
            <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/hubungan-industrial')">
              <div class="ds-kpi-value">{{ fmtNum(hi.total.pkb) }}</div>
              <div class="ds-kpi-label">Pemilik PKB</div>
              <div class="ph-kpi-note">perjanjian kerja bersama</div>
            </button>
          </div>
        </section>

        <div class="ph-grid-2">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Perusahaan per Kecamatan</h2>
                <p class="ds-section-sub">
                  {{ stats.by_kecamatan.length }} kecamatan &middot; total {{ fmtNum(stats.total_perusahaan) }}
                </p>
              </div>
              <button class="ds-link" type="button" @click="go('/phijs/dashboard')">
                Detail &rarr;
              </button>
            </div>
            <div class="ds-card-body">
              <div v-if="kecamatanRows.length" class="ph-bars">
                <div v-for="row in kecamatanRows" :key="row.kecamatan_id" class="ph-bar-row">
                  <span class="ph-bar-label" :title="row.kecamatan">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ph-bar-track">
                    <div class="ph-bar-fill" :style="{ width: barWidth(row.total, kecamatanMax) }"></div>
                  </div>
                  <span class="ph-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="ph-empty">Belum ada data kecamatan pada periode ini.</div>
              <p class="ph-note">
                Kecamatan tanpa baris tidak digambar sebagai nol; data yang tidak tercatat
                tidak boleh disimpulkan sebagai tidak ada perusahaan.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Klasifikasi Usaha</h2>
                <p class="ds-section-sub">{{ belumPct }} perusahaan masih "Belum Input Data"</p>
              </div>
              <button class="ds-link" type="button" @click="go('/phijs/klasifikasi')">
                Detail &rarr;
              </button>
            </div>
            <div class="ds-card-body">
              <div class="ph-klas-list">
                <div v-for="row in klasifikasiRows" :key="row.klasifikasi" class="ph-klas-row">
                  <span class="ph-klas-dot" :class="klasDot(row.klasifikasi)"></span>
                  <span class="ph-klas-name">{{ row.klasifikasi }}</span>
                  <span class="ph-klas-count">{{ fmtNum(row.total) }}</span>
                  <span class="ph-klas-pct">{{ fmtPct(row.total, stats.total_perusahaan) }}</span>
                </div>
              </div>
              <p class="ph-note">
                Persentase dihitung dari seluruh {{ fmtNum(stats.total_perusahaan) }} perusahaan.
                Klasifikasi belum diisi bukan berarti usaha mikro.
              </p>
            </div>
          </section>
        </div>

        <section class="ph-section ph-compliance">
          <div class="ph-compliance-main">
            <span class="ds-eyebrow">Kepatuhan</span>
            <div class="ph-compliance-value">{{ fmtNum(hi.total.pp) }}</div>
            <h2 class="ph-compliance-title">perusahaan memiliki Peraturan Perusahaan</h2>
            <p class="ph-compliance-desc">
              Dari {{ fmtNum(stats.total_perusahaan) }} perusahaan, {{ fmtNum(hi.total.pkb) }}
              perusahaan juga memiliki PKB ({{ fmtPct(hi.total.pkb, stats.total_perusahaan) }}).
              Angka ini bukan penilaian kepatuhan menyeluruh karena
              {{ belumPct }} perusahaan belum berklasifikasi.
            </p>
            <button class="ds-btn ds-btn--ghost-light ds-btn--sm ds-mt-16" type="button" @click="go('/phijs/hubungan-industrial')">
              Lihat PP &amp; PKB &rarr;
            </button>
          </div>
          <div class="ph-compliance-side">
            <div class="ph-compliance-stat">
              <span class="ph-compliance-stat-value">{{ fmtPct(hi.total.pp, stats.total_perusahaan) }}</span>
              <span class="ph-compliance-stat-label">Pemilik PP</span>
            </div>
            <div class="ph-compliance-stat">
              <span class="ph-compliance-stat-value">{{ fmtPct(hi.total.pkb, stats.total_perusahaan) }}</span>
              <span class="ph-compliance-stat-label">Pemilik PKB</span>
            </div>
            <div class="ph-compliance-stat">
              <span class="ph-compliance-stat-value">{{ fmtNum(hi.total.pp + hi.total.pkb) }}</span>
              <span class="ph-compliance-stat-label">Total kepemilikan</span>
            </div>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-section-head">
            <div>
              <span class="ds-eyebrow">Layanan</span>
              <h2 class="ds-section-title">Layanan Hubungan Industrial</h2>
              <p class="ds-section-sub">
                Enam layanan pembinaan hubungan industrial dan jaminan sosial.
              </p>
            </div>
            <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/layanan')">
              Semua layanan
            </button>
          </div>

          <div class="ph-service-grid">
            <button
              v-for="service in services.slice(0, 3)"
              :key="service.key"
              class="ph-service-card"
              type="button"
              @click="go(`/pengaduan?layanan=${service.key}`)"
            >
              <span class="ph-service-no">Layanan {{ service.no }}</span>
              <span class="ph-service-title">{{ service.title }}</span>
              <span class="ph-service-desc">{{ service.desc }}</span>
              <span class="ph-service-link">Isi Formulir &rarr;</span>
            </button>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-note-panel">
            <h3>Catatan Data</h3>
            <div class="ph-meta-list">
              <div class="ph-meta-item">
                <div class="ph-meta-value">{{ fmtNum(meta.total_baris_excel) }}</div>
                <div class="ph-meta-label">Baris Excel sumber</div>
              </div>
              <div class="ph-meta-item">
                <div class="ph-meta-value">{{ fmtNum(meta.perusahaan_nib_ganda) }}</div>
                <div class="ph-meta-label">NIB ganda digabung</div>
              </div>
              <div class="ph-meta-item">
                <div class="ph-meta-value">{{ fmtNum(stats.by_bulan.length) }}</div>
                <div class="ph-meta-label">Periode dalam deret bulan</div>
              </div>
            </div>
            <ul>
              <li v-if="meta.catatan">{{ meta.catatan }}</li>
              <li>
                Tenaga kerja memakai <strong>grand total</strong> ({{ fmtNum(tk.grand_total) }}),
                yaitu total TK {{ fmtNum(tk.total_tk) }} ditambah {{ fmtNum(tk.total_tka) }} TKA.
              </li>
              <li>
                Angka berasal dari satu periode terbit. Data tidak dijumlahkan lintas periode
                atau lintas tabel.
              </li>
              <li v-if="!stats.by_bulan.length">
                Grafik tren bulanan belum ditampilkan karena baru tersedia satu periode;
                tren membutuhkan minimal dua periode.
              </li>
              <li>Data pelapor pengaduan tidak pernah ditampilkan di halaman publik.</li>
            </ul>
          </div>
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
  fmtPct,
  periodeLabel,
  shortSector,
  barWidth,
  maxOf
} from './phijsApi'

const SERVICES = [
  {
    key: 'serikat',
    no: '01',
    title: 'Pendaftaran Serikat',
    desc: 'Pencatatan serikat pekerja/federasi di wilayah kota.'
  },
  {
    key: 'pkb',
    no: '02',
    title: 'Perjanjian Kerja Bersama',
    desc: 'Fasilitasi penyusunan dan pendaftaran PKB.'
  },
  {
    key: 'mediasi',
    no: '03',
    title: 'Mediasi Perselisihan',
    desc: 'Permohonan mediasi perselisihan hak dan kepentingan.'
  },
  {
    key: 'jamsos',
    no: '04',
    title: 'Jaminan Sosial',
    desc: 'Pendataan kepesertaan BPJS Ketenagakerjaan.'
  },
  {
    key: 'kecelakaan',
    no: '05',
    title: 'Laporan Kecelakaan Kerja',
    desc: 'Pelaporan dan pendampingan kasus kecelakaan kerja.'
  },
  {
    key: 'konsultasi',
    no: '06',
    title: 'Konsultasi HI',
    desc: 'Konsultasi hubungan industrial pekerja dan pengusaha.'
  }
]

export default {
  name: 'PhijsHomeView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      stats: { total_perusahaan: 0, tenaga_kerja: {}, by_kecamatan: [], by_klasifikasi: [], by_bulan: [] },
      hi: { total: { pp: 0, pkb: 0 } },
      meta: {},
      services: SERVICES
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    tk() {
      return this.stats.tenaga_kerja || {}
    },
    kecamatanRows() {
      return [...(this.stats.by_kecamatan || [])].sort((a, b) => Number(b.total) - Number(a.total))
    },
    kecamatanMax() {
      return maxOf(this.kecamatanRows, 'total')
    },
    klasifikasiRows() {
      return [...(this.stats.by_klasifikasi || [])].sort((a, b) => Number(b.total) - Number(a.total))
    },
    belumPct() {
      const row = (this.stats.by_klasifikasi || []).find((r) => r.klasifikasi === 'Belum Input Data')
      return fmtPct(row ? row.total : 0, this.stats.total_perusahaan)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    shortSector,
    barWidth,
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    shortKecamatan(value) {
      return String(value || 'Tidak diketahui').replace('Banjarmasin ', '')
    },
    klasDot(name) {
      if (name === 'Mikro') return 'is-green'
      if (name === 'Kecil') return 'is-amber'
      if (name === 'Menengah') return 'is-red'
      if (name === 'Besar') return 'is-navy'
      return 'is-gray'
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [stats, hi] = await Promise.all([
          getPhijsDashboard(query),
          getPhijsHubungan(query)
        ])
        this.stats = {
          total_perusahaan: Number(stats.total_perusahaan) || 0,
          tenaga_kerja: stats.tenaga_kerja || {},
          by_kecamatan: Array.isArray(stats.by_kecamatan) ? stats.by_kecamatan : [],
          by_klasifikasi: Array.isArray(stats.by_klasifikasi) ? stats.by_klasifikasi : [],
          by_bulan: Array.isArray(stats.by_bulan) ? stats.by_bulan : []
        }
        this.meta = stats.meta || {}
        this.hi = { total: { pp: Number(hi.total?.pp) || 0, pkb: Number(hi.total?.pkb) || 0 } }
      } catch (err) {
        this.error = err.message || 'Gagal memuat ringkasan PHIJS.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
