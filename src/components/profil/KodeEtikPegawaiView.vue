<template>
  <ProfilShell
    title="Kode Etik Pegawai"
    subtitle="Kode etik pegawai Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card pr-card--accent">
      <div style="text-align: center">
        <span class="pr-badge">Kode Etik Pegawai</span>
        <p class="pr-org">
          Dinas Koperasi, Usaha Mikro dan Tenaga Kerja<br />
          Kota Banjarmasin
        </p>
      </div>

      <ol class="pr-list">
        <li v-for="(item, index) in etikList" :key="index" class="pr-item">
          <span class="pr-num pr-num--red">{{ index + 1 }}</span>
          <p class="pr-item-text">{{ item }}</p>
        </li>
      </ol>
    </section>
  </ProfilShell>
</template>

<script>
import ProfilShell from './ProfilShell.vue'

export default {
  name: 'KodeEtikPegawaiView',
  components: { ProfilShell },
  data() {
    return {
      etikList: [
        'Melaksanakan tugas dengan jujur dan bertanggung jawab dan berintegritas tinggi.',
        'Melaksanakan tugasnya dengan cermat dan disiplin.',
        'Melayani dengan sikap hormat, sopan dan tanpa tekanan.',
        'Melaksanakan tugasnya sesuai dengan ketentuan peraturan perundang-undangan.',
        'Melaksanakan tugasnya sesuai dengan perintah atasan atau pejabat yang berwenang sejauh tidak bertentangan dengan ketentuan peraturan perundang-undangan dan etika pemerintahan.',
        'Menjaga kerahasiaan yang menyangkut kebijakan negara.',
        'Menggunakan kekayaan dan barang milik negara secara bertanggung jawab, efektif dan efisien.',
        'Menjaga agar tidak terjadi konflik kepentingan dalam melaksanakan tugasnya.',
        'Memberikan informasi secara benar tidak menyesatkan kepada pihak lain yang memerlukan informasi terkait kepentingan kedinasan.',
        'Tidak menyalahgunakan informasi intern negara, tugas, status, kekuasaan dan jabatannya untuk mendapat atau mencari keuntungan atau manfaat bagi diri sendiri atau untuk orang lain.',
        'Memegang teguh nilai dasar ASN dan selalu menjaga reputasi dan integritas ASN.',
        'Melaksanakan ketentuan peraturan perundang-undangan mengenai disiplin pegawai ASN.'
      ]
    }
  }
}
</script>
