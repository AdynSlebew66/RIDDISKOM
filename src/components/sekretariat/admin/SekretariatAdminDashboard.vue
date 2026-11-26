<template>
  <AdminLayout group="pegawai" title="Admin Sekretariat">
    <main class="seka-page">
      <div class="seka-head">
        <div>
          <h1 class="seka-title">Dasbor Sekretariat</h1>
          <p class="seka-sub">
            Ringkasan kepegawaian dan kependudukan. Angka pegawai memakai seluruh baris
            admin; publik hanya menerima pegawai berstatus Aktif.
          </p>
        </div>
        <div class="seka-actions">
          <a class="ds-btn ds-btn--outline" href="/sekretariat" target="_blank" rel="noopener">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Lihat Situs Publik
          </a>
          <button class="ds-btn ds-btn--navy" type="button" @click="go('/admin/sekretariat/pegawai')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            Kelola Pegawai
          </button>
        </div>
      </div>

      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat ringkasan kepegawaian...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <div class="ds-kpi-grid ds-kpi-grid--4">
          <div class="ds-kpi-card">
            <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(activeCount) }}</div>
            <div class="ds-kpi-label">Pegawai aktif</div>
            <div class="ds-kpi-note">dari {{ fmtNum(totalCount) }} baris admin</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(unitCount) }}</div>
            <div class="ds-kpi-label">Unit kerja</div>
            <div class="ds-kpi-note">urutan struktur organisasi</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ penduduk.jumlah != null ? fmtNum(penduduk.jumlah) : '—' }}</div>
            <div class="ds-kpi-label">Penduduk{{ penduduk.tahun ? ` ${penduduk.tahun}` : '' }}</div>
            <div class="ds-kpi-note">{{ penduduk.jumlah != null ? 'snapshot admin penduduk' : 'belum tercatat' }}</div>
          </div>
          <div class="ds-kpi-card">
            <div class="ds-kpi-value">{{ fmtNum(withoutPhoto) }}</div>
            <div class="ds-kpi-label">Tanpa foto</div>
            <div class="ds-kpi-note">memakai avatar inisial</div>
          </div>
        </div>

        <div class="seka-dash-grid">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Pegawai per Unit Kerja</h2>
                <p class="ds-section-sub">
                  {{ fmtNum(unitCount) }} unit kerja &middot; urutan sesuai struktur, bukan alfabet
                </p>
              </div>
              <span class="ds-badge ds-badge--outline">Status Aktif</span>
            </div>
            <div class="ds-card-body">
              <div v-for="row in unitRows" :key="row.name" class="ds-rank-row">
                <span class="ds-rank-label">{{ row.short }}</span>
                <div class="ds-rank-track">
                  <div class="ds-rank-fill" :style="{ width: barWidth(row.count, maxUnit) }"></div>
                </div>
                <span class="ds-rank-value">{{ fmtNum(row.count) }}</span>
              </div>
              <p v-if="!unitRows.length" class="ds-note">Belum ada pegawai aktif.</p>
              <p v-else class="ds-note ds-mt-12">
                Angka dihitung dari pegawai berstatus Aktif saja, sama seperti yang
                dikirim ke halaman publik.
              </p>
            </div>
          </section>

          <aside class="seka-attention">
            <h2 class="seka-attention-title">Perlu Perhatian</h2>
            <div v-for="item in attention" :key="item.label" class="seka-attention-item">
              <div class="seka-attention-value">{{ item.value }}</div>
              <div class="seka-attention-label">{{ item.label }}</div>
            </div>
          </aside>
        </div>

        <section class="ds-card seka-table-card">
          <div class="ds-card-head">
            <div>
              <h2 class="ds-section-title">Pegawai Terbaru</h2>
              <p class="ds-section-sub">
                5 baris dengan pembaruan terakhir, termasuk status non-aktif
              </p>
            </div>
            <button class="ds-link" type="button" @click="go('/admin/sekretariat/pegawai')">
              Lihat semua &rarr;
            </button>
          </div>

          <div class="ds-table-wrap">
            <table class="ds-table seka-dash-table">
              <thead>
                <tr>
                  <th>Pegawai</th>
                  <th>Unit kerja</th>
                  <th>Status</th>
                  <th>Diperbarui</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in recent" :key="row.id">
                  <td>
                    <div class="seka-name">{{ row.nama_pegawai || '—' }}</div>
                    <div class="seka-name-sub">{{ row.jabatan || 'Jabatan belum diisi' }}</div>
                  </td>
                  <td class="seka-muted">{{ shortUnit(row.unit_kerja) }}</td>
                  <td>
                    <span class="ds-badge" :class="statusClass(row.status_aktif)">
                      {{ row.status_aktif || '—' }}
                    </span>
                  </td>
                  <td class="seka-muted">{{ fmtDate(row.updated_at) }}</td>
                </tr>
                <tr v-if="!recent.length">
                  <td colspan="4" class="seka-empty">Belum ada data pegawai.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p class="ds-note ds-mt-16">
          NIP utuh hanya ditampilkan di area admin. Halaman publik menyamarkan NIP dan
          hanya memuat pegawai berstatus Aktif.
        </p>
      </template>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPegawai,
  getPendudukSnapshot,
  groupByUnit,
  isActive,
  photoUrl,
  shortUnit,
  fmtNum,
  fmtDate
} from '../sekretariatApi'

