<template>
  <PortalPublicLayout active="data">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs')">Hubungan Industrial</button>
        <span>/</span>
        <span>Tenaga Kerja</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Tenaga Kerja PHIJS</h1>
          <p class="ph-head-sub">
            Komposisi tenaga kerja{{ periodLabel ? ` periode ${periodLabel}` : '' }} per kecamatan,
            termasuk TKA dan disabilitas.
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
        Memuat data tenaga kerja...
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
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(total.grand_total) }}</div>
            <div class="ds-kpi-label">Grand total</div>
            <div class="ph-kpi-note">TK {{ fmtNum(total.total_tk) }} + TKA {{ fmtNum(total.total_tka) }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.pria) }}</div>
            <div class="ds-kpi-label">Pria</div>
            <div class="ph-kpi-note">{{ fmtPct(total.pria, total.total_tk) }} dari TK</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.wanita) }}</div>
            <div class="ds-kpi-label">Wanita</div>
            <div class="ph-kpi-note">{{ fmtPct(total.wanita, total.total_tk) }} dari TK</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(total.total_tka) }}</div>
            <div class="ds-kpi-label">TKA</div>
            <div class="ph-kpi-note">termasuk dalam grand total</div>
          </div>
        </div>

        <div class="ph-grid-2">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Status Kerja: PKWTT vs PKWT</h2>
                <p class="ds-section-sub">Komposisi status kerja seluruh tenaga kerja</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="ph-status-bar">
                <div class="ph-status-seg is-pkwtt" :style="{ width: statusPct.pkwtt }"></div>
                <div class="ph-status-seg is-pkwt" :style="{ width: statusPct.pkwt }"></div>
              </div>
              <div class="ph-status-legend">
                <div class="ph-status-item">
                  <span class="ph-status-dot is-pkwtt"></span>
                  <span class="ph-status-name">PKWTT</span>
                  <span class="ph-status-value">{{ fmtNum(pkwttTotal) }}</span>
                  <span class="ph-status-pct">{{ fmtPct(pkwttTotal, pkwttTotal + pkwtTotal) }}</span>
                </div>
                <div class="ph-status-item">
                  <span class="ph-status-dot is-pkwt"></span>
                  <span class="ph-status-name">PKWT</span>
                  <span class="ph-status-value">{{ fmtNum(pkwtTotal) }}</span>
                  <span class="ph-status-pct">{{ fmtPct(pkwtTotal, pkwttTotal + pkwtTotal) }}</span>
                </div>
                <div class="ph-status-item">
                  <span class="ph-status-dot is-disabilitas"></span>
                  <span class="ph-status-name">Disabilitas</span>
                  <span class="ph-status-value">{{ fmtNum(total.disabilitas_pria + total.disabilitas_wanita) }}</span>
                  <span class="ph-status-pct">L {{ fmtNum(total.disabilitas_pria) }} / P {{ fmtNum(total.disabilitas_wanita) }}</span>
                </div>
              </div>
              <p class="ph-note">
                PKWTT dan PKWT dihitung dari komponen pria + wanita pada endpoint tenaga
                kerja. Disabilitas adalah bagian dari keduanya, bukan tambahan.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Komposisi per Kecamatan</h2>
                <p class="ds-section-sub">Tenaga kerja terbanyak diurutkan dari atas</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div v-if="kecamatanRows.length" class="ph-bars">
                <div v-for="row in kecamatanRows" :key="row.kecamatan_id" class="ph-bar-row">
                  <span class="ph-bar-label" :title="row.kecamatan">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ph-bar-track">
                    <div class="ph-bar-fill is-green" :style="{ width: barWidth(row.total_tk, tkMax) }"></div>
                  </div>
                  <span class="ph-bar-value">{{ fmtNum(row.total_tk) }}</span>
                </div>
              </div>
              <div v-else class="ph-empty">Belum ada data tenaga kerja per kecamatan.</div>
              <p class="ph-note">
                Angka tenaga kerja per kecamatan tidak selalu sebanding dengan jumlah
                perusahaan; satu perusahaan besar dapat menyerap banyak tenaga kerja.
              </p>
            </div>
          </section>
        </div>

        <section class="ds-card ph-section">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Rincian per Kecamatan</h2>
              <p class="ds-section-sub">
                {{ kecamatanRows.length }} kecamatan dengan data &middot; total resmi
                {{ fmtNum(total.total_tk) }} TK
              </p>
            </div>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table ph-table">
              <thead>
                <tr>
                  <th>Kecamatan</th>
                  <th class="is-num">Perusahaan</th>
                  <th class="is-num">Tenaga kerja</th>
                  <th class="is-num">Pria</th>
                  <th class="is-num">Wanita</th>
                  <th class="is-num">TKA</th>
                  <th class="is-num">Disabilitas</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in kecamatanRows" :key="row.kecamatan_id">
                  <td>
                    <div class="ph-cell-title">{{ row.kecamatan }}</div>
                  </td>
                  <td class="is-num">{{ fmtNum(row.total_perusahaan) }}</td>
                  <td class="is-num">{{ fmtNum(row.total_tk) }}</td>
                  <td class="is-num">{{ fmtNum(row.pria) }}</td>
                  <td class="is-num">{{ fmtNum(row.wanita) }}</td>
                  <td class="is-num">{{ fmtNum(row.total_tka) }}</td>
                  <td class="is-num">{{ fmtNum(row.disabilitas_pria + row.disabilitas_wanita) }}</td>
                </tr>
                <tr class="is-total">
                  <td>Total resmi</td>
                  <td class="is-num">—</td>
                  <td class="is-num">{{ fmtNum(total.total_tk) }}</td>
                  <td class="is-num">{{ fmtNum(total.pria) }}</td>
                  <td class="is-num">{{ fmtNum(total.wanita) }}</td>
                  <td class="is-num">{{ fmtNum(total.total_tka) }}</td>
                  <td class="is-num">{{ fmtNum(total.disabilitas_pria + total.disabilitas_wanita) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ds-card-body">
            <p class="ph-note">
              Baris total memakai angka resmi endpoint, bukan penjumlahan kolom. Jumlah
              perusahaan per kecamatan tidak dijumlahkan menjadi total karena perusahaan
              dengan kecamatan tidak tercatat tidak muncul di rincian.
            </p>
          </div>
        </section>

        <section class="ph-section">
          <div class="ph-note-panel">
            <h3>Catatan Data</h3>
            <ul>
              <li>
                Grand total {{ fmtNum(total.grand_total) }} = tenaga kerja
                {{ fmtNum(total.total_tk) }} + TKA {{ fmtNum(total.total_tka) }}.
                Gunakan grand total sebagai angka tenaga kerja.
              </li>
              <li>
                TKA dirinci pria {{ fmtNum(total.tka_pria) }} dan wanita
                {{ fmtNum(total.tka_wanita) }}.
              </li>
              <li>
                Disabilitas {{ fmtNum(total.disabilitas_pria + total.disabilitas_wanita) }}
                orang (L {{ fmtNum(total.disabilitas_pria) }}, P {{ fmtNum(total.disabilitas_wanita) }})
                sudah termasuk dalam komposisi pria/wanita.
              </li>
              <li>Tidak ada identitas perorangan pada halaman publik ini.</li>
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
  getPhijsTenagaKerja,
  fmtNum,
  fmtPct,
  periodeLabel,
  barWidth,
  maxOf
} from './phijsApi'

const EMPTY_TOTAL = {
  total_tk: 0,
  pria: 0,
  wanita: 0,
  total_tka: 0,
  tka_pria: 0,
  tka_wanita: 0,
  grand_total: 0,
  disabilitas_pria: 0,
  disabilitas_wanita: 0,
  pkwtt_pria: 0,
  pkwt_pria: 0,
  pkwtt_wanita: 0,
  pkwt_wanita: 0
}

export default {
  name: 'PhijsTenagaKerjaView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periode: null,
      total: { ...EMPTY_TOTAL },
      rows: []
    }
  },
  computed: {
    periodLabel() {
      return periodeLabel(this.periode)
    },
    kecamatanRows() {
      return [...this.rows].sort((a, b) => Number(b.total_tk) - Number(a.total_tk))
    },
    tkMax() {
      return maxOf(this.kecamatanRows, 'total_tk')
    },
    pkwttTotal() {
      return (Number(this.total.pkwtt_pria) || 0) + (Number(this.total.pkwtt_wanita) || 0)
    },
    pkwtTotal() {
      return (Number(this.total.pkwt_pria) || 0) + (Number(this.total.pkwt_wanita) || 0)
    },
    statusPct() {
      const sum = this.pkwttTotal + this.pkwtTotal
      if (!sum) return { pkwtt: '50%', pkwt: '50%' }
      const pkwtt = Math.round((this.pkwttTotal / sum) * 100)
      return { pkwtt: `${pkwtt}%`, pkwt: `${100 - pkwtt}%` }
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
    shortKecamatan(value) {
      return String(value || 'Tidak diketahui').replace('Banjarmasin ', '')
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const periods = await getPhijsPeriode()
        const sorted = [...periods].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.periode = sorted[0] || null
        const query = this.periode ? { tahun: this.periode.tahun, bulan: this.periode.bulan } : {}
        const data = await getPhijsTenagaKerja(query)
        this.total = { ...EMPTY_TOTAL, ...(data.total || {}) }
        this.rows = Array.isArray(data.per_kecamatan) ? data.per_kecamatan : []
      } catch (err) {
        this.error = err.message || 'Gagal memuat data tenaga kerja.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
