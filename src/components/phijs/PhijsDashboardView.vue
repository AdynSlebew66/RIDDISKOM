<template>
  <PortalPublicLayout active="data">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs')">Hubungan Industrial</button>
        <span>/</span>
        <span>Dashboard</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Dashboard PHIJS</h1>
          <p class="ph-head-sub">
            {{ periodLabel ? `Periode ${periodLabel}: ` : '' }}{{ fmtNum(stats.total_perusahaan) }}
            perusahaan, {{ fmtNum(tk.grand_total) }} tenaga kerja (termasuk {{ fmtNum(tk.total_tka) }} TKA).
          </p>
        </div>
        <div class="ph-head-side">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/tenaga-kerja')">
            Tenaga Kerja
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/klasifikasi')">
            Klasifikasi
          </button>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/phijs/hubungan-industrial')">
            PP &amp; PKB
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat dashboard PHIJS...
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
            <div class="ds-kpi-value">{{ fmtNum(stats.total_perusahaan) }}</div>
            <div class="ds-kpi-label">Perusahaan</div>
            <div class="ph-kpi-note">
              {{ meta.perusahaan_nib_ganda ? `${fmtNum(meta.perusahaan_nib_ganda)} NIB ganda digabung` : 'seluruh perusahaan periode' }}
            </div>
          </div>
          <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/tenaga-kerja')">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(tk.grand_total) }}</div>
            <div class="ds-kpi-label">Tenaga kerja</div>
            <div class="ph-kpi-note">total TK {{ fmtNum(tk.total_tk) }} + {{ fmtNum(tk.total_tka) }} TKA</div>
          </button>
          <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/hubungan-industrial')">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pp) }}</div>
            <div class="ds-kpi-label">Pemilik PP</div>
            <div class="ph-kpi-note">{{ fmtPct(hi.total.pp, stats.total_perusahaan) }} dari perusahaan</div>
          </button>
          <button class="ds-kpi-card ph-kpi-link" type="button" @click="go('/phijs/hubungan-industrial')">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pkb) }}</div>
            <div class="ds-kpi-label">Pemilik PKB</div>
            <div class="ph-kpi-note">{{ fmtPct(hi.total.pkb, stats.total_perusahaan) }} dari perusahaan</div>
          </button>
        </div>

        <div class="ph-grid-2">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Perusahaan per Kecamatan</h2>
                <p class="ds-section-sub">
                  {{ kecamatanRows.length }} kecamatan &middot; total {{ fmtNum(stats.total_perusahaan) }}
                </p>
              </div>
            </div>
            <div class="ds-card-body">
              <div v-if="kecamatanRows.length" class="ph-bars">
                <div v-for="row in kecamatanRows" :key="row.kecamatan_id" class="ph-bar-row">
                  <span class="ph-bar-label" :title="row.kecamatan">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ph-bar-track">
                    <div class="ph-bar-fill" :style="{ width: barWidth(row.total, kecamatanMax) }"></div>
                  </div>
                  <span class="ph-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <div v-else class="ph-empty">Belum ada data kecamatan pada periode ini.</div>
              <p class="ph-note">
                Hanya kecamatan dengan baris data yang tampil. Kecamatan tanpa baris tidak
                digambar sebagai nol.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Klasifikasi Usaha</h2>
                <p class="ds-section-sub">{{ belumPct }} masih "Belum Input Data"</p>
              </div>
              <button class="ds-link" type="button" @click="go('/phijs/klasifikasi')">
                Detail &rarr;
              </button>
            </div>
            <div class="ds-card-body">
              <div class="ph-klas-list">
                <div v-for="row in klasifikasiRows" :key="row.klasifikasi" class="ph-klas-row">
                  <span class="ph-klas-dot" :class="klasDot(row.klasifikasi)"></span>
                  <span class="ph-klas-name">{{ row.klasifikasi }}</span>
                  <span class="ph-klas-count">{{ fmtNum(row.total) }}</span>
                  <span class="ph-klas-pct">{{ fmtPct(row.total, stats.total_perusahaan) }}</span>
                </div>
              </div>
              <p class="ph-note">
                Klasifikasi belum diisi bukan berarti usaha mikro; nilainya tidak boleh
                dianggap nol.
              </p>
            </div>
          </section>
        </div>

        <section class="ds-card ph-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Sektor Teratas</h2>
              <p class="ds-section-sub">
                {{ sektorRows.length }} sektor dengan perusahaan terbanyak pada periode ini
              </p>
            </div>
          </div>
          <div class="ds-card-body">
            <div v-if="sektorRows.length" class="ph-bars">
              <div v-for="row in sektorRows" :key="row.sektor_id" class="ph-bar-row ph-bar-row--wide">
                <span class="ph-bar-label" :title="row.sektor">{{ shortSector(row.sektor) }}</span>
                <div class="ph-bar-track">
                  <div class="ph-bar-fill is-green" :style="{ width: barWidth(row.total, sektorMax) }"></div>
                </div>
                <span class="ph-bar-value">{{ fmtNum(row.total) }}</span>
              </div>
            </div>
            <div v-else class="ph-empty">Belum ada data sektor pada periode ini.</div>
            <p class="ph-note">
              Nama sektor mengikuti daftar resmi; label panjang dipersingkat pada tampilan
              tanpa mengubah angka.
            </p>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-note-panel">
            <h3>Catatan Data</h3>
            <ul>
              <li v-if="meta.catatan">{{ meta.catatan }}</li>
              <li>
                Sumber: {{ fmtNum(meta.total_baris_excel) }} baris Excel menjadi
                {{ fmtNum(stats.total_perusahaan) }} perusahaan setelah NIB ganda digabung.
              </li>
              <li>
                Tenaga kerja memakai grand total {{ fmtNum(tk.grand_total) }} (TK
                {{ fmtNum(tk.total_tk) }} + TKA {{ fmtNum(tk.total_tka) }}).
              </li>
              <li v-if="!stats.by_bulan.length">
                Deret bulan belum tersedia (baru satu periode). Grafik tren tidak
                ditampilkan karena membutuhkan minimal dua periode.
              </li>
              <li>
                Angka tidak dijumlahkan lintas endpoint atau lintas periode; setiap kartu
                memakai total resmi endpointnya.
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
  periodeLabel,
  shortSector,
  barWidth,
  maxOf
} from './phijsApi'

