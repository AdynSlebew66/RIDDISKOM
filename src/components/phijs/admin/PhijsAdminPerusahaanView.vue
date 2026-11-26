<template>
  <AdminLayout group="phijs" title="Admin Hubungan &amp; Jamsos">
    <main class="pha-page">
      <div class="pha-head">
        <div>
          <h1 class="pha-title">Data Perusahaan PHIJS</h1>
          <p class="pha-sub">
            {{ fmtNum(total) }} perusahaan{{ filterPeriodeLabel ? ` pada periode ${filterPeriodeLabel}` : '' }}.
            Termasuk yang belum terbit. Total TK, TKA, dan grand total dihitung server
            (read-only); daftar memuat 15 baris per halaman.
          </p>
        </div>
        <div class="pha-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
          <button class="ds-btn ds-btn--outline" type="button" @click="goImport">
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
        <div class="pha-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama / NIB..." @input="onSearchInput" />
          </div>
          <select v-model="filters.periode_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua periode</option>
            <option v-for="item in periodeOptions" :key="item.id" :value="item.id">
              {{ periodeOptionLabel(item) }}
            </option>
          </select>
          <select v-model="filters.tahun" class="ds-select" @change="onFilterChange">
            <option value="">Semua tahun</option>
            <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
          </select>
          <select v-model="filters.bulan" class="ds-select" @change="onFilterChange">
            <option value="">Semua bulan</option>
            <option v-for="bulan in bulanOptions" :key="bulan.value" :value="bulan.value">
              {{ bulan.label }}
            </option>
          </select>
          <select v-model="filters.kecamatan_id" class="ds-select" @change="onKecamatanFilter">
            <option value="">Semua kecamatan</option>
            <option v-for="item in kecamatanOptions" :key="item.id" :value="item.id">{{ item.nama }}</option>
          </select>
          <select v-model="filters.kelurahan_id" class="ds-select" :disabled="!filters.kecamatan_id">
            <option value="">Semua kelurahan</option>
            <option v-for="item in filterKelurahan" :key="item.id" :value="item.id">
              {{ kelurahanName(item) }}
            </option>
          </select>
          <input
            v-model="sektorInput"
            class="ds-input"
            list="pha-sektor-options"
            type="text"
            placeholder="Sektor..."
            @change="onSektorFilter"
          />
          <select v-model="filters.klasifikasi" class="ds-select" @change="onFilterChange">
            <option value="">Semua klasifikasi</option>
            <option v-for="item in klasifikasiOptions" :key="item" :value="item">{{ item }}</option>
          </select>
          <select v-model="filters.pp" class="ds-select" @change="onFilterChange">
            <option value="">PP: semua</option>
            <option value="Ya">PP: Ya</option>
            <option value="Tidak">PP: Tidak</option>
          </select>
          <select v-model="filters.pkb" class="ds-select" @change="onFilterChange">
            <option value="">PKB: semua</option>
            <option value="Ya">PKB: Ya</option>
            <option value="Tidak">PKB: Tidak</option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">
            Reset
          </button>
        </div>
        <p class="pha-filter-note">
          Filter klasifikasi, PP, dan PKB hanya tersedia di admin. Kelurahan mengikuti
          kecamatan; sektor dipilih dari daftar resmi 1.034 sektor.
        </p>
      </div>

      <section class="ds-card pha-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Perusahaan</h2>
            <p class="ds-section-sub">
              {{ fmtNum(total) }} baris cocok
              <template v-if="filterPeriodeLabel"> &middot; periode {{ filterPeriodeLabel }}</template>
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data perusahaan...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table pha-perusahaan-table">
            <thead>
              <tr>
                <th>Perusahaan</th>
                <th>Kecamatan</th>
                <th>Sektor</th>
                <th>Klasifikasi</th>
                <th class="is-num">TK</th>
                <th>PP</th>
                <th>PKB</th>
                <th>Publik</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="pha-name">{{ row.nama_perusahaan || 'Nama belum diisi' }}</div>
                  <div class="pha-name-sub">NIB {{ row.nib || '—' }}</div>
                  <div class="pha-cell-sub">
                    {{ row.kecamatan || 'Kecamatan —' }} / {{ kelurahanName({ nama: row.kelurahan }) }}
                    &middot; {{ shortSector(row.sektor, 34) }}
                    &middot; {{ row.klasifikasi || 'Belum Input Data' }}
                    &middot; TK {{ fmtNum(row.total_tk) }}
                    &middot; PP {{ row.pp || '—' }} / PKB {{ row.pkb || '—' }}
                    &middot; {{ row.is_publik ? 'Terbit' : 'Draf' }}
                  </div>
                </td>
                <td class="pha-muted">
                  {{ shortKecamatan(row.kecamatan) }}
                  <div class="pha-name-sub">{{ kelurahanName({ nama: row.kelurahan }) }}</div>
                </td>
                <td class="pha-muted" :title="row.sektor">{{ shortSector(row.sektor, 30) }}</td>
                <td>
                  <span class="ds-badge ds-badge--outline">{{ row.klasifikasi || 'Belum Input Data' }}</span>
                </td>
                <td class="is-num pha-strong">{{ fmtNum(row.total_tk) }}</td>
                <td class="pha-muted">{{ row.pp || '—' }}</td>
                <td class="pha-muted">{{ row.pkb || '—' }}</td>
                <td>
                  <span class="ds-badge" :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--gray'">
                    {{ row.is_publik ? 'Terbit' : 'Draf' }}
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
              <tr v-if="!rows.length">
                <td colspan="9" class="pha-empty">
                  Tidak ada perusahaan yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pha-table-foot">
          <span>
            Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari
            {{ fmtNum(total) }} perusahaan
            <template v-if="filtersActive"> (filter aktif)</template>
          </span>
          <div class="pha-foot-right">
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
          Publikasi dilakukan per periode, bukan per baris. Tanda Terbit/Draf di tabel
          mengikuti status periode; penerbitan massal ada di menu Periode. Export memuat
          data utuh termasuk kontak — hanya untuk penggunaan internal.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Perusahaan PHIJS' : 'Edit Perusahaan PHIJS' }}</h3>
            <p class="ds-modal-sub">
              Wajib: periode dan nama perusahaan. Total TK dihitung otomatis oleh server.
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

          <div class="pha-form-section">
            <h4>Periode &amp; identitas</h4>
            <div class="pha-form-grid">
              <label class="ds-field">
                <span class="ds-label">Periode *</span>
                <select v-model="form.periode_id" class="ds-select">
                  <option value="">Pilih periode...</option>
                  <option v-for="item in periodeOptions" :key="item.id" :value="item.id">
                    {{ periodeOptionLabel(item) }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal pendaftaran</span>
                <input v-model="form.tgl_pendaftaran" class="ds-input" type="date" />
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Nama perusahaan *</span>
                <input v-model="form.nama_perusahaan" class="ds-input" type="text" maxlength="255" placeholder="Nama perusahaan" />
              </label>
              <label class="ds-field">
                <span class="ds-label">NIB</span>
                <input v-model="form.nib" class="ds-input" type="text" maxlength="60" placeholder="Nomor induk berusaha" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Kode pendaftaran</span>
                <input v-model="form.kode_pendaftaran" class="ds-input" type="text" maxlength="120" placeholder="Kode pendaftaran" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Telp</span>
                <input v-model="form.telp" class="ds-input" type="text" maxlength="30" placeholder="0511xxxxxx" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Email</span>
                <input v-model="form.email" class="ds-input" type="email" maxlength="120" placeholder="email@perusahaan.id" />
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Alamat</span>
                <input v-model="form.alamat" class="ds-input" type="text" maxlength="255" placeholder="Alamat perusahaan" />
              </label>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Wilayah &amp; usaha</h4>
            <div class="pha-form-grid">
              <label class="ds-field">
                <span class="ds-label">Kecamatan</span>
                <select v-model="form.kecamatan_id" class="ds-select" @change="onFormKecamatan">
                  <option value="">Pilih kecamatan...</option>
                  <option v-for="item in kecamatanOptions" :key="item.id" :value="item.id">{{ item.nama }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Kelurahan</span>
                <select v-model="form.kelurahan_id" class="ds-select" :disabled="!form.kecamatan_id">
                  <option value="">Pilih kelurahan...</option>
                  <option v-for="item in formKelurahan" :key="item.id" :value="item.id">
                    {{ kelurahanName(item) }}
                  </option>
                </select>
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Sektor</span>
                <input
                  v-model="form.sektor_nama"
                  class="ds-input"
                  list="pha-sektor-options"
                  type="text"
                  placeholder="Ketik untuk mencari sektor..."
                  @change="syncFormSektor"
                />
                <span class="pha-form-hint">
                  Pilih dari daftar resmi. Sektor tidak wajib; kosongkan bila tidak tercatat.
                </span>
              </label>
              <label class="ds-field">
                <span class="ds-label">Klasifikasi</span>
                <select v-model="form.klasifikasi" class="ds-select">
                  <option v-for="item in klasifikasiOptions" :key="item" :value="item">{{ item }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Status kepemilikan</span>
                <input v-model="form.status_kepemilikan" class="ds-input" type="text" maxlength="60" placeholder="mis. Swasta / Persero" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Permodalan</span>
                <input v-model="form.permodalan" class="ds-input" type="text" maxlength="60" placeholder="mis. PMDN / PMA" />
              </label>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Tenaga kerja</h4>
            <div class="pha-form-grid pha-form-grid--4">
              <label class="ds-field">
                <span class="ds-label">Pria</span>
                <input v-model.number="form.pria" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Wanita</span>
                <input v-model.number="form.wanita" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">TKA pria</span>
                <input v-model.number="form.tka_pria" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">TKA wanita</span>
                <input v-model.number="form.tka_wanita" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Disabilitas L</span>
                <input v-model.number="form.disabilitas_pria" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Disabilitas P</span>
                <input v-model.number="form.disabilitas_wanita" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">PKWTT L</span>
                <input v-model.number="form.pkwtt_pria" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">PKWT L</span>
                <input v-model.number="form.pkwt_pria" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">PKWTT P</span>
                <input v-model.number="form.pkwtt_wanita" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
              <label class="ds-field">
                <span class="ds-label">PKWT P</span>
                <input v-model.number="form.pkwt_wanita" class="ds-input" type="number" min="0" step="1" placeholder="0" />
              </label>
            </div>
            <div class="pha-form-total">
              <span>Total TK <strong>{{ fmtNum(formTotals.total_tk) }}</strong></span>
              <span class="pha-form-total-sep">&middot;</span>
              <span>TKA <strong>{{ fmtNum(formTotals.total_tka) }}</strong></span>
              <span class="pha-form-total-sep">&middot;</span>
              <span>Grand total <strong>{{ fmtNum(formTotals.grand_total) }}</strong></span>
              <span class="pha-form-total-sep">&middot;</span>
              <span class="pha-muted">otomatis dihitung server</span>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Hubungan industrial</h4>
            <div class="pha-form-grid">
              <label class="ds-field">
                <span class="ds-label">PP</span>
                <select v-model="form.pp" class="ds-select">
                  <option value="Tidak">Tidak</option>
                  <option value="Ya">Ya</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">PKB</span>
                <select v-model="form.pkb" class="ds-select">
                  <option value="Tidak">Tidak</option>
                  <option value="Ya">Ya</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Masa berlaku</span>
                <input v-model="form.masa_berlaku" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">No. HP pengelola</span>
                <input v-model="form.no_hp_pengelola" class="ds-input" type="text" maxlength="30" placeholder="08xx xxxx xxxx" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Nama pemilik</span>
                <input v-model="form.nama_pemilik" class="ds-input" type="text" maxlength="150" placeholder="Nama pemilik" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Nama pengurus</span>
                <input v-model="form.nama_pengurus" class="ds-input" type="text" maxlength="150" placeholder="Nama pengurus" />
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Alamat pemilik</span>
                <input v-model="form.alamat_pemilik" class="ds-input" type="text" maxlength="255" placeholder="Alamat pemilik" />
              </label>
              <label class="ds-field pha-field-wide">
                <span class="ds-label">Alamat pengurus</span>
                <input v-model="form.alamat_pengurus" class="ds-input" type="text" maxlength="255" placeholder="Alamat pengurus" />
              </label>
            </div>
            <p class="pha-form-hint">
              PP/PKB, masa berlaku, status kepemilikan, dan permodalan adalah data lanjutan.
              Publikasi tidak diubah dari form ini karena berlaku per periode.
            </p>
          </div>
        </div>

        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="saving" @click="closeForm">Batal</button>
          <button class="ds-btn ds-btn--navy" type="button" :disabled="saving" @click="saveForm">
            <span v-if="saving" class="ds-spin"></span>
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
            <h3 class="ds-modal-title">{{ infoRow?.nama_perusahaan || 'Perusahaan' }}</h3>
            <p class="ds-modal-sub">
              Perusahaan PHIJS &middot; {{ infoRow ? periodeLabel(infoRow.periode) : '—' }}
              &middot; {{ infoRow?.klasifikasi || 'Belum Input Data' }}
            </p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div v-if="infoRow" class="ds-modal-body">
          <p class="ds-note ds-mb-16">
            Info lengkap satu perusahaan PHIJS. Total TK dihitung backend (read-only).
            Kontak pemilik dan pengelola adalah data pribadi.
          </p>

          <div class="pha-form-section">
            <h4>Identitas</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama perusahaan</div>
                <div class="ds-detail-value">{{ infoRow.nama_perusahaan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">NIB</div>
                <div class="ds-detail-value">{{ infoRow.nib || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kode pendaftaran</div>
                <div class="ds-detail-value">{{ infoRow.kode_pendaftaran || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal pendaftaran</div>
                <div class="ds-detail-value">{{ fmtDate(infoRow.tgl_pendaftaran) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Periode</div>
                <div class="ds-detail-value">{{ periodeLabel(infoRow.periode) || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(infoRow.updated_at) }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Wilayah</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kecamatan</div>
                <div class="ds-detail-value">{{ infoRow.kecamatan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kelurahan</div>
                <div class="ds-detail-value">{{ kelurahanName({ nama: infoRow.kelurahan }) }}</div>
              </div>
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Alamat</div>
                <div class="ds-detail-value">{{ infoRow.alamat || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Usaha</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Sektor</div>
                <div class="ds-detail-value">{{ infoRow.sektor || 'Sektor tidak tercatat' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Klasifikasi</div>
                <div class="ds-detail-value">{{ infoRow.klasifikasi || 'Belum Input Data' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status kepemilikan</div>
                <div class="ds-detail-value">{{ infoRow.status_kepemilikan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Permodalan</div>
                <div class="ds-detail-value">{{ infoRow.permodalan || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Tenaga kerja</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Pria / wanita</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.pria) }} / {{ fmtNum(infoRow.wanita) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Total TK</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.total_tk) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">TKA L / P</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.tka_pria) }} / {{ fmtNum(infoRow.tka_wanita) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Grand total</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.grand_total) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Disabilitas L / P</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.disabilitas_pria) }} / {{ fmtNum(infoRow.disabilitas_wanita) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">PKWTT L / P</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.pkwtt_pria) }} / {{ fmtNum(infoRow.pkwtt_wanita) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">PKWT L / P</div>
                <div class="ds-detail-value">{{ fmtNum(infoRow.pkwt_pria) }} / {{ fmtNum(infoRow.pkwt_wanita) }}</div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Hubungan industrial</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">PP / PKB</div>
                <div class="ds-detail-value">{{ infoRow.pp || '—' }} / {{ infoRow.pkb || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Masa berlaku</div>
                <div class="ds-detail-value">{{ fmtDate(infoRow.masa_berlaku) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Publikasi</div>
                <div class="ds-detail-value">{{ infoRow.is_publik ? 'Terbit' : 'Draf' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Baris Excel</div>
                <div class="ds-detail-value">
                  {{ fmtNum(infoRow.jumlah_baris_excel) }}
                  <template v-if="infoRow.baris_duplikat"> (baris duplikat)</template>
                </div>
              </div>
            </div>
          </div>

          <div class="pha-form-section">
            <h4>Informasi tambahan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Telp</div>
                <div class="ds-detail-value">{{ infoRow.telp || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Email</div>
                <div class="ds-detail-value">{{ infoRow.email || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">No. HP pengelola</div>
                <div class="ds-detail-value">{{ infoRow.no_hp_pengelola || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama pemilik</div>
                <div class="ds-detail-value">{{ infoRow.nama_pemilik || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama pengurus</div>
                <div class="ds-detail-value">{{ infoRow.nama_pengurus || '—' }}</div>
              </div>
              <div class="ds-detail-item pha-detail-full">
                <div class="ds-detail-label">Alamat pemilik / pengurus</div>
                <div class="ds-detail-value">
                  {{ infoRow.alamat_pemilik || '—' }} / {{ infoRow.alamat_pengurus || '—' }}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--danger-ghost" type="button" @click="openDelete(infoRow)">Hapus</button>
          <button class="ds-btn ds-btn--outline" type="button" @click="closeInfo">Tutup</button>
          <button class="ds-btn ds-btn--navy" type="button" @click="openEdit(infoRow)">Edit data</button>
        </div>
      </div>
    </div>

    <!-- ============ Konfirmasi hapus ============ -->
    <div v-if="deleteOpen" class="ds-modal-backdrop" @click.self="closeDelete">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">Hapus Perusahaan</h3>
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
            Hapus <strong>{{ deleteRow?.nama_perusahaan || 'perusahaan ini' }}</strong>
            (NIB {{ deleteRow?.nib || '—' }}) dari periode
            {{ deleteRow ? periodeLabel(deleteRow.periode) : '—' }}? Satu baris perusahaan
            akan dihapus permanen.
          </p>
        </div>
        <div class="ds-modal-foot">
          <button class="ds-btn ds-btn--outline" type="button" :disabled="deleting" @click="closeDelete">Batal</button>
          <button class="ds-btn ds-btn--danger-ghost" type="button" :disabled="deleting" @click="confirmDelete">
            <span v-if="deleting" class="ds-spin"></span>
            {{ deleting ? 'Menghapus...' : 'Hapus perusahaan' }}
          </button>
        </div>
      </div>
    </div>

    <datalist id="pha-sektor-options">
      <option v-for="item in sektorOptions" :key="item.id" :value="item.nama"></option>
    </datalist>
  </AdminLayout>
</template>

<script>
import AdminLayout from '../../AdminLayout.vue'
import {
  getAdminPhijs,
  createAdminPhijs,
  updateAdminPhijs,
  deleteAdminPhijs,
  exportAdminPhijs,
  getAdminPeriode,
  getPhijsMaster,
  getPhijsKelurahan,
  getPhijsSektor,
  fmtNum,
  fmtDate,
  fmtDateTime,
  periodeLabel,
  shortSector,
  monthLabel,
  BULAN_OPTIONS,
  KLASIFIKASI_LIST,
  exportFilename,
  downloadBlob
} from '../phijsApi'

const EMPTY_FORM = () => ({
  periode_id: '',
  nama_perusahaan: '',
  nib: '',
  kode_pendaftaran: '',
  tgl_pendaftaran: '',
  telp: '',
  email: '',
  alamat: '',
  kecamatan_id: '',
  kelurahan_id: '',
  sektor_id: '',
  sektor_nama: '',
  klasifikasi: 'Belum Input Data',
  status_kepemilikan: '',
  permodalan: '',
  pria: 0,
  wanita: 0,
  tka_pria: 0,
  tka_wanita: 0,
  disabilitas_pria: 0,
  disabilitas_wanita: 0,
  pkwtt_pria: 0,
  pkwt_pria: 0,
  pkwtt_wanita: 0,
  pkwt_wanita: 0,
  pp: 'Tidak',
  pkb: 'Tidak',
  masa_berlaku: '',
  no_hp_pengelola: '',
  nama_pemilik: '',
  alamat_pemilik: '',
  nama_pengurus: '',
  alamat_pengurus: ''
})

const NUMBER_FIELDS = [
  'pria',
  'wanita',
  'tka_pria',
  'tka_wanita',
  'disabilitas_pria',
  'disabilitas_wanita',
  'pkwtt_pria',
  'pkwt_pria',
  'pkwtt_wanita',
  'pkwt_wanita'
]

function toNum(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

function datePart(value) {
  return value ? String(value).slice(0, 10) : ''
}

function textOrNull(value) {
  const text = String(value == null ? '' : value).trim()
  return text ? text : null
}

export default {
  name: 'PhijsAdminPerusahaanView',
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
        periode_id: '',
        tahun: '',
        bulan: '',
        kecamatan_id: '',
        kelurahan_id: '',
        sektor_id: '',
        klasifikasi: '',
        pp: '',
        pkb: '',
        search: ''
      },
      sektorInput: '',
      searchTimer: null,
      periodeOptions: [],
      kecamatanOptions: [],
      filterKelurahanRows: [],
      sektorOptions: [],
      klasifikasiOptions: KLASIFIKASI_LIST,
      bulanOptions: BULAN_OPTIONS,
      exporting: false,
      formOpen: false,
      formMode: 'create',
      editingId: null,
      form: EMPTY_FORM(),
      formError: '',
      saving: false,
      formKelurahanRows: [],
      infoOpen: false,
      infoRow: null,
      deleteOpen: false,
      deleteRow: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    yearOptions() {
      const years = new Set()
      this.periodeOptions.forEach((item) => {
        if (item.tahun) years.add(Number(item.tahun))
      })
      return [...years].sort((a, b) => b - a)
    },
    filterKelurahan() {
      return this.filterKelurahanRows
    },
    formKelurahan() {
      return this.formKelurahanRows
    },
    filterPeriodeLabel() {
      if (!this.filters.periode_id) return ''
      const found = this.periodeOptions.find((item) => String(item.id) === String(this.filters.periode_id))
      return found ? periodeLabel(found) : ''
    },
    filtersActive() {
      const f = this.filters
      return Boolean(
        f.periode_id || f.tahun || f.bulan || f.kecamatan_id || f.kelurahan_id ||
        f.sektor_id || f.klasifikasi || f.pp || f.pkb || f.search.trim()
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
    },
    formTotals() {
      const total_tk = toNum(this.form.pria) + toNum(this.form.wanita)
      const total_tka = toNum(this.form.tka_pria) + toNum(this.form.tka_wanita)
      return { total_tk, total_tka, grand_total: total_tk + total_tka }
    }
  },
  async created() {
    await this.loadMasters()
    await this.loadList()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtDateTime,
    periodeLabel,
    shortSector,
    monthLabel,
    goImport() {
      this.$router.push('/admin/phijs/import')
    },
    periodeOptionLabel(item) {
      return `${item.tahun}-${String(item.bulan).padStart(2, '0')} · ${periodeLabel(item)}`
    },
    kelurahanName(item) {
      const name = String((item && item.nama) || '').trim()
      return name || 'Tidak tercatat'
    },
    shortKecamatan(value) {
      return String(value || '—').replace('Banjarmasin ', '')
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
        return true
      }
      return false
    },
    buildQuery(extra = {}) {
      const query = { ...extra }
      const f = this.filters
      ;['periode_id', 'tahun', 'bulan', 'kecamatan_id', 'kelurahan_id', 'sektor_id', 'klasifikasi', 'pp', 'pkb'].forEach((key) => {
        if (f[key] !== '' && f[key] !== null && f[key] !== undefined) query[key] = f[key]
      })
      const search = f.search.trim()
      if (search) query.search = search
      return query
    },
    async loadMasters() {
      try {
        const [periode, kecamatan, sektor] = await Promise.all([
          getAdminPeriode(),
          getPhijsMaster('kecamatan'),
          getPhijsSektor()
        ])
        this.periodeOptions = [...periode].sort((a, b) => (b.tahun - a.tahun) || (b.bulan - a.bulan))
        this.kecamatanOptions = [...kecamatan].sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'))
        this.sektorOptions = [...sektor].sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'))
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat master data PHIJS.'
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getAdminPhijs(this.buildQuery({ page: this.page }))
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
        this.error = err.message || 'Gagal memuat data perusahaan.'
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
    async onKecamatanFilter() {
      this.filters.kelurahan_id = ''
      this.filterKelurahanRows = []
      this.page = 1
      if (this.filters.kecamatan_id) {
        try {
          this.filterKelurahanRows = await getPhijsKelurahan(this.filters.kecamatan_id)
        } catch (err) {
          if (this.authRedirect(err)) return
        }
      }
      this.loadList()
    },
    onSektorFilter() {
      const text = this.sektorInput.trim()
      if (!text) {
        this.filters.sektor_id = ''
      } else {
        const found = this.sektorOptions.find(
          (item) => String(item.nama).toLowerCase() === text.toLowerCase()
        )
        this.filters.sektor_id = found ? found.id : ''
        if (found) this.sektorInput = found.nama
      }
      this.onFilterChange()
    },
    resetFilters() {
      this.filters = {
        periode_id: '',
        tahun: '',
        bulan: '',
        kecamatan_id: '',
        kelurahan_id: '',
        sektor_id: '',
        klasifikasi: '',
        pp: '',
        pkb: '',
        search: ''
      }
      this.sektorInput = ''
      this.filterKelurahanRows = []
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
      if (this.filters.periode_id) {
        this.form.periode_id = this.filters.periode_id
      } else if (this.periodeOptions.length) {
        this.form.periode_id = this.periodeOptions[0].id
      }
      this.formKelurahanRows = []
      this.formError = ''
      this.formOpen = true
    },
    async openEdit(row) {
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        periode_id: row.periode_id || '',
        nama_perusahaan: row.nama_perusahaan || '',
        nib: row.nib || '',
        kode_pendaftaran: row.kode_pendaftaran || '',
        tgl_pendaftaran: datePart(row.tgl_pendaftaran),
        telp: row.telp || '',
        email: row.email || '',
        alamat: row.alamat || '',
        kecamatan_id: row.kecamatan_id || '',
        kelurahan_id: row.kelurahan_id || '',
        sektor_id: row.sektor_id || '',
        sektor_nama: row.sektor || '',
        klasifikasi: row.klasifikasi || 'Belum Input Data',
        status_kepemilikan: row.status_kepemilikan || '',
        permodalan: row.permodalan || '',
        pria: Number(row.pria) || 0,
        wanita: Number(row.wanita) || 0,
        tka_pria: Number(row.tka_pria) || 0,
        tka_wanita: Number(row.tka_wanita) || 0,
        disabilitas_pria: Number(row.disabilitas_pria) || 0,
        disabilitas_wanita: Number(row.disabilitas_wanita) || 0,
        pkwtt_pria: Number(row.pkwtt_pria) || 0,
        pkwt_pria: Number(row.pkwt_pria) || 0,
        pkwtt_wanita: Number(row.pkwtt_wanita) || 0,
        pkwt_wanita: Number(row.pkwt_wanita) || 0,
        pp: row.pp === 'Ya' ? 'Ya' : 'Tidak',
        pkb: row.pkb === 'Ya' ? 'Ya' : 'Tidak',
        masa_berlaku: datePart(row.masa_berlaku),
        no_hp_pengelola: row.no_hp_pengelola || '',
        nama_pemilik: row.nama_pemilik || '',
        alamat_pemilik: row.alamat_pemilik || '',
        nama_pengurus: row.nama_pengurus || '',
        alamat_pengurus: row.alamat_pengurus || ''
      }
      this.formKelurahanRows = []
      this.formError = ''
      this.infoOpen = false
      this.formOpen = true
      await this.loadFormKelurahan(row.kecamatan_id)
    },
    async loadFormKelurahan(kecamatanId) {
      if (!kecamatanId) {
        this.formKelurahanRows = []
        return
      }
      try {
        this.formKelurahanRows = await getPhijsKelurahan(kecamatanId)
      } catch (err) {
        if (this.authRedirect(err)) return
        this.formKelurahanRows = []
      }
    },
    onFormKecamatan() {
      this.form.kelurahan_id = ''
      this.loadFormKelurahan(this.form.kecamatan_id)
    },
    syncFormSektor() {
      const text = this.form.sektor_nama.trim()
      if (!text) {
        this.form.sektor_id = ''
        return
      }
      const found = this.sektorOptions.find(
        (item) => String(item.nama).toLowerCase() === text.toLowerCase()
      )
      this.form.sektor_id = found ? found.id : ''
      if (found) this.form.sektor_nama = found.nama
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    buildPayload() {
      const form = this.form
      const payload = {
        periode_id: form.periode_id ? Number(form.periode_id) : null,
        nama_perusahaan: form.nama_perusahaan.trim(),
        nib: textOrNull(form.nib),
        kode_pendaftaran: textOrNull(form.kode_pendaftaran),
        tgl_pendaftaran: form.tgl_pendaftaran || null,
        telp: textOrNull(form.telp),
        email: textOrNull(form.email),
        alamat: textOrNull(form.alamat),
        kecamatan_id: form.kecamatan_id ? Number(form.kecamatan_id) : null,
        kelurahan_id: form.kelurahan_id ? Number(form.kelurahan_id) : null,
        sektor_id: form.sektor_id ? Number(form.sektor_id) : null,
        klasifikasi: form.klasifikasi || 'Belum Input Data',
        status_kepemilikan: textOrNull(form.status_kepemilikan),
        permodalan: textOrNull(form.permodalan),
        pp: form.pp,
        pkb: form.pkb,
        masa_berlaku: form.masa_berlaku || null,
        no_hp_pengelola: textOrNull(form.no_hp_pengelola),
        nama_pemilik: textOrNull(form.nama_pemilik),
        alamat_pemilik: textOrNull(form.alamat_pemilik),
        nama_pengurus: textOrNull(form.nama_pengurus),
        alamat_pengurus: textOrNull(form.alamat_pengurus)
      }
      NUMBER_FIELDS.forEach((key) => {
        payload[key] = toNum(form[key])
      })
      return payload
    },
    validateForm() {
      const form = this.form
      if (!form.periode_id) return 'Periode wajib dipilih.'
      if (!form.nama_perusahaan.trim()) return 'Nama perusahaan wajib diisi.'
      const email = form.email.trim()
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Format email tidak valid.'
      }
      if (form.sektor_nama.trim() && !form.sektor_id) {
        return 'Pilih sektor dari daftar resmi atau kosongkan kolom sektor.'
      }
      return ''
    },
    async saveForm() {
      this.formError = ''
      const message = this.validateForm()
      if (message) {
        this.formError = message
        return
      }
      this.saving = true
      try {
        const payload = this.buildPayload()
        if (this.formMode === 'create') {
          const created = await createAdminPhijs(payload)
          this.notice = `Perusahaan "${created?.nama_perusahaan || payload.nama_perusahaan}" berhasil ditambahkan.`
        } else {
          const updated = await updateAdminPhijs(this.editingId, payload)
          this.notice = `Perusahaan "${updated?.nama_perusahaan || payload.nama_perusahaan}" berhasil diperbarui.`
        }
        this.formOpen = false
        await this.loadList()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.formError = err.message || 'Gagal menyimpan perusahaan.'
      } finally {
        this.saving = false
      }
    },
    openInfo(row) {
      this.infoRow = row
      this.infoOpen = true
    },
    closeInfo() {
      this.infoOpen = false
      this.infoRow = null
    },
    openDelete(row) {
      if (!row) return
      this.infoOpen = false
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
        await deleteAdminPhijs(this.deleteRow.id)
        this.notice = `Perusahaan "${this.deleteRow.nama_perusahaan || 'tanpa nama'}" dihapus.`
        this.deleteOpen = false
        this.deleteRow = null
        this.infoRow = null
        if (this.rows.length === 1 && this.page > 1) this.page -= 1
        await this.loadList()
      } catch (err) {
        if (this.authRedirect(err)) return
        this.deleteError = err.message || 'Gagal menghapus perusahaan.'
      } finally {
        this.deleting = false
      }
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const result = await exportAdminPhijs(this.buildQuery())
        const parts = [
          'data-phi-js',
          this.filterPeriodeLabel || 'semua-periode',
          this.filters.klasifikasi || 'semua-klasifikasi'
        ]
        const filename = exportFilename(parts[0], parts.slice(1))
        downloadBlob(result.blob, filename)
        this.notice = 'Export .xlsx dimulai. Nama file mengikuti filter aktif.'
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal mengekspor data perusahaan.'
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