export default {
  name: 'SekretariatAdminDashboard',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      rows: [],
      penduduk: { tahun: null, jumlah: null, sumber: '' }
    }
  },
  computed: {
    totalCount() {
      return this.rows.length
    },
    activeRows() {
      return this.rows.filter(isActive)
    },
    activeCount() {
      return this.activeRows.length
    },
    unitGroups() {
      return groupByUnit(this.activeRows)
    },
    unitCount() {
      return this.unitGroups.length
    },
    withoutPhoto() {
      return this.activeRows.filter((p) => !photoUrl(p)).length
    },
    withoutNip() {
      return this.activeRows.filter((p) => !String(p.nip || '').trim()).length
    },
    unitRows() {
      return this.unitGroups
        .map((g) => ({ name: g.name, short: g.short, count: g.count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))
    },
    maxUnit() {
      return this.unitRows.length ? this.unitRows[0].count : 0
    },
    recent() {
      return [...this.rows]
        .sort((a, b) => {
          const da = new Date(a.updated_at || 0).getTime() || 0
          const db = new Date(b.updated_at || 0).getTime() || 0
          return db - da
        })
        .slice(0, 5)
    },
    attention() {
      return [
        {
          value: fmtNum(this.withoutPhoto),
          label: 'Pegawai aktif tanpa foto — memakai avatar inisial'
        },
        {
          value: fmtNum(this.totalCount - this.activeCount),
          label: 'Pegawai non-aktif — tidak tampil di publik'
        },
        {
          value: fmtNum(this.withoutNip),
          label: 'Pegawai aktif tanpa NIP terisi'
        }
      ]
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtDate,
    shortUnit,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    statusClass(status) {
      const key = String(status || '').toLowerCase()
      if (key === 'aktif') return 'ds-badge--green'
      if (key === 'tidak aktif') return 'ds-badge--gray'
      if (key === 'dipindahtugaskan') return 'ds-badge--amber'
      if (key === 'pensiun') return 'ds-badge--outline'
      return 'ds-badge--outline'
    },
    barWidth(value, max) {
      const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
      return `${Math.max(3, Math.round(pct))}%`
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        const [rows, penduduk] = await Promise.all([
          getAdminPegawai(),
          getPendudukSnapshot()
        ])
        this.rows = rows
        this.penduduk = penduduk || { tahun: null, jumlah: null, sumber: '' }
      } catch (err) {
        if (err && err.status === 401) {
          this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
          return
        }
        this.error = err.message || 'Gagal memuat ringkasan Sekretariat.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
