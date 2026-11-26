<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="sek-hero">
      <div class="ds-container sek-hero-inner">
        <span class="sek-hero-badge">Bidang Sekretariat</span>
        <h1 class="sek-hero-title">SEKRETARIAT</h1>
        <p class="sek-hero-sub">
          <span class="is-dim">~</span>
          DATA PEGAWAI ASN
          <span class="is-dim">~</span>
        </p>
        <p class="sek-hero-desc">
          Data pegawai ASN Sekretariat Dinas Koperasi, Usaha Mikro dan Tenaga Kerja
          Kota Banjarmasin.
        </p>
        <div class="sek-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/sekretariat/struktur')">
            Lihat Struktur Data Pegawai
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="go('/sekretariat/layanan')">
            Layanan Sekretariat
          </button>
        </div>
      </div>
      <div class="sek-hero-curve"></div>
    </section>

    <main class="ds-container sek-body">
      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data pegawai...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <section class="sek-section">
          <div class="sek-section-head">
            <div>
              <h2 class="ds-section-title">Ringkasan Kepegawaian</h2>
              <p class="ds-section-sub">
                {{ fmtNum(unitCount) }} unit kerja &middot; {{ fmtNum(totalPegawai) }} pegawai aktif
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">Hanya status Aktif</span>
          </div>

          <div class="ds-kpi-grid ds-kpi-grid--4">
            <div class="ds-kpi-card">
              <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(totalPegawai) }}</div>
              <div class="ds-kpi-label">Pegawai aktif</div>
              <div class="ds-kpi-note">seluruh unit kerja</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtNum(unitCount) }}</div>
              <div class="ds-kpi-label">Unit kerja</div>
              <div class="ds-kpi-note">urutan struktur organisasi</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtNum(sekretariatCount) }}</div>
              <div class="ds-kpi-label">Pegawai sekretariat</div>
              <div class="ds-kpi-note">unit Sekretariat</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtNum(withoutPhoto) }}</div>
              <div class="ds-kpi-label">Tanpa foto</div>
              <div class="ds-kpi-note">memakai avatar inisial</div>
            </div>
          </div>
        </section>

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
              <p v-else class="ds-note ds-mt-12">
                Angka dihitung dari daftar pegawai aktif yang dikirim server. Unit tanpa
                pegawai aktif tidak ditampilkan.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Unit Kerja Terbesar</h2>
                <p class="ds-section-sub">Empat unit dengan pegawai aktif terbanyak.</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="sek-top-grid">
                <div v-for="(row, i) in topUnits" :key="row.name" class="sek-top-card">
                  <div class="sek-top-value" :class="{ 'is-green': i === 0 }">
                    {{ fmtNum(row.count) }}
                  </div>
                  <div class="sek-top-label">{{ row.short }}</div>
                  <div class="sek-top-note">pegawai</div>
                </div>
              </div>
              <p v-if="!topUnits.length" class="ds-note">Belum ada data unit kerja.</p>
              <p v-else class="ds-note ds-mt-12">
                Kepala Dinas berdiri sebagai unit tersendiri, sehingga jumlahnya satu
                pegawai.
              </p>
            </div>
          </section>
        </div>

        <div class="sek-privacy">
          <span class="sek-privacy-icon" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </span>
          <div>
            <div class="sek-privacy-title">NIP tidak ditampilkan utuh di halaman publik</div>
            <div class="sek-privacy-desc">
              Publik hanya menampilkan nama, jabatan, golongan, dan unit kerja. NIP
              disamarkan; data lengkap beserta riwayat pembaruan hanya tersedia di area admin.
            </div>
          </div>
        </div>

        <section class="sek-org-banner sek-section">
          <div class="sek-org-banner-copy">
            <span class="sek-org-badge">Struktur Organisasi</span>
            <h2 class="sek-org-title">{{ fmtNum(unitCount) }} unit kerja aktif</h2>
            <p class="sek-org-desc">
              Susunan pegawai per unit kerja. Kartu menampilkan dua pegawai pertama tiap
              unit; sisanya bisa dibuka tanpa berpindah halaman.
            </p>
          </div>
          <div class="sek-org-stats">
            <div>
              <div class="sek-org-stat-value">{{ fmtNum(totalPegawai) }}</div>
              <div class="sek-org-stat-label">Pegawai aktif</div>
            </div>
            <div>
              <div class="sek-org-stat-value">{{ fmtNum(withoutPhoto) }}</div>
              <div class="sek-org-stat-label">Tanpa foto</div>
            </div>
            <button class="ds-btn ds-btn--primary" type="button" @click="go('/sekretariat/struktur')">
              Lihat Struktur Organisasi
            </button>
          </div>
        </section>

        <section class="sek-cta">
          <div>
            <h2>Layanan Bidang Sekretariat</h2>
            <p>
              Ringkasan pegawai ASN dan tautan menuju struktur organisasi lengkap.
            </p>
          </div>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/sekretariat/layanan')">
            Buka Layanan
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { getPegawaiPublik, isActive, photoUrl, fmtNum } from './sekretariatApi'

export default {
  name: 'SekretariatHomeView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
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
    withoutPhoto() {
      return this.members.filter((p) => !photoUrl(p)).length
    },
    unitRows() {
      return [...this.groups]
        .map((g) => ({ name: g.name, short: g.short, count: g.count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))
    },
    maxUnit() {
      return this.unitRows.length ? this.unitRows[0].count : 0
    },
    topUnits() {
      return this.unitRows.slice(0, 4)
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
      this.error = ''
      try {
        this.groups = await getPegawaiPublik()
      } catch (err) {
        this.error = err.message || 'Gagal memuat data pegawai.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
