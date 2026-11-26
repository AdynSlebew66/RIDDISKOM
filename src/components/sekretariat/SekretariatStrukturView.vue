<template>
  <PortalPublicLayout active="data">
    <main class="ds-container sek-body">
      <div class="ds-breadcrumb sek-breadcrumb">
        <button class="ds-crumb-back" type="button" @click="go('/sekretariat')">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Profil</span>
        <span>\</span>
        <strong>Struktur Organisasi</strong>
      </div>

      <header class="sek-page-head">
        <h1 class="ds-page-title">Struktur Organisasi</h1>
        <p class="ds-page-sub">
          <template v-if="!loading && !error">
            {{ fmtNum(totalPegawai) }} pegawai aktif dalam {{ fmtNum(unitCount) }} unit kerja.
            {{ fmtNum(withoutPhoto) }} dari {{ fmtNum(totalPegawai) }} belum memiliki foto —
            avatar inisial adalah tampilan utama.
          </template>
          <template v-else>
            Susunan pegawai aktif Dinas Koperasi, Usaha Mikro dan Tenaga Kerja
            Kota Banjarmasin per unit kerja.
          </template>
        </p>
      </header>

      <div v-if="loading" class="ds-loading ds-mt-20">
        <span class="ds-spin"></span>
        Memuat struktur organisasi...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-20">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4 ds-mt-20">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(totalPegawai) }}</div>
            <div class="ds-kpi-label">Pegawai aktif</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(unitCount) }}</div>
            <div class="ds-kpi-label">Unit kerja</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(withoutPhoto) }}</div>
            <div class="ds-kpi-label">Tanpa foto</div>
            <div class="ds-kpi-note">avatar inisial</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(statusCount) }}</div>
            <div class="ds-kpi-label">Status pegawai</div>
            <div class="ds-kpi-note">opsi status kepegawaian</div>
          </div>
        </div>

        <div class="sek-org-grid sek-section">
          <section v-for="group in groups" :key="group.name" class="ds-card">
            <div class="sek-org-head">
              <div class="sek-org-name">{{ group.name }}</div>
              <span class="sek-org-count">{{ fmtNum(group.count) }} pegawai</span>
            </div>

            <div class="sek-person-list">
              <article
                v-for="(p, i) in visibleMembers(group)"
                :key="p.id"
                class="sek-person"
              >
                <span class="sek-avatar" :class="{ 'is-lead': i === 0 }">
                  <img
                    v-if="showPhoto(p)"
                    :src="photoUrl(p)"
                    :alt="p.nama_pegawai"
                    loading="lazy"
                    @error="markPhotoBroken(p)"
                  />
                  <template v-else>{{ initialsOf(p.nama_pegawai) }}</template>
                </span>
                <div class="sek-person-main">
                  <div class="sek-person-name">{{ p.nama_pegawai || 'Nama belum diisi' }}</div>
                  <div class="sek-person-meta">
                    {{ p.jabatan || 'Jabatan belum diisi' }}
                    <template v-if="p.nip"> &middot; NIP {{ maskNip(p.nip) }}</template>
                  </div>
                </div>
                <span v-if="p.golongan" class="sek-person-gol">{{ p.golongan }}</span>
              </article>
            </div>

            <button
              v-if="group.count > 2"
              class="sek-more"
              type="button"
              @click="toggleGroup(group.name)"
            >
              <template v-if="isExpanded(group.name)">
                Tampilkan lebih sedikit &uarr;
              </template>
              <template v-else>
                + {{ fmtNum(group.count - 2) }} pegawai lainnya di unit ini &darr;
              </template>
            </button>
          </section>
        </div>

        <p v-if="!groups.length" class="ds-note ds-mt-16">
          Belum ada data pegawai aktif yang dapat ditampilkan.
        </p>

        <div class="sek-privacy">
          <span class="sek-privacy-icon" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </span>
          <div>
            <div class="sek-privacy-title">Data kepegawaian rinci hanya di area admin</div>
            <div class="sek-privacy-desc">
              Halaman publik menampilkan nama, jabatan, golongan, dan unit kerja. NIP
              disamarkan; riwayat pembaruan dan data lengkap tersedia setelah login admin.
            </div>
          </div>
        </div>

        <section class="sek-cta">
          <div>
            <h2>Ringkasan Kepegawaian</h2>
            <p>
              Jumlah pegawai aktif per unit kerja dan unit dengan pegawai terbanyak
              tersedia di beranda Sekretariat.
            </p>
          </div>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/sekretariat')">
            Beranda Sekretariat
          </button>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPegawaiPublik,
  getStatusOptions,
  isActive,
  initialsOf,
  maskNip,
  photoUrl,
  fmtNum
} from './sekretariatApi'

export default {
  name: 'SekretariatStrukturView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      groups: [],
      statusOptions: [],
      expanded: {},
      brokenPhotos: {}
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
    withoutPhoto() {
      return this.members.filter((p) => !photoUrl(p)).length
    },
    statusCount() {
      return this.statusOptions.length
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    initialsOf,
    maskNip,
    photoUrl,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    isExpanded(name) {
      return !!this.expanded[name]
    },
    toggleGroup(name) {
      this.expanded = { ...this.expanded, [name]: !this.expanded[name] }
    },
    visibleMembers(group) {
      if (this.isExpanded(group.name)) return group.members
      return group.members.slice(0, 2)
    },
    photoKey(p) {
      return p?.id ?? photoUrl(p)
    },
    showPhoto(p) {
      const key = this.photoKey(p)
      return !!photoUrl(p) && !this.brokenPhotos[key]
    },
    markPhotoBroken(p) {
      const key = this.photoKey(p)
      if (key !== '' && key !== undefined) {
        this.brokenPhotos = { ...this.brokenPhotos, [key]: true }
      }
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [groups, statuses] = await Promise.all([
          getPegawaiPublik(),
          getStatusOptions()
        ])
        this.groups = groups
        this.statusOptions = statuses
      } catch (err) {
        this.error = err.message || 'Gagal memuat struktur organisasi.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
