<template>
  <AdminLayout group="p3tk" title="Admin P3TK">
    <main class="p3a-page">
      <div class="p3a-head">
        <div>
          <h1 class="p3a-title">Data Pekerja Migran</h1>
          <p class="p3a-sub">
            {{ fmtNum(total) }} baris penempatan PMI. Nomor paspor adalah data pribadi —
            tersamar di tabel dan utuh hanya pada panel info. Status pekerja migran disimpan
            sebagai teks bebas, bukan pilihan tetap.
          </p>
        </div>
        <div class="p3a-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
          <button class="ds-btn ds-btn--outline" type="button" @click="openImport">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            Import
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
        <div class="p3a-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama pekerja..." @input="onSearchInput" />
          </div>
          <select v-model="filters.tahun" class="ds-select" @change="onFilterChange">
            <option value="">Semua tahun</option>
            <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
          </select>
          <select v-model="filters.negara_tujuan_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua negara</option>
            <option v-for="item in masters.negara" :key="item.id" :value="item.id">
              {{ item.nama }}
            </option>
          </select>
          <select v-model="filters.sektor_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua sektor</option>
            <option v-for="item in masters.sektor" :key="item.id" :value="item.id">
              {{ shortSector(item.label) }}
            </option>
          </select>
          <select v-model="filters.program_penempatan_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua program</option>
            <option v-for="item in masters.program" :key="item.id" :value="item.id">
              {{ shortProgram(item.nama) }}
            </option>
          </select>
          <select v-model="filters.jenis_kelamin" class="ds-select" @change="onFilterChange">
            <option value="">Semua JK</option>
            <option v-for="jk in jkOptions" :key="jk.value" :value="jk.value">{{ jk.label }}</option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">
            Reset
          </button>
        </div>
        <p class="ds-note" style="padding: 0 16px 14px;">
          Filter dan pencarian diproses server; tabel menerima 15 baris per halaman.
          Perubahan status memakai teks bebas sesuai sumber data.
        </p>
      </div>

      <section class="ds-card p3a-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Pekerja Migran</h2>
            <p class="ds-section-sub">
              {{ fmtNum(total) }} baris cocok &middot; periode {{ periodLabel }}
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data pekerja migran...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table p3a-pmi-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>ID penempatan</th>
                <th>Tahun</th>
                <th>Negara</th>
                <th>Sektor</th>
                <th>Program</th>
                <th>Umur</th>
                <th>Status</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="p3a-name">{{ row.nama || 'Nama belum diisi' }}</div>
                  <div class="p3a-name-sub">Paspor {{ maskPassport(row.no_paspor) }}</div>
                  <div class="p3a-cell-sub">
                    {{ row.negara_tujuan?.nama || 'Negara —' }}
                    &middot; {{ shortSector(row.sektor?.label) }}
                    &middot; {{ row.umur || 'umur —' }}
                    &middot; {{ row.status || 'status —' }}
                  </div>
                </td>
                <td class="p3a-muted">{{ row.id_penempatan || '—' }}</td>
                <td class="p3a-muted">{{ row.tahun || '—' }}</td>
                <td class="p3a-muted">{{ row.negara_tujuan?.nama || '—' }}</td>
                <td class="p3a-muted" :title="row.sektor?.label || ''">
                  {{ shortSector(row.sektor?.label) }}
                </td>
                <td class="p3a-muted" :title="row.program_penempatan?.nama || ''">
                  {{ shortProgram(row.program_penempatan?.nama) }}
                </td>
                <td class="p3a-muted">{{ row.umur ?? '—' }}</td>
                <td>
                  <span class="ds-badge ds-badge--outline">{{ row.status || '—' }}</span>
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
              <tr v-if="!rows.length">
                <td colspan="9" class="p3a-empty">
                  Tidak ada pekerja migran yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="p3a-table-foot">
          <span>
            Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari
            {{ fmtNum(total) }} PMI
            <template v-if="filtersActive"> (filter aktif)</template>
          </span>
          <div class="p3a-foot-right">
            <span>15 / halaman</span>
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
          Nomor paspor adalah data pribadi: disamarkan di tabel dan utuh hanya di panel
          info. Label sektor panjang diringkas di tabel; label penuh tampil saat kursor
          diarahkan.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Pekerja Migran' : 'Edit Pekerja Migran' }}</h3>
            <p class="ds-modal-sub">
              Dua field wajib: ID penempatan dan nama. Field lain boleh kosong bila belum
              tercatat.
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

          <div class="p3a-form-section">
            <h4>Penempatan</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">ID penempatan *</span>
                <input v-model="form.id_penempatan" class="ds-input" type="text" placeholder="PMI-2026-003" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tahun</span>
                <input v-model="form.tahun" class="ds-input" type="number" min="1900" max="2100" step="1" placeholder="2026" />
              </label>
              <label class="ds-field p3a-field-wide">
                <span class="ds-label">Nama lengkap *</span>
                <input v-model="form.nama" class="ds-input" type="text" placeholder="Nama sesuai paspor" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Negara tujuan</span>
                <select v-model="form.negara_tujuan_id" class="ds-select">
                  <option value="">Pilih negara...</option>
                  <option v-for="item in masters.negara" :key="item.id" :value="item.id">
                    {{ item.nama }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Sektor</span>
                <select v-model="form.sektor_id" class="ds-select">
                  <option value="">Pilih sektor...</option>
                  <option v-for="item in masters.sektor" :key="item.id" :value="item.id">
                    {{ shortSector(item.label) }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Program penempatan</span>
                <select v-model="form.program_penempatan_id" class="ds-select">
                  <option value="">Pilih program...</option>
                  <option v-for="item in masters.program" :key="item.id" :value="item.id">
                    {{ item.nama }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Jabatan</span>
                <input v-model="form.jabatan" class="ds-input" type="text" placeholder="mis. Caregiver" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Status</span>
                <input v-model="form.status" class="ds-input" type="text" list="p3a-pmi-status" placeholder="mis. E-PMI" />
                <datalist id="p3a-pmi-status">
                  <option value="E-PMI"></option>
                  <option value="Aktif"></option>
                  <option value="Diproses"></option>
                  <option value="Selesai"></option>
                </datalist>
                <span class="p3a-form-hint">Teks bebas, mengikuti sumber data.</span>
              </label>
              <label class="ds-field">
                <span class="ds-label">Pemberi kerja</span>
                <input v-model="form.pemberi_kerja" class="ds-input" type="text" placeholder="Nama perusahaan di negara tujuan" />
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Identitas &amp; asal</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Jenis kelamin</span>
                <select v-model="form.jenis_kelamin" class="ds-select">
                  <option value="">Pilih L/P...</option>
                  <option v-for="jk in jkOptions" :key="jk.value" :value="jk.value">{{ jk.label }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Umur</span>
                <input v-model="form.umur" class="ds-input" type="number" min="15" max="80" step="1" placeholder="26" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Asal kabupaten/kota</span>
                <input v-model="form.asal_kabupaten" class="ds-input" type="text" placeholder="Banjarmasin" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Asal provinsi</span>
                <input v-model="form.asal_provinsi" class="ds-input" type="text" placeholder="Kalimantan Selatan" />
              </label>
              <label class="ds-field">
                <span class="ds-label">P3MI / agency</span>
                <input v-model="form.p3mi" class="ds-input" type="text" placeholder="Nama P3MI" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Agency</span>
                <input v-model="form.agency" class="ds-input" type="text" placeholder="Nama agency di luar negeri" />
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Dokumen &amp; E-PMI</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">No paspor (PII)</span>
                <input v-model="form.no_paspor" class="ds-input" type="text" placeholder="B 1234****" />
              </label>
              <label class="ds-field">
                <span class="ds-label">ID rekomendasi paspor</span>
                <input v-model="form.id_rekom_paspor" class="ds-input" type="text" placeholder="Nomor rekomendasi" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal E-PMI</span>
                <input v-model="form.tanggal_epmi" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Berakhir E-PMI</span>
                <input v-model="form.tanggal_berakhir_epmi" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">PK baru</span>
                <input v-model="form.pk_baru" class="ds-input" type="text" placeholder="Kosong bila tidak ada" />
              </label>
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
            <h3 class="ds-modal-title">{{ info.nama || 'Pekerja Migran' }}</h3>
            <p class="ds-modal-sub">
              {{ info.id_penempatan || 'ID belum diisi' }} &middot;
              {{ info.negara_tujuan?.nama || 'Negara belum diisi' }} &middot;
              {{ info.tahun || 'tahun —' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="detailLoading" class="ds-loading" style="padding: 10px 0;">
            <span class="ds-spin"></span>
            Memuat detail...
          </div>
          <div v-else-if="detailError" class="ds-callout ds-callout--amber ds-mb-16">
            <span>{{ detailError }}</span>
          </div>

          <div class="ds-detail-section">
            <h4>Penempatan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">ID penempatan</div>
                <div class="ds-detail-value">{{ info.id_penempatan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun</div>
                <div class="ds-detail-value">{{ info.tahun || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Negara tujuan</div>
                <div class="ds-detail-value">{{ info.negara_tujuan?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Sektor</div>
                <div class="ds-detail-value">{{ info.sektor?.label || info.sektor?.kode || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Program</div>
                <div class="ds-detail-value">{{ info.program_penempatan?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jabatan</div>
                <div class="ds-detail-value">{{ info.jabatan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">P3MI</div>
                <div class="ds-detail-value">{{ info.p3mi || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Agency</div>
                <div class="ds-detail-value">{{ info.agency || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Pemberi kerja</div>
                <div class="ds-detail-value">{{ info.pemberi_kerja || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status</div>
                <div class="ds-detail-value">{{ info.status || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Identitas</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama</div>
                <div class="ds-detail-value">{{ info.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jenis kelamin</div>
                <div class="ds-detail-value">{{ info.jenis_kelamin || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Umur</div>
                <div class="ds-detail-value">{{ info.umur ?? '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Pendidikan</div>
                <div class="ds-detail-value">{{ info.pendidikan?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Asal kabupaten/kota</div>
                <div class="ds-detail-value">{{ info.asal_kabupaten || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Asal provinsi</div>
                <div class="ds-detail-value">{{ info.asal_provinsi || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Dokumen</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">
                  No paspor <span class="p3a-pii">PII</span>
                </div>
                <div class="ds-detail-value">{{ info.no_paspor || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">ID rekomendasi paspor</div>
                <div class="ds-detail-value">{{ info.id_rekom_paspor || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal E-PMI</div>
                <div class="ds-detail-value">{{ info.tanggal_epmi ? fmtDate(info.tanggal_epmi) : '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Berakhir E-PMI</div>
                <div class="ds-detail-value">{{ info.tanggal_berakhir_epmi ? fmtDate(info.tanggal_berakhir_epmi) : '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">PK baru</div>
                <div class="ds-detail-value">{{ info.pk_baru || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Catatan sistem</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Sumber berkas</div>
                <div class="ds-detail-value">{{ info.sumber_file || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Dibuat</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.created_at) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.updated_at) }}</div>
              </div>
            </div>
          </div>

          <div class="ds-callout ds-callout--navy" style="margin-bottom: 0;">
            <span>
              Nomor paspor utuh hanya tersedia di area admin. Statistik publik memakai
              agregat negara, sektor, dan program tanpa identitas pribadi.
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

    <!-- ============ Import ============ -->
    <div v-if="importOpen" class="ds-modal-backdrop" @click.self="closeImport">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Import Pekerja Migran</h3>
            <p class="ds-modal-sub">Dua format: .xlsx biasa dan HTML-as-.xls (SISKOTKLN).</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeImport">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="importError" class="ds-callout ds-callout--red ds-mb-16">
            <span>{{ importError }}</span>
          </div>

          <div class="p3a-import-card">
            <div class="p3a-import-file">
              <input ref="fileInput" class="ds-input" type="file" accept=".xlsx,.xls" @change="onFileChange" />
            </div>
            <div v-if="importFile" class="p3a-import-name ds-mt-8">
              {{ importFile.name }} &middot; {{ fileSizeLabel }}
            </div>
            <p class="p3a-import-note">
              Berkas .xls yang sebenarnya berisi HTML dari ekspor SISKOTKLN tetap diterima.
              Import idempoten: file yang sama memperbarui baris, bukan menggandakan.
            </p>
          </div>

          <label class="ds-field ds-mt-16">
            <span class="ds-label">Tahun (opsional)</span>
            <input v-model="importTahun" class="ds-input" type="number" min="1900" max="2100" step="1" placeholder="Kosong = ikuti isi berkas" />
            <span class="p3a-form-hint">Isi hanya bila ingin menimpa periode yang terbaca dari berkas.</span>
          </label>

          <div v-if="importResult" class="p3a-import-result">
            <h5>Hasil import</h5>
            <p>{{ importResult.message || 'Import selesai.' }}</p>
            <ul v-if="importSummary.length" class="p3a-import-list">
              <li v-for="item in importSummary" :key="item.label">
                {{ item.label }}: <strong>{{ item.value }}</strong>
              </li>
            </ul>
            <pre v-if="importRaw" class="p3a-import-json">{{ importRaw }}</pre>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" @click="closeImport">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="importing || !importFile" @click="submitImport">
            {{ importing ? 'Mengunggah...' : 'Mulai import' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal" style="max-width: 460px;">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus pekerja migran?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama || 'Baris ini' }}</strong>
            ({{ deleteTarget?.id_penempatan || 'ID —' }}) akan dihapus. Statistik publik
            dihitung ulang oleh server.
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
  getAdminPmi,
  getPmiDetail,
  createPmi,
  updatePmi,
  deletePmi,
  getPmiYears,
  getPmiMasters,
  importPmi,
  exportPmi,
  downloadBlobFile,
  JK_OPTIONS,
  fmtNum,
  fmtDate,
  fmtDateTime,
  fmtIsoDate,
  shortSector,
  maskPassport,
  safeFilePart,
  todayISO
} from '../p3tkApi'

const EMPTY_FORM = () => ({
  id_penempatan: '',
  nama: '',
  tahun: new Date().getFullYear(),
  negara_tujuan_id: '',
  sektor_id: '',
  program_penempatan_id: '',
  jenis_kelamin: '',
  umur: '',
  jabatan: '',
  p3mi: '',
  agency: '',
  asal_kabupaten: '',
  asal_provinsi: '',
  status: '',
  no_paspor: '',
  id_rekom_paspor: '',
  tanggal_epmi: '',
  tanggal_berakhir_epmi: '',
  pk_baru: '',
  pemberi_kerja: ''
})

export default {
  name: 'P3tkAdminPmiView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      rows: [],
      total: 0,
      lastPage: 1,
      page: 1,
      rangeFrom: 0,
      rangeTo: 0,
      filters: {
        search: '',
        tahun: '',
        negara_tujuan_id: '',
        sektor_id: '',
        program_penempatan_id: '',
        jenis_kelamin: ''
      },
      years: [],
      masters: { negara: [], sektor: [], program: [] },
      jkOptions: JK_OPTIONS,
      searchTimer: null,
      exporting: false,
      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      infoOpen: false,
      info: {},
      detailLoading: false,
      detailError: '',
      importOpen: false,
      importFile: null,
      importTahun: '',
      importing: false,
      importError: '',
      importResult: null,
      deleteOpen: false,
      deleteTarget: null,
      deleting: false,
      deleteError: ''
    }
  },
  computed: {
    filtersActive() {
      return Boolean(
        String(this.filters.search || '').trim() ||
        this.filters.tahun ||
        this.filters.negara_tujuan_id ||
        this.filters.sektor_id ||
        this.filters.program_penempatan_id ||
        this.filters.jenis_kelamin
      )
    },
    yearOptions() {
      const set = new Set(this.years)
      this.rows.forEach((row) => {
        const year = Number(row.tahun)
        if (year) set.add(year)
      })
      return [...set].sort((a, b) => b - a)
    },
    periodLabel() {
      if (this.filters.tahun) return `tahun ${this.filters.tahun}`
      return 'seluruh periode'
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
    },
    fileSizeLabel() {
      if (!this.importFile) return ''
      const kb = Math.round(this.importFile.size / 1024)
      return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
    },
    importSummary() {
      const data = this.importResult && this.importResult.data
      if (!data || typeof data !== 'object' || Array.isArray(data)) return []
      return Object.entries(data)
        .filter(([, value]) => ['number', 'string', 'boolean'].includes(typeof value))
        .map(([key, value]) => ({
          label: key.replace(/_/g, ' '),
          value: String(value)
        }))
    },
    importRaw() {
      const data = this.importResult && this.importResult.data
      if (!data || typeof data !== 'object') return ''
      const text = JSON.stringify(data, null, 2)
      return text.length > 1400 ? '' : text
    }
  },
  async created() {
    await this.loadOptions()
    await this.loadList()
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateTime,
    shortSector,
    maskPassport,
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
    shortProgram(value) {
      const text = String(value || '').trim()
      if (!text) return '—'
      if (text.length <= 18) return text
      return `${text.slice(0, 16)}…`
    },
    activeQuery() {
      return {
        search: String(this.filters.search || '').trim(),
        tahun: this.filters.tahun,
        negara_tujuan_id: this.filters.negara_tujuan_id,
        sektor_id: this.filters.sektor_id,
        program_penempatan_id: this.filters.program_penempatan_id,
        jenis_kelamin: this.filters.jenis_kelamin
      }
    },
    async loadOptions() {
      try {
        const [years, masters] = await Promise.all([getPmiYears(), getPmiMasters()])
        this.years = Array.isArray(years) ? years : []
        this.masters = masters || { negara: [], sektor: [], program: [] }
      } catch (err) {
        if (this.authRedirect(err)) return
        // Filter tetap bisa dipakai dengan tahun dari data yang tampil.
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getAdminPmi({ ...this.activeQuery(), page: this.page })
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
        this.error = err.message || 'Gagal memuat data pekerja migran.'
        this.rows = []
        this.total = 0
        this.lastPage = 1
        this.rangeFrom = 0
        this.rangeTo = 0
      } finally {
        this.loading = false
      }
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
    resetFilters() {
      this.filters.search = ''
      this.filters.tahun = ''
      this.filters.negara_tujuan_id = ''
      this.filters.sektor_id = ''
      this.filters.program_penempatan_id = ''
      this.filters.jenis_kelamin = ''
      this.page = 1
      this.loadList()
    },
    goPage(page) {
      if (page < 1 || page > this.lastPage || page === this.safePage) return
      this.page = page
      this.loadList()
    },
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      if (this.yearOptions.length) this.form.tahun = this.yearOptions[0]
      this.formError = ''
      this.formOpen = true
    },
    openEdit(row) {
      this.infoOpen = false
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        id_penempatan: row.id_penempatan || '',
        nama: row.nama || '',
        tahun: row.tahun ?? '',
        negara_tujuan_id: row.negara_tujuan_id ?? '',
        sektor_id: row.sektor_id ?? '',
        program_penempatan_id: row.program_penempatan_id ?? '',
        jenis_kelamin: row.jenis_kelamin || '',
        umur: row.umur ?? '',
        jabatan: row.jabatan || '',
        p3mi: row.p3mi || '',
        agency: row.agency || '',
        asal_kabupaten: row.asal_kabupaten || '',
        asal_provinsi: row.asal_provinsi || '',
        status: row.status || '',
        no_paspor: row.no_paspor || '',
        id_rekom_paspor: row.id_rekom_paspor || '',
        tanggal_epmi: fmtIsoDate(row.tanggal_epmi),
        tanggal_berakhir_epmi: fmtIsoDate(row.tanggal_berakhir_epmi),
        pk_baru: row.pk_baru ?? '',
        pemberi_kerja: row.pemberi_kerja || ''
      }
      this.formError = ''
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    buildPayload() {
      const orNull = (value) => {
        const text = String(value ?? '').trim()
        return text ? text : null
      }
      const numOrNull = (value) => {
        const text = String(value ?? '').trim()
        if (!text) return null
        const n = Number(text)
        return Number.isFinite(n) ? n : null
      }
      return {
        id_penempatan: String(this.form.id_penempatan || '').trim(),
        nama: String(this.form.nama || '').trim(),
        tahun: numOrNull(this.form.tahun),
        negara_tujuan_id: numOrNull(this.form.negara_tujuan_id),
        sektor_id: numOrNull(this.form.sektor_id),
        program_penempatan_id: numOrNull(this.form.program_penempatan_id),
        jenis_kelamin: this.form.jenis_kelamin || null,
        umur: numOrNull(this.form.umur),
        jabatan: orNull(this.form.jabatan),
        p3mi: orNull(this.form.p3mi),
        agency: orNull(this.form.agency),
        asal_kabupaten: orNull(this.form.asal_kabupaten),
        asal_provinsi: orNull(this.form.asal_provinsi),
        status: orNull(this.form.status),
        no_paspor: orNull(this.form.no_paspor),
        id_rekom_paspor: orNull(this.form.id_rekom_paspor),
        tanggal_epmi: orNull(this.form.tanggal_epmi),
        tanggal_berakhir_epmi: orNull(this.form.tanggal_berakhir_epmi),
        pk_baru: orNull(this.form.pk_baru),
        pemberi_kerja: orNull(this.form.pemberi_kerja)
      }
    },
    validateForm() {
      if (!String(this.form.id_penempatan || '').trim()) return 'ID penempatan wajib diisi.'
      if (!String(this.form.nama || '').trim()) return 'Nama pekerja wajib diisi.'
      const tahun = String(this.form.tahun ?? '').trim()
      if (tahun && (!Number.isFinite(Number(tahun)) || Number(tahun) < 1900 || Number(tahun) > 2100)) {
        return 'Tahun harus berupa angka yang wajar (1900–2100).'
      }
      const umur = String(this.form.umur ?? '').trim()
      if (umur && (!Number.isFinite(Number(umur)) || Number(umur) < 15 || Number(umur) > 100)) {
        return 'Umur harus berupa angka 15–100.'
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
          await createPmi(this.buildPayload())
          this.formOpen = false
          this.page = 1
          await this.loadList()
          this.setNotice('Pekerja migran berhasil ditambahkan.')
        } else {
          await updatePmi(this.editingId, this.buildPayload())
          this.formOpen = false
          await this.loadList()
          this.setNotice('Pekerja migran berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan pekerja migran.'
        }
      } finally {
        this.saving = false
      }
    },
    async openInfo(row) {
      this.info = { ...row }
      this.detailError = ''
      this.detailLoading = true
      this.infoOpen = true
      try {
        const detail = await getPmiDetail(row.id)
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
        await deletePmi(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        this.setNotice('Pekerja migran berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus pekerja migran.'
        }
      } finally {
        this.deleting = false
      }
    },
    openImport() {
      this.importFile = null
      this.importTahun = this.filters.tahun || ''
      this.importError = ''
      this.importResult = null
      this.importOpen = true
      this.$nextTick(() => {
        if (this.$refs.fileInput) this.$refs.fileInput.value = ''
      })
    },
    closeImport() {
      if (this.importing) return
      this.importOpen = false
    },
    onFileChange(event) {
      const file = event.target.files && event.target.files[0]
      this.importFile = file || null
      this.importError = ''
      this.importResult = null
    },
    async submitImport() {
      if (!this.importFile) {
        this.importError = 'Pilih berkas .xlsx atau .xls terlebih dahulu.'
        return
      }
      this.importing = true
      this.importError = ''
      this.importResult = null
      try {
        const payload = await importPmi(this.importFile, this.importTahun)
        this.importResult = payload || { message: 'Import selesai.' }
        await this.loadList()
        this.setNotice('Import pekerja migran selesai.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.importError = err.message || 'Gagal mengimpor berkas pekerja migran.'
        }
      } finally {
        this.importing = false
      }
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const result = await exportPmi(this.activeQuery())
        const parts = [
          'data-pmi',
          this.filters.tahun || 'semua-tahun',
          this.filters.jenis_kelamin ? `jk-${this.filters.jenis_kelamin}` : 'semua-jk'
        ]
        const filename = `${parts.map((part) => safeFilePart(part)).join('-')}-${todayISO()}.xlsx`
        downloadBlobFile(result.blob, filename)
        this.setNotice(`Export selesai: ${filename}`)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal mengekspor data pekerja migran.'
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
