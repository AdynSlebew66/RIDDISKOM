<template>
  <PortalPublicLayout active="layanan">
    <main class="ds-container ph-body">
      <div class="ph-crumb">
        <button type="button" @click="go('/')">Beranda</button>
        <span>/</span>
        <button type="button" @click="go('/phijs/layanan')">Layanan</button>
        <span>/</span>
        <span>Pengaduan Perselisihan</span>
      </div>

      <div class="ph-head">
        <div>
          <h1 class="ph-head-title">Pengaduan Perselisihan</h1>
          <p class="ph-head-sub">
            Sampaikan perselisihan hubungan industrial. Anda akan menerima nomor tiket
            untuk melacak status.
          </p>
        </div>
        <div class="ph-head-side">
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="go('/pengaduan/lacak')">
            Lacak Pengaduan
          </button>
        </div>
      </div>

      <div v-if="error" class="ph-alert ph-alert--red" role="alert">
        {{ error }}
      </div>
      <div v-if="rateLimited" class="ph-alert ph-alert--amber" role="alert">
        Batas pengiriman tercapai. Coba lagi sekitar satu jam. Isian formulir Anda tidak
        dihapus.
      </div>

      <form class="ph-form-layout" novalidate @submit.prevent="submit">
        <div class="ph-form-card">
          <section class="ph-form-section">
            <h2>Data Pelapor</h2>
            <div class="ph-field-row">
              <label class="ds-field">
                <span class="ds-label">Nama pelapor <span class="ph-required">*</span></span>
                <input
                  v-model.trim="form.nama_pelapor"
                  class="ds-input"
                  type="text"
                  maxlength="150"
                  placeholder="Nama lengkap sesuai identitas"
                  autocomplete="name"
                />
                <span v-if="fieldErrors.nama_pelapor" class="ph-field-error">{{ fieldErrors.nama_pelapor }}</span>
              </label>
              <div class="ds-field">
                <span class="ds-label">Jenis kelamin <span class="ph-required">*</span></span>
                <div class="ph-radio-group">
                  <label class="ph-radio" :class="{ 'is-active': form.jenis_kelamin === 'L' }">
                    <input v-model="form.jenis_kelamin" type="radio" value="L" />
                    Laki-laki
                  </label>
                  <label class="ph-radio" :class="{ 'is-active': form.jenis_kelamin === 'P' }">
                    <input v-model="form.jenis_kelamin" type="radio" value="P" />
                    Perempuan
                  </label>
                </div>
                <span v-if="fieldErrors.jenis_kelamin" class="ph-field-error">{{ fieldErrors.jenis_kelamin }}</span>
              </div>
            </div>

            <label class="ds-field ds-mt-16">
              <span class="ds-label">No. kontak pekerja <span class="ph-required">*</span></span>
              <input
                v-model.trim="form.no_kontak_pekerja"
                class="ds-input"
                type="tel"
                inputmode="tel"
                maxlength="20"
                placeholder="08xx xxxx xxxx"
                autocomplete="tel"
              />
              <span class="ph-field-hint">
                Nomor ini dipakai untuk melacak status bersama nomor tiket.
              </span>
              <span v-if="fieldErrors.no_kontak_pekerja" class="ph-field-error">{{ fieldErrors.no_kontak_pekerja }}</span>
            </label>
          </section>

          <section class="ph-form-section">
            <h2>Data Perusahaan</h2>
            <div class="ph-field-row">
              <label class="ds-field">
                <span class="ds-label">Nama perusahaan <span class="ph-required">*</span></span>
                <input
                  v-model.trim="form.nama_perusahaan"
                  class="ds-input"
                  type="text"
                  maxlength="200"
                  placeholder="Nama perusahaan tempat bekerja"
                  autocomplete="organization"
                />
                <span v-if="fieldErrors.nama_perusahaan" class="ph-field-error">{{ fieldErrors.nama_perusahaan }}</span>
              </label>
              <label class="ds-field">
                <span class="ds-label">No. kontak perusahaan <span class="ph-required">*</span></span>
                <input
                  v-model.trim="form.no_kontak_perusahaan"
                  class="ds-input"
                  type="tel"
                  inputmode="tel"
                  maxlength="20"
                  placeholder="08xx xxxx xxxx"
                />
                <span v-if="fieldErrors.no_kontak_perusahaan" class="ph-field-error">{{ fieldErrors.no_kontak_perusahaan }}</span>
              </label>
            </div>

            <label class="ds-field ds-mt-16">
              <span class="ds-label">Alamat perusahaan <span class="ph-required">*</span></span>
              <input
                v-model.trim="form.alamat_perusahaan"
                class="ds-input"
                type="text"
                maxlength="255"
                placeholder="Alamat lengkap perusahaan"
              />
              <span v-if="fieldErrors.alamat_perusahaan" class="ph-field-error">{{ fieldErrors.alamat_perusahaan }}</span>
            </label>
          </section>

          <section class="ph-form-section">
            <h2>Detail Perselisihan</h2>
            <label class="ds-field">
              <span class="ds-label">Permasalahan <span class="ph-required">*</span></span>
              <textarea
                v-model="form.permasalahan"
                class="ds-textarea"
                rows="8"
                maxlength="5000"
                placeholder="Jelaskan kronologi perselisihan, tuntutan, dan upaya yang sudah dilakukan..."
              ></textarea>
              <span class="ph-counter">{{ form.permasalahan.length }} / 5.000 karakter</span>
              <span v-if="fieldErrors.permasalahan" class="ph-field-error">{{ fieldErrors.permasalahan }}</span>
            </label>

            <div class="ds-field ds-mt-16">
              <span class="ds-label">Lampiran (opsional)</span>
              <label class="ph-file">
                <input
                  ref="fileInput"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                  @change="onFileChange"
                />
                <div class="ph-file-title">Tarik berkas atau pilih file</div>
                <div class="ph-file-sub">JPG, PNG, PDF, DOC, DOCX &middot; maksimal 5 MB</div>
                <div v-if="file" class="ph-file-name">{{ file.name }} &middot; {{ fileSizeLabel }}</div>
              </label>
              <button v-if="file" class="ds-link ds-mt-8" type="button" @click="clearFile">
                Hapus lampiran
              </button>
              <span v-if="fieldErrors.lampiran" class="ph-field-error">{{ fieldErrors.lampiran }}</span>
            </div>

            <!-- Honeypot anti-spam: tidak boleh tampil, hanya diisi bot. -->
            <div class="ph-honeypot" aria-hidden="true">
              <label>
                Situs web
                <input v-model="form.situs_web" type="text" tabindex="-1" autocomplete="off" />
              </label>
            </div>
          </section>

          <div class="ph-form-foot">
            <p class="ph-form-foot-note">
              Maksimal 5 pengaduan per jam per alamat IP. Dengan mengirim, Anda menyatakan
              data yang diisi benar.
            </p>
            <button class="ds-btn ds-btn--primary" type="submit" :disabled="submitting">
              <span v-if="submitting" class="ds-spin"></span>
              {{ submitting ? 'Mengirim...' : 'Kirim Pengaduan' }}
            </button>
          </div>
        </div>

        <aside class="ph-form-aside">
          <div class="ph-aside-card">
            <h3>Alur Pengaduan</h3>
            <ul class="ph-aside-list">
              <li>
                <span class="ph-aside-num">1</span>
                <span>Kirim form &rarr; dapat nomor tiket.</span>
              </li>
              <li>
                <span class="ph-aside-num">2</span>
                <span>Petugas menindaklanjuti status.</span>
              </li>
              <li>
                <span class="ph-aside-num">3</span>
                <span>Pantau lewat halaman Lacak.</span>
              </li>
            </ul>
          </div>

          <div class="ph-aside-card">
            <h3>Sudah pernah mengirim?</h3>
            <p>
              Lacak status dengan nomor tiket dan nomor kontak pekerja.
            </p>
            <button class="ds-btn ds-btn--outline ds-btn--sm ds-mt-12" type="button" @click="go('/pengaduan/lacak')">
              Lacak Pengaduan &rarr;
            </button>
          </div>

          <div class="ph-aside-card">
            <h3>Data Anda dilindungi</h3>
            <p>
              Nama, kontak, dan lampiran hanya dibuka petugas ber-token. Tidak ada data
              pelapor di halaman publik.
            </p>
          </div>
        </aside>
      </form>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import { submitPengaduan } from './phijsApi'

