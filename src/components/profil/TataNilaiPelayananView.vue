<template>
  <ProfilShell
    title="Tata Nilai Pelayanan"
    subtitle="Tata nilai pelayanan Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <section class="pr-card pr-card--accent">
      <div style="text-align: center">
        <span class="pr-badge">Tata Nilai Pelayanan</span>
        <p class="pr-org">
          Dinas Koperasi, Usaha Mikro dan Tenaga Kerja<br />
          Kota Banjarmasin
        </p>
        <h2 class="pr-lead" style="letter-spacing: 3px; color: var(--ds-red)">&ldquo;IKHLAS&rdquo;</h2>
      </div>

      <ul class="pr-list" style="margin-top: 20px">
        <li v-for="(item, index) in nilaiList" :key="index" class="pr-item">
          <div class="pr-item-body">
            <h3 class="pr-item-title">
              <span class="pr-acronym">{{ item.huruf }}</span>{{ item.kata }}
            </h3>
            <p class="pr-item-text">{{ item.desc }}</p>
          </div>
        </li>
      </ul>
    </section>
  </ProfilShell>
</template>

<script>
import ProfilShell from './ProfilShell.vue'

export default {
  name: 'TataNilaiPelayananView',
  components: { ProfilShell },
  data() {
    return {
      nilaiList: [
        { huruf: 'I', kata: 'NTEGRITAS', desc: 'Jujur dapat dipercaya, mengikuti aturan yang berlaku dan menjaga nama baik institusi' },
        { huruf: 'K', kata: 'EBERSAMAAN', desc: 'Saling membantu mencapai tujuan' },
        { huruf: 'H', kata: 'ARMONI', desc: 'Saling peduli dan menghargai perbedaan' },
        { huruf: 'L', kata: 'OYAL', desc: 'Berdedikasi dan mengutamakan kepentingan masyarakat' },
        { huruf: 'A', kata: 'MANAH', desc: 'Memegang teguh kepercayaan yang diberikan' },
        { huruf: 'S', kata: 'ENYUM', desc: 'Ikhlas dan tulus dalam memberikan pelayanan' }
      ]
    }
  }
}
</script>
