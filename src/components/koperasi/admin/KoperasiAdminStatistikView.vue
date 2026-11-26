<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Statistik Koperasi</h1>
          <p class="kpa-sub">
            <template v-if="periodeLabel">
              Periode {{ periodeLabel }}. Rupiah penuh; RAT dihitung dari koperasi aktif.
            </template>
            <template v-else>Agregat kota per periode. Rupiah penuh; RAT dihitung dari koperasi aktif.</template>
          </p>
        </div>
        <div class="kpa-actions">
          <select v-model="periodeKode" class="ds-select" style="width: auto; min-width: 160px;" :disabled="loading || !periodeList.length" @change="loadStatistik">
            <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
          </select>
          <a class="ds-btn ds-btn--outline" href="/koperasi/statistik" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Publik
          </a>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadAll">Coba lagi</button>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat statistik koperasi...
      </div>

      <template v-else-if="statistik">
        <div class="ds-card kpa-indicator-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Indikator Statistik</h2>
              <p class="ds-section-sub">Semua angka agregat kota, bukan per koperasi.</p>
            </div>
            <div class="ds-row ds-gap-8 ds-wrap">
              <span class="ds-badge ds-badge--navy">{{ cakupanLabel }}</span>
              <span class="ds-badge ds-badge--outline">{{ periodeKode || '—' }}</span>
            </div>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table kpa-indicator-table">
              <thead>
                <tr>
                  <th style="width: 190px;">Indikator</th>
                  <th style="width: 260px;">Nilai</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rows" :key="row.key">
                  <td class="kpa-indicator-name">{{ row.name }}</td>
                  <td>
                    <span class="kpa-indicator-value" :class="row.tone ? `is-${row.tone}` : ''">{{ row.value }}</span>
                  </td>
                  <td class="kpa-indicator-note">
                    {{ row.note }}
                    <span v-if="row.badge" class="ds-badge ds-badge--red" style="margin-left: 6px;">{{ row.badge }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="kpa-table-foot">
            <span>{{ rows.length }} indikator</span>
            <span class="kpa-muted">{{ periodeKode || '—' }} &middot; {{ cakupanLabel }}</span>
          </div>
        </div>

        <div class="kpa-stat-notes ds-mt-16">
          <div class="ds-callout ds-callout--navy">
            <span>
              {{ rat.catatan || 'RAT dihitung dari koperasi aktif yang mencantumkan tanggal RAT terakhir.' }}
            </span>
          </div>
          <div class="ds-callout ds-callout--amber">
            <span>
              <strong>Jangan menjumlahkan dua periode</strong>
              <template v-if="publishedTotals"> ({{ publishedTotals }})</template>.
              Pilih satu periode; perbandingan antar-periode butuh definisi yang disepakati.
            </span>
          </div>
          <p class="ds-note">
            Rupiah ditampilkan penuh; bentuk miliar/juta pada catatan hanya untuk keterbacaan.
            SHU boleh negatif (rugi). Angka kosong ditampilkan “—” dan bukan nol.
          </p>
        </div>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getStatistik,
  getPeriodePublik,
  fmtNum,
  fmtPct,
  fmtRupiahFull,
  fmtRupiahShort
} from '../koperasiApi'

