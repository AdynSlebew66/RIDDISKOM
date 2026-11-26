<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Kelompok Usaha</h1>
          <p class="kpa-sub">
            {{ rows.length }} kelompok. Hapus ditolak bila masih dipakai koperasi.
            <template v-if="periodeLabel">
              Angka koperasi dihitung pada periode {{ periodeLabel }}.
            </template>
          </p>
        </div>
        <div class="kpa-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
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
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadAll">Coba lagi</button>
      </div>

      <div class="ds-card kpa-filter-card">
        <div class="kpa-filter-row">
          <select v-model="periodeKode" class="ds-select" :disabled="loading || !periodeList.length" @change="loadPublik">
            <option v-for="p in periodeList" :key="p.kode" :value="p.kode">{{ p.label }}</option>
          </select>
          <span class="ds-badge ds-badge--outline">hanya periode terbit</span>
          <span v-if="publikTotal.koperasi !== null" class="ds-badge ds-badge--navy">
            {{ fmtNum(publikTotal.koperasi) }} koperasi &middot; {{ fmtNum(publikTotal.aktif) }} aktif
          </span>
        </div>
        <p class="kpa-filter-note">
          Angka per kelompok hanya tersedia untuk periode yang sudah terbit. Kolom “semua periode”
          pada panel info memakai hitungan admin dan tidak dijumlahkan dengan angka periode.
        </p>
      </div>

      <section class="ds-card kpa-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Kelompok</h2>
            <p class="ds-section-sub">nama duplikat ditolak (slug sama)</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ rows.length }} kelompok</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat kelompok usaha...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table kpa-kelompok-table">
            <thead>
              <tr>
                <th>Kelompok</th>
                <th class="kpa-num">Urutan</th>
                <th class="kpa-num">Koperasi</th>
                <th class="kpa-num">Aktif</th>
                <th class="kpa-num">% Aktif</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pageRows" :key="row.id">
                <td>
                  <div class="kpa-name">{{ row.nama }}</div>
                  <div class="kpa-name-sub">
                    {{ row.slug }}
                    <template v-if="row.asal_data"> &middot; {{ row.asal_data === 'manual' ? 'Manual' : 'Import' }}</template>
                  </div>
                </td>
                <td class="kpa-num">{{ fmtNum(row.urutan) }}</td>
                <td class="kpa-num">
                  <template v-if="row.total !== null">{{ fmtNum(row.total) }}</template>
                  <span v-else class="kpa-muted" title="Periode ini belum terbit atau belum punya data">—</span>
                </td>
                <td class="kpa-num">
                  <template v-if="row.aktif !== null">{{ fmtNum(row.aktif) }}</template>
                  <span v-else class="kpa-muted">—</span>
                </td>
                <td class="kpa-num">
                  <template v-if="row.persen_aktif !== null">{{ fmtPct(row.persen_aktif, 1) }}</template>
                  <span v-else class="kpa-muted">—</span>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info kelompok" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Edit kelompok" @click="openEdit(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus kelompok" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="6" class="kpa-empty">Belum ada kelompok usaha.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="kpa-table-foot">
          <span>
            <template v-if="rows.length">
              Menampilkan {{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, rows.length) }} dari {{ rows.length }} kelompok
            </template>
            <template v-else>0 kelompok</template>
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

      <p class="ds-note ds-mt-16">
        Sebagian kelompok hanya berisi 1–3 koperasi; persentase 0% adalah angka nyata, bukan data hilang.
        Kelompok tanpa data pada periode terpilih ditampilkan “—” dan bukan nol.
      </p>
    </main>

    <!-- ============ Form tambah / edit kelompok ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal" style="max-width: 520px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Kelompok' : 'Edit Kelompok' }}</h3>
            <p class="ds-modal-sub">Nama wajib. Slug dibuat otomatis dari nama.</p>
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
              <span class="ds-label">Nama kelompok *</span>
              <input v-model="form.nama" class="ds-input" type="text" placeholder="mis. KPRI" />
            </label>
            <label class="ds-field">
              <span class="ds-label">Urutan</span>
              <input v-model="form.urutan" class="ds-input" type="number" min="0" step="1" placeholder="mis. 70" />
            </label>
          </div>
          <p class="kpa-hint">
            Urutan menentukan posisi tampil pada halaman publik. Nama duplikat akan ditolak server.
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

    <!-- ============ Panel info kelompok ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal" style="max-width: 560px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="kpa-info-title">{{ info?.nama || 'Detail kelompok' }}</h3>
            <p class="kpa-info-sub">Kelompok usaha &middot; urutan {{ fmtNum(info?.urutan) }}</p>
            <div class="kpa-info-badges">
              <span class="ds-badge ds-badge--outline">ID {{ info?.id }}</span>
              <span class="ds-badge ds-badge--outline">{{ info?.asal_data === 'manual' ? 'Manual' : 'Import' }}</span>
              <span v-if="periodeLabel" class="ds-badge ds-badge--navy">{{ periodeLabel }}</span>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Kelompok</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama</div>
                <div class="ds-detail-value">{{ info?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Slug</div>
                <div class="ds-detail-value">{{ info?.slug || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Urutan</div>
                <div class="ds-detail-value">{{ fmtNum(info?.urutan) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Koperasi (semua periode)</div>
                <div class="ds-detail-value">{{ fmtNum(info?.jumlah_koperasi) }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Periode {{ periodeLabel || 'terpilih' }}</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Koperasi</div>
                <div class="ds-detail-value">{{ info?.total !== null ? fmtNum(info.total) : '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Aktif</div>
                <div class="ds-detail-value">{{ info?.aktif !== null ? fmtNum(info.aktif) : '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tidak aktif</div>
                <div class="ds-detail-value">{{ info?.tidak_aktif !== null ? fmtNum(info.tidak_aktif) : '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Persentase aktif</div>
                <div class="ds-detail-value">{{ info?.persen_aktif !== null ? fmtPct(info.persen_aktif, 1) : '—' }}</div>
              </div>
            </div>
            <p v-if="info && info.total === null" class="ds-note ds-mt-8">
              Angka periode tidak tersedia karena periode ini belum terbit atau belum punya data.
            </p>
          </div>

          <div class="ds-callout ds-callout--amber">
            <span>
              Hapus ditolak bila kelompok masih dipakai koperasi pada periode mana pun.
              “Koperasi (semua periode)” adalah hitungan admin dan tidak boleh dijumlahkan dengan angka periode.
            </span>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(info)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(info)">Edit data</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus kelompok ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus kelompok?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            Kelompok <strong>{{ deleteTarget?.nama || '—' }}</strong> akan dihapus.
            <template v-if="deleteTarget && Number(deleteTarget.jumlah_koperasi) > 0">
              Kelompok ini masih dipakai <strong>{{ fmtNum(deleteTarget.jumlah_koperasi) }} koperasi</strong>
              (semua periode), sehingga server kemungkinan menolak.
            </template>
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
  getKelompokAdmin,
  getKelompokUsahaPublik,
  getPeriodePublik,
  createKelompok,
  updateKelompok,
  deleteKelompok,
  fmtNum,
  fmtPct,
  isBlank
} from '../koperasiApi'

export default {
  name: 'KoperasiAdminKelompokView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      adminRows: [],
      publikRows: [],
      publikTotal: { kelompok_usaha: null, koperasi: null, aktif: null },
      periodeList: [],
      periodeKode: '',
      page: 1,
      perPage: 10,

      formOpen: false,
      formMode: 'create',
      formError: '',
      saving: false,
      form: { nama: '', urutan: '' },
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
    periodeLabel() {
      const found = this.periodeList.find((p) => p.kode === this.periodeKode)
      return found ? found.label : ''
    },
    mergedRows() {
      const publikMap = new Map(
        this.publikRows.map((row) => [Number(row.kelompok_usaha_id), row])
      )
      return this.adminRows
        .map((row) => {
          const publik = publikMap.get(Number(row.id))
          return {
            ...row,
            total: publik ? Number(publik.total) || 0 : null,
            aktif: publik ? Number(publik.aktif) || 0 : null,
            tidak_aktif: publik ? Number(publik.tidak_aktif) || 0 : null,
            persen_aktif: publik ? Number(publik.persen_aktif) || 0 : null,
            has_data: publik ? !!publik.has_data : false
          }
        })
        .sort((a, b) => {
          const ua = isBlank(a.urutan) ? Number.MAX_SAFE_INTEGER : Number(a.urutan)
          const ub = isBlank(b.urutan) ? Number.MAX_SAFE_INTEGER : Number(b.urutan)
          if (ua !== ub) return ua - ub
          return String(a.nama || '').localeCompare(String(b.nama || ''))
        })
    },
    rows() {
      return this.mergedRows
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.rows.length / this.perPage))
    },
    pageRows() {
      const start = (this.page - 1) * this.perPage
      return this.rows.slice(start, start + this.perPage)
    },
    pageNumbers() {
      const total = this.pageCount
      const start = Math.max(1, Math.min(this.page - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    }
  },
  watch: {
    rows() {
      if (this.page > this.pageCount) this.page = this.pageCount
    }
  },
  async created() {
    await this.loadAll()
  },
  methods: {
    fmtNum,
    fmtPct,
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 6000)
    },
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        const [adminRows, periodeList] = await Promise.all([
          getKelompokAdmin(),
          getPeriodePublik().catch(() => [])
        ])
        this.adminRows = adminRows
        this.periodeList = [...periodeList].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
        this.periodeKode = this.periodeList[0]?.kode || ''
        await this.loadPublik()
      } catch (err) {
        this.error = err.message || 'Gagal memuat kelompok usaha.'
      } finally {
        this.loading = false
      }
    },
    async loadPublik() {
      try {
        const query = this.periodeKode ? { periode: this.periodeKode } : {}
        const data = await getKelompokUsahaPublik(query)
        this.publikRows = Array.isArray(data?.kelompok_usaha) ? data.kelompok_usaha : []
        this.publikTotal = {
          kelompok_usaha: data?.total?.kelompok_usaha ?? null,
          koperasi: data?.total?.koperasi ?? null,
          aktif: data?.total?.aktif ?? null
        }
      } catch (err) {
        // Angka periode opsional: tabel tetap tampil walau publik gagal dimuat.
        this.publikRows = []
        this.publikTotal = { kelompok_usaha: null, koperasi: null, aktif: null }
      }
    },

    /* ---------------- Form ---------------- */
    openCreate() {
      this.formMode = 'create'
      this.editId = null
      this.formError = ''
      const maxUrutan = this.adminRows.reduce((max, row) => {
        const value = Number(row.urutan)
        return Number.isFinite(value) && value > max ? value : max
      }, 0)
      this.form = { nama: '', urutan: String(maxUrutan + 1) }
      this.formOpen = true
    },
    openEdit(row) {
      if (!row) return
      this.formMode = 'edit'
      this.editId = row.id
      this.formError = ''
      this.form = {
        nama: row.nama || '',
        urutan: isBlank(row.urutan) ? '' : String(row.urutan)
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
      const nama = String(this.form.nama || '').trim()
      if (!nama) {
        this.formError = 'Nama kelompok wajib diisi.'
        return
      }
      const urutan = isBlank(this.form.urutan) ? null : Number(this.form.urutan)
      if (urutan !== null && (!Number.isFinite(urutan) || urutan < 0)) {
        this.formError = 'Urutan harus angka 0 atau lebih.'
        return
      }
      this.saving = true
      try {
        const payload = { nama, urutan }
        if (this.formMode === 'create') {
          const created = await createKelompok(payload)
          this.setNotice(`Kelompok “${created?.nama || nama}” ditambahkan.`)
        } else {
          const updated = await updateKelompok(this.editId, payload)
          this.setNotice(`Kelompok “${updated?.nama || nama}” diperbarui.`)
        }
        this.formOpen = false
        await this.loadAll()
      } catch (err) {
        this.formError = err.message || 'Gagal menyimpan kelompok usaha.'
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
        const nama = this.deleteTarget.nama
        await deleteKelompok(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadAll()
        this.setNotice(`Kelompok “${nama}” dihapus.`)
      } catch (err) {
        this.deleteError = err.message || 'Gagal menghapus kelompok usaha.'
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
