<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div class="blkad-head">
        <div>
          <h1 class="blkad-title">Master Kejuruan</h1>
          <p class="blkad-sub">
            {{ kejuruanList.length }} kejuruan tetap. Hapus ditolak bila masih dipakai program
            (<code>GET /admin/blk/kejuruan</code>).
          </p>
        </div>
        <div class="blkad-actions">
          <button class="blkad-btn blkad-btn--navy" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Kejuruan
          </button>
        </div>
      </div>

      <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

      <section class="blkad-card blkad-table-card">
        <div class="blkad-card-head">
          <h2 class="blkad-card-title">Daftar Kejuruan</h2>
          <span class="blkad-card-note">Urut peserta terbanyak</span>
        </div>
        <div class="blkad-table-wrap">
          <table class="blkad-table">
            <thead>
              <tr>
                <th>Kejuruan</th>
                <th class="blkad-text-center">Jumlah program</th>
                <th class="blkad-text-center">Jumlah peserta</th>
                <th class="blkad-text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="4">
                  <div class="blkad-loading">
                    <div class="blkad-spinner"></div>
                    Memuat master kejuruan...
                  </div>
                </td>
              </tr>
              <tr v-else-if="!rows.length">
                <td colspan="4" class="blkad-empty">Belum ada kejuruan.</td>
              </tr>
              <tr v-else v-for="row in rows" :key="row.id">
                <td>
                  <div class="blkad-name">{{ row.nama }}</div>
                  <div class="blkad-muted">{{ row.slug || `id ${row.id}` }}</div>
                </td>
                <td class="blkad-text-center">{{ fmtNum(row.programs_count) }}</td>
                <td class="blkad-text-center">{{ fmtNum(row.total_peserta) }}</td>
                <td class="blkad-text-right blkad-nowrap">
                  <button class="blkad-link" @click="openEdit(row)">Edit</button>
                  <span class="blkad-link-sep">·</span>
                  <button class="blkad-link blkad-link--danger" @click="askDelete(row)">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="blkad-alert blkad-alert--warn">
        <strong>Hapus kejuruan yang masih dipakai akan ditolak.</strong><br />
        Pesan server: “Kejuruan masih dipakai <em>N</em> program. Pindahkan programnya lebih dulu.”
        Ubah atau pindahkan program terkait lebih dulu.
      </div>

      <!-- Modal tambah / edit -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal" style="max-width: 480px;">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">{{ modal.mode === 'create' ? 'Tambah Kejuruan' : 'Edit Kejuruan' }}</h2>
              <p class="blkad-modal-sub">Nama kejuruan maksimal 255 karakter.</p>
            </div>
            <button class="blkad-modal-close" @click="closeModal" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div class="blkad-modal-body">
            <div v-if="modal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ modal.error }}</div>
            <div class="blkad-field">
              <label>Nama kejuruan *</label>
              <input
                v-model="modal.nama"
                class="blkad-input"
                type="text"
                maxlength="255"
                placeholder="Contoh: Teknik Las"
                @keyup.enter="save"
              />
              <span class="blkad-field-hint">{{ (modal.nama || '').length }}/255 karakter</span>
            </div>
          </div>
          <div class="blkad-modal-foot">
            <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
            <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="save">
              {{ saving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Konfirmasi hapus -->
      <div v-if="deleteModal.open" class="blkad-modal-backdrop" @click.self="deleteModal.open = false">
        <div class="blkad-modal" style="max-width: 480px;">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">Hapus kejuruan {{ deleteModal.row && deleteModal.row.nama }}?</h2>
              <p class="blkad-modal-sub">
                {{ deleteModal.row && deleteModal.row.programs_count
                  ? `Kejuruan ini dipakai ${deleteModal.row.programs_count} program. Server akan menolak penghapusan.`
                  : 'Tindakan ini tidak bisa dibatalkan.' }}
              </p>
            </div>
          </div>
          <div class="blkad-modal-body">
            <div v-if="deleteModal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ deleteModal.error }}</div>
            <div v-else class="blkad-alert blkad-alert--warn" style="margin-top: 0;">
              Hapus hanya berhasil bila kejuruan tidak dipakai program mana pun.
            </div>
          </div>
          <div class="blkad-modal-foot">
            <button class="blkad-btn blkad-btn--outline" @click="deleteModal.open = false">Batal</button>
            <button class="blkad-btn blkad-btn--danger" :disabled="deleting" @click="confirmDelete">
              {{ deleting ? 'Menghapus...' : 'Hapus' }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getKejuruanList,
  getAllPrograms,
  createKejuruan,
  updateKejuruan,
  deleteKejuruan,
  fmtNum,
  errorMessage
} from '../blkAdminApi'

const emptyModal = () => ({ open: false, mode: 'create', id: null, nama: '', error: '' })

export default {
  name: 'BlkAdminKejuruanView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      saving: false,
      deleting: false,
      errorMessage: '',
      successMessage: '',
      kejuruanList: [],
      programs: [],
      modal: emptyModal(),
      deleteModal: { open: false, row: null, error: '' }
    }
  },
  computed: {
    rows() {
      const totals = {}
      this.programs.forEach((program) => {
        const key = String(program.kejuruan_id)
        if (!key || key === 'undefined') return
        totals[key] = (totals[key] || 0) + (Number(program.jumlah_peserta) || 0)
      })
      return this.kejuruanList
        .map((row) => ({
          ...row,
          total_peserta: totals[String(row.id)] || 0
        }))
        .sort((a, b) => {
          if (b.total_peserta !== a.total_peserta) return b.total_peserta - a.total_peserta
          return String(a.nama).localeCompare(String(b.nama))
        })
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    flash(message) {
      this.successMessage = message
      setTimeout(() => { this.successMessage = '' }, 4000)
    },
    handleError(err) {
      if (err && err.status === 401) {
        localStorage.removeItem('access_token')
        this.$router.replace('/login')
        return
      }
      const message = errorMessage(err)
      if (this.deleteModal.open) this.deleteModal.error = message
      else if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    async load() {
      this.loading = true
      this.errorMessage = ''
      try {
        const [kejuruanList, programs] = await Promise.all([
          getKejuruanList(),
          getAllPrograms().catch(() => [])
        ])
        this.kejuruanList = kejuruanList
        this.programs = programs
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    openCreate() {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'create'
    },
    openEdit(row) {
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.mode = 'edit'
      this.modal.id = row.id
      this.modal.nama = row.nama || ''
    },
    closeModal() {
      this.modal = emptyModal()
    },
    async save() {
      const nama = (this.modal.nama || '').trim()
      if (!nama) {
        this.modal.error = 'Nama kejuruan wajib diisi.'
        return
      }
      if (nama.length > 255) {
        this.modal.error = 'Nama kejuruan maksimal 255 karakter.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        if (this.modal.mode === 'create') {
          await createKejuruan({ nama })
          this.flash(`Kejuruan "${nama}" berhasil ditambahkan.`)
        } else {
          await updateKejuruan(this.modal.id, { nama })
          this.flash(`Kejuruan "${nama}" berhasil diperbarui.`)
        }
        this.closeModal()
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    askDelete(row) {
      this.deleteModal = { open: true, row, error: '' }
    },
    async confirmDelete() {
      const id = this.deleteModal.row && this.deleteModal.row.id
      if (!id) return
      this.deleting = true
      this.deleteModal.error = ''
      try {
        await deleteKejuruan(id)
        this.flash(`Kejuruan "${this.deleteModal.row.nama}" berhasil dihapus.`)
        this.deleteModal = { open: false, row: null, error: '' }
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>
