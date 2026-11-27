<template>
  <PortalPublicLayout active="data">
    <main class="blk-container blk-page">
      <nav class="ds-breadcrumb" aria-label="Breadcrumb">
        <button class="ds-crumb-back" type="button" @click="$router.back()">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Data</span>
        <span>\</span>
        <button type="button" class="blk-crumb-link" @click="go('/blk')">BLK</button>
        <span>\</span>
        <strong>Penelusuran Kerja Alumni</strong>
      </nav>

      <h1 class="ds-page-title blk-page-title">
        Penelusuran <span class="is-green">Kerja</span> <span class="is-orange">Alumni</span>
      </h1>
      <p class="ds-page-sub blk-page-desc">
        Status kerja alumni {{ selected }}. Angka ini bukan tingkat penempatan resmi — cakupan data dan
        catatan metodologi ditampilkan bersama angka.
      </p>

      <BlkSubnav active="alumni" />

      <div v-if="tahunList.length" class="blk-tabs">
        <button
          v-for="y in tahunList"
          :key="y.tahun"
          class="blk-tab"
          :class="{ 'is-active': String(y.tahun) === selected, 'is-empty': !y.has_data }"
          @click="selectYear(String(y.tahun))"
        >
          {{ y.tahun }}<template v-if="!y.has_data"> kosong</template>
        </button>
      </div>

      <div v-if="loading" class="blk-loading">
        <div class="blk-spinner"></div>
        Memuat data penelusuran...
      </div>

      <template v-else-if="data">
        <section class="blk-coverage">
          <div>
            <div class="blk-band-label">Cakupan Data {{ selected }}</div>
            <div class="blk-band-value">{{ fmtDecimal(cakupan.persen, 1) }}%</div>
            <div class="blk-band-caption">
              {{ fmtNum(cakupan.terdata) }} dari {{ fmtNum(cakupan.total_peserta) }} alumni sudah terdata
            </div>
            <div class="blk-progress">
              <div class="blk-progress-fill" :style="{ width: `${Math.min(100, Number(cakupan.persen) || 0)}%` }"></div>
            </div>
            <div class="blk-band-note">{{ fmtNum(belumTerdata) }} alumni belum memiliki data penelusuran.</div>
          </div>
          <div>
            <h3>Bukan angka tingkat penempatan resmi</h3>
            <p>
              Alumni dihubungi lewat telepon dan pesan singkat setelah pelatihan. Sebagian tidak dapat
              dihubungi atau menolak menjawab, sehingga angka hanya mewakili {{ fmtNum(cakupan.terdata) }} orang
              yang merespons.
            </p>
          </div>
        </section>

        <section class="blk-card" style="margin-top: 20px;">
          <div class="blk-card-head">
            <div>
              <h2 class="blk-section-title">Status Kerja {{ fmtNum(cakupan.terdata) }} Alumni Terdata</h2>
              <p class="blk-section-sub">
                Persentase dihitung dari {{ fmtNum(cakupan.terdata) }} alumni yang merespons, bukan dari
                {{ fmtNum(cakupan.total_peserta) }} peserta.
              </p>
            </div>
          </div>

          <div v-for="row in statusRows" :key="row.key" class="blk-status-row">
            <span class="blk-status-label">{{ row.label }}</span>
            <div class="blk-status-track">
              <div
                class="blk-status-fill"
                :class="{ 'is-dark': row.key === 'wiraswasta' }"
                :style="{ width: `${row.pct}%` }"
              ></div>
            </div>
            <span class="blk-status-value">{{ fmtNum(row.value) }}</span>
            <span class="blk-status-pct">{{ row.pctText }}</span>
          </div>
        </section>

        <div class="blk-two-col">
          <section class="blk-card">
            <h2 class="blk-section-title">Pendapatan Bulanan</h2>
            <template v-if="hasGaji">
              <div class="blk-money">{{ fmtRupiah(gaji.median) }}</div>
              <p class="blk-section-sub">Median pendapatan dari {{ fmtNum(gaji.terisi) }} alumni yang mengisi.</p>
              <p class="blk-section-sub" style="margin-top: 6px;">Rata-rata: {{ fmtRupiah(gaji.rata_rata) || 'Belum ada data' }}</p>
            </template>
            <template v-else>
              <div class="blk-money">Belum ada data</div>
              <p class="blk-section-sub">
                Pertanyaan gaji belum diisi (terisi: 0), jadi median dan rata-rata bernilai null —
                ditampilkan sebagai "Belum ada data", bukan Rp0.
              </p>
            </template>
          </section>

          <section class="blk-card">
            <h2 class="blk-section-title">Catatan Metodologi</h2>
            <ol class="blk-method-list">
              <li v-for="(note, i) in metodologi" :key="i">
                <span class="blk-method-num">{{ String(i + 1).padStart(2, '0') }}</span>
                <span>{{ note }}</span>
              </li>
            </ol>
            <p v-if="data.catatan_metodologi" class="blk-note" style="margin-top: 12px;">
              {{ data.catatan_metodologi }}
            </p>
          </section>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import BlkSubnav from './BlkSubnav.vue'
