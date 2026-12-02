<template>
  <AdminLayout group="umkm" title="Admin Usaha Mikro">
    <main class="uma-page">
      <div class="uma-head">
        <div>
          <h1 class="uma-title">Dasbor Usaha Mikro</h1>
          <p class="uma-sub">
            <template v-if="totalKatalog">
              {{ fmtNum(totalKatalog) }} UMKM terdata, seluruhnya berbadan Usaha Mikro.
            </template>
            <template v-else>Ringkasan data Usaha Mikro Kota Banjarmasin.</template>
          </p>
        </div>
        <div class="uma-actions">
          <a class="ds-btn ds-btn--outline" href="/umkm" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Situs Publik
          </a>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/admin/data')">
            Kelola Data UMKM
          </button>
        </div>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan Usaha Mikro...
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(totalKatalog) }}</div>
            <div class="ds-kpi-label">UMKM</div>
            <div class="ds-kpi-note">katalog wilayah</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(tkTotal) }}</div>
            <div class="ds-kpi-label">Tenaga kerja</div>
            <div class="ds-kpi-note">orang</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtPct(snapshot.rasio) }}</div>
            <div class="ds-kpi-label">Rasio kewirausahaan</div>
            <div class="ds-kpi-note">{{ fmtNum(snapshot.total_umkm) }} UMKM / {{ fmtNum(snapshot.total_penduduk) }} penduduk</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(kecamatanRows.length) }}</div>
            <div class="ds-kpi-label">Kecamatan</div>
            <div class="ds-kpi-note">{{ fmtNum(kelurahanCount) }} kelurahan</div>
          </div>
        </div>

        <div class="uma-dash-grid">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">UMKM per Kecamatan</h2>
                <p class="ds-section-sub">Total {{ fmtNum(totalKatalog) }} usaha</p>
              </div>
              <span class="ds-badge ds-badge--outline">Sumber wilayah</span>
            </div>
            <div class="ds-card-body">
              <div v-for="row in kecamatanRows" :key="row.kecamatan" class="ds-rank-row">
                <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
                <div class="ds-rank-track">
                  <div class="ds-rank-fill" :style="{ width: barWidth(row.total, kecamatanRows[0]?.total) }"></div>
                </div>
                <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
              </div>
              <p v-if="!kecamatanRows.length" class="ds-note">Belum ada data wilayah.</p>
            </div>
          </section>

          <aside class="uma-attention">
            <h2 class="uma-attention-title">Perlu Perhatian</h2>
            <div v-for="item in attention" :key="item.label" class="uma-attention-item">
              <div class="uma-attention-value">{{ item.value }}</div>
              <div class="uma-attention-label">{{ item.label }}</div>
            </div>
          </aside>
        </div>

        <section class="ds-card uma-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Contoh Data UMKM</h2>
              <p class="ds-section-sub">5 baris pertama katalog admin, bukan urutan terbaru</p>
            </div>
            <button class="ds-link" type="button" @click="go('/admin/data')">Lihat semua →</button>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table">
              <thead>
                <tr>
                  <th>Nama usaha</th>
                  <th>Kecamatan</th>
                  <th>KBLI</th>
                  <th>Tanggal</th>
                  <th>Publik</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in recent" :key="row.id">
                  <td>
                    <div class="uma-name">{{ row.nama_perusahaan || '—' }}</div>
                    <div class="uma-name-sub">{{ proyekText(row) }}</div>
                  </td>
                  <td class="uma-muted">
                    {{ shortKecamatan(row.kecamatan?.nama) }} / {{ kelurahanLabel(row.kelurahan?.nama) }}
                  </td>
                  <td>{{ row.kbli_data?.kode || '—' }}</td>
                  <td class="uma-muted">{{ fmtDate(row.tanggal_pengajuan) }}</td>
                  <td>
                    <span class="ds-badge" :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--outline'">
                      {{ row.is_publik ? 'Terbit' : 'Draf' }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!recent.length">
                  <td colspan="5" class="uma-empty">Belum ada data UMKM.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p class="ds-note ds-mt-16">
          Angka dasbor memakai total resmi tiap endpoint. Selisih
          {{ fmtNum(selisihSnapshot) }} antara snapshot rasio dan katalog wilayah berasal dari
          perbedaan sumber data, bukan kesalahan hitung.
        </p>

        <section class="uma-quick">
          <div class="uma-quick-head">
            <h2 class="ds-section-title">Kelola Konten Usaha Mikro</h2>
            <p class="ds-section-sub">Kegiatan dan dokumentasi foto yang tampil di situs publik.</p>
          </div>
          <div class="uma-quick-grid">
            <button class="uma-quick-card" type="button" @click="go('/admin/jadwal')">
              <span class="uma-quick-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </span>
              <span class="uma-quick-copy">
                <span class="uma-quick-title">Jadwal Kegiatan</span>
                <span class="uma-quick-desc">Atur jadwal pelatihan dan tautan pendaftaran.</span>
              </span>
              <svg class="uma-quick-arrow" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <button class="uma-quick-card" type="button" @click="go('/admin/kegiatan')">
              <span class="uma-quick-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
              </span>
              <span class="uma-quick-copy">
                <span class="uma-quick-title">Galeri Kegiatan</span>
                <span class="uma-quick-desc">
                  {{ galeri.length ? `${fmtNum(galeri.length)} kegiatan terpublikasi` : 'Tambah dokumentasi foto kegiatan.' }}
                </span>
              </span>
              <svg class="uma-quick-arrow" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>
        </section>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getRasioKewirausahaan,
  getTenagaKerja,
  getSektor,
  getWilayah,
  getUmkmList,
  getGaleriPublik,
  fmtNum,
  fmtPct,
  fmtDate,
  shortKecamatan,
  kelurahanLabel,
  toNumber
} from '../umkmApi'

