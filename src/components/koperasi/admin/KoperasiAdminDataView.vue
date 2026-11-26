<template>
  <AdminLayout group="koperasi" title="Admin Koperasi">
    <main class="kpa-page">
      <div class="kpa-head">
        <div>
          <h1 class="kpa-title">Data Koperasi</h1>
          <p class="kpa-sub">
            <template v-if="periodeLabel && filterAktif.length">
              {{ fmtNum(meta.total) }} koperasi cocok filter ({{ filterAktif.join(', ') }}) pada periode
              {{ periodeLabel }}.
            </template>
            <template v-else-if="periodeLabel">
              {{ fmtNum(meta.total) }} koperasi periode {{ periodeLabel }}. Jangan menjumlahkan dua periode.
            </template>
            <template v-else>Daftar koperasi per periode. Jangan menjumlahkan dua periode.</template>
          </p>
        </div>
        <div class="kpa-actions">
          <button class="ds-btn ds-btn--navy" type="button" @click="openCreate">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah
          </button>
          <button class="ds-btn ds-btn--green" type="button" @click="go('/admin/koperasi/import')">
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
        <button class="ds-modal-close ds-right" type="button" @click="notice = ''">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div v-if="error" class="ds-callout ds-callout--red ds-mb-16">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadList">Coba lagi</button>
      </div>

      <div class="ds-card kpa-filter-card">
        <div class="kpa-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.q" class="ds-input" type="text" placeholder="Cari nama koperasi..." @input="onSearchInput" />
          </div>
          <select v-model="filters.periode_id" class="ds-select" @change="onFilterChange">
            <option v-for="p in periodeList" :key="p.id" :value="String(p.id)">{{ p.label }}</option>
          </select>
          <select v-model="filters.status" class="ds-select" @change="onFilterChange">
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="tidak_aktif">Tidak aktif</option>
          </select>
          <select v-model="filters.kecamatan_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua kecamatan</option>
            <option v-for="row in kecamatanList" :key="row.kecamatan_id" :value="String(row.kecamatan_id)">
              {{ shortKecamatan(row.kecamatan) }}
            </option>
          </select>
          <select v-model="filters.kelompok_usaha_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua kelompok</option>
            <option v-for="row in kelompokList" :key="row.id" :value="String(row.id)">{{ row.nama }}</option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">Reset</button>
        </div>
        <p class="kpa-filter-note">
          Pencarian hanya pada nama dan peka huruf besar/kecil (mis. “KPRI” tidak menemukan “Kpri”).
          Filter periode wajib dipilih agar angka tidak tercampur.
        </p>
      </div>

      <section class="ds-card kpa-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Koperasi</h2>
            <p class="ds-section-sub">kunci unik: nama + badan hukum + periode</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(meta.total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data koperasi...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table kpa-data-table">
            <thead>
              <tr>
                <th>Nama koperasi</th>
                <th>Kecamatan</th>
                <th>Kelompok</th>
                <th>Status</th>
                <th class="kpa-num">Anggota</th>
                <th>RAT</th>
                <th class="kpa-num">Aset</th>
                <th>Publik</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="kpa-name">{{ row.nama }}</div>
                  <div class="kpa-name-sub">{{ badanHukumText(row) }}</div>
                  <span
                    class="ds-badge kpa-name-status"
                    :class="row.status === 'aktif' ? 'ds-badge--green' : 'ds-badge--gray'"
                  >
                    {{ statusLabel(row.status) }}
                  </span>
                </td>
                <td class="kpa-muted">{{ shortKecamatan(row.kecamatan) }}</td>
                <td class="kpa-muted">{{ row.kelompok_usaha || '—' }}</td>
                <td>
                  <span class="ds-badge" :class="row.status === 'aktif' ? 'ds-badge--green' : 'ds-badge--gray'">
                    {{ statusLabel(row.status) }}
                  </span>
                </td>
                <td class="kpa-num">{{ fmtNum(row.anggota_total) }}</td>
                <td>
                  <span v-if="row.rat_terakhir" class="ds-badge ds-badge--green">Sudah</span>
                  <span v-else class="ds-badge ds-badge--gray">Belum</span>
                </td>
                <td class="kpa-num" :title="fmtRupiahFull(row.aset)">{{ fmtRupiahShort(row.aset) }}</td>
                <td>
                  <span class="ds-badge" :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--outline'">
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
                <td colspan="9" class="kpa-empty">
                  Tidak ada koperasi yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="kpa-table-foot">
          <span>
            Menampilkan {{ fmtNum(meta.from) }}–{{ fmtNum(meta.to) }} dari {{ fmtNum(meta.total) }} koperasi
          </span>
          <div class="kpa-foot-right">
            <select v-model="filters.per_page" class="ds-select" @change="onPerPageChange">
              <option :value="10">10 / halaman</option>
              <option :value="25">25 / halaman</option>
              <option :value="50">50 / halaman</option>
              <option :value="100">100 / halaman</option>
            </select>
            <div class="ds-page-btns">
              <button class="ds-page-btn" type="button" :disabled="meta.current_page <= 1 || loading" @click="goPage(meta.current_page - 1)">
                ‹
              </button>
              <button
                v-for="p in pageNumbers"
                :key="p"
                class="ds-page-btn"
                :class="{ 'is-active': p === meta.current_page }"
                type="button"
                @click="goPage(p)"
              >
                {{ p }}
              </button>
              <button class="ds-page-btn" type="button" :disabled="meta.current_page >= meta.last_page || loading" @click="goPage(meta.current_page + 1)">
                ›
              </button>
            </div>
          </div>
        </div>
      </section>

      <div class="ds-callout ds-callout--amber ds-mt-16">
        <span>
          Tidak aktif mencakup koperasi yang dibubarkan, dalam proses pembubaran, dan belum melaporkan.
          Status publik mengikuti publikasi periode (menu Periode), bukan per koperasi.
          Pengurus (PII) hanya tampil pada panel info dan formulir admin.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Koperasi' : 'Edit Koperasi' }}</h3>
            <p class="ds-modal-sub">
              Wajib: periode dan nama. Nama + badan hukum + periode unik.
              <template v-if="formMode === 'edit'">Menyimpan akan menandai data sebagai <strong>manual</strong>.</template>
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

          <div class="kpa-form-section">
            <h4>Identitas</h4>
            <div class="kpa-form-grid">
              <label class="ds-field">
                <span class="ds-label">Periode *</span>
                <select v-model="form.periode_id" class="ds-select">
                  <option v-for="p in periodeList" :key="p.id" :value="String(p.id)">{{ p.label }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Nama koperasi *</span>
                <input v-model="form.nama" class="ds-input" type="text" placeholder="Nama koperasi" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Badan hukum</span>
                <input v-model="form.badan_hukum" class="ds-input" type="text" placeholder="Nomor / tahun badan hukum" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Status</span>
                <select v-model="form.status" class="ds-select">
                  <option value="aktif">Aktif</option>
                  <option value="tidak_aktif">Tidak aktif</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Keterangan status</span>
                <input v-model="form.keterangan_status" class="ds-input" type="text" placeholder="mis. dibubarkan" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Kecamatan</span>
                <select v-model="form.kecamatan_id" class="ds-select">
                  <option value="">Tidak diisi</option>
                  <option v-for="row in kecamatanList" :key="row.kecamatan_id" :value="String(row.kecamatan_id)">
                    {{ row.kecamatan }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Kelompok usaha</span>
                <select v-model="form.kelompok_usaha_id" class="ds-select">
                  <option value="">Tidak diisi</option>
                  <option v-for="row in kelompokList" :key="row.id" :value="String(row.id)">{{ row.nama }}</option>
                </select>
              </label>
              <label class="ds-field kpa-field-wide">
                <span class="ds-label">Alamat</span>
                <input v-model="form.alamat" class="ds-input" type="text" placeholder="Alamat koperasi" />
              </label>
            </div>
          </div>

          <div class="kpa-form-section">
            <h4>Anggota &amp; RAT</h4>
            <div class="kpa-form-grid">
              <label class="ds-field">
                <span class="ds-label">Anggota laki-laki</span>
                <input v-model="form.anggota_laki_laki" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Anggota perempuan</span>
                <input v-model="form.anggota_perempuan" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Total anggota</span>
                <input class="ds-input" type="text" :value="anggotaTotalPreview" readonly />
              </label>
              <label class="ds-field">
                <span class="ds-label">RAT terakhir</span>
                <input v-model="form.rat_terakhir" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Manager laki-laki</span>
                <input v-model="form.manager_laki_laki" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Manager perempuan</span>
                <input v-model="form.manager_perempuan" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Karyawan laki-laki</span>
                <input v-model="form.karyawan_laki_laki" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Karyawan perempuan</span>
                <input v-model="form.karyawan_perempuan" class="ds-input" type="number" min="0" step="1" />
              </label>
            </div>
          </div>

          <div class="kpa-form-section">
            <h4>Keuangan (rupiah penuh)</h4>
            <div class="kpa-form-grid">
              <label class="ds-field">
                <span class="ds-label">Modal sendiri</span>
                <input v-model="form.modal_sendiri" class="ds-input" type="number" step="any" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Modal luar</span>
                <input v-model="form.modal_luar" class="ds-input" type="number" step="any" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Aset</span>
                <input v-model="form.aset" class="ds-input" type="number" step="any" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Volume usaha</span>
                <input v-model="form.volume_usaha" class="ds-input" type="number" step="any" />
              </label>
              <label class="ds-field">
                <span class="ds-label">SHU</span>
                <input v-model="form.shu" class="ds-input" type="number" step="any" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Kategori usaha</span>
                <input v-model="form.kategori_usaha" class="ds-input" type="text" placeholder="mis. Simpan Pinjam" />
              </label>
              <label class="ds-field kpa-field-wide">
                <span class="ds-label">Jenis kegiatan</span>
                <input v-model="form.jenis_kegiatan" class="ds-input" type="text" placeholder="mis. USP, Photocopy" />
              </label>
            </div>
            <p class="kpa-hint">Keuangan dalam rupiah penuh. SHU boleh negatif (rugi).</p>
          </div>

          <div class="kpa-form-section">
            <h4>Pengurus (PII &mdash; hanya admin)</h4>
            <div v-for="(row, index) in form.pengurus" :key="`p-${index}`" class="kpa-pengurus-row">
              <input v-model="row.nama" class="ds-input" type="text" placeholder="Nama pengurus" />
              <input v-model="row.jabatan" class="ds-input" type="text" placeholder="Jabatan" />
              <button class="ds-icon-btn ds-icon-btn--danger" type="button" title="Hapus baris" @click="removePengurus(index)">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <button class="kpa-inline-add" type="button" @click="addPengurus">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Tambah pengurus
            </button>
          </div>

          <div class="kpa-form-section">
            <h4>Catatan</h4>
            <label class="ds-field">
              <span class="ds-label">Catatan data</span>
              <textarea v-model="form.catatan" class="ds-textarea" placeholder="Catatan internal admin"></textarea>
            </label>
          </div>

          <p class="kpa-hint">
            Tanggal dan tahun badan hukum tidak dikirim ke API: server mengabaikannya pada input dan
            mempertahankan nilai dari data import.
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

    <!-- ============ Panel info ============ -->
    <div v-if="infoOpen" class="ds-modal-backdrop" @click.self="closeInfo">
      <div class="ds-modal">
        <div class="ds-modal-head">
          <div>
            <h3 class="kpa-info-title">{{ info?.nama || 'Detail koperasi' }}</h3>
            <p class="kpa-info-sub">
              Koperasi &middot; {{ info?.periode || '—' }} &middot; {{ statusLabel(info?.status) }}
            </p>
            <div class="kpa-info-badges">
              <span class="ds-badge ds-badge--outline">ID {{ info?.id }}</span>
              <span class="ds-badge ds-badge--outline">{{ info?.asal_data === 'manual' ? 'Manual' : 'Import' }}</span>
              <span class="ds-badge" :class="info?.is_publik ? 'ds-badge--green' : 'ds-badge--gray'">
                {{ info?.is_publik ? 'Terbit' : 'Draf' }}
              </span>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div v-if="infoLoading" class="ds-loading"><span class="ds-spin"></span> Memuat detail...</div>
          <template v-else-if="info">
            <div class="ds-detail-section">
              <h4>Identitas</h4>
              <div class="ds-detail-grid">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Nama</div>
                  <div class="ds-detail-value">{{ info.nama || '—' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Badan hukum</div>
                  <div class="ds-detail-value">{{ info.badan_hukum || '—' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Status</div>
                  <div class="ds-detail-value">{{ statusLabel(info.status) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Keterangan status</div>
                  <div class="ds-detail-value">{{ info.keterangan_status || '—' }}</div>
                </div>
              </div>
            </div>

            <div class="ds-detail-section">
              <h4>Wilayah &amp; klasifikasi</h4>
              <div class="ds-detail-grid">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Kecamatan</div>
                  <div class="ds-detail-value">{{ info.kecamatan || 'Tidak diisi' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Kelompok usaha</div>
                  <div class="ds-detail-value">{{ info.kelompok_usaha || 'Tidak diisi' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Kategori</div>
                  <div class="ds-detail-value">{{ info.kategori_usaha || 'Belum diisi' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Jenis kegiatan</div>
                  <div class="ds-detail-value">{{ info.jenis_kegiatan || '—' }}</div>
                </div>
              </div>
            </div>

            <div class="ds-detail-section">
              <h4>Anggota &amp; RAT</h4>
              <div class="ds-detail-grid">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Anggota L / P</div>
                  <div class="ds-detail-value">{{ fmtNum(info.anggota_laki_laki) }} / {{ fmtNum(info.anggota_perempuan) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Total anggota</div>
                  <div class="ds-detail-value">{{ fmtNum(info.anggota_total) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">RAT terakhir</div>
                  <div class="ds-detail-value">{{ info.rat_terakhir ? fmtDate(info.rat_terakhir) : 'Belum RAT' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Tenaga kerja</div>
                  <div class="ds-detail-value">
                    {{ fmtNum(info.manager_laki_laki) }} L / {{ fmtNum(info.manager_perempuan) }} P manager;
                    {{ fmtNum(info.karyawan_laki_laki) }} L / {{ fmtNum(info.karyawan_perempuan) }} P karyawan
                  </div>
                </div>
              </div>
            </div>

            <div class="ds-detail-section">
              <h4>Keuangan (Rp)</h4>
              <div class="ds-detail-grid">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Modal sendiri</div>
                  <div class="ds-detail-value">{{ fmtRupiahFull(info.modal_sendiri) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Modal luar</div>
                  <div class="ds-detail-value">{{ fmtRupiahFull(info.modal_luar) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Aset</div>
                  <div class="ds-detail-value">{{ fmtRupiahFull(info.aset) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Volume usaha</div>
                  <div class="ds-detail-value">{{ fmtRupiahFull(info.volume_usaha) }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">SHU</div>
                  <div class="ds-detail-value">{{ fmtRupiahFull(info.shu) }}</div>
                </div>
              </div>
            </div>

            <div class="ds-detail-section">
              <h4>Pengurus (PII)</h4>
              <div v-if="info.pengurus && info.pengurus.length" class="ds-detail-grid">
                <div v-for="(p, i) in info.pengurus" :key="`pr-${i}`" class="ds-detail-item">
                  <div class="ds-detail-label">{{ p.jabatan || 'Pengurus' }}</div>
                  <div class="ds-detail-value">{{ p.nama }}</div>
                </div>
              </div>
              <p v-else class="ds-note">Belum ada data pengurus.</p>
            </div>

            <div class="ds-detail-section">
              <h4>Informasi tambahan</h4>
              <div class="ds-detail-grid">
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Tanggal badan hukum</div>
                  <div class="ds-detail-value">{{ info.tanggal_badan_hukum ? fmtDate(info.tanggal_badan_hukum) : '—' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Alamat</div>
                  <div class="ds-detail-value">{{ info.alamat || '—' }}</div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Sumber data</div>
                  <div class="ds-detail-value">
                    {{ info.sumber_sheet || '—' }}<template v-if="info.sumber_baris"> · baris {{ info.sumber_baris }}</template>
                  </div>
                </div>
                <div class="ds-detail-item">
                  <div class="ds-detail-label">Diperbarui</div>
                  <div class="ds-detail-value">{{ info.diperbarui ? fmtDate(info.diperbarui) : '—' }}</div>
                </div>
                <div class="ds-detail-item" style="grid-column: 1 / -1;">
                  <div class="ds-detail-label">Catatan</div>
                  <div class="ds-detail-value">{{ info.catatan || '—' }}</div>
                </div>
              </div>
            </div>

            <div class="kpa-pii-note">
              <span>
                Pengurus adalah data pribadi (PII). Jangan dibagikan ke publik; panel ini hanya untuk admin.
              </span>
            </div>
          </template>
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
            <h3 class="ds-modal-title">Hapus koperasi?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama }}</strong> pada periode
            {{ deleteTarget?.periode || '—' }} akan dihapus dari daftar.
            Ringkasan periode akan dihitung ulang oleh server.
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
  getKoperasiList,
  getKoperasiDetail,
  createKoperasi,
  updateKoperasi,
  deleteKoperasi,
  getPeriodeAdmin,
  getKelompokAdmin,
  getKecamatan,
  exportKoperasi,
  fmtNum,
  fmtDate,
  fmtRupiahFull,
  fmtRupiahShort,
  statusLabel,
  safeFilePart,
  downloadBlob,
  isBlank
} from '../koperasiApi'

const EMPTY_FORM = () => ({
  periode_id: '',
  nama: '',
  badan_hukum: '',
  status: 'aktif',
  keterangan_status: '',
  kecamatan_id: '',
  kelompok_usaha_id: '',
  alamat: '',
  anggota_laki_laki: '',
  anggota_perempuan: '',
  rat_terakhir: '',
  manager_laki_laki: '',
  manager_perempuan: '',
  karyawan_laki_laki: '',
  karyawan_perempuan: '',
  modal_sendiri: '',
  modal_luar: '',
  aset: '',
  volume_usaha: '',
  shu: '',
  kategori_usaha: '',
  jenis_kegiatan: '',
  catatan: '',
  pengurus: []
})

function toNumberOrNull(value) {
  if (isBlank(value)) return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function toTextOrNull(value) {
  const text = String(value === null || value === undefined ? '' : value).trim()
  return text || null
}

export default {
  name: 'KoperasiAdminDataView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      exporting: false,
      error: '',
      notice: '',
      periodeList: [],
      kelompokList: [],
      kecamatanList: [],
      rows: [],
      meta: { total: 0, current_page: 1, last_page: 1, per_page: 10, from: 0, to: 0 },
      filters: {
        q: '',
        periode_id: '',
        status: '',
        kecamatan_id: '',
        kelompok_usaha_id: '',
        per_page: 10
      },
      searchTimer: null,

      formOpen: false,
      formMode: 'create',
      formError: '',
      saving: false,
      form: EMPTY_FORM(),
      editId: null,

      infoOpen: false,
      infoLoading: false,
      info: null,

      deleteOpen: false,
      deleteTarget: null,
      deleteError: '',
      deleting: false
    }
  },
  computed: {
    periodeLabel() {
      const found = this.periodeList.find((p) => String(p.id) === String(this.filters.periode_id))
      return found ? found.label : ''
    },
    filterAktif() {
      const labels = []
      const q = String(this.filters.q || '').trim()
      if (q) labels.push(`kata kunci “${q}”`)
      if (this.filters.status) labels.push(`status ${statusLabel(this.filters.status).toLowerCase()}`)
      if (this.filters.kecamatan_id) {
        const kec = this.kecamatanList.find((r) => String(r.kecamatan_id) === String(this.filters.kecamatan_id))
        if (kec) labels.push(`kecamatan ${this.shortKecamatan(kec.kecamatan)}`)
      }
      if (this.filters.kelompok_usaha_id) {
        const kel = this.kelompokList.find((r) => String(r.id) === String(this.filters.kelompok_usaha_id))
        if (kel) labels.push(`kelompok ${kel.nama}`)
      }
      return labels
    },
    pageNumbers() {
      const total = this.meta.last_page || 1
      const current = this.meta.current_page || 1
      const start = Math.max(1, Math.min(current - 2, total - 4))
      const end = Math.min(total, start + 4)
      const pages = []
      for (let p = start; p <= end; p += 1) pages.push(p)
      return pages
    },
    anggotaTotalPreview() {
      const l = Number(this.form.anggota_laki_laki) || 0
      const p = Number(this.form.anggota_perempuan) || 0
      return fmtNum(l + p)
    }
  },
  async created() {
    await this.loadPeriode()
    await this.loadFilterOptions()
    await this.loadList()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtRupiahFull,
    fmtRupiahShort,
    statusLabel,
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    },
    authRedirect(err) {
      if (err && err.status === 401) {
        this.$router.replace('/login')
        return true
      }
      return false
    },
    shortKecamatan(name) {
      return String(name || '').replace(/^Banjarmasin\s+/i, '') || '—'
    },
    badanHukumText(row) {
      if (row.badan_hukum) return `Badan hukum ${row.badan_hukum}`
      if (row.tahun_badan_hukum) return `Badan hukum ${row.tahun_badan_hukum}`
      return 'Badan hukum belum diisi'
    },
    setNotice(text) {
      this.notice = text
      setTimeout(() => {
        if (this.notice === text) this.notice = ''
      }, 6000)
    },
    async loadPeriode() {
      try {
        const rows = await getPeriodeAdmin()
        this.periodeList = [...rows].sort((a, b) => String(b.kode).localeCompare(String(a.kode)))
        if (this.periodeList.length) {
          const queryPeriode = String(this.$route.query.periode || '')
          const found = this.periodeList.find((p) => p.kode === queryPeriode)
          this.filters.periode_id = String((found || this.periodeList[0]).id)
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal memuat daftar periode.'
        }
      }
    },
    async loadFilterOptions() {
      try {
        const [kelompok, kecamatan] = await Promise.all([
          getKelompokAdmin(),
          getKecamatan({})
        ])
        this.kelompokList = kelompok
        this.kecamatanList = Array.isArray(kecamatan?.kecamatan) ? kecamatan.kecamatan : []
      } catch (err) {
        // Filter opsional: daftar tetap tampil walau opsi gagal dimuat.
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      const query = {
        periode_id: this.filters.periode_id || undefined,
        q: this.filters.q.trim() || undefined,
        status: this.filters.status || undefined,
        kecamatan_id: this.filters.kecamatan_id || undefined,
        kelompok_usaha_id: this.filters.kelompok_usaha_id || undefined,
        per_page: this.filters.per_page,
        page: this.meta.current_page
      }
      try {
        const page = await getKoperasiList(query)
        this.rows = page.data
        this.meta = {
          total: page.total,
          current_page: page.current_page,
          last_page: page.last_page,
          per_page: page.per_page || this.filters.per_page,
          from: page.from,
          to: page.to
        }
      } catch (err) {
        this.error = err.message || 'Gagal memuat data koperasi.'
        this.rows = []
      } finally {
        this.loading = false
      }
    },
    onSearchInput() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.meta.current_page = 1
        this.loadList()
      }, 350)
    },
    onFilterChange() {
      this.meta.current_page = 1
      this.loadList()
    },
    onPerPageChange() {
      this.meta.current_page = 1
      this.loadList()
    },
    resetFilters() {
      this.filters.q = ''
      this.filters.status = ''
      this.filters.kecamatan_id = ''
      this.filters.kelompok_usaha_id = ''
      this.meta.current_page = 1
      this.loadList()
    },
    goPage(page) {
      if (page < 1 || page > this.meta.last_page || page === this.meta.current_page) return
      this.meta.current_page = page
      this.loadList()
    },
    async exportData() {
      this.exporting = true
      try {
        const { blob, filename } = await exportKoperasi({
          periode_id: this.filters.periode_id || undefined,
          status: this.filters.status || undefined,
          kecamatan_id: this.filters.kecamatan_id || undefined,
          kelompok_usaha_id: this.filters.kelompok_usaha_id || undefined,
          q: this.filters.q.trim() || undefined
        })
        const parts = ['koperasi']
        parts.push(safeFilePart(this.periodeLabel, 'semua-periode'))
        if (this.filters.status) parts.push(safeFilePart(this.filters.status, 'semua-status'))
        if (this.filters.kecamatan_id) {
          const kec = this.kecamatanList.find((r) => String(r.kecamatan_id) === String(this.filters.kecamatan_id))
          parts.push(safeFilePart(this.shortKecamatan(kec?.kecamatan), 'kecamatan'))
        }
        if (this.filters.kelompok_usaha_id) {
          const kel = this.kelompokList.find((r) => String(r.id) === String(this.filters.kelompok_usaha_id))
          parts.push(safeFilePart(kel?.nama, 'kelompok'))
        }
        const name = `${parts.join('-')}.xlsx`
        downloadBlob(blob, name)
        const serverName = (filename || '').split('filename=')[1]?.replace(/"/g, '') || ''
        this.setNotice(
          serverName
            ? `Export dimulai: ${name}. Server menamai berkas “${serverName}”, nama unduhan disusun dari filter aktif.`
            : `Export dimulai: ${name}.`
        )
      } catch (err) {
        this.error = err.message || 'Export gagal.'
      } finally {
        this.exporting = false
      }
    },

    /* ---------------- Form ---------------- */
    fillForm(row) {
      return {
        periode_id: row.periode_id ? String(row.periode_id) : (this.filters.periode_id || ''),
        nama: row.nama || '',
        badan_hukum: row.badan_hukum || '',
        status: row.status || 'aktif',
        keterangan_status: row.keterangan_status || '',
        kecamatan_id: row.kecamatan_id ? String(row.kecamatan_id) : '',
        kelompok_usaha_id: row.kelompok_usaha_id ? String(row.kelompok_usaha_id) : '',
        alamat: row.alamat || '',
        anggota_laki_laki: row.anggota_laki_laki ?? '',
        anggota_perempuan: row.anggota_perempuan ?? '',
        rat_terakhir: row.rat_terakhir ? String(row.rat_terakhir).slice(0, 10) : '',
        manager_laki_laki: row.manager_laki_laki ?? '',
        manager_perempuan: row.manager_perempuan ?? '',
        karyawan_laki_laki: row.karyawan_laki_laki ?? '',
        karyawan_perempuan: row.karyawan_perempuan ?? '',
        modal_sendiri: row.modal_sendiri ?? '',
        modal_luar: row.modal_luar ?? '',
        aset: row.aset ?? '',
        volume_usaha: row.volume_usaha ?? '',
        shu: row.shu ?? '',
        kategori_usaha: row.kategori_usaha || '',
        jenis_kegiatan: row.jenis_kegiatan || '',
        catatan: row.catatan || '',
        pengurus: Array.isArray(row.pengurus)
          ? row.pengurus.map((p) => ({ nama: p.nama || '', jabatan: p.jabatan || '' }))
          : []
      }
    },
    openCreate() {
      this.formMode = 'create'
      this.editId = null
      this.formError = ''
      this.form = { ...EMPTY_FORM(), periode_id: this.filters.periode_id || '' }
      this.formOpen = true
    },
    async openEdit(row) {
      this.formMode = 'edit'
      this.editId = row.id
      this.formError = ''
      this.formOpen = true
      this.form = this.fillForm(row)
      try {
        const detail = await getKoperasiDetail(row.id)
        this.form = this.fillForm(detail)
      } catch (err) {
        this.formError = err.message || 'Gagal memuat detail koperasi.'
      }
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
    },
    addPengurus() {
      this.form.pengurus.push({ nama: '', jabatan: '' })
    },
    removePengurus(index) {
      this.form.pengurus.splice(index, 1)
    },
    buildPayload() {
      return {
        periode_id: Number(this.form.periode_id) || null,
        nama: String(this.form.nama || '').trim(),
        badan_hukum: toTextOrNull(this.form.badan_hukum),
        status: this.form.status || 'aktif',
        keterangan_status: toTextOrNull(this.form.keterangan_status),
        kecamatan_id: toNumberOrNull(this.form.kecamatan_id),
        kelompok_usaha_id: toNumberOrNull(this.form.kelompok_usaha_id),
        alamat: toTextOrNull(this.form.alamat),
        anggota_laki_laki: toNumberOrNull(this.form.anggota_laki_laki),
        anggota_perempuan: toNumberOrNull(this.form.anggota_perempuan),
        rat_terakhir: toTextOrNull(this.form.rat_terakhir),
        manager_laki_laki: toNumberOrNull(this.form.manager_laki_laki),
        manager_perempuan: toNumberOrNull(this.form.manager_perempuan),
        karyawan_laki_laki: toNumberOrNull(this.form.karyawan_laki_laki),
        karyawan_perempuan: toNumberOrNull(this.form.karyawan_perempuan),
        modal_sendiri: toNumberOrNull(this.form.modal_sendiri),
        modal_luar: toNumberOrNull(this.form.modal_luar),
        aset: toNumberOrNull(this.form.aset),
        volume_usaha: toNumberOrNull(this.form.volume_usaha),
        shu: toNumberOrNull(this.form.shu),
        kategori_usaha: toTextOrNull(this.form.kategori_usaha),
        jenis_kegiatan: toTextOrNull(this.form.jenis_kegiatan),
        catatan: toTextOrNull(this.form.catatan),
        pengurus: this.form.pengurus
          .map((p) => ({ nama: String(p.nama || '').trim(), jabatan: String(p.jabatan || '').trim() }))
          .filter((p) => p.nama || p.jabatan)
      }
    },
    async saveForm() {
      this.formError = ''
      if (!this.form.periode_id) {
        this.formError = 'Periode wajib dipilih.'
        return
      }
      if (!String(this.form.nama || '').trim()) {
        this.formError = 'Nama koperasi wajib diisi.'
        return
      }
      this.saving = true
      try {
        const payload = this.buildPayload()
        if (this.formMode === 'create') {
          const created = await createKoperasi(payload)
          this.setNotice(`Koperasi “${created?.nama || payload.nama}” ditambahkan pada periode ${this.periodeLabel}.`)
        } else {
          await updateKoperasi(this.editId, payload)
          this.setNotice(`Koperasi “${payload.nama}” diperbarui. Status data menjadi manual.`)
        }
        this.formOpen = false
        await this.loadList()
        if (this.infoOpen) this.closeInfo()
      } catch (err) {
        this.formError = err.message || 'Gagal menyimpan data koperasi.'
      } finally {
        this.saving = false
      }
    },

    /* ---------------- Info ---------------- */
    async openInfo(row) {
      this.infoOpen = true
      this.infoLoading = true
      this.info = null
      try {
        this.info = await getKoperasiDetail(row.id)
      } catch (err) {
        this.error = err.message || 'Gagal memuat detail koperasi.'
        this.infoOpen = false
      } finally {
        this.infoLoading = false
      }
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
        const name = this.deleteTarget.nama
        await deleteKoperasi(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        this.closeInfo()
        if (this.rows.length === 1 && this.meta.current_page > 1) {
          this.meta.current_page -= 1
        }
        await this.loadList()
        this.setNotice(`Koperasi “${name}” dihapus.`)
      } catch (err) {
        this.deleteError = err.message || 'Gagal menghapus koperasi.'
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
