<template>
  <PortalPublicLayout active="data">
    <main class="ds-container kp-body">
      <div class="ds-breadcrumb ds-mt-24">
        <button class="ds-crumb-back" type="button" @click="go('/koperasi/ringkasan')">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Data</span>
        <span>\</span>
        <button type="button" class="ds-crumb-back" style="margin: 0;" @click="go('/koperasi/ringkasan')">Koperasi</button>
        <span>\</span>
        <strong>Statistik</strong>
      </div>

      <h1 class="ds-page-title ds-mt-16">Statistik Koperasi</h1>
      <p class="ds-page-sub">
        Anggota, keuangan, RAT, kategori usaha, dan tahun badan hukum{{ periode.label ? ` periode ${periode.label}` : '' }}.
        Semua angka adalah agregat satu periode.
      </p>

      <div class="ds-card kp-filterbar">
        <label class="ds-label" for="periode-statistik">Periode</label>
        <select id="periode-statistik" v-model="periodeKode" class="ds-select" :disabled="loading || !periodeList.length">
          <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
        </select>
        <span class="kp-filter-tag">Seluruh kota</span>
        <span v-if="periode.tanggal_data" class="kp-filter-meta">Data per {{ fmtDate(periode.tanggal_data) }}</span>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat statistik...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mt-20">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4 ds-mt-20">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(anggota.total) }}</div>
            <div class="ds-kpi-label">Anggota</div>
            <div class="ds-kpi-note">L {{ fmtNum(anggota.laki_laki) }} · P {{ fmtNum(anggota.perempuan) }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtRupiahShort(keuangan.aset) }}</div>
            <div class="ds-kpi-label">Aset (Rp)</div>
            <div class="ds-kpi-note" :title="fmtRupiahFull(keuangan.aset)">{{ fmtRupiahFull(keuangan.aset) }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtPct(rat.persen_sudah_rat) }}</div>
            <div class="ds-kpi-label">Sudah RAT</div>
            <div class="ds-kpi-note">{{ fmtNum(rat.sudah_rat) }} dari {{ fmtNum(total.aktif) }} aktif</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(tenagaKerja.total) }}</div>
            <div class="ds-kpi-label">Tenaga kerja</div>
            <div class="ds-kpi-note">manager &amp; karyawan</div>
          </div>
        </div>

        <div class="kp-grid-2 ds-mt-20">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Anggota Koperasi</h2>
                <p class="ds-section-sub">{{ fmtNum(anggota.total) }} anggota terdata</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div class="kp-big-value is-green">{{ fmtNum(anggota.total) }}</div>
              <div class="kp-big-caption">L {{ fmtNum(anggota.laki_laki) }} · P {{ fmtNum(anggota.perempuan) }}</div>

              <div class="kp-split-bars ds-mt-20">
                <div>
                  <div class="kp-split-label">Laki-laki</div>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill ds-rank-fill--green" :style="{ width: pctOf(anggota.laki_laki, anggota.total) }"></div>
                  </div>
                  <div class="kp-split-value">{{ fmtNum(anggota.laki_laki) }}</div>
                </div>
                <div>
                  <div class="kp-split-label">Perempuan</div>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill" :style="{ width: pctOf(anggota.perempuan, anggota.total) }"></div>
                  </div>
                  <div class="kp-split-value">{{ fmtNum(anggota.perempuan) }}</div>
                </div>
              </div>

              <div class="kp-list-row ds-mt-16">
                <span class="kp-list-label">Manager (L / P)</span>
                <span class="kp-list-value">{{ fmtNum(tenagaKerja.manager.laki_laki) }} / {{ fmtNum(tenagaKerja.manager.perempuan) }}</span>
              </div>
              <div class="kp-list-row">
                <span class="kp-list-label">Karyawan (L / P)</span>
                <span class="kp-list-value">{{ fmtNum(tenagaKerja.karyawan.laki_laki) }} / {{ fmtNum(tenagaKerja.karyawan.perempuan) }}</span>
              </div>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">RAT</h2>
                <p class="ds-section-sub">Dihitung dari koperasi aktif</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ fmtNum(total.aktif) }} aktif</span>
            </div>
            <div class="ds-card-body">
              <div class="kp-big-value">{{ fmtPct(rat.persen_sudah_rat) }}</div>
              <div class="kp-big-caption">sudah melaksanakan RAT</div>

              <div class="kp-stack-bar ds-mt-16">
                <div class="kp-stack-fill" :style="{ width: Math.min(100, Number(rat.persen_sudah_rat) || 0) + '%' }"></div>
              </div>
              <div class="kp-legend">
                <span><i class="kp-dot kp-dot--green"></i> Sudah ({{ fmtNum(rat.sudah_rat) }})</span>
                <span><i class="kp-dot kp-dot--gray"></i> Belum ({{ fmtNum(rat.belum_rat) }})</span>
              </div>

              <p class="ds-note ds-mt-20">{{ rat.catatan || 'RAT dihitung dari koperasi aktif yang mencantumkan tanggal RAT terakhir pada file sumber.' }}</p>
            </div>
          </section>
        </div>

        <section class="ds-card ds-mt-20">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Keuangan</h2>
              <p class="ds-section-sub">Nilai rupiah penuh. Angka ringkas memakai satuan miliar.</p>
            </div>
            <span class="ds-badge ds-badge--outline">Rp</span>
          </div>
          <div class="ds-card-body">
            <div v-for="row in keuanganRows" :key="row.label" class="kp-money-row">
              <span class="kp-list-label">{{ row.label }}</span>
              <span class="kp-money-short" :title="row.full">{{ row.short }}</span>
              <span class="kp-money-full">{{ row.full }}</span>
            </div>
          </div>
        </section>

        <div class="kp-grid-2 ds-mt-20">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Kategori Usaha</h2>
                <p class="ds-section-sub">{{ fmtNum(kategori.length) }} kategori bernilai ({{ fmtNum(kategoriCovered) }} koperasi)</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div v-for="row in kategoriRows" :key="row.label" class="ds-rank-row">
                <span class="ds-rank-label">{{ row.label }}</span>
                <div class="ds-rank-track">
                  <div
                    class="ds-rank-fill"
                    :class="row.derived ? 'is-derived' : ''"
                    :style="{ width: pctOf(row.total, maxKategori) }"
                  ></div>
                </div>
                <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
              </div>
              <p class="ds-note ds-mt-16">
                Baris “Belum diisi” adalah turunan: total koperasi dikurangi jumlah kategori usaha yang bernilai.
                Kategori kosong tidak dihitung sebagai nol.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Tahun Badan Hukum</h2>
                <p class="ds-section-sub">{{ fmtNum(tahun.length) }} kelompok tahun</p>
              </div>
            </div>
            <div class="ds-card-body">
              <div v-for="row in tahun" :key="String(row.tahun)" class="ds-rank-row">
                <span class="ds-rank-label">
                  {{ row.tahun === 'lebih lama' ? 'Lebih lama' : row.tahun }}
                  <span v-if="row.baru" class="ds-badge ds-badge--green" style="margin-left: 6px;">baru</span>
                </span>
                <div class="ds-rank-track">
                  <div class="ds-rank-fill" :style="{ width: pctOf(row.total, maxTahun) }"></div>
                </div>
                <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
              </div>
              <p class="ds-note ds-mt-16">
                “Baru” menandai tahun badan hukum yang sama dengan tahun periode data, bukan pendaftaran bulan ini.
              </p>
            </div>
          </section>
        </div>

        <div class="ds-callout ds-callout--amber ds-mt-20">
          <span>
            {{ catatanNominal }} Jangan menjumlahkan angka dua periode (misalnya {{ fmtNum(total.koperasi) }} dan periode lain).
            RAT dihitung dari koperasi aktif yang mencantumkan tanggal RAT terakhir.
          </span>
        </div>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getPeriodePublik,
  getStatistik,
  fmtNum,
  fmtPct,
  fmtRupiahFull,
  fmtRupiahShort,
  fmtDate
} from './koperasiApi'

