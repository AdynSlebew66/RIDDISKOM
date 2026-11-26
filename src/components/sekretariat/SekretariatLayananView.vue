<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container sek-body">
      <div class="ds-breadcrumb sek-breadcrumb">
        <button class="ds-crumb-back" type="button" @click="go('/sekretariat')">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Layanan</span>
        <span>\</span>
        <strong>Bidang Sekretariat</strong>
      </div>

      <header class="sek-page-head">
        <h1 class="ds-page-title">Bidang Sekretariat</h1>
        <p class="ds-page-sub">
          Data pegawai ASN Sekretariat Dinas Koperasi, Usaha Mikro dan Tenaga Kerja
          Kota Banjarmasin. Halaman ini merangkum jumlah pegawai aktif per unit kerja
          dan menautkan struktur organisasi lengkap.
        </p>
      </header>

      <div v-if="loading" class="ds-loading ds-mt-20">
        <span class="ds-spin"></span>
        Memuat ringkasan kepegawaian...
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
          <div class="ds-kpi-value">{{ fmtNum(totalPegawai) }}</div>
          <div class="ds-kpi-label">Pegawai aktif</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value">{{ fmtNum(unitCount) }}</div>
          <div class="ds-kpi-label">Unit kerja</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(sekretariatCount) }}</div>
          <div class="ds-kpi-label">Pegawai sekretariat</div>
        </div>
        <div class="ds-kpi-card">
          <div class="ds-kpi-value">{{ fmtNum(kepalaDinasCount) }}</div>
          <div class="ds-kpi-label">Kepala Dinas</div>
        </div>
      </div>

      <div class="sek-grid-2">
        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pegawai per Unit Kerja</h2>
              <p class="ds-section-sub">Urutan mengikuti struktur organisasi, bukan alfabet.</p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(unitCount) }} unit</span>
          </div>
          <div class="ds-card-body">
            <div class="sek-unit-list">
              <div v-for="(row, i) in unitRows" :key="row.name" class="sek-unit-row">
                <span class="sek-unit-name">{{ row.short }}</span>
                <div class="sek-unit-track">
                  <div
                    class="sek-unit-fill"
                    :class="{ 'is-lead': i === 0 }"
                    :style="{ width: barWidth(row.count, maxUnit) }"
                  ></div>
                </div>
                <span class="sek-unit-value">{{ fmtNum(row.count) }}</span>
              </div>
            </div>
            <p v-if="!unitRows.length" class="ds-note">Belum ada data pegawai.</p>
          </div>
        </section>

        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Struktur Organisasi</h2>
              <p class="ds-section-sub">Susunan pegawai aktif per unit kerja.</p>
            </div>
          </div>
          <div class="ds-card-body">
            <div class="sek-privacy" style="margin-top: 0">
              <span class="sek-privacy-icon" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
              <div>
                <div class="sek-privacy-title">
                  {{ fmtNum(totalPegawai) }} pegawai dalam {{ fmtNum(unitCount) }} unit kerja
                </div>
                <div class="sek-privacy-desc">
                  Lihat susunan pejabat dan pegawai aktif per unit kerja, lengkap dengan
                  avatar inisial untuk pegawai yang belum memiliki foto.
                </div>
              </div>
            </div>

            <button class="ds-btn ds-btn--navy ds-mt-20" type="button" @click="go('/sekretariat/struktur')">
              Lihat Struktur
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            <p class="ds-note ds-mt-16">
              NIP disamarkan di halaman publik. Data kepegawaian lengkap hanya tersedia
              di area admin.
            </p>
          </div>
        </section>
      </div>

      <section class="sek-cta">
        <div>
          <h2>Data Pegawai ASN</h2>
          <p>
            Ringkasan jumlah pegawai aktif, unit kerja, dan sebaran pegawai per unit
            pada beranda Sekretariat.
          </p>
        </div>
        <button class="ds-btn ds-btn--outline" type="button" @click="go('/sekretariat')">
          Beranda Sekretariat
        </button>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getPegawaiPublik, isActive, fmtNum } from './sekretariatApi'

export default {
  name: 'SekretariatLayananView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      loadError: '',
      groups: []
    }
  },
  computed: {
    members() {
      return this.groups.flatMap((g) => g.members)
    },
    totalPegawai() {
      return this.members.filter(isActive).length
    },
    unitCount() {
      return this.groups.length
    },
    sekretariatCount() {
      const unit = this.groups.find((g) => g.name === 'Sekretariat')
      return unit ? unit.count : 0
    },
    kepalaDinasCount() {
      const unit = this.groups.find((g) => g.name === 'Kepala Dinas')
      return unit ? unit.count : 0
    },
    unitRows() {
      return [...this.groups]
        .map((g) => ({ name: g.name, short: g.short, count: g.count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))
    },
    maxUnit() {
      return this.unitRows.length ? this.unitRows[0].count : 0
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    barWidth(value, max) {
      const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
      return `${Math.max(3, Math.round(pct))}%`
    },
    async load() {
      this.loading = true
      this.loadError = ''
      try {
        this.groups = await getPegawaiPublik()
      } catch (err) {
        this.loadError = err.message || 'Gagal memuat ringkasan.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