import {
  getTahunList,
  getPenelusuran,
  latestYear,
  fmtNum,
  fmtDecimal,
  fmtRupiah
} from './blkApi'

export default {
  name: 'BlkAlumniView',
  components: { PortalPublicLayout, BlkSubnav },
  data() {
    return {
      loading: true,
      tahunList: [],
      data: null,
      selected: '',
      metodologi: [
        'Survei dilakukan 1–3 bulan setelah pelatihan selesai.',
        'Status dilaporkan sendiri oleh alumni, tidak diverifikasi ke perusahaan.',
        '"Tidak diketahui" berarti alumni tidak dapat dihubungi atau menolak menjawab.',
        'Angka ini bukan tingkat penempatan resmi dan tidak boleh dipakai sebagai laporan kinerja.'
      ]
    }
  },
  computed: {
    cakupan() {
      return this.data?.cakupan || { terdata: 0, total_peserta: 0, persen: 0 }
    },
    belumTerdata() {
      return Math.max(0, (Number(this.cakupan.total_peserta) || 0) - (Number(this.cakupan.terdata) || 0))
    },
    gaji() {
      return this.data?.gaji || { terisi: 0, median: null, rata_rata: null }
    },
    hasGaji() {
      return Number(this.gaji.terisi) > 0 && this.gaji.median != null
    },
    statusRows() {
      const s = this.data?.status || {}
      const terdata = Number(this.cakupan.terdata) || 0
      const total = Number(this.cakupan.total_peserta) || 0
      const pctOf = (v) => (terdata ? Math.round((Number(v) / terdata) * 100) : 0)

      return [
        { key: 'bekerja', label: 'Bekerja', value: s.bekerja, pct: pctOf(s.bekerja), pctText: `${pctOf(s.bekerja)}%` },
        { key: 'wiraswasta', label: 'Wiraswasta', value: s.wiraswasta, pct: pctOf(s.wiraswasta), pctText: `${pctOf(s.wiraswasta)}%` },
        {
          key: 'melanjutkan_pendidikan',
          label: 'Melanjutkan pendidikan',
          value: s.melanjutkan_pendidikan,
          pct: pctOf(s.melanjutkan_pendidikan),
          pctText: `${pctOf(s.melanjutkan_pendidikan)}%`
        },
        { key: 'belum_bekerja', label: 'Belum bekerja', value: s.belum_bekerja, pct: pctOf(s.belum_bekerja), pctText: `${pctOf(s.belum_bekerja)}%` },
        {
          key: 'tidak_diketahui',
          label: `Tidak diketahui (dari ${fmtNum(total)} peserta)`,
          value: s.tidak_diketahui,
          pct: 0,
          pctText: '—'
        }
      ]
    }
  },
  async created() {
    const list = await getTahunList()
    this.tahunList = Array.isArray(list) ? list : []
    const fromQuery = this.$route.query.tahun
    this.selected = fromQuery ? String(fromQuery) : String(latestYear(this.tahunList) || '')
    await this.loadData()
  },
  methods: {
    fmtNum,
    fmtDecimal,
    fmtRupiah,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    async selectYear(year) {
      this.selected = year
      const query = { ...this.$route.query }
      if (year) query.tahun = year
      else delete query.tahun
      this.$router.replace({ path: this.$route.path, query }).catch(() => {})
      await this.loadData()
    },
    async loadData() {
      this.loading = true
      try {
        this.data = await getPenelusuran(this.selected)
      } finally {
        this.loading = false
      }
    },
    goBack() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/blk')
    }
  }
}
</script>