export default {
  name: 'PhijsDashboardView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      stats: { total_perusahaan: 0, tenaga_kerja: {}, by_kecamatan: [], by_klasifikasi: [], by_sektor: [], by_bulan: [] },
      hi: { total: { pp: 0, pkb: 0 } },
      meta: {}
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    tk() {
      return this.stats.tenaga_kerja || {}
    },
    kecamatanRows() {
      return [...(this.stats.by_kecamatan || [])].sort((a, b) => Number(b.total) - Number(a.total))
    },
    kecamatanMax() {
      return maxOf(this.kecamatanRows, 'total')
    },
    klasifikasiRows() {
      return [...(this.stats.by_klasifikasi || [])].sort((a, b) => Number(b.total) - Number(a.total))
    },
    belumPct() {
      const row = (this.stats.by_klasifikasi || []).find((r) => r.klasifikasi === 'Belum Input Data')
      return fmtPct(row ? row.total : 0, this.stats.total_perusahaan)
    },
    sektorRows() {
      return [...(this.stats.by_sektor || [])]
        .sort((a, b) => Number(b.total) - Number(a.total))
        .slice(0, 10)
    },
    sektorMax() {
      return maxOf(this.sektorRows, 'total')
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    barWidth,
    shortSector,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    shortKecamatan(value) {
      return String(value || 'Tidak diketahui').replace('Banjarmasin ', '')
    },
    klasDot(name) {
      if (name === 'Mikro') return 'is-green'
      if (name === 'Kecil') return 'is-amber'
      if (name === 'Menengah') return 'is-red'
      if (name === 'Besar') return 'is-navy'
      return 'is-gray'
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [stats, hi] = await Promise.all([getPhijsDashboard(query), getPhijsHubungan(query)])
        this.stats = {
          total_perusahaan: Number(stats.total_perusahaan) || 0,
          tenaga_kerja: stats.tenaga_kerja || {},
          by_kecamatan: Array.isArray(stats.by_kecamatan) ? stats.by_kecamatan : [],
          by_klasifikasi: Array.isArray(stats.by_klasifikasi) ? stats.by_klasifikasi : [],
          by_sektor: Array.isArray(stats.by_sektor) ? stats.by_sektor : [],
          by_bulan: Array.isArray(stats.by_bulan) ? stats.by_bulan : []
        }
        this.meta = stats.meta || {}
        this.hi = { total: { pp: Number(hi.total?.pp) || 0, pkb: Number(hi.total?.pkb) || 0 } }
      } catch (err) {
        this.error = err.message || 'Gagal memuat dashboard PHIJS.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
