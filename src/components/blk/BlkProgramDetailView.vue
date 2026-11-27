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
        <button type="button" class="blk-crumb-link" @click="go('/blk/program')">Katalog Program</button>
        <span>\</span>
        <strong>{{ program ? `${program.nama_program} ${program.tahun}` : 'Detail Program' }}</strong>
      </nav>

      <div v-if="loading" class="blk-loading">
        <div class="blk-spinner"></div>
        Memuat detail program...
      </div>

      <div v-else-if="!program" class="blk-card" style="margin-top: 26px;">
        <h1 class="ds-page-title" style="margin-top: 0;">Program tidak ditemukan</h1>
        <p class="ds-page-sub blk-page-desc">Program yang kamu cari mungkin sudah dihapus atau tautannya salah.</p>
        <button class="blk-btn blk-btn--primary" style="margin-top: 18px;" @click="$router.push('/blk/program')">
          Kembali ke katalog
        </button>
      </div>

      <template v-else>
        <div class="blk-detail-head">
          <div class="blk-detail-tags">
            <span class="blk-badge blk-badge--outline-orange">{{ program.kejuruan?.nama || 'Tanpa kejuruan' }}</span>
            <span class="blk-badge blk-badge--gray">Tahun {{ program.tahun }}</span>
            <span class="blk-badge" :class="`blk-badge--${status.tone}`">
              <span class="blk-dot"></span>
              {{ status.label }}
            </span>
          </div>

          <h1 class="ds-page-title blk-page-title" style="margin: 0 0 10px;">
            {{ program.nama_program }} <span class="is-green">{{ program.tahun }}</span>
          </h1>

          <div class="blk-detail-meta">
            <span>{{ fmtNum(program.jumlah_peserta) }} peserta</span>
            <span>·</span>
            <span>{{ fmtNum(program.durasi_jp) }} JP</span>
            <span>·</span>
            <span>{{ fmtPeriode(program.tanggal_mulai, program.tanggal_selesai) }}</span>
            <span>·</span>
            <span>{{ program.metode || '-' }} · {{ program.jenis_pelatihan || '-' }}</span>
          </div>
        </div>

        <!-- Ringkasan program -->
        <section class="blk-card" style="margin-top: 26px;">
          <h2 class="blk-section-title" style="margin-bottom: 20px;">Ringkasan Program</h2>
          <div class="blk-summary-grid">
            <div class="blk-summary-item">
              <div class="blk-summary-label">Kejuruan</div>
              <div class="blk-summary-value">{{ program.kejuruan?.nama || 'Tanpa kejuruan' }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Batch</div>
              <div class="blk-summary-value">{{ program.batch || 'Tanpa batch' }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Metode</div>
              <div class="blk-summary-value">{{ program.metode || '-' }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Jenis Pelatihan</div>
              <div class="blk-summary-value">{{ program.jenis_pelatihan || '-' }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Durasi</div>
              <div class="blk-summary-value">{{ fmtNum(program.durasi_jp) }} JP</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Periode</div>
              <div class="blk-summary-value">{{ fmtPeriode(program.tanggal_mulai, program.tanggal_selesai) }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Sumber Anggaran</div>
              <div class="blk-summary-value">{{ program.sumber_anggaran || '-' }}</div>
            </div>
            <div class="blk-summary-item">
              <div class="blk-summary-label">Lembaga</div>
              <div class="blk-summary-value">{{ program.nama_lembaga || '-' }}</div>
            </div>
          </div>
        </section>

        <!-- Profil peserta -->
        <section class="blk-card" style="margin-top: 20px;">
          <div class="blk-card-head">
            <h2 class="blk-section-title">Profil Peserta</h2>
            <span class="blk-badge blk-badge--green">Agregat · tanpa data pribadi</span>
          </div>

          <div class="blk-kpi-grid blk-kpi-grid--4">
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(peserta.total) }}</div>
              <div class="blk-kpi-label">Total peserta</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(peserta.laki) }}</div>
              <div class="blk-kpi-label">Laki-laki</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value">{{ fmtNum(peserta.perempuan) }}</div>
              <div class="blk-kpi-label">Perempuan</div>
            </div>
            <div class="blk-kpi">
              <div class="blk-kpi-value" :class="{ 'is-green': Number(peserta.disabilitas) === 0 }">{{ fmtNum(peserta.disabilitas) }}</div>
              <div class="blk-kpi-label">Disabilitas</div>
            </div>
          </div>

          <div class="blk-profile-grid">
            <div>
              <h4>Pendidikan terakhir</h4>
              <div v-if="!pendidikan.length" class="blk-empty" style="padding: 16px 0;">Belum ada data pendidikan.</div>
              <div v-for="p in pendidikan" :key="p.nilai" class="blk-detail-rank">
                <span class="blk-detail-rank-label">{{ p.nilai }}</span>
                <div class="blk-rank-track">
                  <div class="blk-rank-fill" :style="{ width: `${barPct(p.total, maxPendidikan)}%` }"></div>
                </div>
                <span class="blk-detail-rank-value">{{ fmtNum(p.total) }}</span>
                <span class="blk-detail-rank-pct">{{ pct(p.total, peserta.total) }}%</span>
              </div>
            </div>

            <div>
              <h4>Kab/Kota asal</h4>
              <div v-if="!kabKota.length" class="blk-empty" style="padding: 16px 0;">Belum ada data kab/kota.</div>
              <div v-for="k in kabKota" :key="k.nilai" class="blk-detail-rank">
                <span class="blk-detail-rank-label">{{ k.nilai }}</span>
                <div class="blk-rank-track">
                  <div class="blk-rank-fill is-navy" :style="{ width: `${barPct(k.total, maxKabKota)}%` }"></div>
                </div>
                <span class="blk-detail-rank-value">{{ fmtNum(k.total) }}</span>
                <span class="blk-detail-rank-pct">{{ pct(k.total, peserta.total) }}%</span>
              </div>
            </div>
          </div>

          <p class="blk-note" style="margin-top: 18px;">
            Catatan: nama dan NIK peserta tidak dikirim API publik, sehingga halaman ini hanya menampilkan agregat.
          </p>
        </section>

        <!-- Program lain -->
        <section v-if="related.length" class="blk-card" style="margin-top: 20px;">
          <div class="blk-card-head" style="margin-bottom: 0;">
            <h2 class="blk-section-title">Program Lain di Kejuruan Ini</h2>
            <span class="blk-band-link" style="margin-top: 0; color: #2e7d32;" @click="openKejuruan">
              Lihat semua program →
            </span>
          </div>

          <div class="blk-related-grid">
            <article v-for="r in related" :key="r.id" class="blk-related-card" @click="$router.push(`/blk/program/${r.id}`)">
              <span class="blk-badge" :class="`blk-badge--${statusOf(r).tone}`">{{ statusOf(r).label }}</span>
              <h3 class="blk-related-title">{{ r.nama_program }} {{ r.tahun }}</h3>
              <div class="blk-related-meta">
                {{ r.tahun }} · {{ fmtNum(r.jumlah_peserta) }} peserta · {{ fmtNum(r.durasi_jp) }} JP
              </div>
            </article>
          </div>
        </section>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  getProgramDetail,
  getProgramList,
  programStatus,
  fmtNum,
  fmtPeriode,
  pct
} from './blkApi'

