<template>
  <ProfilShell
    title="Motto Pelayanan"
    subtitle="Motto pelayanan Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card pr-card--accent pr-card--center">
      <span class="pr-badge">Motto Pelayanan</span>
      <p class="pr-org">
        Dinas Koperasi, Usaha Mikro dan Tenaga Kerja<br />
        Kota Banjarmasin
      </p>
      <p class="pr-quote">&ldquo;</p>
      <h2 class="pr-lead">Anda Sukses, Kami Puas</h2>
      <div class="pr-divider"></div>
      <p class="pr-org" style="margin-bottom: 0">
        - Sukses Dalam Bekerja, Sukses Dalam Berusaha -
      </p>
    </section>
  </ProfilShell>
</template>

<script>
import ProfilShell from './ProfilShell.vue'

export default {
  name: 'MottoPelayananView',
  components: { ProfilShell }
}
</script>
