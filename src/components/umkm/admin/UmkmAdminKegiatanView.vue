<template>
  <AdminLayout group="umkm" title="Admin Usaha Mikro">
    <main class="uma-page">
      <div class="uma-head">
        <div>
          <h1 class="uma-title">Galeri Kegiatan</h1>
          <p class="uma-sub">
            Dokumentasi foto kegiatan. Foto memakai tautan Google Drive, bukan unggahan berkas.
          </p>
        </div>
        <div class="uma-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Kegiatan
          </button>
        </div>
      </div>

      <div v-if="notice" class="ds-callout ds-callout--green ds-mb-16">
        <span>{{ notice }}</span>
        <button class="ds-modal-close ds-right" type="button" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadList">Coba lagi</button>
      </div>

      <section class="ds-card uma-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Kegiatan</h2>
            <p class="ds-section-sub">{{ fmtNum(meta.total) }} kegiatan terpublikasi</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(rows.length) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat galeri kegiatan...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table uma-kegiatan-table">
            <thead>
              <tr>
                <th>Judul kegiatan</th>
                <th>Tanggal</th>
                <th class="uma-num">Foto</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="uma-kegiatan-cell">
                    <span class="uma-kegiatan-thumb">
                      <img
                        v-if="cover(row)"
                        :src="cover(row)"
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error="markBroken(row)"
                      />
                      <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </span>
                    <div>
                      <div class="uma-name">{{ row.judul_kegiatan || 'Kegiatan tanpa judul' }}</div>
                      <div class="uma-name-sub">{{ fotoSummary(row) }}</div>
                    </div>
                  </div>
                </td>
                <td class="uma-muted">{{ fmtDateRange(row.tanggal_mulai, row.tanggal_selesai) }}</td>
                <td class="uma-num">{{ fmtNum(fotoCount(row)) }}</td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Edit" @click="openEdit(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="4" class="uma-empty">Belum ada kegiatan galeri.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="uma-table-foot">
          <span>Menyimpan perubahan akan mengganti seluruh daftar foto kegiatan.</span>
          <div class="uma-foot-right">
            <span class="ds-badge ds-badge--outline">{{ fmtNum(meta.total) }} kegiatan</span>
          </div>
        </div>
      </section>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal" style="max-width: 640px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Kegiatan' : 'Edit Kegiatan' }}</h3>
            <p class="ds-modal-sub">
              Minimal satu tautan foto Google Drive. Tidak ada unggahan berkas.
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeForm">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="formError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ formError }}</span>
          </div>

          <div class="uma-form-grid uma-form-grid--2">
            <label class="ds-field uma-field-wide">
              <span class="ds-label">Judul kegiatan *</span>
              <input v-model="form.judul_kegiatan" class="ds-input" type="text" placeholder="mis. Pelatihan Digital Marketing UMKM" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Tanggal mulai *</span>
              <input v-model="form.tanggal_mulai" class="ds-input" type="date" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Tanggal selesai</span>
              <input v-model="form.tanggal_selesai" class="ds-input" type="date" />
              <span class="uma-hint">Kosongkan bila kegiatan satu hari.</span>
            </label>
          </div>

          <div class="uma-form-section ds-mt-16">
            <h4>Foto kegiatan</h4>
            <div v-for="(url, index) in form.foto_urls" :key="index" class="uma-photo-row">
              <span class="uma-photo-index">{{ index + 1 }}</span>
              <input v-model="form.foto_urls[index]" class="ds-input" type="url" placeholder="https://drive.google.com/file/d/..." />
              <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus baris" @click="removePhoto(index)">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <button class="uma-inline-add" type="button" @click="addPhoto">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Tambah baris foto
            </button>

            <div v-if="formPreview.length" class="uma-photo-list uma-photo-list--preview">
              <img
                v-for="(item, i) in formPreview"
                :key="i"
                class="uma-photo-thumb"
                :src="item.src"
                :alt="`Pratinjau foto ${i + 1}`"
                referrerpolicy="no-referrer"
                @error="onPreviewError(item)"
              />
            </div>
            <p class="uma-hint">
              Thumbnail publik memakai URL langsung turunan Drive. Pastikan berkas dapat
              diakses publik ("Siapa saja yang memiliki link").
            </p>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeForm">Batal</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="saving" @click="submitForm">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Panel info ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal" style="max-width: 640px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="uma-info-title">{{ info.judul_kegiatan || 'Kegiatan' }}</h3>
            <p class="uma-info-sub">{{ fmtDateRange(info.tanggal_mulai, info.tanggal_selesai) }}</p>
            <div class="uma-info-badges">
              <span class="ds-badge ds-badge--outline">{{ fmtNum(fotoCount(info)) }} foto</span>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Detail kegiatan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal mulai</div>
                <div class="ds-detail-value">{{ fmtDate(info.tanggal_mulai) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal selesai</div>
                <div class="ds-detail-value">{{ fmtDate(info.tanggal_selesai) }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Foto</h4>
            <div v-if="infoPhotos.length" class="uma-photo-list">
              <img
                v-for="item in infoPhotos"
                :key="item.i"
                class="uma-photo-thumb"
                :src="item.src"
                :alt="`Foto ${item.i + 1}`"
                referrerpolicy="no-referrer"
                @error="onInfoPhotoError(item)"
              />
            </div>
            <p v-else class="uma-photo-empty">Belum ada foto yang dapat ditampilkan.</p>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(info)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(info)">Edit kegiatan</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus kegiatan?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.judul_kegiatan || 'Kegiatan ini' }}</strong> beserta seluruh
            fotonya akan dihapus dari galeri publik.
          </p>
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mt-12">
            <span>{{ deleteError }}</span>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeDelete">Batal</button>
          <button class="ds-btn ds-btn--primary" type="button" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getKegiatanAdmin,
  createKegiatan,
  updateKegiatan,
  deleteKegiatan,
  fotoCandidates,
  galeriFotoCandidates,
  fotoUrlList,
  fmtNum,
  fmtDate,
  fmtDateRange
} from '../umkmApi'

const EMPTY_FORM = () => ({
  judul_kegiatan: '',
  tanggal_mulai: '',
  tanggal_selesai: '',
  foto_urls: ['']
})

export default {
  name: 'UmkmAdminKegiatanView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      meta: { total: 0 },
      formOpen: false,
      formMode: 'create',
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      editingId: null,
      infoOpen: false,
      info: {},
      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false,
      // Kegagalan muat gambar: peta id/index -> kandidat URL berikutnya.
      thumbTry: {},
      previewTry: {},
      infoTry: {}
    }
  },
  computed: {
    // Pratinjau langsung untuk tiap tautan foto di form.
    formPreview() {
      const out = []
      ;(this.form.foto_urls || []).forEach((raw, index) => {
        const srcs = fotoCandidates({ foto_url: String(raw || '').trim() })
        if (!srcs.length) return
        const tryIndex = this.previewTry[index] || 0
        if (srcs[tryIndex]) {
          out.push({ index, tryIndex, src: srcs[tryIndex] })
        }
      })
      return out
    },
    infoPhotos() {
      return galeriFotoCandidates(this.info)
        .map((srcs, i) => {
          const tryIndex = this.infoTry[i] || 0
          return { i, tryIndex, src: srcs[tryIndex] }
        })
        .filter((item) => item.src)
    }
  },
  async created() {
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateRange,
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 6000)
    },
    fotoCount(row) {
      const list = Array.isArray(row && row.galeris) ? row.galeris : []
      return list.length
    },
    candidates(row) {
      return galeriFotoCandidates(row)
    },
    // Sampul baris tabel: kandidat pertama, pindah ke cadangan bila gagal.
    cover(row) {
      const group = this.candidates(row)[0] || []
      return group[this.thumbTry[row.id] || 0] || ''
    },
    markBroken(row) {
      const group = this.candidates(row)[0] || []
      const next = (this.thumbTry[row.id] || 0) + 1
      this.thumbTry = { ...this.thumbTry, [row.id]: Math.min(next, group.length) }
    },
    onPreviewError(item) {
      this.previewTry = { ...this.previewTry, [item.index]: item.tryIndex + 1 }
    },
    onInfoPhotoError(item) {
      this.infoTry = { ...this.infoTry, [item.i]: item.tryIndex + 1 }
    },
    fotoSummary(row) {
      const count = this.fotoCount(row)
      if (!count) return 'Belum ada foto'
      return `${count} foto · ${fotoUrlList(row)[0] ? 'tautan Drive' : 'tautan tidak terbaca'}`
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getKegiatanAdmin({ per_page: 100 })
        this.rows = page.data
        this.meta = { total: page.total }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat galeri kegiatan.'
        this.rows = []
      } finally {
        this.loading = false
      }
    },
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.previewTry = {}
      this.formOpen = true
    },
    openEdit(row) {
      this.infoOpen = false
      this.formMode = 'edit'
      this.editingId = row.id
      const urls = fotoUrlList(row)
      this.form = {
        judul_kegiatan: row.judul_kegiatan || '',
        tanggal_mulai: String(row.tanggal_mulai || '').slice(0, 10),
        tanggal_selesai: String(row.tanggal_selesai || '').slice(0, 10),
        foto_urls: urls.length ? urls : ['']
      }
      this.formError = ''
      this.previewTry = {}
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    addPhoto() {
      this.form.foto_urls.push('')
    },
    removePhoto(index) {
      if (this.form.foto_urls.length <= 1) {
        this.form.foto_urls = ['']
        return
      }
      this.form.foto_urls.splice(index, 1)
    },
    validateForm() {
      if (!this.form.judul_kegiatan.trim()) return 'Judul kegiatan wajib diisi.'
      if (!this.form.tanggal_mulai) return 'Tanggal mulai wajib diisi.'
      if (
        this.form.tanggal_selesai &&
        this.form.tanggal_selesai < this.form.tanggal_mulai
      ) {
        return 'Tanggal selesai tidak boleh sebelum tanggal mulai.'
      }
      const urls = this.form.foto_urls.map((u) => String(u).trim()).filter(Boolean)
      if (!urls.length) return 'Minimal satu tautan foto Google Drive wajib diisi.'
      return ''
    },
    async submitForm() {
      const message = this.validateForm()
      if (message) {
        this.formError = message
        return
      }
      this.saving = true
      this.formError = ''
      const payload = {
        judul_kegiatan: this.form.judul_kegiatan.trim(),
        tanggal_mulai: this.form.tanggal_mulai,
        tanggal_selesai: this.form.tanggal_selesai || this.form.tanggal_mulai,
        foto_urls: this.form.foto_urls.map((u) => String(u).trim()).filter(Boolean)
      }
      try {
        if (this.formMode === 'create') {
          await createKegiatan(payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Kegiatan berhasil ditambahkan.')
        } else {
          await updateKegiatan(this.editingId, payload)
          this.formOpen = false
          await this.loadList()
          this.setNotice('Kegiatan berhasil diperbarui. Daftar foto diganti seluruhnya.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan kegiatan.'
        }
      } finally {
        this.saving = false
      }
    },
    openInfo(row) {
      this.info = row || {}
      this.infoTry = {}
      this.infoOpen = true
    },
    closeInfo() {
      this.infoOpen = false
    },
    openDelete(row) {
      this.infoOpen = false
      this.deleteTarget = row
      this.deleteError = ''
      this.deleteOpen = true
    },
    closeDelete() {
      if (this.deleting) return
      this.deleteOpen = false
      this.deleteTarget = null
      this.deleteError = ''
    },
    async confirmDelete() {
      if (!this.deleteTarget) return
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteKegiatan(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        this.setNotice('Kegiatan berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus kegiatan.'
        }
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