export default {
  name: 'KoperasiStatistikView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      error: '',
      periodeList: [],
      periodeKode: '',
      data: null
    }
  },
  computed: {
    periode() {
      return this.data?.periode || {}
    },
    total() {
      return this.data?.total || {}
    },
    anggota() {
      return this.data?.anggota || {}
    },
    keuangan() {
      return this.data?.keuangan || {}
    },
    rat() {
      return this.data?.rat || {}
    },
    tenagaKerja() {
      const tk = this.data?.tenaga_kerja || {}
      const manager = tk.manager || {}
      const karyawan = tk.karyawan || {}
      const total =
        (Number(manager.laki_laki) || 0) +
        (Number(manager.perempuan) || 0) +
        (Number(karyawan.laki_laki) || 0) +
        (Number(karyawan.perempuan) || 0)
      return { manager, karyawan, total }
    },
    keuanganRows() {
      return [
        { label: 'Modal sendiri', value: this.keuangan.modal_sendiri },
        { label: 'Modal luar', value: this.keuangan.modal_luar },
        { label: 'Aset', value: this.keuangan.aset },
        { label: 'Volume usaha', value: this.keuangan.volume_usaha },
        { label: 'SHU', value: this.keuangan.shu }
      ].map((row) => ({
        label: row.label,
        short: fmtRupiahShort(row.value),
        full: fmtRupiahFull(row.value)
      }))
    },
    kategori() {
      return Array.isArray(this.data?.kategori_usaha) ? this.data.kategori_usaha : []
    },
    kategoriCovered() {
      return this.kategori.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
    },
    kategoriRows() {
      const rows = this.kategori.map((row) => ({
        label: row.kategori,
        total: Number(row.total) || 0,
        aktif: Number(row.aktif) || 0,
        derived: false
      }))
      const sisa = Math.max(0, (Number(this.total.koperasi) || 0) - this.kategoriCovered)
      if (sisa > 0) {
        rows.push({
          label: 'Belum diisi',
          total: sisa,
          aktif: Math.max(0, (Number(this.total.aktif) || 0) - this.kategori.reduce((s, r) => s + (Number(r.aktif) || 0), 0)),
          derived: true
        })
      }
      return rows.sort((a, b) => b.total - a.total)
    },
    maxKategori() {
      return Math.max(...this.kategoriRows.map((r) => r.total), 1)
    },
    tahun() {
      const rows = Array.isArray(this.data?.tahun_badan_hukum) ? this.data.tahun_badan_hukum : []
      return [...rows].sort((a, b) => {
        const av = a.tahun === 'lebih lama' ? -1 : Number(a.tahun) || 0
        const bv = b.tahun === 'lebih lama' ? -1 : Number(b.tahun) || 0
        return bv - av
      })
    },
    maxTahun() {
      return Math.max(...this.tahun.map((r) => Number(r.total) || 0), 1)
    },
    catatanNominal() {
      return this.data?.catatan?.nominal || 'Nilai rupiah disajikan dalam rupiah penuh.'
    }
  },
  watch: {
    periodeKode(value, old) {
      if (old && value && value !== old) this.load()
    }
  },
  async created() {
    await this.loadPeriode()
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    fmtRupiahFull,
    fmtRupiahShort,
    fmtDate,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    pctOf(value, max) {
      const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
      return `${Math.max(3, Math.round(pct))}%`
    },
    async loadPeriode() {
      try {
        const rows = await getPeriodePublik()
        this.periodeList = rows
        const query = String(this.$route.query.periode || '')
        const found = rows.find((p) => p.kode === query)
        this.periodeKode = found ? found.kode : rows[0]?.kode || ''
      } catch (err) {
        this.error = err.message || 'Gagal memuat daftar periode.'
      }
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const data = await getStatistik(this.periodeKode ? { periode: this.periodeKode } : {})
        this.data = data
        if (data?.periode?.kode) this.periodeKode = data.periode.kode
      } catch (err) {
        this.error = err.message || 'Gagal memuat statistik koperasi.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.kp-split-bars {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.kp-split-label {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ds-muted);
  margin-bottom: 5px;
}

.kp-split-value {
  font-size: 12px;
  font-weight: 700;
  color: var(--ds-ink);
  margin-top: 5px;
}

.kp-money-row {
  display: grid;
  grid-template-columns: minmax(120px, 1.1fr) 120px 1fr;
  gap: 14px;
  align-items: baseline;
  padding: 10px 0;
  border-bottom: 1px solid var(--ds-line-soft);
  font-size: 12.5px;
}

.kp-money-row:last-child {
  border-bottom: 0;
}

.kp-money-short {
  font-weight: 700;
  color: var(--ds-ink);
  white-space: nowrap;
}

.kp-money-full {
  font-size: 11.5px;
  color: var(--ds-muted);
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ds-rank-fill.is-derived {
  background: #c9c8bd;
}

@media (max-width: 640px) {
  .kp-money-row {
    grid-template-columns: 1fr auto;
    row-gap: 2px;
  }

  .kp-money-full {
    grid-column: 1 / -1;
    text-align: left;
  }

  .kp-split-bars {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
