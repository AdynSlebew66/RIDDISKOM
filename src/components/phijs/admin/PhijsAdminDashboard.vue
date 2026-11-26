<template>
  <AdminLayout group="phijs" title="Admin Hubungan & Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Dasbor Hubungan &amp; Jamsos</h1>
          <p class="pha-sub">
            <template v-if="periodLabel">Periode {{ periodLabel }} — </template>
            {{ fmtNum(stats.total_perusahaan) }} perusahaan,
            {{ fmtNum(tk.grand_total) }} tenaga kerja. Angka ringkasan memakai total resmi
            endpoint statistik per periode, bukan penjumlahan antarbaris.
          </p>
        </div>
        <div class="pha-actions">
          <a class="ds-btn ds-btn--outline" href="/phijs" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Situs Publik
          </a>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/admin/phijs/perusahaan')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
            Kelola Perusahaan
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan PHIJS...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <button class="ds-kpi-card pha-kpi-link" type="button" @click="go('/admin/phijs/perusahaan')">
            <div class="ds-kpi-value">{{ fmtNum(stats.total_perusahaan) }}</div>
            <div class="ds-kpi-label">Perusahaan</div>
            <div class="ds-kpi-note">
              {{ meta.perusahaan_nib_ganda ? `${fmtNum(meta.perusahaan_nib_ganda)} NIB ganda digabung` : 'seluruh perusahaan periode' }}
            </div>
          </button>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(tk.grand_total) }}</div>
            <div class="ds-kpi-label">Tenaga kerja</div>
            <div class="ds-kpi-note">TK {{ fmtNum(tk.total_tk) }} + {{ fmtNum(tk.total_tka) }} TKA</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pp) }}</div>
            <div class="ds-kpi-label">Pemilik PP</div>
            <div class="ds-kpi-note">{{ fmtPct(hi.total.pp, stats.total_perusahaan) }} dari perusahaan</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(hi.total.pkb) }}</div>
            <div class="ds-kpi-label">Pemilik PKB</div>
            <div class="ds-kpi-note">{{ fmtPct(hi.total.pkb, stats.total_perusahaan) }} dari perusahaan</div>
          </div>
        </div>

        <div class="pha-dash-grid">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Klasifikasi Usaha</h2>
                <p class="ds-section-sub">{{ belumPct }} masih "Belum Input Data"</p>
              </div>
              <button class="ds-link" type="button" @click="go('/admin/phijs/klasifikasi')">
                Detail &rarr;
              </button>
            </div>
            <div class="ds-card-body">
              <div class="pha-bars">
                <div v-for="row in klasifikasiRows" :key="row.klasifikasi" class="pha-bar-row">
                  <span class="pha-bar-label">{{ row.klasifikasi }}</span>
                  <div class="pha-bar-track">
                    <div
                      class="pha-bar-fill"
                      :class="klasFill(row.klasifikasi)"
                      :style="{ width: barWidth(row.total, klasMax) }"
                    ></div>
                  </div>
                  <span class="pha-bar-value">{{ fmtNum(row.total) }}</span>
                </div>
              </div>
              <p class="pha-note">
                Klasifikasi diubah per perusahaan melalui form perusahaan, bukan dari master
                terpisah.
              </p>
            </div>
          </section>

          <aside class="pha-attention">
            <h2 class="pha-attention-title">Perlu Perhatian</h2>
            <div v-for="item in attention" :key="item.label" class="pha-attention-item">
              <div class="pha-attention-value" :class="{ 'is-amber': item.amber }">{{ item.value }}</div>
              <div class="pha-attention-label">{{ item.label }}</div>
            </div>
            <p class="pha-attention-note">
              Angka dihitung penuh dari API. Daftar perusahaan dibatasi 15 baris per halaman,
              sehingga cacah baris daftar tidak dipakai sebagai total.
            </p>
          </aside>
        </div>

        <section class="ds-card pha-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pratinjau Perusahaan</h2>
              <p class="ds-section-sub">
                5 baris pertama dari {{ fmtNum(stats.total_perusahaan) }} perusahaan
                &middot; urutan mengikuti server (bukan terbaru)
              </p>
            </div>
            <button class="ds-link" type="button" @click="go('/admin/phijs/perusahaan')">
              Lihat semua &rarr;
            </button>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Perusahaan</th>
                  <th>Kecamatan</th>
                  <th>Klasifikasi</th>
                  <th class="is-num">TK</th>
                  <th>PP / PKB</th>
                  <th>Publik</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in previewRows" :key="row.id">
                  <td>
                    <div class="pha-name">{{ row.nama_perusahaan || 'Nama belum diisi' }}</div>
                    <div class="pha-name-sub">NIB {{ row.nib || '—' }}</div>
                  </td>
                  <td class="pha-muted">{{ row.kecamatan || '—' }}</td>
                  <td>
                    <span class="ds-badge ds-badge--outline">{{ row.klasifikasi || 'Belum Input Data' }}</span>
                  </td>
                  <td class="pha-muted">{{ fmtNum(row.total_tk) }}</td>
                  <td class="pha-muted">{{ row.pp === 'Ya' ? 'PP' : '—' }} / {{ row.pkb === 'Ya' ? 'PKB' : '—' }}</td>
                  <td>
                    <span class="ds-badge" :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--gray'">
                      {{ row.is_publik ? 'Terbit' : 'Draf' }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!previewRows.length">
                  <td colspan="6" class="pha-empty">Belum ada perusahaan pada periode ini.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p class="ds-note ds-mt-16">
          <strong>Catatan:</strong> publikasi dilakukan per periode, bukan per baris. Toggle
          publik pada daftar hanya penanda; penerbitan massal dilakukan di menu Periode.
        </p>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getPhijsPeriode,
  getPhijsDashboard,
  getPhijsHubungan,
  getPhijsKlasifikasi,
  getAdminPhijs,
  getPengaduanRekap,
  fmtNum,
  fmtPct,
  periodeLabel,
  barWidth,
  maxOf
} from '../phijsApi'

