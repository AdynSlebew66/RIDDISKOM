<template>
  <ProfilShell
    title="Visi dan Misi"
    subtitle="Visi dan Misi Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card pr-card--accent pr-card--center">
      <span class="pr-badge">Visi</span>
      <p class="pr-quote">&ldquo;</p>
      <p class="pr-lead">Terwujudnya Kota Banjarmasin Maju dan Sejahtera.</p>
    </section>

    <section class="pr-card">
      <span class="pr-badge">Misi</span>
      <p class="pr-org">Empat misi pembangunan Kota Banjarmasin</p>
      <ol class="pr-list">
        <li v-for="(item, index) in misiList" :key="index" class="pr-item">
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
  name: 'VisiMisiView',
  components: { ProfilShell },
  data() {
    return {
      misiList: [
        'Menciptakan generasi penerus yang sehat, cerdas, gembira, berkarakter, beriman dan bertakwa.',
        'Memberikan pelayanan kesehatan yang lebih baik, cepat, praktis dan berbasis digital.',
        'Mewujudkan kehidupan masyarakat yang sejahtera, makmur dan religius.',
        'Meningkatkan kesadaran masyarakat atas kebersihan dan ketertiban lingkungan.'
      ]
    }
  }
}
</script>
