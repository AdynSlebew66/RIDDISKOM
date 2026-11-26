<template>
  <ProfilShell
    title="Tata Tertib Pegawai"
    subtitle="Tata tertib pegawai Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card pr-card--accent">
      <div style="text-align: center">
        <span class="pr-badge">Tata Tertib Pegawai</span>
        <p class="pr-org">
          Dinas Koperasi, Usaha Mikro dan Tenaga Kerja<br />
          Kota Banjarmasin
        </p>
      </div>

      <ol class="pr-list">
        <li v-for="(item, index) in tertibList" :key="index" class="pr-item">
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
  name: 'TataTertibPegawaiView',
  components: { ProfilShell },
  data() {
    return {
      tertibList: [
        'ASN dan Non-ASN wajib mematuhi jam kerja sesuai dengan aturan yang berlaku.',
        'ASN dan Non-ASN wajib mengikuti apel pagi.',
        'Selama jam kantor, ASN dan Non-ASN dilarang meninggalkan tugas tanpa izin atasan.',
        'ASN dan Non ASN harus berpakaian rapi sesuai dengan ketentuan berlaku.',
        'Setiap penggunaan/pemakaian barang milik kantor harus seizin pejabat pemegang barang.',
        'Wajib memberikan pelayanan yang baik, ramah dan sopan kepada masyarakat/pengguna layanan.',
        'Menjaga keamanan dan ketertiban serta kebersihan lingkungan kantor.',
        'ASN dan Non ASN dilarang keras menyalahgunakan Narkoba, apabila tes urine dinyatakan positif maka ASN dan Non ASN bersedia menjalani program rehabilitasi dan mendapat sanksi yang berlaku di lingkungan ASN.',
        'Bagi Non ASN yang menyalahgunakan Narkoba maka diberikan sanksi pemutusan kontrak kerja.',
        'Menjaga keamanan data serta wajib minta persetujuan pimpinan atas pemberian data pada pihak lain.',
        'Menjaga dan memelihara barang inventaris kantor.',
        'Dilarang merokok di lingkungan kantor kecuali di tempat yang telah disediakan.',
        'Melaksanakan tugas yang dipercayakan kepada ASN maupun Non ASN dengan penuh pengabdian, kesadaran serta tanggung jawab.'
      ]
    }
  }
}
</script>