export default {
  name: 'BlkProgramDetailView',
  components: { PortalPublicLayout },
  data() {
    return {
      loading: true,
      program: null,
      related: []
    }
  },
  computed: {
    status() {
      return programStatus(this.program)
    },
    peserta() {
      const p = this.program?.peserta || {}
      const lists = p.jenis_kelamin || []
      const male = lists.find((x) => x.nilai === 'L')?.total || 0
      const female = lists.find((x) => x.nilai === 'P')?.total || 0
      return {
        total: Number(p.total) || Number(this.program?.jumlah_peserta) || 0,
        laki: Number(male),
        perempuan: Number(female),
        disabilitas: Number(p.disabilitas) || 0
      }
    },
    pendidikan() {
      return this.program?.peserta?.pendidikan || []
    },
    kabKota() {
      return this.program?.peserta?.kab_kota || []
    },
    maxPendidikan() {
      return Math.max(...this.pendidikan.map((p) => Number(p.total) || 0), 1)
    },
    maxKabKota() {
      return Math.max(...this.kabKota.map((p) => Number(p.total) || 0), 1)
    }
  },
  async created() {
    await this.load()
  },
  watch: {
    '$route.params.id'() {
      if (this.$route.name === 'BlkProgramDetail') this.load()
    }
  },
  methods: {
    fmtNum,
    fmtPeriode,
    pct,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    statusOf(p) {
      return programStatus(p)
    },
    barPct(value, max) {
      return Math.max(2, Math.round(((Number(value) || 0) / (Number(max) || 1)) * 100))
    },
    async load() {
      this.loading = true
      this.program = null
      this.related = []
      try {
        const id = this.$route.params.id
        const program = await getProgramDetail(id)
        this.program = program

        if (program?.kejuruan?.id) {
          const res = await getProgramList({ kejuruan_id: program.kejuruan.id, per_page: 4 })
          const rows = Array.isArray(res?.data) ? res.data : []
          this.related = rows
            .filter((r) => String(r.id) !== String(program.id) && r.nama_program !== program.nama_program)
            .slice(0, 2)
        }
      } finally {
        this.loading = false
      }
    },
    openKejuruan() {
      this.$router.push({ path: '/blk/program', query: { kejuruan_id: this.program?.kejuruan?.id } })
    },
    goBack() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/blk/program')
    }
  }
}
</script>

<style scoped>
.blk-detail-rank {
  display: grid;
  grid-template-columns: 118px 1fr 34px 38px;
  gap: 12px;
  align-items: center;
  padding: 6px 0;
  font-size: 12px;
}

.blk-detail-rank-label {
  line-height: 1.35;
}

.blk-detail-rank-value {
  text-align: right;
  font-weight: 700;
}

.blk-detail-rank-pct {
  text-align: right;
  color: #9a9a92;
  font-size: 11px;
}

@media (max-width: 640px) {
  .blk-detail-rank {
    grid-template-columns: 90px 1fr 30px;
  }

  .blk-detail-rank-pct {
    display: none;
  }
}
</style>