export default {
  name: 'KoperasiAdminStatistikView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      statistik: null
    }
  },
  computed: {
    periodeLabel() {
      const found = this.periodeList.find((p) => p.kode === this.periodeKode)
      if (found) return found.label
      return this.statistik?.periode?.label || ''
    },
    cakupanLabel() {
      const cakupan = this.statistik?.filter?.cakupan
      if (cakupan === 'seluruh_kota' || !cakupan) return 'Seluruh kota'
      return this.statistik?.filter?.kecamatan || cakupan
    },
    total() {
      return this.statistik?.total || {}
    },
    anggota() {
      return this.statistik?.anggota || {}
    },
    keuangan() {
      return this.statistik?.keuangan || {}
    },
    tenagaKerja() {
      return this.statistik?.tenaga_kerja || {}
    },
    rat() {
      return this.statistik?.rat || {}
    },
    aktifPct() {
      const total = Number(this.total.koperasi) || 0
      if (!total) return null
      return ((Number(this.total.aktif) || 0) / total) * 100
    },
    tenagaKerjaTotal() {
      const manager = this.tenagaKerja.manager || {}
      const karyawan = this.tenagaKerja.karyawan || {}
      return (
        (Number(manager.laki_laki) || 0) +
        (Number(manager.perempuan) || 0) +
        (Number(karyawan.laki_laki) || 0) +
        (Number(karyawan.perempuan) || 0)
      )
    },
    shuNegative() {
      return Number(this.keuangan.shu) < 0
    },
    publishedTotals() {
      const rows = this.periodeList.filter((row) => Number(row.total?.koperasi) > 0)
      if (rows.length < 2) return ''
      return rows.map((row) => fmtNum(row.total.koperasi)).join(' + ')
    },
    rows() {
      const manager = this.tenagaKerja.manager || {}
      const karyawan = this.tenagaKerja.karyawan || {}
      return [
        {
          key: 'koperasi',
          name: 'Koperasi',
          value: fmtNum(this.total.koperasi),
          note: `periode ${this.periodeKode || '—'}`
        },
        {
          key: 'aktif',
          name: 'Aktif',
          value: fmtNum(this.total.aktif),
          tone: 'green',
          note: this.aktifPct === null
            ? 'persentase tidak dapat dihitung'
            : `${fmtPct(this.aktifPct)} dari total koperasi`
        },
        {
          key: 'anggota',
          name: 'Anggota',
          value: fmtNum(this.anggota.total),
          note: `L ${fmtNum(this.anggota.laki_laki)} · P ${fmtNum(this.anggota.perempuan)}`
        },
        {
          key: 'tenaga_kerja',
          name: 'Tenaga kerja',
          value: fmtNum(this.tenagaKerjaTotal),
          note: `${fmtNum(manager.laki_laki)} L / ${fmtNum(manager.perempuan)} P manager; ` +
            `${fmtNum(karyawan.laki_laki)} L / ${fmtNum(karyawan.perempuan)} P karyawan`
        },
        {
          key: 'aset',
          name: 'Aset',
          value: fmtRupiahFull(this.keuangan.aset),
          note: `tampil sebagai ${fmtRupiahShort(this.keuangan.aset)}`
        },
        {
          key: 'volume_usaha',
          name: 'Volume usaha',
          value: fmtRupiahFull(this.keuangan.volume_usaha),
          note: 'rupiah penuh'
        },
        {
          key: 'shu',
          name: 'SHU',
          value: fmtRupiahFull(this.keuangan.shu),
          tone: this.shuNegative ? 'red' : '',
          note: this.shuNegative ? 'nilai negatif (rugi)' : 'boleh negatif (rugi)',
          badge: this.shuNegative ? 'Rugi' : ''
        },
        {
          key: 'rat',
          name: 'RAT',
          value: fmtPct(this.rat.persen_sudah_rat),
          note: `${fmtNum(this.rat.sudah_rat)} dari ${fmtNum(this.total.aktif)} koperasi aktif`
        }
      ]
    }
  },
  async created() {
    await this.loadAll()
  },
  methods: {
    fmtNum,
    fmtPct,
    fmtRupiahFull,
    fmtRupiahShort,
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        const periodeRows = await getPeriodePublik().catch(() => [])
        this.periodeList = [...periodeRows].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
        if (!this.periodeKode) this.periodeKode = this.periodeList[0]?.kode || ''
        await this.loadStatistik()
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik koperasi.'
      } finally {
        this.loading = false
      }
    },
    async loadStatistik() {
      this.loading = true
      this.error = ''
      try {
        const query = this.periodeKode ? { periode: this.periodeKode } : {}
        this.statistik = await getStatistik(query)
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik koperasi.'
        this.statistik = null
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
@import './koperasiAdmin.css';
</style>