const EMPTY_FORM = {
  nama_pelapor: '',
  jenis_kelamin: '',
  no_kontak_pekerja: '',
  nama_perusahaan: '',
  alamat_perusahaan: '',
  no_kontak_perusahaan: '',
  permasalahan: '',
  situs_web: ''
}

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']

export default {
  name: 'PengaduanFormView',
  components: { PortalPublicLayout },
  data() {
    return {
      form: { ...EMPTY_FORM },
      file: null,
      submitting: false,
      error: '',
      rateLimited: false,
      fieldErrors: {}
    }
  },
  computed: {
    fileSizeLabel() {
      if (!this.file) return ''
      const kb = this.file.size / 1024
      if (kb < 1024) return `${Math.round(kb)} KB`
      return `${(kb / 1024).toFixed(1)} MB`
    }
  },
  created() {
    const awal = this.$route.query.awal
    if (typeof awal === 'string' && awal.trim()) {
      this.form.permasalahan = awal.slice(0, 5000)
    }
  },
  methods: {
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    onFileChange(event) {
      const selected = event.target.files && event.target.files[0]
      this.fieldErrors = { ...this.fieldErrors, lampiran: '' }
      if (!selected) {
        this.file = null
        return
      }
      const ext = selected.name.split('.').pop().toLowerCase()
      if (!ALLOWED_EXT.includes(ext)) {
        this.fieldErrors = { ...this.fieldErrors, lampiran: 'Format berkas harus JPG, PNG, PDF, DOC, atau DOCX.' }
        this.file = null
        event.target.value = ''
        return
      }
      if (selected.size > MAX_FILE_BYTES) {
        this.fieldErrors = { ...this.fieldErrors, lampiran: 'Ukuran berkas melebihi 5 MB.' }
        this.file = null
        event.target.value = ''
        return
      }
      this.file = selected
    },
    clearFile() {
      this.file = null
      if (this.$refs.fileInput) this.$refs.fileInput.value = ''
    },
    validate() {
      const errors = {}
      const f = this.form
      if (!f.nama_pelapor) errors.nama_pelapor = 'Nama pelapor wajib diisi.'
      if (!f.jenis_kelamin) errors.jenis_kelamin = 'Pilih jenis kelamin.'
      if (!f.no_kontak_pekerja) {
        errors.no_kontak_pekerja = 'Nomor kontak pekerja wajib diisi.'
      } else if (f.no_kontak_pekerja.replace(/\D/g, '').length < 8) {
        errors.no_kontak_pekerja = 'Nomor kontak pekerja minimal 8 digit.'
      }
      if (!f.nama_perusahaan) errors.nama_perusahaan = 'Nama perusahaan wajib diisi.'
      if (!f.alamat_perusahaan) errors.alamat_perusahaan = 'Alamat perusahaan wajib diisi.'
      if (!f.no_kontak_perusahaan) {
        errors.no_kontak_perusahaan = 'Nomor kontak perusahaan wajib diisi.'
      } else if (f.no_kontak_perusahaan.replace(/\D/g, '').length < 8) {
        errors.no_kontak_perusahaan = 'Nomor kontak perusahaan minimal 8 digit.'
      }
      if (!f.permasalahan.trim()) {
        errors.permasalahan = 'Uraian permasalahan wajib diisi.'
      } else if (f.permasalahan.length > 5000) {
        errors.permasalahan = 'Uraian permasalahan maksimal 5.000 karakter.'
      }
      this.fieldErrors = errors
      return Object.keys(errors).length === 0
    },
    async submit() {
      this.error = ''
      this.rateLimited = false
      if (!this.validate()) {
        this.error = 'Periksa kembali isian yang ditandai.'
        return
      }
      this.submitting = true
      try {
        const fd = new FormData()
        Object.entries(this.form).forEach(([key, value]) => fd.append(key, value ?? ''))
        if (this.file) fd.append('lampiran', this.file)
        const result = await submitPengaduan(fd)
        try {
          sessionStorage.setItem(
            'phijs_pengaduan_result',
            JSON.stringify({
              nomor_tiket: result?.nomor_tiket || '',
              status: result?.status || 'baru',
              tanggal_pengaduan: result?.tanggal_pengaduan || '',
              nama_perusahaan: this.form.nama_perusahaan
            })
          )
        } catch (e) {
          // abaikan: halaman sukses tetap dapat menampilkan pesan tanpa simpanan
        }
        this.$router.push('/pengaduan/sukses')
      } catch (err) {
        if (err && err.status === 429) {
          this.rateLimited = true
          this.error = ''
        } else if (err && err.status === 422 && err.payload?.errors) {
          const mapped = {}
          Object.entries(err.payload.errors).forEach(([key, messages]) => {
            mapped[key] = Array.isArray(messages) ? messages[0] : String(messages)
          })
          this.fieldErrors = mapped
          this.error = err.message || 'Periksa kembali isian formulir.'
        } else {
          this.error = err.message || 'Gagal mengirim pengaduan. Coba lagi.'
        }
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>
