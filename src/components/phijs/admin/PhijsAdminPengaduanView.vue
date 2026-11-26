<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Arsip Pengaduan</h1>
          <p class="pha-sub">
            Hanya admin yang melihat data pelapor. Lampiran diunduh oleh petugas lewat endpoint
            ber-token; kontak pelapor disamarkan di semua tampilan admin.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--outline" type="button" @click="goRekap">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            Rekap
          </button>
          <button class="ds-btn ds-btn--amber" type="button" :disabled="exporting" @click="exportData">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {{ exporting ? 'Mengekspor...' : 'Export' }}
          </button>
        </div>
      </div>

      <div v-if="notice" class="ds-callout ds-callout--green ds-mb-16">
        <span>{{ notice }}</span>
        <button class="ds-modal-close ds-right" type="button" aria-label="Tutup" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadList">
          Coba lagi
        </button>
      </div>

      <div class="ds-card">
        <div class="pha-peng-tabs">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            class="pha-peng-tab"
            :class="{ 'is-active': filters.status === tab.value }"
            type="button"
            @click="selectStatus(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="pha-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              v-model="filters.search"
              class="ds-input"
              type="text"
              placeholder="Cari tiket / perusahaan..."
              @input="onSearchInput"
            />
          </div>
          <select v-model="filters.tahun" class="ds-select" @change="onFilterChange">
            <option value="">Semua tahun</option>
            <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
          </select>
          <select v-model="filters.bulan" class="ds-select" @change="onFilterChange">
            <option value="">Semua bulan</option>
            <option v-for="item in bulanOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
          <select v-model="filters.jenis_kelamin" class="ds-select" @change="onFilterChange">
            <option value="">Semua jenis kelamin</option>
            <option value="L">Laki-laki (L)</option>
            <option value="P">Perempuan (P)</option>
          </select>
          <label class="ds-field pha-date-field">
            <span class="ds-label">Dari tanggal</span>
            <input v-model="filters.tanggal_dari" class="ds-input" type="date" @change="onFilterChange" />
          </label>
          <label class="ds-field pha-date-field">
            <span class="ds-label">Sampai tanggal</span>
            <input v-model="filters.tanggal_sampai" class="ds-input" type="date" @change="onFilterChange" />
          </label>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">
            Reset
          </button>
        </div>
        <p class="pha-filter-note">
          Filter berjalan di server. <code>ip_pelapor</code> hanya tampil di panel detail, dan
          lampiran tidak pernah memakai URL publik.
        </p>
      </div>

      <section class="ds-card pha-table-card ds-mt-16">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Pengaduan Masuk</h2>
            <p class="ds-section-sub">{{ fmtNum(total) }} pengaduan cocok dengan filter ini.</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat pengaduan...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table pha-pengaduan-table">
            <thead>
              <tr>
                <th>Tiket</th>
                <th>Pelapor</th>
                <th>Perusahaan</th>
                <th>Status</th>
                <th>Tanggal</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="pha-strong">{{ row.nomor_tiket || '—' }}</div>
                  <div class="pha-name-sub">ID {{ row.id }}</div>
                </td>
                <td>
                  <div>{{ row.nama_pelapor || 'Tanpa nama' }}</div>
                  <div class="pha-name-sub">{{ maskPhone(row.no_kontak_pekerja) }} &middot; {{ genderLabel(row.jenis_kelamin) }}</div>
                </td>
                <td>
                  <div>{{ row.nama_perusahaan || '—' }}</div>
                  <div class="pha-name-sub">{{ row.permasalahan ? shortName(row.permasalahan, 40) : 'Tanpa ringkasan' }}</div>
                </td>
                <td>
                  <span class="ds-badge" :class="statusPengaduanClass(row.status)">
                    {{ statusPengaduanLabel(row.status) }}
                  </span>
                </td>
                <td class="pha-muted">{{ fmtDate(row.created_at) }}</td>
                <td>
                  <div class="ds-row-actions">
                    <button class="ds-icon-btn" type="button" title="Info pengaduan" @click="openInfo(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="11"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </button>
                    <button class="ds-icon-btn" type="button" title="Tindak lanjut" @click="openFollowUp(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
                    </button>
                    <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus" @click="openDelete(row)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="6" class="pha-empty">
                  Tidak ada pengaduan yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pha-table-foot">
          <span>
            Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari {{ fmtNum(total) }} pengaduan
            <template v-if="filtersActive"> (filter aktif)</template>
          </span>
          <div class="pha-foot-right">
            <select v-model.number="perPage" class="ds-select ds-select--sm" @change="onPerPageChange">
              <option :value="10">10 / halaman</option>
              <option :value="15">15 / halaman</option>
              <option :value="25">25 / halaman</option>
              <option :value="50">50 / halaman</option>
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
          Lampiran hanya bisa diunduh lewat <code>GET /admin/pengaduan/{{ '{id}' }}/lampiran</code>
          dengan token. Jangan membagikan tautan unduhan ke publik.
        </span>
      </div>
    </main>

    <!-- ============ Panel info pengaduan ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ infoRow ? infoRow.nomor_tiket : 'Pengaduan' }}</h3>
            <p class="ds-modal-sub">
              Pengaduan &middot;
              <span :class="infoRow ? statusPengaduanClass(infoRow.status) : ''">
                {{ infoRow ? statusPengaduanLabel(infoRow.status) : '—' }}
              </span>
              &middot; {{ infoRow ? fmtDate(infoRow.created_at) : '—' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div v-if="infoRow" class="ds-modal-body">
          <p class="ds-note ds-mb-16">
            Info lengkap satu pengaduan (PII). Kontak disamarkan; lampiran hanya lewat endpoint
            ber-token.
          </p>

          <div class="pha-form-section">
            <h4>Pelapor</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama</div>
                <div class="ds-detail-value">{{ infoRow.nama_pelapor || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jenis kelamin</div>
                <div class="ds-detail-value">{{ genderLabel(infoRow.jenis_kelamin) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kontak pekerja</div>
                <div class="ds-detail-value">{{ maskPhone(infoRow.no_kontak_pekerja) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">IP pelapor</div>
                <div class="ds-detail-value">{{ maskIp(infoRow.ip_pelapor) }} (anti-spam)</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Perusahaan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama</div>
                <div class="ds-detail-value">{{ infoRow.nama_perusahaan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kontak</div>
                <div class="ds-detail-value">{{ maskPhone(infoRow.no_kontak_perusahaan) }}</div>
              </div>
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Alamat</div>
                <div class="ds-detail-value">{{ infoRow.alamat_perusahaan || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Permasalahan</h4>
            <div class="pha-issue">{{ infoRow.permasalahan || 'Tidak diisi' }}</div>
          </div>

          <div class="pha-form-section">
            <h4>Lampiran</h4>
            <div v-if="infoRow.lampiran_path" class="pha-attachment">
              <span class="pha-attachment-name">{{ infoRow.lampiran_nama || 'Lampiran pengaduan' }}</span>
              <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" :disabled="downloading" @click="downloadLampiran(infoRow)">
                <span v-if="downloading" class="ds-spin"></span>
                {{ downloading ? 'Mengunduh...' : 'Unduh (butuh token)' }}
              </button>
            </div>
            <p v-else class="pha-timeline-note">Tidak ada lampiran pada pengaduan ini.</p>
            <div v-if="lampiranError" class="ds-callout ds-callout--red ds-mt-16">
              <span>{{ lampiranError }}</span>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Tindak lanjut</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status</div>
                <div class="ds-detail-value">{{ statusPengaduanLabel(infoRow.status) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Ditindaklanjuti</div>
                <div class="ds-detail-value">{{ fmtDateTime(infoRow.ditindaklanjuti_pada) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Petugas</div>
                <div class="ds-detail-value">{{ petugasName(infoRow) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Dibuat</div>
                <div class="ds-detail-value">{{ fmtDateTime(infoRow.created_at) }}</div>
              </div>
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Catatan petugas</div>
                <div class="ds-detail-value">{{ infoRow.catatan_petugas || 'Belum ada catatan' }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(infoRow)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openFollowUp(infoRow)">Tindak lanjut</button>
        </div>
      </div>
    </div>

    <!-- ============ Panel tindak lanjut ============ -->
    <div v-if="followOpen" class="ds-modal-backdrop" @click.self="closeFollowUp">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Tindak Lanjut Pengaduan</h3>
            <p class="ds-modal-sub">
              Hanya status dan catatan petugas yang dapat diubah.
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeFollowUp">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div v-if="followRow" class="ds-modal-body">
          <div v-if="followError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ followError }}</span>
          </div>

          <div class="pha-form-section">
            <h4>{{ followRow.nomor_tiket }}</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Pelapor</div>
                <div class="ds-detail-value">
                  {{ followRow.nama_pelapor || '—' }} ({{ followRow.jenis_kelamin || '—' }})
                </div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kontak pekerja</div>
                <div class="ds-detail-value">{{ maskPhone(followRow.no_kontak_pekerja) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Perusahaan</div>
                <div class="ds-detail-value">{{ followRow.nama_perusahaan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">IP pelapor</div>
                <div class="ds-detail-value">{{ maskIp(followRow.ip_pelapor) }} (anti-spam)</div>
              </div>
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Alamat perusahaan</div>
                <div class="ds-detail-value">{{ followRow.alamat_perusahaan || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Permasalahan</h4>
            <div class="pha-issue">{{ followRow.permasalahan || 'Tidak diisi' }}</div>
          </div>

          <div v-if="followRow.lampiran_path" class="pha-form-section">
            <h4>Lampiran</h4>
            <div class="pha-attachment">
              <span class="pha-attachment-name">{{ followRow.lampiran_nama || 'Lampiran pengaduan' }}</span>
              <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" :disabled="downloading" @click="downloadLampiran(followRow)">
                Unduh (butuh token)
              </button>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Tindak Lanjut</h4>
            <div class="pha-form-grid">
              <label class="ds-field">
                <span class="ds-label">Status *</span>
                <select v-model="followForm.status" class="ds-select">
                  <option v-for="item in statusOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Catatan petugas</span>
                <textarea
                  v-model="followForm.catatan_petugas"
                  class="ds-textarea"
                  rows="4"
                  maxlength="2000"
                  placeholder="Tulis tindak lanjut..."
                ></textarea>
              </label>
            </div>
            <p class="pha-timeline-note">
              <code>diproses_oleh</code> &amp; <code>ditindaklanjuti_pada</code> hanya terisi bila
              status <strong>berubah</strong>.
              <template v-if="followRow.diproses_oleh || followRow.ditindaklanjuti_pada">
                <br />Terakhir diproses: {{ petugasName(followRow) }} &middot;
                {{ fmtDateTime(followRow.ditindaklanjuti_pada) }}
              </template>
            </p>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="saving" @click="closeFollowUp">Kembali</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="saving" @click="saveFollowUp">
            <span v-if="saving" class="ds-spin"></span>
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus Pengaduan</h3>
            <p class="ds-modal-sub">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <div v-if="deleteError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ deleteError }}</span>
          </div>
          <p class="ds-note">
            Hapus pengaduan <strong>{{ deleteRow?.nomor_tiket || '—' }}</strong> dari
            <strong>{{ deleteRow?.nama_pelapor || 'pelapor' }}</strong>?
            Tiket tidak dapat dilacak lagi setelah dihapus.
          </p>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="deleting" @click="closeDelete">Batal</button>
          <button class="ds-btn ds-btn--danger-ghost" type="button" :disabled="deleting" @click="confirmDelete">
            <span v-if="deleting" class="ds-spin"></span>
            {{ deleting ? 'Menghapus...' : 'Hapus pengaduan' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPengaduan,
  getAdminPengaduanItem,
  updateAdminPengaduan,
  deleteAdminPengaduan,
  downloadPengaduanLampiran,
  exportPengaduan,
  getPengaduanRekap,
  fmtNum,
  fmtDate,
  fmtDateTime,
  maskPhone,
  maskIp,
  shortName,
  statusPengaduanLabel,
  statusPengaduanClass,
  PENGADUAN_STATUS,
  BULAN_OPTIONS,
  downloadBlob,
  exportFilename
} from '../phijsApi'

export default {
  name: 'PhijsAdminPengaduanView',
  components: { AdminLayout },
  data() {
    const now = new Date()
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      total: 0,
      lastPage: 1,
      page: 1,
      perPage: 15,
      rangeFrom: 0,
      rangeTo: 0,
      filters: {
        status: '',
        tahun: '',
        bulan: '',
        jenis_kelamin: '',
        tanggal_dari: '',
        tanggal_sampai: '',
        search: ''
      },
      searchTimer: null,
      yearOptions: [now.getFullYear()],
      bulanOptions: BULAN_OPTIONS,
      statusOptions: PENGADUAN_STATUS,
      statusTabs: [{ value: '', label: 'Semua' }, ...PENGADUAN_STATUS],
      exporting: false,
      infoOpen: false,
      infoRow: null,
      downloading: false,
      lampiranError: '',
      followOpen: false,
      followRow: null,
      followForm: { status: 'baru', catatan_petugas: '' },
      followError: '',
      saving: false,
      deleteOpen: false,
      deleteRow: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    filtersActive() {
      const f = this.filters
      return Boolean(
        f.status || f.tahun || f.bulan || f.jenis_kelamin ||
        f.tanggal_dari || f.tanggal_sampai || f.search.trim()
      )
    },
    safePage() {
      return Math.min(Math.max(1, this.page), this.lastPage)
    },
    pageNumbers() {
      const total = this.lastPage
      const current = this.safePage
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    }
  },
  async created() {
    await this.loadYears()
    await this.loadList()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateTime,
    maskPhone,
    maskIp,
    shortName,
    statusPengaduanLabel,
    statusPengaduanClass,
    genderLabel(value) {
      const key = String(value || '').toUpperCase()
      if (key === 'L') return 'Laki-laki (L)'
      if (key === 'P') return 'Perempuan (P)'
      return '—'
    },
    petugasName(row) {
      if (!row) return '—'
      const oleh = row.diproses_oleh
      if (oleh && typeof oleh === 'object' && oleh.name) return oleh.name
      if (typeof oleh === 'string' && oleh) return oleh
      return '—'
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    goRekap() {
      const query = this.filters.tahun ? { tahun: this.filters.tahun } : {}
      this.$router.push({ path: '/admin/phijs/rekap', query })
    },
    buildQuery(extra = {}) {
      const query = { ...extra }
      const f = this.filters
      ;['status', 'tahun', 'bulan', 'jenis_kelamin', 'tanggal_dari', 'tanggal_sampai'].forEach((key) => {
        if (f[key] !== '' && f[key] !== null && f[key] !== undefined) query[key] = f[key]
      })
      const search = f.search.trim()
      if (search) query.search = search
      return query
    },
    async loadYears() {
      try {
        const rekap = await getPengaduanRekap()
        const years = new Set(this.yearOptions)
        ;(rekap.per_tahun || []).forEach((item) => {
          if (item && item.tahun) years.add(Number(item.tahun))
        })
        this.yearOptions = [...years].sort((a, b) => b - a)
      } catch (err) {
        if (this.authRedirect(err)) return
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getAdminPengaduan(this.buildQuery({ page: this.page, per_page: this.perPage }))
        this.rows = page.data
        this.total = page.total
        this.lastPage = Math.max(1, page.last_page)
        this.rangeFrom = page.from
        this.rangeTo = page.to
        if (this.page > this.lastPage) {
          this.page = this.lastPage
          await this.loadList()
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat arsip pengaduan.'
        this.rows = []
        this.total = 0
        this.lastPage = 1
        this.rangeFrom = 0
        this.rangeTo = 0
      } finally {
        this.loading = false
      }
    },
    selectStatus(value) {
      if (this.filters.status === value) return
      this.filters.status = value
      this.page = 1
      this.loadList()
    },
    onSearchInput() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.page = 1
        this.loadList()
      }, 350)
    },
    onFilterChange() {
      this.page = 1
      this.loadList()
    },
    onPerPageChange() {
      this.page = 1
      this.loadList()
    },
    resetFilters() {
      this.filters = {
        status: '',
        tahun: '',
        bulan: '',
        jenis_kelamin: '',
        tanggal_dari: '',
        tanggal_sampai: '',
        search: ''
      }
      this.page = 1
      this.loadList()
    },
    goPage(page) {
      if (page < 1 || page > this.lastPage || page === this.safePage) return
      this.page = page
      this.loadList()
    },
    async fetchDetail(row) {
      if (!row) return null
      try {
        const detail = await getAdminPengaduanItem(row.id)
        return detail || row
      } catch (err) {
        if (this.authRedirect(err)) return null
        return row
      }
    },
    async openInfo(row) {
      const detail = await this.fetchDetail(row)
      if (!detail) return
      this.infoRow = detail
      this.lampiranError = ''
      this.infoOpen = true
      this.followOpen = false
    },
    closeInfo() {
      this.infoOpen = false
      this.infoRow = null
      this.lampiranError = ''
    },
    async openFollowUp(row) {
      const detail = await this.fetchDetail(row)
      if (!detail) return
      this.followRow = detail
      this.followForm = {
        status: detail.status || 'baru',
        catatan_petugas: detail.catatan_petugas || ''
      }
      this.followError = ''
      this.infoOpen = false
      this.followOpen = true
    },
    closeFollowUp() {
      if (this.saving) return
      this.followOpen = false
      this.followRow = null
      this.followError = ''
    },
    async saveFollowUp() {
      if (!this.followRow) return
      if (!this.followForm.status) {
        this.followError = 'Status wajib dipilih.'
        return
      }
      this.saving = true
      this.followError = ''
      try {
        const updated = await updateAdminPengaduan(this.followRow.id, {
          status: this.followForm.status,
          catatan_petugas: this.followForm.catatan_petugas.trim() || null
        })
        const changed = this.followRow.status !== this.followForm.status
        this.notice = changed
          ? `Status pengaduan ${this.followRow.nomor_tiket} diubah menjadi ${statusPengaduanLabel(this.followForm.status)}.`
          : `Catatan pengaduan ${this.followRow.nomor_tiket} diperbarui (status tetap).`
        this.followOpen = false
        this.followRow = null
        if (updated && updated.id) {
          this.infoRow = updated
          this.infoOpen = true
        }
        await this.loadList()
        await this.loadYears()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.followError = err.message || 'Gagal menyimpan tindak lanjut.'
      } finally {
        this.saving = false
      }
    },
    async downloadLampiran(row) {
      if (!row) return
      this.downloading = true
      this.lampiranError = ''
      try {
        const result = await downloadPengaduanLampiran(row.id)
        const filename = result.filename || row.lampiran_nama || `lampiran-${row.nomor_tiket}.bin`
        downloadBlob(result.blob, filename)
      } catch (err) {
        if (this.authRedirect(err)) return
        this.lampiranError = err.status === 404
          ? 'Lampiran tidak ditemukan di server (mungkin sudah dihapus).'
          : (err.message || 'Gagal mengunduh lampiran.')
      } finally {
        this.downloading = false
      }
    },
    openDelete(row) {
      if (!row) return
      this.infoOpen = false
      this.followOpen = false
      this.deleteRow = row
      this.deleteError = ''
      this.deleteOpen = true
    },
    closeDelete() {
      if (this.deleting) return
      this.deleteOpen = false
      this.deleteRow = null
      this.deleteError = ''
    },
    async confirmDelete() {
      if (!this.deleteRow) return
      this.deleting = true
      this.deleteError = ''
      try {
        await deleteAdminPengaduan(this.deleteRow.id)
        this.notice = `Pengaduan ${this.deleteRow.nomor_tiket} dihapus.`
        this.deleteOpen = false
        this.deleteRow = null
        this.infoRow = null
        if (this.rows.length === 1 && this.page > 1) this.page -= 1
        await this.loadList()
        await this.loadYears()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.deleteError = err.message || 'Gagal menghapus pengaduan.'
      } finally {
        this.deleting = false
      }
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const result = await exportPengaduan(this.buildQuery())
        const parts = [this.filters.tahun || 'semua-tahun']
        if (this.filters.status) parts.push(this.filters.status)
        const filename = exportFilename('pengaduan', parts)
        downloadBlob(result.blob, filename)
        this.notice = 'Export .xlsx dimulai. Nama file mengikuti filter aktif.'
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal mengekspor pengaduan.'
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
