<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs/layanan')">Layanan</button>
        <span>/</span>
        <span>Lacak Pengaduan</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Lacak Pengaduan</h1>
          <p class="ph-head-sub">
            Masukkan nomor tiket dan nomor kontak pekerja yang Anda gunakan saat mengirim.
          </p>
        </div>
        <div class="ph-head-side">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/pengaduan')">
            Kirim Pengaduan Baru
          </button>
        </div>
      </div>

      <form class="ph-track-form" novalidate @submit.prevent="track">
        <div class="ph-track-grid">
          <label class="ds-field">
            <span class="ds-label">Nomor tiket</span>
            <input
              v-model.trim="form.nomor_tiket"
              class="ds-input"
              type="text"
              placeholder="PGD-YYYYMMDD-XXXXXX"
              autocomplete="off"
            />
          </label>
          <label class="ds-field">
            <span class="ds-label">No. kontak pekerja</span>
            <input
              v-model.trim="form.no_kontak_pekerja"
              class="ds-input"
              type="tel"
              inputmode="tel"
              placeholder="08xx xxxx xxxx"
              autocomplete="tel"
            />
          </label>
          <button class="ds-btn ds-btn--primary" type="submit" :disabled="loading">
            <span v-if="loading" class="ds-spin"></span>
            {{ loading ? 'Mencari...' : 'Lacak' }}
          </button>
        </div>
        <p v-if="error" class="ph-field-error ds-mt-8">{{ error }}</p>
      </form>

      <div v-if="result" class="ds-card ph-track-result">
        <div class="ds-card-body">
          <div class="ph-track-head">
            <div>
              <div class="ph-track-company">{{ result.nama_perusahaan || 'Perusahaan tidak tercatat' }}</div>
              <div class="ph-track-sub">
                {{ result.nomor_tiket }} &middot; dikirim {{ fmtDateTime(result.tanggal_pengaduan) }}
              </div>
            </div>
            <span class="ds-badge" :class="statusClass(result.status)">{{ statusLabel(result.status) }}</span>
          </div>

          <div v-if="result.status === 'ditolak'" class="ph-alert ph-alert--red">
            Pengaduan ditolak. Status ini adalah cabang akhir, bukan tahap lanjutan dari
            "Diproses". Silakan hubungi petugas bila memerlukan penjelasan.
          </div>

          <div class="ph-stepper">
            <div
              v-for="(step, index) in steps"
              :key="step.key"
              class="ph-step"
              :class="stepClass(index)"
            >
              <div class="ph-step-line"></div>
              <div class="ph-step-dot">
                <svg
                  v-if="stepState(index) === 'done'"
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span v-else>{{ index + 1 }}</span>
              </div>
              <div class="ph-step-label">{{ stepLabel(step, index) }}</div>
              <div class="ph-step-sub">{{ step.sub }}</div>
            </div>
          </div>

          <div class="ph-detail-grid">
            <div class="ph-detail-item">
              <div class="ph-detail-label">Tanggal pengaduan</div>
              <div class="ph-detail-value">{{ fmtDateTime(result.tanggal_pengaduan) }}</div>
            </div>
            <div class="ph-detail-item">
              <div class="ph-detail-label">Ditindaklanjuti pada</div>
              <div class="ph-detail-value">{{ fmtDateTime(result.ditindaklanjuti_pada) }}</div>
            </div>
            <div class="ph-detail-item ph-detail-item--full">
              <div class="ph-detail-label">Catatan petugas</div>
              <div class="ph-detail-value">
                {{ result.catatan_petugas || 'Belum ada catatan dari petugas.' }}
              </div>
            </div>
          </div>

          <p class="ph-note">
            Halaman ini hanya menampilkan status dan catatan. Data pelapor, kontak, dan
            lampiran tidak dibuka di halaman publik.
          </p>
        </div>
      </div>

      <section class="ph-section">
        <div class="ph-note-panel">
          <h3>Butuh bantuan?</h3>
          <ul>
            <li>
              Nomor tiket dan nomor kontak pekerja harus sama dengan yang dipakai saat
              mengirim; keduanya dipakai bersama untuk menemukan pengaduan.
            </li>
            <li>
              Bila data tidak ditemukan, periksa kembali nomor tiket. Sistem tidak
              membedakan tiket salah dan kontak salah.
            </li>
            <li>
              Pengaduan baru dapat dilacak setelah berhasil dikirim dan menerima nomor
              tiket.
            </li>
          </ul>
        </div>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import {
  trackPengaduan,
  fmtDateTime,
  statusPengaduanLabel,
  statusPengaduanClass
} from './phijsApi'

export default {
  name: 'PengaduanLacakView',
  components: { PortalPublicLayout },
  data() {
    return {
      form: { nomor_tiket: '', no_kontak_pekerja: '' },
      loading: false,
      error: '',
      result: null,
      steps: [
        { key: 'baru', label: 'Baru', sub: 'Diterima sistem' },
        { key: 'diproses', label: 'Diproses', sub: 'Ditangani petugas' },
        { key: 'selesai', label: 'Selesai', sub: 'Kasus selesai' }
      ]
    }
  },
  created() {
    const tiket = this.$route.query.tiket
    if (typeof tiket === 'string') this.form.nomor_tiket = tiket
  },
  methods: {
    fmtDateTime,
    statusLabel: statusPengaduanLabel,
    statusClass: statusPengaduanClass,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    stepIndex(status) {
      if (status === 'baru') return 0
      if (status === 'diproses') return 1
      if (status === 'selesai') return 2
      return 1
    },
    stepState(index) {
      if (!this.result) return 'pending'
      const status = String(this.result.status || '').toLowerCase()
      if (status === 'ditolak') {
        if (index === 0) return 'done'
        if (index === 1) return 'rejected'
        return 'pending'
      }
      const current = this.stepIndex(status)
      if (index < current) return 'done'
      if (index === current) return status === 'selesai' ? 'done' : 'current'
      return 'pending'
    },
    stepClass(index) {
      const state = this.stepState(index)
      return {
        'is-done': state === 'done',
        'is-current': state === 'current',
        'is-rejected': state === 'rejected'
      }
    },
    stepLabel(step, index) {
      if (this.result && String(this.result.status).toLowerCase() === 'ditolak' && index === 1) {
        return 'Ditolak'
      }
      return step.label
    },
    async track() {
      this.error = ''
      this.result = null
      if (!this.form.nomor_tiket || !this.form.no_kontak_pekerja) {
        this.error = 'Nomor tiket dan nomor kontak pekerja wajib diisi.'
        return
      }
      this.loading = true
      try {
        const data = await trackPengaduan(this.form.nomor_tiket, this.form.no_kontak_pekerja)
        this.result = data || null
        if (!this.result) {
          this.error = 'Pengaduan tidak ditemukan. Periksa kembali nomor tiket dan nomor kontak.'
        }
      } catch (err) {
        if (err && err.status === 404) {
          this.error = 'Pengaduan tidak ditemukan. Periksa kembali nomor tiket dan nomor kontak.'
        } else if (err && err.status === 422) {
          this.error = err.message || 'Nomor tiket atau kontak tidak valid.'
        } else {
          this.error = err.message || 'Gagal melacak pengaduan. Coba lagi.'
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
