<template>
  <PortalPublicLayout active="data">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs')">Hubungan Industrial</button>
        <span>/</span>
        <span>PP &amp; PKB</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Pemilik PP &amp; PKB</h1>
          <p class="ph-head-sub">
            {{ fmtNum(total.pp) }} perusahaan memiliki Peraturan Perusahaan dan
            {{ fmtNum(total.pkb) }} memiliki PKB{{ periodLabel ? ` pada periode ${periodLabel}` : '' }}.
          </p>
        </div>
        <div class="ph-head-side">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/dashboard')">
            Dashboard
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/klasifikasi')">
            Klasifikasi
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data PP &amp; PKB...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.pp) }}</div>
            <div class="ds-kpi-label">Pemilik PP</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.pkb) }}</div>
            <div class="ds-kpi-label">Pemilik PKB</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(totalPerusahaan) }}</div>
            <div class="ds-kpi-label">Total perusahaan</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtPct(total.pp, totalPerusahaan) }}</div>
            <div class="ds-kpi-label">Perusahaan memiliki PP</div>
            <div class="ph-kpi-note">PKB {{ fmtPct(total.pkb, totalPerusahaan) }}</div>
          </div>
        </div>

        <section class="ds-card ph-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">PP &amp; PKB per Kecamatan</h2>
              <p class="ds-section-sub">
                {{ kecamatanRows.length }} kecamatan &middot; total resmi
                {{ fmtNum(total.pp) }} PP dan {{ fmtNum(total.pkb) }} PKB
              </p>
            </div>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table ph-table">
              <thead>
                <tr>
                  <th>Kecamatan</th>
                  <th class="is-num">Perusahaan</th>
                  <th class="is-num">Pemilik PP</th>
                  <th class="is-num">Pemilik PKB</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in kecamatanRows" :key="row.kecamatan_id">
                  <td>
                    <div class="ph-cell-title">{{ row.kecamatan }}</div>
                  </td>
                  <td class="is-num">{{ fmtNum(row.total_perusahaan) }}</td>
                  <td class="is-num">{{ fmtNum(row.pp) }}</td>
                  <td class="is-num">{{ fmtNum(row.pkb) }}</td>
                </tr>
                <tr v-if="!kecamatanRows.length">
                  <td colspan="4" class="ph-empty">Belum ada data PP/PKB per kecamatan.</td>
                </tr>
                <tr v-else class="is-total">
                  <td>Total resmi</td>
                  <td class="is-num">—</td>
                  <td class="is-num">{{ fmtNum(total.pp) }}</td>
                  <td class="is-num">{{ fmtNum(total.pkb) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ds-card-body">
            <p class="ph-note">
              Total perusahaan pada baris total tidak dijumlahkan dari kecamatan karena
              perusahaan tanpa kecamatan tercatat tidak muncul di rincian.
            </p>
          </div>
        </section>

        <div class="ph-grid-2">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pemilik PP</h2>
                <p class="ds-section-sub">
                  {{ fmtNum(total.pp) }} perusahaan &middot; daftar urutan server, bukan peringkat
                </p>
              </div>
              <button class="ds-link" type="button" @click="showAllPp = !showAllPp">
                {{ showAllPp ? 'Tampilkan 10' : `Tampilkan semua (${fmtNum(total.pp)})` }}
              </button>
            </div>
            <div class="ds-card-body">
              <div class="ph-list" :class="{ 'ph-list-scroll': showAllPp }">
                <div v-for="(row, index) in ppRows" :key="`${row.nib}-${index}`" class="ph-list-row">
                  <span class="ph-list-rank">{{ index + 1 }}</span>
                  <div class="ph-list-main">
                    <div class="ph-list-name" :title="row.nama_perusahaan">{{ row.nama_perusahaan }}</div>
                    <div class="ph-list-meta">
                      {{ row.kelurahan || 'Kelurahan tidak tercatat' }}
                      <template v-if="row.kecamatan"> &middot; {{ row.kecamatan }}</template>
                    </div>
                  </div>
                  <span class="ph-list-tk">{{ fmtNum(row.total_tk) }} TK</span>
                </div>
                <div v-if="!ppRows.length" class="ph-empty">Belum ada perusahaan pemilik PP.</div>
              </div>
              <p class="ph-note">
                Sepuluh baris pertama ditampilkan dari seluruh daftar yang dikirim API;
                urutan bukan peringkat kepatuhan.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pemilik PKB</h2>
                <p class="ds-section-sub">
                  {{ fmtNum(total.pkb) }} perusahaan &middot; daftar urutan server, bukan peringkat
                </p>
              </div>
              <button class="ds-link" type="button" @click="showAllPkb = !showAllPkb">
                {{ showAllPkb ? 'Tampilkan 10' : `Tampilkan semua (${fmtNum(total.pkb)})` }}
              </button>
            </div>
            <div class="ds-card-body">
              <div class="ph-list" :class="{ 'ph-list-scroll': showAllPkb }">
                <div v-for="(row, index) in pkbRows" :key="`${row.nib}-${index}`" class="ph-list-row">
                  <span class="ph-list-rank">{{ index + 1 }}</span>
                  <div class="ph-list-main">
                    <div class="ph-list-name" :title="row.nama_perusahaan">{{ row.nama_perusahaan }}</div>
                    <div class="ph-list-meta">
                      {{ row.kelurahan || 'Kelurahan tidak tercatat' }}
                      <template v-if="row.kecamatan"> &middot; {{ row.kecamatan }}</template>
                    </div>
                  </div>
                  <span class="ph-list-tk">{{ fmtNum(row.total_tk) }} TK</span>
                </div>
                <div v-if="!pkbRows.length" class="ph-empty">Belum ada perusahaan pemilik PKB.</div>
              </div>
              <p class="ph-note">
                PKB adalah perjanjian kerja bersama; kepemilikan PKB tidak otomatis berarti
                perusahaan juga memiliki PP.
              </p>
            </div>
          </section>
        </div>

        <section class="ph-section">
          <div class="ph-note-panel">
            <h3>Catatan Data</h3>
            <ul>
              <li>
                Angka ini bukan penilaian kepatuhan menyeluruh karena
                {{ belumPct }} perusahaan belum berklasifikasi.
              </li>
              <li>
                Daftar perusahaan hanya memuat nama, wilayah, klasifikasi, dan jumlah TK;
                tidak ada kontak atau identitas perorangan.
              </li>
              <li>
                NIB pada sumber dapat tercatat lebih dari sekali; perusahaan telah digabung
                pada level periode sebelum dihitung.
              </li>
            </ul>
          </div>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPhijsPeriode,
  getPhijsDashboard,
  getPhijsHubungan,
  fmtNum,
  fmtPct,
  periodeLabel
} from './phijsApi'

export default {
  name: 'PhijsHubunganView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      totalPerusahaan: 0,
      belumPct: '—',
      total: { pp: 0, pkb: 0 },
      perKecamatan: [],
      ppList: [],
      pkbList: [],
      showAllPp: false,
      showAllPkb: false
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    kecamatanRows() {
      return [...this.perKecamatan].sort((a, b) => Number(b.pp) - Number(a.pp))
    },
    ppRows() {
      return this.showAllPp ? this.ppList : this.ppList.slice(0, 10)
    },
    pkbRows() {
      return this.showAllPkb ? this.pkbList : this.pkbList.slice(0, 10)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [hi, dash] = await Promise.all([getPhijsHubungan(query), getPhijsDashboard(query)])
        this.total = { pp: Number(hi.total?.pp) || 0, pkb: Number(hi.total?.pkb) || 0 }
        this.perKecamatan = Array.isArray(hi.per_kecamatan) ? hi.per_kecamatan : []
        this.ppList = Array.isArray(hi.perusahaan_pp) ? hi.perusahaan_pp : []
        this.pkbList = Array.isArray(hi.perusahaan_pkb) ? hi.perusahaan_pkb : []
        this.totalPerusahaan = Number(dash.total_perusahaan) || 0
        const belum = (dash.by_klasifikasi || []).find((row) => row.klasifikasi === 'Belum Input Data')
        this.belumPct = fmtPct(belum ? belum.total : 0, this.totalPerusahaan)
      } catch (err) {
        this.error = err.message || 'Gagal memuat data PP & PKB.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