export default {
  name: 'UmkmAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      rasioRows: [],
      tenagaKerja: {},
      sektor: [],
      wilayah: [],
      recent: [],
      galeri: []
    }
  },
  computed: {
    snapshot() {
      return this.rasioRows[0] || {}
    },
    totalKatalog() {
      return this.wilayah.reduce((sum, row) => sum + toNumber(row.total), 0)
    },
    tkTotal() {
      return toNumber(this.tenagaKerja.total_keseluruhan)
    },
    kecamatanRows() {
      return [...this.wilayah]
        .map((row) => ({ kecamatan: row.kecamatan, total: toNumber(row.total) }))
        .sort((a, b) => b.total - a.total)
    },
    kelurahanCount() {
      return this.wilayah.reduce(
        (sum, row) => sum + (Array.isArray(row.kelurahan) ? row.kelurahan.length : 0),
        0
      )
    },
    kelBlankTotal() {
      let total = 0
      this.wilayah.forEach((kec) => {
        (kec.kelurahan || []).forEach((kel) => {
          if (!kel.nama) total += toNumber(kel.total)
        })
      })
      return total
    },
    selisihSnapshot() {
      return Math.abs(this.totalKatalog - toNumber(this.snapshot.total_umkm))
    },
    attention() {
      return [
        {
          value: fmtNum(this.selisihSnapshot),
          label: 'Selisih snapshot rasio vs katalog (bukan bug)'
        },
        {
          value: fmtNum(this.kelBlankTotal),
          label: 'UMKM pada kelurahan tanpa nama (tidak tercatat)'
        },
        {
          value: fmtNum(this.galeri.length),
          label: 'Kegiatan galeri terpublikasi'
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
    fmtDate,
    shortKecamatan,
    kelurahanLabel,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    proyekText(row) {
      const text = String(row.nama_proyek || '').trim()
      if (!text || text === '-') return 'Nama proyek belum diisi'
      return text
    },
    barWidth(value, max) {
      const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
      return `${Math.max(3, Math.round(pct))}%`
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [rasio, tk, sektor, wilayah, page, galeri] = await Promise.all([
          getRasioKewirausahaan(),
          getTenagaKerja(),
          getSektor(),
          getWilayah(),
          getUmkmList({ page: 1 }),
          getGaleriPublik()
        ])
        this.rasioRows = Array.isArray(rasio) ? rasio : []
        this.tenagaKerja = tk || {}
        this.sektor = Array.isArray(sektor) ? sektor : []
        this.wilayah = Array.isArray(wilayah) ? wilayah : []
        this.recent = (page.data || []).slice(0, 5)
        this.galeri = Array.isArray(galeri) ? galeri : []
      } catch (err) {
        if (err && err.status === 401) {
          this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
          return
        }
        this.error = err.message || 'Gagal memuat ringkasan Usaha Mikro.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
