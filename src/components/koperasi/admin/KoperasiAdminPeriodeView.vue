<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Periode Koperasi</h1>
          <p class="kpa-sub">
            <template v-if="publishedRows.length">
              {{ publishedRows.length }} periode terbit.
              Jangan menjumlahkan
              <template v-for="(row, index) in publishedRows" :key="row.id">
                <template v-if="index > 0"> + </template>{{ fmtNum(row.total_koperasi) }}
              </template>.
            </template>
            <template v-else>Belum ada periode terbit. Publikasikan satu periode agar tampil di situs publik.</template>
          </p>
        </div>
        <div class="kpa-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Periode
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
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <section class="ds-card kpa-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Periode</h2>
            <p class="ds-section-sub">duplikat tahun + bulan ditolak server</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ rows.length }} periode</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat periode...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table">
            <thead>
              <tr>
                <th>Periode</th>
                <th>Tanggal data</th>
                <th class="kpa-num">Koperasi</th>
                <th class="kpa-num">Aktif</th>
                <th>Status</th>
                <th>Publikasi</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pageRows" :key="row.id">
                <td>
                  <div class="kpa-name">{{ row.label }}</div>
                  <div class="kpa-name-sub">{{ row.kode }} &middot; {{ statusDataLabel(row.status_data) }}</div>
                </td>
                <td class="kpa-muted">{{ fmtDate(row.tanggal_data) }}</td>
                <td class="kpa-num">{{ fmtNum(row.total_koperasi) }}</td>
                <td class="kpa-num">{{ fmtNum(row.total_aktif) }}</td>
                <td>
                  <span class="ds-badge" :class="isLatest(row) ? 'ds-badge--green' : 'ds-badge--gray'">
                    {{ isLatest(row) ? 'Aktif' : 'Arsip' }}
                  </span>
                </td>
                <td>
                  <div class="kpa-pub-cell">
                    <label class="ds-toggle">
                      <input
                        type="checkbox"
                        :checked="!!row.is_publik"
                        :disabled="busyId === row.id"
                        @change="togglePublik(row, $event)"
                      />
                      <span>{{ row.is_publik ? 'Terbit' : 'Draf' }}</span>
                    </label>
                  </div>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info periode" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Edit periode" @click="openEdit(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus periode" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="7" class="kpa-empty">Belum ada periode data koperasi.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="kpa-table-foot">
          <span>
            <template v-if="rows.length">
              Menampilkan {{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, rows.length) }} dari {{ rows.length }} periode
            </template>
            <template v-else>0 periode</template>
          </span>
          <div class="kpa-foot-right">
            <div class="ds-page-btns">
              <button class="ds-page-btn" type="button" :disabled="page <= 1" @click="page -= 1">‹</button>
              <button
                v-for="p in pageNumbers"
                :key="p"
                class="ds-page-btn"
                :class="{ 'is-active': p === page }"
                type="button"
                @click="page = p"
              >
                {{ p }}
              </button>
              <button class="ds-page-btn" type="button" :disabled="page >= pageCount" @click="page += 1">›</button>
            </div>
          </div>
        </div>
      </section>

      <div class="ds-callout ds-callout--amber ds-mt-16">
        <span>
          Hapus periode hanya berhasil bila periode sudah tidak memiliki baris koperasi; server menolak
          dengan pesan “masih memiliki … baris”. Hapus data koperasi lebih dulu, atau pindahkan ke periode lain.
          Perbandingan antar-periode butuh definisi yang disepakati.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit periode ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Periode' : 'Edit Periode' }}</h3>
            <p class="ds-modal-sub">
              Tahun + bulan unik. Tanggal data dihitung server dari akhir bulan.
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

          <div class="kpa-form-grid kpa-form-grid--2">
            <label class="ds-field">
              <span class="ds-label">Tahun *</span>
              <input v-model="form.tahun" class="ds-input" type="number" min="2000" max="2100" step="1" placeholder="2026" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Bulan *</span>
              <select v-model="form.bulan" class="ds-select">
                <option v-for="(name, index) in MONTHS" :key="index" :value="String(index + 1)">
                  {{ index + 1 }} — {{ name }}
                </option>
              </select>
            </label>
            <label class="ds-field">
              <span class="ds-label">Status kelengkapan</span>
              <select v-model="form.status_data" class="ds-select">
                <option value="lengkap">Lengkap</option>
                <option value="parsial">Parsial</option>
                <option value="kosong">Kosong</option>
              </select>
            </label>
            <label class="ds-field">
              <span class="ds-label">Pratinjau label</span>
              <input class="ds-input" type="text" :value="formLabel" readonly />
            </label>
            <label class="ds-field kpa-field-wide">
              <span class="ds-label">Catatan</span>
              <textarea v-model="form.catatan" class="ds-textarea" placeholder="Catatan internal admin tentang periode ini"></textarea>
            </label>
          </div>

          <p class="kpa-hint">
            Status kelengkapan hanya penanda admin; angka total dihitung ulang server dari data koperasi.
            Publikasi diatur lewat toggle pada tabel.
          </p>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeForm">Batal</button>
          <button class="ds-btn ds-btn--green" type="button" :disabled="saving" @click="saveForm">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Panel info periode ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="kpa-info-title">{{ info?.label || 'Detail periode' }}</h3>
            <p class="kpa-info-sub">
              Periode Koperasi &middot; {{ info?.kode || '—' }} &middot;
              {{ info?.is_publik ? 'Terbit' : 'Draf' }}
            </p>
            <div class="kpa-info-badges">
              <span class="ds-badge ds-badge--outline">ID {{ info?.id }}</span>
              <span class="ds-badge" :class="info && isLatest(info) ? 'ds-badge--green' : 'ds-badge--gray'">
                {{ info && isLatest(info) ? 'Aktif' : 'Arsip' }}
              </span>
              <span class="ds-badge ds-badge--navy">{{ statusDataLabel(info?.status_data) }}</span>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Periode</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Label</div>
                <div class="ds-detail-value">{{ info?.label || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kode</div>
                <div class="ds-detail-value">{{ info?.kode || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun / bulan</div>
                <div class="ds-detail-value">{{ info?.tahun || '—' }} / {{ info?.bulan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal data</div>
                <div class="ds-detail-value">{{ info?.tanggal_data ? fmtDate(info.tanggal_data) : '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Statistik</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Koperasi</div>
                <div class="ds-detail-value">{{ fmtNum(info?.total_koperasi) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Aktif</div>
                <div class="ds-detail-value">{{ fmtNum(info?.total_aktif) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tidak aktif</div>
                <div class="ds-detail-value">{{ fmtNum(info?.total_tidak_aktif) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Koperasi baru</div>
                <div class="ds-detail-value">{{ fmtNum(info?.total_baru) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jumlah baris</div>
                <div class="ds-detail-value">{{ fmtNum(info?.jumlah_baris) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ info?.diperbarui ? fmtDateTime(info.diperbarui) : '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Informasi tambahan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status data</div>
                <div class="ds-detail-value">{{ statusDataLabel(info?.status_data) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Publikasi</div>
                <div class="ds-detail-value">{{ info?.is_publik ? 'Terbit' : 'Draf (tidak tampil di publik)' }}</div>
              </div>
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Catatan</div>
                <div class="ds-detail-value">{{ info?.catatan || '—' }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(info)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(info)">Edit data</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus periode ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 480px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus periode?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            Periode <strong>{{ deleteTarget?.label || '—' }}</strong>
            ({{ deleteTarget?.kode || '—' }}) memiliki
            <strong>{{ fmtNum(deleteRowCount) }} baris koperasi</strong>.
          </p>
          <div v-if="deleteRowCount > 0" class="ds-callout ds-callout--amber ds-mt-12">
            <span>
              Server akan menolak penghapusan selama periode masih memiliki data. Hapus koperasi pada
              periode ini lebih dulu, lalu ulangi.
            </span>
          </div>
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
  getPeriodeAdmin,
  createPeriode,
  updatePeriode,
  deletePeriode,
  setPeriodePublikasi,
  fmtNum,
  fmtDate,
  isBlank
} from '../koperasiApi'

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

function emptyForm() {
  const now = new Date()
  return {
    tahun: String(now.getFullYear()),
    bulan: String(now.getMonth() + 1),
    status_data: 'kosong',
    catatan: ''
  }
}

export default {
  name: 'KoperasiAdminPeriodeView',
  components: { AdminLayout },
  data() {
    return {
      MONTHS,
      loading: true,
      error: '',
      notice: '',
      rows: [],
      busyId: null,
      page: 1,
      perPage: 10,

      formOpen: false,
      formMode: 'create',
      formError: '',
      saving: false,
      form: emptyForm(),
      editId: null,

      infoOpen: false,
      info: null,

      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    sortedRows() {
      return [...this.rows].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
    },
    latestKode() {
      return this.sortedRows[0]?.kode || ''
    },
    publishedRows() {
      return this.sortedRows.filter((row) => row.is_publik)
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.rows.length / this.perPage))
    },
    pageRows() {
      const start = (this.page - 1) * this.perPage
      return this.sortedRows.slice(start, start + this.perPage)
    },
    pageNumbers() {
      const total = this.pageCount
      const start = Math.max(1, Math.min(this.page - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    },
    formLabel() {
      const monthIndex = Number(this.form.bulan) - 1
      const month = MONTHS[monthIndex]
      return month && this.form.tahun ? `${month} ${this.form.tahun}` : '—'
    },
    deleteRowCount() {
      const target = this.deleteTarget || {}
      if (!isBlank(target.jumlah_baris)) return Number(target.jumlah_baris) || 0
      return Number(target.total_koperasi) || 0
    }
  },
  watch: {
    rows() {
      if (this.page > this.pageCount) this.page = this.pageCount
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtDate,
    statusDataLabel(value) {
      if (value === 'lengkap') return 'Lengkap'
      if (value === 'parsial') return 'Parsial'
      if (value === 'kosong') return 'Kosong'
      return value || '—'
    },
    fmtDateTime(value) {
      if (isBlank(value)) return '—'
      const text = String(value)
      const date = fmtDate(text)
      const time = text.slice(11, 16)
      return time ? `${date} ${time}` : date
    },
    isLatest(row) {
      return !!row && row.kode === this.latestKode
    },
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 6000)
    },
    async load() {
      this.loading = true
      this.error = ''
      try {
        this.rows = await getPeriodeAdmin()
      } catch (err) {
        this.error = err.message || 'Gagal memuat daftar periode.'
        this.rows = []
      } finally {
        this.loading = false
      }
    },
    async togglePublik(row, event) {
      const target = !!event.target.checked
      this.busyId = row.id
      this.error = ''
      try {
        const result = await setPeriodePublikasi(row.id, target)
        const updated = result && typeof result === 'object' && 'is_publik' in result
          ? !!result.is_publik
          : target
        row.is_publik = updated
        event.target.checked = updated
        this.setNotice(
          updated
            ? `Periode ${row.label} diterbitkan. Angka periode ini kini tampil di situs publik.`
            : `Periode ${row.label} ditarik dari publikasi.`
        )
      } catch (err) {
        event.target.checked = !target
        this.error = err.message || 'Gagal mengubah status publikasi periode.'
      } finally {
        this.busyId = null
      }
    },

    /* ---------------- Form ---------------- */
    openCreate() {
      this.formMode = 'create'
      this.editId = null
      this.formError = ''
      const latest = this.sortedRows[0]
      this.form = {
        ...emptyForm(),
        tahun: String(latest?.tahun || new Date().getFullYear()),
        bulan: String(latest?.bulan || new Date().getMonth() + 1),
        status_data: 'kosong',
        catatan: ''
      }
      this.formOpen = true
    },
    openEdit(row) {
      if (!row) return
      this.formMode = 'edit'
      this.editId = row.id
      this.formError = ''
      this.form = {
        tahun: String(row.tahun || ''),
        bulan: String(row.bulan || ''),
        status_data: row.status_data || 'kosong',
        catatan: row.catatan || ''
      }
      this.infoOpen = false
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
    },
    async saveForm() {
      this.formError = ''
      const tahun = Number(this.form.tahun)
      const bulan = Number(this.form.bulan)
      if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) {
        this.formError = 'Tahun harus berupa angka antara 2000 dan 2100.'
        return
      }
      if (!Number.isInteger(bulan) || bulan < 1 || bulan > 12) {
        this.formError = 'Bulan harus dipilih.'
        return
      }
      this.saving = true
      try {
        const payload = {
          tahun,
          bulan,
          status_data: this.form.status_data || 'kosong',
          catatan: String(this.form.catatan || '').trim() || null
        }
        if (this.formMode === 'create') {
          const created = await createPeriode(payload)
          this.setNotice(`Periode ${created?.label || this.formLabel} ditambahkan.`)
        } else {
          const updated = await updatePeriode(this.editId, payload)
          this.setNotice(`Periode ${updated?.label || this.formLabel} diperbarui.`)
        }
        this.formOpen = false
        await this.load()
      } catch (err) {
        this.formError = err.message || 'Gagal menyimpan periode.'
      } finally {
        this.saving = false
      }
    },

    /* ---------------- Info ---------------- */
    openInfo(row) {
      if (!row) return
      this.info = row
      this.infoOpen = true
    },
    closeInfo() {
      this.infoOpen = false
      this.info = null
    },

    /* ---------------- Hapus ---------------- */
    openDelete(row) {
      if (!row) return
      this.deleteTarget = row
      this.deleteError = ''
      this.deleteOpen = true
      this.infoOpen = false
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
        const label = this.deleteTarget.label
        await deletePeriode(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.load()
        this.setNotice(`Periode ${label} dihapus.`)
      } catch (err) {
        this.deleteError = err.message || 'Gagal menghapus periode.'
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>

<style scoped>
@import './koperasiAdmin.css';
</style>
