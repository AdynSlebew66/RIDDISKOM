<template>
  <AdminLayout group="p3tk" title="Admin P3TK">
    <main class="p3a-page">
      <div class="p3a-head">
        <div>
          <h1 class="p3a-title">Data Pencari Kerja</h1>
          <p class="p3a-sub">
            {{ fmtNum(total) }} baris pencaker. Nama, telepon, dan alamat adalah data
            pribadi — tersamar di tabel dan utuh hanya pada panel info admin. Banyak baris
            tidak memiliki tanggal daftar, sehingga kolom periode memakai tahun/bulan.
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
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama pencaker..." @input="onSearchInput" />
          </div>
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
          <select v-model="filters.jenis_kelamin" class="ds-select" @change="onFilterChange">
            <option value="">Semua JK</option>
            <option v-for="jk in jkOptions" :key="jk.value" :value="jk.value">{{ jk.label }}</option>
          </select>
          <select v-model="filters.pendidikan_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua pendidikan</option>
            <option v-for="item in pendidikanOptions" :key="item.id" :value="item.id">
              {{ item.nama }}
            </option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">
            Reset
          </button>
        </div>
        <p class="ds-note" style="padding: 0 16px 14px;">
          Filter bulan boleh dipakai tanpa tahun. Pencarian dan filter diproses server;
          tabel menerima 15 baris per halaman.
        </p>
      </div>

      <section class="ds-card p3a-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar Pencaker</h2>
            <p class="ds-section-sub">
              {{ fmtNum(total) }} baris cocok &middot; periode {{ periodLabel }}
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data pencaker...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table p3a-pencaker-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Tahun</th>
                <th>Bulan</th>
                <th>JK</th>
                <th>Pendidikan</th>
                <th>Usia</th>
                <th>Telepon</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="p3a-name">{{ row.nama || 'Nama belum diisi' }}</div>
                  <div class="p3a-name-sub">{{ row.alamat || row.tempat_lahir || 'Alamat belum diisi' }}</div>
                  <div class="p3a-cell-sub">
                    {{ row.tahun || '—' }} {{ monthLabel(row.bulan) }}
                    &middot; {{ row.jenis_kelamin || 'JK —' }}
                    &middot; {{ row.pendidikan?.nama || 'Pendidikan —' }}
                    &middot; {{ maskPhone(row.telepon) }}
                  </div>
                </td>
                <td class="p3a-muted">{{ row.tahun || '—' }}</td>
                <td class="p3a-muted">{{ monthLabel(row.bulan) }}</td>
                <td class="p3a-muted">{{ row.jenis_kelamin || '—' }}</td>
                <td class="p3a-muted">{{ row.pendidikan?.nama || '—' }}</td>
                <td class="p3a-muted" :title="usiaTitle(row)">{{ usiaOf(row) }}</td>
                <td class="p3a-muted">{{ maskPhone(row.telepon) }}</td>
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
                <td colspan="8" class="p3a-empty">
                  Tidak ada pencaker yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="p3a-table-foot">
          <span>
            Menampilkan {{ fmtNum(rangeFrom) }}–{{ fmtNum(rangeTo) }} dari
            {{ fmtNum(total) }} pencaker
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
          Telepon dan alamat adalah data pribadi. Export .xlsx memuat data utuh dan hanya
          untuk penggunaan internal. Usia bertanda &ldquo;&asymp;&rdquo; diperkirakan dari
          tahun lahir karena tanggal lahir kosong.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah Pencaker' : 'Edit Pencaker' }}</h3>
            <p class="ds-modal-sub">
              Tahun, bulan, nama, dan jenis kelamin wajib. Tanggal daftar opsional — kosong
              berarti periode memakai tahun/bulan.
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
            <h4>Periode &amp; identitas</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Tahun *</span>
                <input v-model="form.tahun" class="ds-input" type="number" min="1900" max="2100" step="1" placeholder="2026" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Bulan *</span>
                <select v-model="form.bulan" class="ds-select">
                  <option value="">Pilih bulan...</option>
                  <option v-for="bulan in bulanOptions" :key="bulan.value" :value="bulan.value">
                    {{ bulan.label }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal daftar</span>
                <input v-model="form.tanggal_daftar" class="ds-input" type="date" />
                <span class="p3a-form-hint">Opsional. Boleh kosong untuk data arsip.</span>
              </label>
              <label class="ds-field">
                <span class="ds-label">Jenis kelamin *</span>
                <select v-model="form.jenis_kelamin" class="ds-select">
                  <option value="">Pilih L/P...</option>
                  <option v-for="jk in jkOptions" :key="jk.value" :value="jk.value">{{ jk.label }}</option>
                </select>
              </label>
              <label class="ds-field p3a-field-wide">
                <span class="ds-label">Nama lengkap *</span>
                <input v-model="form.nama" class="ds-input" type="text" placeholder="Nama sesuai berkas" />
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Kelahiran &amp; pendidikan</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Tempat lahir</span>
                <input v-model="form.tempat_lahir" class="ds-input" type="text" placeholder="Kota/kabupaten" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal lahir</span>
                <input v-model="form.tanggal_lahir" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Pendidikan</span>
                <select v-model="form.pendidikan_id" class="ds-select">
                  <option value="">Pilih pendidikan...</option>
                  <option v-for="item in pendidikanOptions" :key="item.id" :value="item.id">
                    {{ item.nama }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Jurusan</span>
                <input v-model="form.jurusan" class="ds-input" type="text" placeholder="mis. Teknik Komputer" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tahun lulus</span>
                <input v-model="form.tahun_lulus" class="ds-input" type="number" min="1900" max="2100" step="1" placeholder="2024" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Agama</span>
                <select v-model="form.agama_id" class="ds-select">
                  <option value="">Pilih agama...</option>
                  <option v-for="item in agamaOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Status perkawinan</span>
                <select v-model="form.status_perkawinan_id" class="ds-select">
                  <option value="">Pilih status...</option>
                  <option v-for="item in statusPerkawinanOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
                <span class="p3a-form-hint">
                  Daftar agama dan status perkawinan tidak punya endpoint master; nilainya
                  mengikuti kode yang dipakai server.
                </span>
              </label>
            </div>
          </div>

          <div class="p3a-form-section">
            <h4>Kontak</h4>
            <div class="p3a-form-grid">
              <label class="ds-field">
                <span class="ds-label">Telepon</span>
                <input v-model="form.telepon" class="ds-input" type="text" placeholder="08xx xxxx xxxx" />
              </label>
              <label class="ds-field p3a-field-wide">
                <span class="ds-label">Alamat</span>
                <textarea v-model="form.alamat" class="ds-textarea" rows="2" placeholder="Jalan, nomor, kelurahan"></textarea>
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
            <h3 class="ds-modal-title">{{ info.nama || 'Pencaker' }}</h3>
            <p class="ds-modal-sub">
              {{ info.tahun || '—' }} {{ monthLabel(info.bulan) }} &middot;
              {{ info.pendidikan?.nama || 'Pendidikan belum diisi' }} &middot;
              {{ info.jenis_kelamin || 'JK belum diisi' }}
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
            <h4>Periode pendaftaran</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun</div>
                <div class="ds-detail-value">{{ info.tahun || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Bulan</div>
                <div class="ds-detail-value">{{ monthLabel(info.bulan) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal daftar</div>
                <div class="ds-detail-value">{{ info.tanggal_daftar ? fmtDate(info.tanggal_daftar) : 'Tidak tercatat' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Sumber berkas</div>
                <div class="ds-detail-value">{{ info.sumber_file || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Sumber sheet</div>
                <div class="ds-detail-value">{{ info.sumber_sheet || '—' }}</div>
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
                <div class="ds-detail-label">Tempat lahir</div>
                <div class="ds-detail-value">{{ info.tempat_lahir || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal lahir</div>
                <div class="ds-detail-value">
                  {{ info.tanggal_lahir ? fmtDate(info.tanggal_lahir) : (info.tahun_lahir ? `Tahun ${info.tahun_lahir}` : '—') }}
                </div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Agama</div>
                <div class="ds-detail-value">{{ info.agama?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status perkawinan</div>
                <div class="ds-detail-value">{{ info.status_perkawinan?.nama || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Pendidikan</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jenjang</div>
                <div class="ds-detail-value">{{ info.pendidikan?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jurusan</div>
                <div class="ds-detail-value">{{ info.jurusan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tahun lulus</div>
                <div class="ds-detail-value">{{ info.tahun_lulus || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Kontak &amp; catatan sistem</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">
                  Telepon <span class="p3a-pii">PII</span>
                </div>
                <div class="ds-detail-value">{{ info.telepon || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Dibuat</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.created_at) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDateTime(info.updated_at) }}</div>
              </div>
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Alamat</div>
                <div class="ds-detail-value" style="overflow-wrap: anywhere;">{{ info.alamat || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-callout ds-callout--navy" style="margin-bottom: 0;">
            <span>
              Telepon dan alamat utuh hanya tersedia di area admin. Halaman publik tidak
              memuat identitas pribadi pencaker.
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
            <h3 class="ds-modal-title">Import Pencaker</h3>
            <p class="ds-modal-sub">1 file = 1 tahun, 12 sheet bulan. XLSX/XLS maks 20 MB.</p>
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
              Import idempoten: file yang sama memperbarui baris, bukan menggandakan. Sheet
              bulan dibaca berurutan Januari–Desember.
            </p>
          </div>

          <label class="ds-field ds-mt-16">
            <span class="ds-label">Tahun (opsional)</span>
            <input v-model="importTahun" class="ds-input" type="number" min="1900" max="2100" step="1" placeholder="Kosong = ikuti isi berkas" />
            <span class="p3a-form-hint">
              Isi hanya bila ingin menimpa periode yang terbaca dari berkas.
            </span>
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
            <h3 class="ds-modal-title">Hapus pencaker?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama || 'Pencaker ini' }}</strong> ({{ deleteTarget?.tahun || '—' }}
            {{ monthLabel(deleteTarget?.bulan) }}) akan dihapus. Statistik publik dihitung
            ulang oleh server.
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
  getAdminPencaker,
  getPencakerDetail,
  createPencaker,
  updatePencaker,
  deletePencaker,
  getPencakerYears,
  getPendidikanOptions,
  importPencaker,
  exportPencaker,
  downloadBlobFile,
  BULAN_OPTIONS,
  JK_OPTIONS,
  AGAMA_OPTIONS,
  STATUS_PERKAWINAN_OPTIONS,
  fmtNum,
  fmtDate,
  fmtDateTime,
  fmtIsoDate,
  monthLabel,
  maskPhone,
  ageFrom,
  safeFilePart,
  todayISO
} from '../p3tkApi'

const EMPTY_FORM = () => ({
  tahun: new Date().getFullYear(),
  bulan: '',
  tanggal_daftar: '',
  nama: '',
  jenis_kelamin: '',
  pendidikan_id: '',
  jurusan: '',
  status_perkawinan_id: '',
  agama_id: '',
  tahun_lulus: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  telepon: '',
  alamat: ''
})

export default {
  name: 'P3tkAdminPencakerView',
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
      perPage: 15,
      rangeFrom: 0,
      rangeTo: 0,
      filters: {
        search: '',
        tahun: '',
        bulan: '',
        jenis_kelamin: '',
        pendidikan_id: ''
      },
      years: [],
      pendidikanOptions: [],
      bulanOptions: BULAN_OPTIONS,
      jkOptions: JK_OPTIONS,
      agamaOptions: AGAMA_OPTIONS,
      statusPerkawinanOptions: STATUS_PERKAWINAN_OPTIONS,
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
        this.filters.bulan ||
        this.filters.jenis_kelamin ||
        this.filters.pendidikan_id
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
      if (this.filters.tahun && this.filters.bulan) {
        return `${monthLabel(this.filters.bulan)} ${this.filters.tahun}`
      }
      if (this.filters.tahun) return `tahun ${this.filters.tahun}`
      if (this.filters.bulan) return `${monthLabel(this.filters.bulan)}, semua tahun`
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
    monthLabel,
    maskPhone,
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
    usiaOf(row) {
      const exact = ageFrom(row.tanggal_lahir)
      if (exact !== null) return String(exact)
      const tahunLahir = Number(row.tahun_lahir)
      if (tahunLahir) return `≈${new Date().getFullYear() - tahunLahir}`
      return '—'
    },
    usiaTitle(row) {
      return ageFrom(row.tanggal_lahir) !== null
        ? 'Dihitung dari tanggal lahir'
        : 'Diperkirakan dari tahun lahir'
    },
    activeQuery() {
      return {
        search: String(this.filters.search || '').trim(),
        tahun: this.filters.tahun,
        bulan: this.filters.bulan,
        jenis_kelamin: this.filters.jenis_kelamin,
        pendidikan_id: this.filters.pendidikan_id
      }
    },
    async loadOptions() {
      try {
        const [years, pendidikan] = await Promise.all([
          getPencakerYears(),
          getPendidikanOptions()
        ])
        this.years = Array.isArray(years) ? years : []
        this.pendidikanOptions = Array.isArray(pendidikan) ? pendidikan : []
      } catch (err) {
        if (this.authRedirect(err)) return
        // Filter tetap bisa dipakai dengan isian manual dari data yang tampil.
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      try {
        const page = await getAdminPencaker({ ...this.activeQuery(), page: this.page })
        this.rows = page.data
        this.total = page.total
        this.lastPage = Math.max(1, page.last_page)
        this.perPage = page.per_page || 15
        this.rangeFrom = page.from
        this.rangeTo = page.to
        if (this.page > this.lastPage) {
          this.page = this.lastPage
          await this.loadList()
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data pencaker.'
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
      this.filters.bulan = ''
      this.filters.jenis_kelamin = ''
      this.filters.pendidikan_id = ''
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
        tahun: row.tahun ?? '',
        bulan: row.bulan ?? '',
        tanggal_daftar: fmtIsoDate(row.tanggal_daftar),
        nama: row.nama || '',
        jenis_kelamin: row.jenis_kelamin || '',
        pendidikan_id: row.pendidikan_id ?? '',
        jurusan: row.jurusan || '',
        status_perkawinan_id: row.status_perkawinan_id ?? '',
        agama_id: row.agama_id ?? '',
        tahun_lulus: row.tahun_lulus ?? '',
        tempat_lahir: row.tempat_lahir || '',
        tanggal_lahir: fmtIsoDate(row.tanggal_lahir),
        telepon: row.telepon || '',
        alamat: row.alamat || ''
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
        tahun: numOrNull(this.form.tahun),
        bulan: numOrNull(this.form.bulan),
        tanggal_daftar: orNull(this.form.tanggal_daftar),
        nama: String(this.form.nama || '').trim(),
        jenis_kelamin: this.form.jenis_kelamin || null,
        pendidikan_id: numOrNull(this.form.pendidikan_id),
        jurusan: orNull(this.form.jurusan),
        status_perkawinan_id: numOrNull(this.form.status_perkawinan_id),
        agama_id: numOrNull(this.form.agama_id),
        tahun_lulus: numOrNull(this.form.tahun_lulus),
        tempat_lahir: orNull(this.form.tempat_lahir),
        tanggal_lahir: orNull(this.form.tanggal_lahir),
        telepon: orNull(this.form.telepon),
        alamat: orNull(this.form.alamat)
      }
    },
    validateForm() {
      const tahun = Number(this.form.tahun)
      if (!this.form.tahun || !Number.isFinite(tahun) || tahun < 1900 || tahun > 2100) {
        return 'Tahun wajib diisi dengan angka yang wajar (1900–2100).'
      }
      const bulan = Number(this.form.bulan)
      if (!bulan || bulan < 1 || bulan > 12) return 'Bulan wajib dipilih.'
      if (!String(this.form.nama || '').trim()) return 'Nama pencaker wajib diisi.'
      if (!this.form.jenis_kelamin) return 'Jenis kelamin wajib dipilih.'
      const lulus = String(this.form.tahun_lulus ?? '').trim()
      if (lulus && !Number.isFinite(Number(lulus))) return 'Tahun lulus harus berupa angka.'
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
          await createPencaker(this.buildPayload())
          this.formOpen = false
          this.page = 1
          await this.loadList()
          this.setNotice('Pencaker berhasil ditambahkan.')
        } else {
          await updatePencaker(this.editingId, this.buildPayload())
          this.formOpen = false
          await this.loadList()
          this.setNotice('Pencaker berhasil diperbarui.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan pencaker.'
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
        const detail = await getPencakerDetail(row.id)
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
        await deletePencaker(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        await this.loadList()
        this.setNotice('Pencaker berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus pencaker.'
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
        const payload = await importPencaker(this.importFile, this.importTahun)
        this.importResult = payload || { message: 'Import selesai.' }
        await this.loadList()
        this.setNotice('Import pencaker selesai.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.importError = err.message || 'Gagal mengimpor berkas pencaker.'
        }
      } finally {
        this.importing = false
      }
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const result = await exportPencaker(this.activeQuery())
        const parts = [
          'data-pencaker',
          this.filters.tahun || 'semua-tahun',
          this.filters.bulan ? monthLabel(this.filters.bulan) : 'semua-bulan',
          this.filters.jenis_kelamin ? `jk-${this.filters.jenis_kelamin}` : 'semua-jk'
        ]
        const filename = `${parts.map((part) => safeFilePart(part)).join('-')}-${todayISO()}.xlsx`
        downloadBlobFile(result.blob, filename)
        this.setNotice(`Export selesai: ${filename}`)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal mengekspor data pencaker.'
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
