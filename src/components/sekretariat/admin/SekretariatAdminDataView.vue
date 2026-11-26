<template>
  <AdminLayout group="pegawai" title="Admin Sekretariat">
    <main class="seka-page">
      <div class="seka-head">
        <div>
          <h1 class="seka-title">Data Pegawai ASN Sekretariat</h1>
          <p class="seka-sub">
            Urutan bisa diubah dengan drag atau tombol panah — server menerima
            seluruh daftar setelah drop. NIP utuh hanya tersedia di area admin.
          </p>
        </div>
        <div class="seka-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
          <button class="ds-btn ds-btn--amber" type="button" :disabled="exporting" @click="exportData">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export' }}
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

      <div class="ds-card">
        <div class="seka-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama atau NIP..." @input="onFilterChange" />
          </div>
          <select v-model="filters.unit" class="ds-select" @change="onFilterChange">
            <option value="">Semua unit kerja</option>
            <option v-for="unit in unitOptions" :key="unit" :value="unit">{{ shortUnit(unit) }}</option>
          </select>
          <select v-model="filters.status" class="ds-select" @change="onFilterChange">
            <option value="">Semua status</option>
            <option v-for="status in statusOptions" :key="status" :value="status">{{ status }}</option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">Reset</button>
        </div>
        <p class="seka-reorder-note" style="padding: 0 16px 14px;">
          <span>
            {{ filtersActive ? 'Filter aktif — ubah urutan dinonaktifkan sementara.' : 'Urutan dapat diubah: drag baris atau pakai tombol panah.' }}
          </span>
        </p>
      </div>

      <section class="ds-card seka-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Pegawai Aktif &amp; Non-aktif</h2>
            <p class="ds-section-sub">
              {{ fmtNum(rows.length) }} baris dari server &middot; publik hanya menerima status Aktif
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(filteredRows.length) }} cocok</span>
        </div>

        <div v-if="orderError" class="ds-callout ds-callout--red" style="margin: 0 16px 12px;">
          <span>{{ orderError }}</span>
          <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="orderError = ''">Tutup</button>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data pegawai...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table seka-pegawai-table">
            <thead>
              <tr>
                <th>Urut</th>
                <th>Nama</th>
                <th>NIP</th>
                <th>Jabatan</th>
                <th>Golongan</th>
                <th>Status</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in pageRows"
                :key="row.id"
                :draggable="!filtersActive && !savingOrder"
                :class="{
                  'seka-row-dragging': dragId === row.id,
                  'seka-row-drop': dropId === row.id
                }"
                @dragstart="onDragStart(row, $event)"
                @dragover="onDragOver(row, $event)"
                @drop="onDrop(row, $event)"
                @dragend="onDragEnd"
              >
                <td>
                  <div class="seka-order-cell">
                    <span class="seka-drag" title="Tarik untuk memindahkan" aria-hidden="true">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>
                    </span>
                    <span class="seka-order-num">{{ row.urutan ?? '—' }}</span>
                    <span class="seka-order-btns">
                      <button
                        class="seka-order-btn"
                        type="button"
                        title="Naikkan urutan"
                        :disabled="filtersActive || savingOrder || isFirst(row)"
                        @click="moveBy(row, -1)"
                      >&#9650;</button>
                      <button
                        class="seka-order-btn"
                        type="button"
                        title="Turunkan urutan"
                        :disabled="filtersActive || savingOrder || isLast(row)"
                        @click="moveBy(row, 1)"
                      >&#9660;</button>
                    </span>
                  </div>
                </td>
                <td>
                  <div class="seka-name">{{ row.nama_pegawai || 'Nama belum diisi' }}</div>
                  <div class="seka-name-sub">{{ row.jabatan || 'Jabatan belum diisi' }}</div>
                  <div class="seka-cell-sub">
                    {{ shortUnit(row.unit_kerja) }}
                    <template v-if="row.nip"> &middot; NIP {{ row.nip }}</template>
                  </div>
                </td>
                <td class="seka-muted">{{ row.nip || '—' }}</td>
                <td class="seka-muted">{{ row.jabatan || '—' }}</td>
                <td class="seka-muted">{{ row.golongan || '—' }}</td>
                <td>
                  <span class="ds-badge" :class="statusClass(row.status_aktif)">
                    {{ row.status_aktif || '—' }}
                  </span>
                </td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info lengkap" @click="openInfo(row)">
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
              <tr v-if="!pageRows.length">
                <td colspan="7" class="seka-empty">
                  Tidak ada pegawai yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="seka-table-foot">
          <span>
            Menampilkan {{ fmtNum(fromRow) }}–{{ fmtNum(toRow) }} dari
            {{ fmtNum(filteredRows.length) }} pegawai
            <template v-if="filtersActive"> (filter aktif)</template>
          </span>
          <div class="seka-foot-right">
            <select v-model.number="perPage" class="ds-select" style="min-width: 96px;" @change="onPerPageChange">
              <option :value="10">10 / halaman</option>
              <option :value="25">25 / halaman</option>
              <option :value="50">50 / halaman</option>
              <option :value="100">100 / halaman</option>
            </select>
            <div class="ds-page-btns">
              <button class="ds-page-btn" type="button" :disabled="safePage <= 1" @click="goPage(safePage - 1)">‹</button>
              <button
                v-for="p in pageNumbers"
                :key="p"
                class="ds-page-btn"
                :class="{ 'is-active': p === safePage }"
                type="button"
                @click="goPage(p)"
              >
                {{ p }}
              </button>
              <button class="ds-page-btn" type="button" :disabled="safePage >= lastPage" @click="goPage(safePage + 1)">›</button>
            </div>
          </div>
        </div>
      </section>

      <div class="ds-callout ds-callout--amber ds-mt-16">
        <span>
          NIP adalah data pribadi. Halaman publik menyamarkannya; export .xlsx memuat NIP
          utuh dan hanya untuk penggunaan internal. Export disusun di browser karena API
          tidak menyediakan endpoint export pegawai.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Pegawai' : 'Edit Pegawai' }}</h3>
            <p class="ds-modal-sub">
              Urutan kosong = otomatis ditaruh paling bawah (max + 10). Field bertanda *
              wajib diisi.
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

          <div class="seka-form-section">
            <h4>Identitas</h4>
            <div class="seka-form-grid">
              <label class="ds-field seka-field-wide">
                <span class="ds-label">Nama pegawai *</span>
                <input v-model="form.nama_pegawai" class="ds-input" type="text" placeholder="Nama lengkap" />
              </label>
              <label class="ds-field">
                <span class="ds-label">NIP</span>
                <input v-model="form.nip" class="ds-input" type="text" placeholder="19701124 199101 1 004" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Golongan</span>
                <input v-model="form.golongan" class="ds-input" type="text" placeholder="mis. Pembina" />
              </label>
              <label class="ds-field seka-field-wide">
                <span class="ds-label">Jabatan *</span>
                <input v-model="form.jabatan" class="ds-input" type="text" placeholder="mis. Kepala Bidang" />
              </label>
            </div>
          </div>

          <div class="seka-form-section">
            <h4>Penempatan</h4>
            <div class="seka-form-grid">
              <label class="ds-field">
                <span class="ds-label">Unit kerja (combobox)</span>
                <input
                  v-model="form.unit_kerja"
                  class="ds-input"
                  type="text"
                  list="seka-unit-list"
                  placeholder="Pilih unit kerja..."
                />
                <datalist id="seka-unit-list">
                  <option v-for="unit in unitOptions" :key="unit" :value="unit"></option>
                </datalist>
              </label>
              <label class="ds-field">
                <span class="ds-label">Urutan</span>
                <input v-model="form.urutan" class="ds-input" type="number" min="0" step="10" placeholder="Kosong = otomatis" />
                <span class="seka-form-hint">Dikosongkan saat tambah → server memberi max + 10.</span>
              </label>
              <label class="ds-field">
                <span class="ds-label">Status kepegawaian *</span>
                <select v-model="form.status_aktif" class="ds-select">
                  <option v-for="status in statusOptions" :key="status" :value="status">{{ status }}</option>
                </select>
              </label>
            </div>
          </div>

          <div class="seka-form-section">
            <h4>Foto</h4>
            <label class="ds-field">
              <span class="ds-label">Foto URL (opsional)</span>
              <input v-model="form.foto_url" class="ds-input" type="text" placeholder="https://drive.google.com/..." @input="formPhotoBroken = false" />
              <span class="seka-form-hint">
                Tautan Google Drive diubah otomatis ke thumbnail. File harus dibagikan
                "Anyone with the link".
              </span>
            </label>
            <div class="seka-photo-preview">
              <span class="seka-avatar">
                <img v-if="formPhoto" :src="formPhoto" alt="Pratinjau foto" @error="formPhotoBroken = true" />
                <template v-else>{{ initialsOf(form.nama_pegawai) }}</template>
              </span>
              <span class="seka-photo-note">
                {{ formPhoto ? 'Pratinjau foto dari URL di atas.' : 'Belum ada foto — avatar inisial dipakai di publik.' }}
              </span>
            </div>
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
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ info.nama_pegawai || 'Pegawai' }}</h3>
            <p class="ds-modal-sub">
              {{ info.jabatan || 'Jabatan belum diisi' }} &middot;
              {{ shortUnit(info.unit_kerja) }} &middot; {{ info.status_aktif || 'Status belum diisi' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="seka-detail-avatar">
            <span class="seka-avatar">
              <img v-if="infoPhoto" :src="infoPhoto" :alt="info.nama_pegawai" @error="infoPhotoBroken = true" />
              <template v-else>{{ initialsOf(info.nama_pegawai) }}</template>
            </span>
            <div>
              <div class="seka-name">{{ info.nama_pegawai || '—' }}</div>
              <div class="seka-name-sub">
                NIP {{ info.nip || 'belum diisi' }} &middot; {{ info.golongan || 'golongan belum diisi' }}
              </div>
            </div>
          </div>

          <div v-if="detailLoading" class="ds-loading" style="padding: 10px 0;">
            <span class="ds-spin"></span>
            Memuat detail...
          </div>
          <div v-else-if="detailError" class="ds-callout ds-callout--amber ds-mb-16">
            <span>{{ detailError }}</span>
          </div>

          <div class="ds-detail-section">
            <h4>Identitas</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama pegawai</div>
                <div class="ds-detail-value">{{ info.nama_pegawai || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">NIP</div>
                <div class="ds-detail-value">{{ info.nip || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Golongan</div>
                <div class="ds-detail-value">{{ info.golongan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jabatan</div>
                <div class="ds-detail-value">{{ info.jabatan || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Penempatan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Unit kerja</div>
                <div class="ds-detail-value">{{ info.unit_kerja || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Urutan</div>
                <div class="ds-detail-value">{{ info.urutan ?? '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Status &amp; media</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status</div>
                <div class="ds-detail-value">{{ info.status_aktif || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Foto</div>
                <div class="ds-detail-value">{{ infoPhoto ? 'Tersedia' : 'Belum ada' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.updated_at) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Dibuat</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.created_at) }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Informasi tambahan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Foto URL</div>
                <div class="ds-detail-value" style="overflow-wrap: anywhere;">
                  {{ info.foto_url || '—' }}
                </div>
              </div>
            </div>
          </div>

          <div class="ds-callout ds-callout--navy" style="margin-bottom: 0;">
            <span>
              NIP utuh hanya untuk admin. Halaman publik menampilkan nama, jabatan,
              golongan, dan unit kerja dengan NIP tersamarkan.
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

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus pegawai?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama_pegawai || 'Pegawai ini' }}</strong> akan dihapus
            dari struktur organisasi. Jumlah pegawai per unit dihitung ulang oleh server.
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
  getAdminPegawai,
  getPegawaiDetail,
  getStatusOptions,
  createPegawai,
  updatePegawai,
  deletePegawai,
  reorderPegawai,
  exportPegawaiXlsx,
  UNIT_OPTIONS,
  STATUS_FALLBACK,
  shortUnit,
  initialsOf,
  photoUrl,
  fmtNum,
  fmtDateTime,
  safeFilePart,
  todayISO
} from '../sekretariatApi'

const EMPTY_FORM = () => ({
  nama_pegawai: '',
  nip: '',
  jabatan: '',
  golongan: '',
  unit_kerja: '',
  urutan: '',
  foto_url: '',
  status_aktif: 'Aktif'
})

export default {
  name: 'SekretariatAdminDataView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      orderError: '',
      savingOrder: false,
      exporting: false,
      rows: [],
      statusOptions: [...STATUS_FALLBACK],
      filters: {
        search: '',
        unit: '',
        status: ''
      },
      perPage: 10,
      page: 1,
      dragId: null,
      dropId: null,
      formOpen: false,
      formMode: 'create',
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      editingId: null,
      formPhotoBroken: false,
      infoOpen: false,
      info: {},
      infoPhotoBroken: false,
      detailLoading: false,
      detailError: '',
      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    filtersActive() {
      return Boolean(
        String(this.filters.search || '').trim() ||
        this.filters.unit ||
        this.filters.status
      )
    },
    unitOptions() {
      const set = new Set(UNIT_OPTIONS)
      this.rows.forEach((p) => {
        const unit = String(p.unit_kerja || '').trim()
        if (unit) set.add(unit)
      })
      return [...set]
    },
    filteredRows() {
      const q = String(this.filters.search || '').trim().toLowerCase()
      return this.rows.filter((p) => {
        if (this.filters.unit && String(p.unit_kerja || '') !== this.filters.unit) return false
        if (this.filters.status && String(p.status_aktif || '') !== this.filters.status) return false
        if (!q) return true
        const haystack = `${p.nama_pegawai || ''} ${p.nip || ''}`.toLowerCase()
        return haystack.includes(q)
      })
    },
    lastPage() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.perPage))
    },
    safePage() {
      return Math.min(Math.max(1, this.page), this.lastPage)
    },
    pageRows() {
      const start = (this.safePage - 1) * this.perPage
      return this.filteredRows.slice(start, start + this.perPage)
    },
    fromRow() {
      if (!this.filteredRows.length) return 0
      return (this.safePage - 1) * this.perPage + 1
    },
    toRow() {
      if (!this.filteredRows.length) return 0
      return Math.min(this.safePage * this.perPage, this.filteredRows.length)
    },
    pageNumbers() {
      const total = this.lastPage
      const current = this.safePage
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    },
    formPhoto() {
      if (this.formPhotoBroken) return ''
      return photoUrl({ foto_url: this.form.foto_url })
    },
    infoPhoto() {
      if (this.infoPhotoBroken) return ''
      return photoUrl(this.info)
    }
  },
  async created() {
    await this.loadStatusOptions()
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtDateTime,
    shortUnit,
    initialsOf,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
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
    statusClass(status) {
      const key = String(status || '').toLowerCase()
      if (key === 'aktif') return 'ds-badge--green'
      if (key === 'tidak aktif') return 'ds-badge--gray'
      if (key === 'dipindahtugaskan') return 'ds-badge--amber'
      if (key === 'pensiun') return 'ds-badge--outline'
      return 'ds-badge--outline'
    },
    async loadStatusOptions() {
      try {
        const options = await getStatusOptions()
        if (Array.isArray(options) && options.length) this.statusOptions = options
      } catch (err) {
        if (this.authRedirect(err)) return
        // Daftar bawaan sudah dipakai.
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        this.rows = await getAdminPegawai()
        if (this.page > this.lastPage) this.page = this.lastPage
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data pegawai.'
        this.rows = []
      } finally {
        this.loading = false
      }
    },
    onFilterChange() {
      this.page = 1
    },
    resetFilters() {
      this.filters.search = ''
      this.filters.unit = ''
      this.filters.status = ''
      this.page = 1
    },
    onPerPageChange() {
      this.page = 1
    },
    goPage(page) {
      if (page < 1 || page > this.lastPage || page === this.safePage) return
      this.page = page
    },
    isFirst(row) {
      return this.rows.findIndex((p) => p.id === row.id) <= 0
    },
    isLast(row) {
      const idx = this.rows.findIndex((p) => p.id === row.id)
      return idx === -1 || idx >= this.rows.length - 1
    },
    onDragStart(row, event) {
      if (this.filtersActive || this.savingOrder) {
        event.preventDefault()
        return
      }
      this.dragId = row.id
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', String(row.id))
      }
    },
    onDragOver(row, event) {
      if (!this.dragId || row.id === this.dragId) return
      event.preventDefault()
      this.dropId = row.id
    },
    onDrop(row, event) {
      event.preventDefault()
      const sourceId = this.dragId
      this.onDragEnd()
      if (!sourceId || sourceId === row.id) return
      const from = this.rows.findIndex((p) => p.id === sourceId)
      const to = this.rows.findIndex((p) => p.id === row.id)
      if (from === -1 || to === -1) return
      const next = [...this.rows]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      this.persistOrder(next)
    },
    onDragEnd() {
      this.dragId = null
      this.dropId = null
    },
    moveBy(row, direction) {
      if (this.filtersActive || this.savingOrder) return
      const idx = this.rows.findIndex((p) => p.id === row.id)
      const target = idx + direction
      if (idx === -1 || target < 0 || target >= this.rows.length) return
      const next = [...this.rows]
      const tmp = next[idx]
      next[idx] = next[target]
      next[target] = tmp
      this.persistOrder(next)
    },
    // Kontrak: kirim SELURUH daftar setelah drop. Nilai `urutan` yang ada
    // dipertahankan (termasuk jeda kelipatan 10): urutan baru hanya menukar
    // nilai antar baris, tidak menomori ulang 1..N.
    async persistOrder(nextList) {
      const values = this.rows.map((p) => Number(p.urutan) || 0).sort((a, b) => a - b)
      const before = new Map(this.rows.map((p) => [p.id, Number(p.urutan) || 0]))
      const optimistic = nextList.map((p, i) => ({ ...p, urutan: values[i] }))
      const changed = optimistic.filter((p) => before.get(p.id) !== p.urutan)
      if (!changed.length) return

      const previous = this.rows
      this.rows = optimistic
      this.savingOrder = true
      this.orderError = ''
      try {
        await reorderPegawai(optimistic.map((p) => ({ id: p.id, urutan: p.urutan })))
        this.setNotice('Urutan pegawai disimpan.')
      } catch (err) {
        if (this.authRedirect(err)) return
        this.rows = previous
        this.orderError = err.message || 'Gagal menyimpan urutan. Perubahan dibatalkan.'
      } finally {
        this.savingOrder = false
      }
    },
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.formPhotoBroken = false
      this.formOpen = true
    },
    openEdit(row) {
      this.infoOpen = false
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        nama_pegawai: row.nama_pegawai || '',
        nip: row.nip || '',
        jabatan: row.jabatan || '',
        golongan: row.golongan || '',
        unit_kerja: row.unit_kerja || '',
        urutan: row.urutan ?? '',
        foto_url: row.foto_url || '',
        status_aktif: row.status_aktif || 'Aktif'
      }
      this.formError = ''
      this.formPhotoBroken = false
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    buildPayload() {
      const orNull = (value) => {
        const text = String(value || '').trim()
        return text ? text : null
      }
      const payload = {
        nama_pegawai: this.form.nama_pegawai.trim(),
        jabatan: this.form.jabatan.trim(),
        status_aktif: this.form.status_aktif,
        unit_kerja: orNull(this.form.unit_kerja),
        nip: orNull(this.form.nip),
        golongan: orNull(this.form.golongan),
        foto_url: orNull(this.form.foto_url)
      }
      const urutan = String(this.form.urutan ?? '').trim()
      if (urutan !== '') payload.urutan = Number(urutan)
      return payload
    },
    validateForm() {
      if (!this.form.nama_pegawai.trim()) return 'Nama pegawai wajib diisi.'
      if (!this.form.jabatan.trim()) return 'Jabatan wajib diisi.'
      if (!this.form.status_aktif) return 'Status kepegawaian wajib dipilih.'
      const urutan = String(this.form.urutan ?? '').trim()
      if (urutan !== '' && !Number.isFinite(Number(urutan))) {
        return 'Urutan harus berupa angka.'
      }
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
      try {
        if (this.formMode === 'create') {
          await createPegawai(this.buildPayload())
          this.formOpen = false
          await this.loadList()
          this.setNotice('Pegawai berhasil ditambahkan.')
        } else {
          await updatePegawai(this.editingId, this.buildPayload())
          this.formOpen = false
          await this.loadList()
          this.setNotice('Pegawai berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan pegawai.'
        }
      } finally {
        this.saving = false
      }
    },
    async openInfo(row) {
      this.info = { ...row }
      this.infoPhotoBroken = false
      this.detailError = ''
      this.detailLoading = true
      this.infoOpen = true
      try {
        const detail = await getPegawaiDetail(row.id)
        if (detail && typeof detail === 'object') {
          this.info = { ...row, ...detail }
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.detailError = 'Detail terbaru gagal dimuat; menampilkan data baris tabel.'
      } finally {
        this.detailLoading = false
      }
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
        await deletePegawai(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        if (this.page > this.lastPage) this.page = this.lastPage
        this.setNotice('Pegawai berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus pegawai.'
        }
      } finally {
        this.deleting = false
      }
    },
    async exportData() {
      if (!this.filteredRows.length) {
        this.error = 'Tidak ada pegawai yang cocok dengan filter untuk diekspor.'
        return
      }
      this.exporting = true
      this.error = ''
      try {
        const parts = [
          'pegawai-sekretariat',
          this.filters.unit ? shortUnit(this.filters.unit) : 'semua-unit',
          this.filters.status || 'semua-status'
        ]
        const filename = `${parts.map((p) => safeFilePart(p)).join('-')}-${todayISO()}.xlsx`
        await exportPegawaiXlsx(this.filteredRows, filename)
        this.setNotice(`Export selesai: ${filename}`)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal mengekspor data pegawai.'
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
