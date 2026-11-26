<template>
  <ProfilShell
    :title="pageLabel"
    subtitle="Halaman profil Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card">
      <div class="pr-empty">
        <span class="pr-badge" style="margin-bottom: 12px">Segera Hadir</span>
        <p style="margin: 0">
          Halaman <strong>{{ pageLabel }}</strong> sedang dalam pengembangan dan akan segera tersedia.
        </p>
        <button class="ds-btn ds-btn--sm ds-btn--outline" type="button" style="margin-top: 14px" @click="goHome">
          Kembali ke Beranda
        </button>
      </div>
    </section>
  </ProfilShell>
</template>

<script>
import ProfilShell from './ProfilShell.vue'

const LABELS = {
  'visi-misi': 'Visi dan Misi',
  'struktur-organisasi': 'Struktur Organisasi',
  'motto-pelayanan': 'Motto Pelayanan',
  'tata-nilai-pelayanan': 'Tata Nilai Pelayanan',
  'tata-tertib-pegawai': 'Tata Tertib Pegawai',
  'kode-etik-pegawai': 'Kode Etik Pegawai'
}

export default {
  name: 'ProfilPlaceholderView',
  components: { ProfilShell },
  computed: {
    pageLabel() {
      return LABELS[this.$route.params.slug] || 'Profil'
    }
  },
  methods: {
    goHome() {
      if (this.$route.fullPath !== '/') this.$router.push('/')
    }
  }
}
</script>
