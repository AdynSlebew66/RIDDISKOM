<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Klasifikasi Usaha PHIJS</h1>
          <p class="pha-sub">
            Klasifikasi per periode (5 kategori).
            <template v-if="belumPct !== '—'">{{ belumPct }} masih “Belum Input Data”.</template>
            Angka diambil dari satu periode, tidak dijumlahkan lintas periode.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--outline" type="button" @click="goPublik">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Halaman publik
          </button>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadData">
          Coba lagi
        </button>
      </div>

      <div class="ds-card">
        <div class="pha-filter-row">
          <select v-model="periodeId" class="ds-select" @change="onPeriodeChange">
            <option v-for="item in periodes" :key="item.id" :value="item.id">
              {{ periodeOptionLabel(item) }}
            </option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="loadData">
            Muat ulang
          </button>
          <span class="ds-badge" :class="isPublik ? 'ds-badge--green' : 'ds-badge--gray'">
            {{ isPublik ? 'Periode terbit' : 'Periode draf' }}
          </span>
        </div>
        <p class="pha-filter-note">
          Klasifikasi diubah per perusahaan lewat form perusahaan, bukan dari master terpisah.
          Toggle “sembunyikan Belum Input Data” tersedia di halaman publik.
        </p>
      </div>

      <div v-if="loading" class="ds-loading ds-mt-16">
        <span class="ds-spin"></span>
        Memuat klasifikasi...
      </div>

      <template v-else-if="rows.length">
        <div class="pha-klas-grid">
          <article v-for="row in rows" :key="row.klasifikasi" class="pha-klas-card">
            <div class="pha-klas-name">{{ row.klasifikasi }}</div>
            <div class="pha-klas-value">{{ fmtNum(row.total) }}</div>
            <div class="pha-klas-pct">{{ fmtPct(row.total, grandTotal) }} dari {{ fmtNum(grandTotal) }} perusahaan</div>
          </article>
        </div>

        <section class="ds-card pha-table-card ds-mt-16">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Sebaran Klasifikasi</h2>
              <p class="ds-section-sub">
                Matriks klasifikasi × kecamatan tersedia di API publik.
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">{{ fmtNum(rows.length) }} kategori</span>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Klasifikasi</th>
                  <th class="is-num">Perusahaan</th>
                  <th class="is-num">Persentase</th>
                  <th>Aktif di publik</th>
                  <th style="width: 90px;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rows" :key="row.klasifikasi">
                  <td>
                    <span class="ds-badge ds-badge--outline">{{ row.klasifikasi }}</span>
                  </td>
                  <td class="is-num pha-strong">{{ fmtNum(row.total) }}</td>
                  <td class="is-num">{{ fmtPct(row.total, grandTotal) }}</td>
                  <td class="pha-muted">
                    {{ isPublik ? 'Tampil' : 'Belum terbit' }}
                  </td>
                  <td>
                    <button class="ds-icon-btn" type="button" title="Lihat perusahaan kategori ini" @click="goPerusahaan(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="pha-table-foot">
            <span>Total {{ fmtNum(grandTotal) }} perusahaan pada periode {{ periodeLabelSelected }}</span>
          </div>
        </section>

        <section class="ds-card pha-table-card ds-mt-16">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Matriks Klasifikasi × Kecamatan</h2>
              <p class="ds-section-sub">
                Setiap sel adalah jumlah perusahaan. Baris total mengikuti jumlah kecamatan.
              </p>
            </div>
            <label class="pha-switch">
              <input v-model="hideBelum" type="checkbox" />
              <span>Sembunyikan Belum Input Data</span>
            </label>
          </div>
          <div class="ds-table-wrap">
            <table class="ds-table pha-matrix-table">
              <thead>
                <tr>
                  <th>Kecamatan</th>
                  <th v-for="k in matrixKlasifikasi" :key="k" class="is-num">{{ shortKlas(k) }}</th>
                  <th class="is-num">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="kec in perKecamatan" :key="kec.kecamatan_id">
                  <td class="pha-strong">{{ shortKecamatan(kec.kecamatan) }}</td>
                  <td v-for="k in matrixKlasifikasi" :key="k" class="is-num">
                    {{ fmtNum(rincianValue(kec, k)) }}
                  </td>
                  <td class="is-num pha-strong">{{ fmtNum(kec.total) }}</td>
                </tr>
                <tr>
                  <td class="pha-strong">Total</td>
                  <td v-for="k in matrixKlasifikasi" :key="k" class="is-num pha-strong">
                    {{ fmtNum(totalForKlasifikasi(k)) }}
                  </td>
                  <td class="is-num pha-strong">{{ fmtNum(grandTotal) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="pha-table-foot">
            <span>
              Kecamatan “Tidak Diketahui” tetap ditampilkan agar celah data terlihat.
            </span>
          </div>
        </section>

        <div class="ds-callout ds-callout--amber ds-mt-16">
          <span>
            {{ belumPct }} perusahaan masih “Belum Input Data”. Angka ini bukan nol — klasifikasi
            memang belum diisi. Lengkapi lewat form perusahaan; publik dapat menyembunyikan kategori
            ini saat membaca.
          </span>
        </div>
      </template>

      <div v-else-if="!loading" class="ds-card ds-mt-16">
        <div class="ds-card-body">
          <p class="ds-note">
            Data klasifikasi untuk periode ini belum tersedia. Ini adalah celah data, bukan nol.
            Pilih periode lain atau import berkas terlebih dahulu.
          </p>
        </div>
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPeriode,
  getPhijsPeriode,
  getPhijsKlasifikasi,
  fmtNum,
  fmtPct,
  periodeLabel,
  monthLabel
} from '../phijsApi'

export default {
  name: 'PhijsAdminKlasifikasiView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodes: [],
      publicIds: [],
      periodeId: '',
      klasifikasiList: [],
      totalPerKlasifikasi: [],
      perKecamatan: [],
      hideBelum: false
    }
  },
  computed: {
    rows() {
      return [...this.totalPerKlasifikasi]
        .filter((row) => row && row.klasifikasi)
        .sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    },
    grandTotal() {
      return this.rows.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
    },
    belumRow() {
      return this.rows.find((row) => String(row.klasifikasi).toLowerCase() === 'belum input data')
    },
    belumPct() {
      return this.belumRow ? fmtPct(this.belumRow.total, this.grandTotal) : '—'
    },
    matrixKlasifikasi() {
      const list = this.rows.map((row) => row.klasifikasi)
      if (!this.hideBelum) return list
      return list.filter((k) => String(k).toLowerCase() !== 'belum input data')
    },
    selectedPeriode() {
      return this.periodes.find((item) => String(item.id) === String(this.periodeId)) || null
    },
    periodeLabelSelected() {
      const p = this.selectedPeriode
      if (!p) return '—'
      return periodeLabel(p) || `${monthLabel(p.bulan)} ${p.tahun}`
    },
    isPublik() {
      return Boolean(this.selectedPeriode) && this.publicIds.includes(this.selectedPeriode.id)
    }
  },
  async created() {
    await this.loadPeriode()
    await this.loadData()
  },
  methods: {
    fmtNum,
    fmtPct,
    periodeOptionLabel(item) {
      return `${item.tahun}-${String(item.bulan).padStart(2, '0')} · ${periodeLabel(item) || monthLabel(item.bulan)}`
    },
    shortKlas(value) {
      const text = String(value || '')
      if (text.toLowerCase() === 'belum input data') return 'Belum Input'
      return text
    },
    shortKecamatan(value) {
      return String(value || '—').replace('Banjarmasin ', '')
    },
    rincianValue(kec, klasifikasi) {
      const found = (kec.rincian || []).find(
        (item) => String(item.klasifikasi).toLowerCase() === String(klasifikasi).toLowerCase()
      )
      return found ? found.total : 0
    },
    totalForKlasifikasi(klasifikasi) {
      const found = this.rows.find(
        (row) => String(row.klasifikasi).toLowerCase() === String(klasifikasi).toLowerCase()
      )
      return found ? found.total : 0
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    async loadPeriode() {
      try {
        const [list, publik] = await Promise.all([getAdminPeriode(), getPhijsPeriode()])
        this.periodes = [...list].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.publicIds = publik.map((item) => item.id)
        if (!this.periodeId && this.periodes.length) {
          this.periodeId = this.periodes[0].id
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat daftar periode.'
      }
    },
    async onPeriodeChange() {
      await this.loadData()
    },
    async loadData() {
      if (!this.periodeId) {
        this.loading = false
        return
      }
      this.loading = true
      this.error = ''
      try {
        const periode = this.selectedPeriode
        const query = periode ? { tahun: periode.tahun, bulan: periode.bulan } : {}
        const data = await getPhijsKlasifikasi(query)
        this.klasifikasiList = Array.isArray(data.klasifikasi) ? data.klasifikasi : []
        this.totalPerKlasifikasi = Array.isArray(data.total_per_klasifikasi) ? data.total_per_klasifikasi : []
        this.perKecamatan = Array.isArray(data.per_kecamatan) ? data.per_kecamatan : []
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat klasifikasi.'
        this.klasifikasiList = []
        this.totalPerKlasifikasi = []
        this.perKecamatan = []
      } finally {
        this.loading = false
      }
    },
    goPublik() {
      this.$router.push('/phijs/klasifikasi')
    },
    goPerusahaan(row) {
      const periode = this.selectedPeriode
      const query = { klasifikasi: row.klasifikasi }
      if (periode) query.periode_id = periode.id
      this.$router.push({ path: '/admin/phijs/perusahaan', query })
    }
  }
}
</script>