export default {
  name: 'PhijsAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      stats: { total_perusahaan: 0, tenaga_kerja: {}, by_klasifikasi: [] },
      hi: { total: { pp: 0, pkb: 0 } },
      meta: {},
      klasRows: [],
      pengaduan: { total: 0, per_status: {} },
      previewRows: [],
      previewTotal: 0
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    tk() {
      return this.stats.tenaga_kerja || {}
    },
    klasifikasiRows() {
      return [...this.klasRows].sort((a, b) => Number(b.total) - Number(a.total))
    },
    klasMax() {
      return maxOf(this.klasifikasiRows, 'total')
    },
    belumTotal() {
      const row = this.klasRows.find((r) => r.klasifikasi === 'Belum Input Data')
      return row ? Number(row.total) || 0 : 0
    },
    belumPct() {
      return fmtPct(this.belumTotal, this.stats.total_perusahaan)
    },
    openPengaduan() {
      const s = this.pengaduan.per_status || {}
      return (Number(s.baru) || 0) + (Number(s.diproses) || 0)
    },
    attention() {
      return [
        {
          value: fmtNum(this.belumTotal),
          label: `Perusahaan belum berklasifikasi (${this.belumPct})`,
          amber: true
        },
        {
          value: fmtNum(this.meta.perusahaan_nib_ganda || 0),
          label: 'NIB ganda digabung dalam satu periode'
        },
        {
          value: fmtNum(this.openPengaduan),
          label: `Pengaduan belum selesai (dari ${fmtNum(this.pengaduan.total)} total)`
        },
        {
          value: fmtNum(this.meta.total_baris_excel || 0),
          label: 'Baris Excel sumber pada periode ini'
        }
      ]
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    barWidth,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    klasFill(name) {
      if (name === 'Mikro') return 'is-green'
      if (name === 'Kecil') return 'is-amber'
      if (name === 'Menengah') return 'is-red'
      if (name === 'Besar') return ''
      return 'is-muted'
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const [stats, hi, klas, list, rekap] = await Promise.all([
          getPhijsDashboard(query),
          getPhijsHubungan(query),
          getPhijsKlasifikasi(query),
          getAdminPhijs({ periode_id: this.periode ? this.periode.id : undefined }),
          getPengaduanRekap()
        ])
        this.stats = {
          total_perusahaan: Number(stats.total_perusahaan) || 0,
          tenaga_kerja: stats.tenaga_kerja || {},
          by_klasifikasi: Array.isArray(stats.by_klasifikasi) ? stats.by_klasifikasi : []
        }
        this.meta = stats.meta || {}
        this.hi = { total: { pp: Number(hi.total?.pp) || 0, pkb: Number(hi.total?.pkb) || 0 } }
        this.klasRows = Array.isArray(klas.total_per_klasifikasi) ? klas.total_per_klasifikasi : []
        this.previewRows = list.data.slice(0, 5)
        this.previewTotal = list.total
        this.pengaduan = {
          total: Number(rekap.total) || 0,
          per_status: rekap.per_status || {}
        }
      } catch (err) {
        if (err && err.status === 401) {
          this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
          return
        }
        this.error = err.message || 'Gagal memuat ringkasan PHIJS.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
