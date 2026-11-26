<template>
  <AdminLayout group="umkm" title="Admin Usaha Mikro">
    <main class="uma-page">
      <div class="uma-head">
        <div>
          <h1 class="uma-title">Data UMKM</h1>
          <p class="uma-sub">
            <template v-if="filterAktif.length">
              {{ fmtNum(meta.total) }} UMKM cocok filter ({{ filterAktif.join(', ') }}).
            </template>
            <template v-else>
              {{ fmtNum(meta.total) }} baris — wajib paginasi server-side. Termasuk draf
              (is_publik: false).
            </template>
          </p>
        </div>
        <div class="uma-actions">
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

      <div class="ds-card uma-filter-card">
        <div class="uma-filter-row">
          <div class="ds-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input v-model="filters.search" class="ds-input" type="text" placeholder="Cari nama usaha/proyek..." @input="onSearchInput" />
          </div>
          <select v-model="filters.tahun" class="ds-select" @change="onFilterChange">
            <option value="">Semua tahun</option>
            <option v-for="y in tahunOptions" :key="y" :value="String(y)">{{ y }}</option>
          </select>
          <select v-model="filters.skala_usaha" class="ds-select" @change="onFilterChange">
            <option value="">Semua skala</option>
            <option value="Usaha Mikro">Usaha Mikro</option>
            <option value="Usaha Kecil">Usaha Kecil</option>
            <option value="Usaha Menengah">Usaha Menengah</option>
            <option value="Usaha Besar">Usaha Besar</option>
          </select>
          <select v-model="filters.kecamatan_id" class="ds-select" @change="onFilterChange">
            <option value="">Semua kecamatan</option>
            <option v-for="row in kecamatanList" :key="row.id" :value="String(row.id)">
              {{ shortKecamatan(row.nama) }}
            </option>
          </select>
          <button class="ds-btn ds-btn--outline ds-btn--sm" type="button" @click="resetFilters">Reset</button>
        </div>
        <p class="uma-filter-note">
          Pencarian nama memakai parameter <code>search</code> di server. Filter publik
          (is_publik) tidak disediakan karena API mengabaikannya; status publik ditampilkan per baris.
        </p>
      </div>

      <section class="ds-card uma-table-card">
        <div class="ds-card-head">
          <div>
            <h2 class="ds-section-title">Daftar UMKM</h2>
            <p class="ds-section-sub">15 baris per halaman · kunci unik: id UMKM</p>
          </div>
          <span class="ds-badge ds-badge--outline">{{ fmtNum(meta.total) }} baris</span>
        </div>

        <div v-if="loading" class="ds-loading">
          <span class="ds-spin"></span>
          Memuat data UMKM...
        </div>

        <div v-else class="ds-table-wrap">
          <table class="ds-table uma-data-table">
            <thead>
              <tr>
                <th>Nama usaha</th>
                <th>Jenis</th>
                <th>Kecamatan</th>
                <th>KBLI</th>
                <th class="uma-num">TK</th>
                <th>Tanggal</th>
                <th>Publik</th>
                <th style="width: 96px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <div class="uma-name">{{ row.nama_perusahaan || '—' }}</div>
                  <div class="uma-name-sub">{{ proyekText(row) }}</div>
                  <span
                    class="ds-badge uma-name-status"
                    :class="row.is_publik ? 'ds-badge--green' : 'ds-badge--outline'"
                  >
                    {{ row.is_publik ? 'Terbit' : 'Draf' }}
                  </span>
                </td>
                <td class="uma-muted">{{ shortJenis(row.jenis_perusahaan) }}</td>
                <td class="uma-muted">
                  {{ shortKecamatan(row.kecamatan?.nama) }} / {{ kelurahanLabel(row.kelurahan?.nama) }}
                </td>
                <td :title="row.kbli_data?.judul || ''">{{ row.kbli_data?.kode || '—' }}</td>
                <td class="uma-num">{{ fmtNum(row.jumlah_tki) }}</td>
                <td class="uma-muted">{{ fmtDate(row.tanggal_pengajuan) }}</td>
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
                <td colspan="8" class="uma-empty">
                  Tidak ada UMKM yang cocok dengan filter ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="uma-table-foot">
          <span>
            Menampilkan {{ fmtNum(meta.from) }}–{{ fmtNum(meta.to) }} dari {{ fmtNum(meta.total) }} UMKM
          </span>
          <div class="uma-foot-right">
            <span class="ds-badge ds-badge--outline">15 / halaman</span>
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
          Daftar ini memuat alamat usaha (PII) sehingga hanya tersedia di admin. Export .xlsx juga
          memuat data lengkap. Alamat lengkap tidak pernah dikirim ke halaman publik.
        </span>
      </div>
    </main>

    <!-- ============ Form tambah / edit ============ -->
    <div v-if="formOpen" class="ds-modal-backdrop" @click.self="closeForm">
      <div class="ds-modal ds-modal--wide">
        <div class="ds-modal-head">
          <div>
            <h3 class="ds-modal-title">{{ formMode === 'create' ? 'Tambah UMKM' : 'Edit UMKM' }}</h3>
            <p class="ds-modal-sub">
              Kecamatan dan kelurahan wajib dipilih dari daftar. Menyimpan akan menandai data
              sebagai <strong>manual</strong>.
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

          <div class="uma-form-section">
            <h4>Identitas Usaha</h4>
            <div class="uma-form-grid">
              <label class="ds-field uma-field-wide">
                <span class="ds-label">Nama perusahaan *</span>
                <input v-model="form.nama_perusahaan" class="ds-input" type="text" placeholder="Nama usaha" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Nama proyek</span>
                <input v-model="form.nama_proyek" class="ds-input" type="text" placeholder="Nama proyek (opsional)" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Jenis badan *</span>
                <select v-model="form.jenis_perusahaan" class="ds-select">
                  <option value="">Pilih jenis...</option>
                  <option v-for="j in jenisOptions" :key="j" :value="j">{{ shortJenis(j) }} — {{ j }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Risiko proyek</span>
                <select v-model="form.risiko_proyek" class="ds-select">
                  <option value="">Pilih risiko...</option>
                  <option v-for="r in risikoOptions" :key="r" :value="r">{{ r }}</option>
                </select>
              </label>
              <label class="ds-field">
                <span class="ds-label">Skala usaha *</span>
                <select v-model="form.skala_usaha" class="ds-select">
                  <option value="Usaha Mikro">Usaha Mikro</option>
                  <option value="Usaha Kecil">Usaha Kecil</option>
                  <option value="Usaha Menengah">Usaha Menengah</option>
                  <option value="Usaha Besar">Usaha Besar</option>
                </select>
              </label>
            </div>
          </div>

          <div class="uma-form-section">
            <h4>Wilayah</h4>
            <div class="uma-form-grid">
              <label class="ds-field">
                <span class="ds-label">Kecamatan (combobox) *</span>
                <input
                  v-model="form.kecamatan_usaha"
                  class="ds-input"
                  type="text"
                  list="uma-kecamatan-list"
                  placeholder="Pilih kecamatan..."
                  @change="onKecamatanFormChange"
                />
                <datalist id="uma-kecamatan-list">
                  <option v-for="w in wilayah" :key="w.kecamatan" :value="w.kecamatan"></option>
                </datalist>
              </label>
              <label class="ds-field">
                <span class="ds-label">Kelurahan (combobox)</span>
                <input
                  v-model="form.kelurahan_usaha"
                  class="ds-input"
                  type="text"
                  list="uma-kelurahan-list"
                  placeholder="Pilih kelurahan..."
                />
                <datalist id="uma-kelurahan-list">
                  <option v-for="k in kelurahanOptions" :key="k.nama || 'blank'" :value="k.nama || ''"></option>
                </datalist>
              </label>
              <label class="ds-field">
                <span class="ds-label">Kabupaten / kota *</span>
                <input v-model="form.kab_kota_usaha" class="ds-input" type="text" readonly />
              </label>
              <label class="ds-field uma-field-wide">
                <span class="ds-label">Alamat usaha</span>
                <textarea v-model="form.alamat_usaha" class="ds-textarea" rows="2" placeholder="Jalan, nomor, RT/RW"></textarea>
                <span class="uma-hint">Alamat tidak ditampilkan di publik sampai RT/RW.</span>
              </label>
            </div>
          </div>

          <div class="uma-form-section">
            <h4>KBLI &amp; Sektor</h4>
            <div class="uma-form-grid">
              <label class="ds-field">
                <span class="ds-label">Kode KBLI</span>
                <input v-model="form.kbli" class="ds-input" type="text" placeholder="mis. 77395" />
              </label>
              <label class="ds-field uma-field-wide">
                <span class="ds-label">Judul KBLI</span>
                <input v-model="form.judul_kbli" class="ds-input" type="text" placeholder="Judul kegiatan KBLI" />
              </label>
              <label class="ds-field uma-field-wide">
                <span class="ds-label">Sektor pembina</span>
                <input v-model="form.sektor_pembina" class="ds-input" type="text" placeholder="mis. Kementerian Perdagangan" />
              </label>
            </div>
          </div>

          <div class="uma-form-section">
            <h4>Publikasi</h4>
            <div class="uma-form-grid">
              <label class="ds-field">
                <span class="ds-label">Jumlah TKI *</span>
                <input v-model="form.jumlah_tki" class="ds-input" type="number" min="0" step="1" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Tanggal pengajuan</span>
                <input v-model="form.tanggal_pengajuan" class="ds-input" type="date" />
              </label>
              <label class="ds-field">
                <span class="ds-label">Status publikasi</span>
                <span class="ds-check" style="margin-top: 6px;">
                  <input v-model="form.is_publik" type="checkbox" />
                  Terbitkan ke publik
                </span>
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
          <div class="uma-info-head">
            <div>
              <h3 class="uma-info-title">{{ info.nama_perusahaan || 'UMKM' }}</h3>
              <p class="uma-info-sub">
                {{ shortJenis(info.jenis_perusahaan) }} · {{ info.skala_usaha || '—' }} ·
                {{ info.risiko_proyek || 'Risiko belum diisi' }}
              </p>
              <div class="uma-info-badges">
                <span class="ds-badge" :class="info.is_publik ? 'ds-badge--green' : 'ds-badge--outline'">
                  {{ info.is_publik ? 'Terbit' : 'Draf' }}
                </span>
                <span class="ds-badge ds-badge--outline">{{ shortKecamatan(info.kecamatan?.nama) }}</span>
              </div>
            </div>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeInfo">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="ds-modal-body">
          <div class="ds-detail-section">
            <h4>Identitas usaha</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama perusahaan</div>
                <div class="ds-detail-value">{{ info.nama_perusahaan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Nama proyek</div>
                <div class="ds-detail-value">{{ proyekText(info) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Jenis badan</div>
                <div class="ds-detail-value">{{ info.jenis_perusahaan || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Skala usaha</div>
                <div class="ds-detail-value">{{ info.skala_usaha || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Risiko proyek</div>
                <div class="ds-detail-value">{{ info.risiko_proyek || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">KBLI</div>
                <div class="ds-detail-value">
                  {{ info.kbli_data?.kode || '—' }} · {{ info.kbli_data?.judul || '—' }}
                </div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Wilayah</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kecamatan</div>
                <div class="ds-detail-value">{{ info.kecamatan?.nama || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kelurahan</div>
                <div class="ds-detail-value">{{ kelurahanLabel(info.kelurahan?.nama) }}</div>
              </div>
              <div class="ds-detail-item" style="grid-column: 1 / -1;">
                <div class="ds-detail-label">Alamat usaha (admin)</div>
                <div class="ds-detail-value">{{ info.alamat_usaha || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="ds-detail-section">
            <h4>Lainnya</h4>
            <div class="ds-detail-grid">
              <div class="ds-detail-item">
                <div class="ds-detail-label">Sektor pembina</div>
                <div class="ds-detail-value">{{ info.sektor_pembina || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tenaga kerja</div>
                <div class="ds-detail-value">{{ fmtNum(info.jumlah_tki) }} orang</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Tanggal pengajuan</div>
                <div class="ds-detail-value">{{ fmtDate(info.tanggal_pengajuan) }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Kabupaten / kota</div>
                <div class="ds-detail-value">{{ info.kab_kota_usaha || '—' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Status</div>
                <div class="ds-detail-value">{{ info.is_publik ? 'Terbit' : 'Draf' }}</div>
              </div>
              <div class="ds-detail-item">
                <div class="ds-detail-label">Diperbarui</div>
                <div class="ds-detail-value">{{ fmtDate(info.updated_at) }}</div>
              </div>
            </div>
          </div>

          <div class="uma-pii-note">
            <span>
              Alamat lengkap adalah data pribadi (PII). Hanya tampil di panel admin dan tidak
              pernah dikirim ke halaman publik.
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
            <h3 class="ds-modal-title">Hapus UMKM?</h3>
            <p class="ds-modal-sub">Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <button class="ds-modal-close" type="button" aria-label="Tutup" @click="closeDelete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="ds-modal-body">
          <p style="font-size: 12.5px; line-height: 1.7; margin: 0;">
            <strong>{{ deleteTarget?.nama_perusahaan || 'UMKM ini' }}</strong> akan dihapus dari
            katalog. Agregat statistik dihitung ulang oleh server.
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
  getUmkmList,
  createUmkm,
  updateUmkm,
  deleteUmkm,
  exportUmkm,
  getWilayah,
  fmtNum,
  fmtDate,
  shortKecamatan,
  kelurahanLabel,
  shortJenis,
  safeFilePart,
  downloadBlob,
  todayISO
} from '../umkmApi'

const JENIS_OPTIONS = [
  'Perseroan Terbatas (PT)',
  'Persekutuan Komanditer (CV / Commanditaire Vennootschap)',
  'Perorangan',
  'Firma',
  'Koperasi',
  'Yayasan',
  'Badan Usaha Milik Negara (BUMN)',
  'Badan Usaha Milik Daerah (BUMD)'
]

const RISIKO_OPTIONS = ['Rendah', 'Menengah Rendah', 'Menengah Tinggi', 'Tinggi']

const TAHUN_OPTIONS = [2021, 2022, 2023, 2024, 2025, 2026]

const EMPTY_FORM = () => ({
  nama_perusahaan: '',
  nama_proyek: '',
  jenis_perusahaan: 'Perorangan',
  risiko_proyek: '',
  skala_usaha: 'Usaha Mikro',
  alamat_usaha: '',
  kab_kota_usaha: 'Kota Banjarmasin',
  kecamatan_usaha: '',
  kelurahan_usaha: '',
  kbli: '',
  judul_kbli: '',
  sektor_pembina: '',
  jumlah_tki: 0,
  tanggal_pengajuan: '',
  is_publik: true
})

export default {
  name: 'UmkmAdminDataView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      error: '',
      notice: '',
      exporting: false,
      rows: [],
      meta: {
        total: 0,
        current_page: 1,
        last_page: 1,
        from: 0,
        to: 0
      },
      filters: {
        search: '',
        tahun: '',
        skala_usaha: '',
        kecamatan_id: ''
      },
      tahunOptions: TAHUN_OPTIONS,
      jenisOptions: JENIS_OPTIONS,
      risikoOptions: RISIKO_OPTIONS,
      wilayah: [],
      kecamatanList: [],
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
      deleting: false
    }
  },
  computed: {
    filterAktif() {
      const labels = []
      const q = String(this.filters.search || '').trim()
      if (q) labels.push(`kata kunci “${q}”`)
      if (this.filters.tahun) labels.push(`tahun ${this.filters.tahun}`)
      if (this.filters.skala_usaha) labels.push(`skala ${this.filters.skala_usaha}`)
      if (this.filters.kecamatan_id) {
        const kec = this.kecamatanList.find((r) => String(r.id) === String(this.filters.kecamatan_id))
        if (kec) labels.push(`kecamatan ${shortKecamatan(kec.nama)}`)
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
    kelurahanOptions() {
      const kec = this.wilayah.find(
        (w) => String(w.kecamatan || '').toLowerCase() === String(this.form.kecamatan_usaha || '').trim().toLowerCase()
      )
      return kec && Array.isArray(kec.kelurahan) ? kec.kelurahan : []
    }
  },
  async created() {
    await this.loadFilterOptions()
    await this.loadList()
  },
  beforeUnmount() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
  },
  methods: {
    fmtNum,
    fmtDate,
    shortKecamatan,
    kelurahanLabel,
    shortJenis,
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
    proyekText(row) {
      const text = String((row && row.nama_proyek) || '').trim()
      if (!text || text === '-') return 'Nama proyek belum diisi'
      return text
    },
    async loadFilterOptions() {
      try {
        const [wilayah, firstPage] = await Promise.all([getWilayah(), getUmkmList({ page: 1 })])
        this.wilayah = Array.isArray(wilayah) ? wilayah : []
        const map = new Map()
        ;(firstPage.data || []).forEach((row) => {
          if (row.kecamatan && row.kecamatan.id) {
            map.set(row.kecamatan.id, row.kecamatan.nama)
          }
        })
        this.kecamatanList = [...map.entries()]
          .map(([id, nama]) => ({ id, nama }))
          .sort((a, b) => String(a.nama).localeCompare(String(b.nama)))
      } catch (err) {
        if (!this.authRedirect(err)) {
          // Opsi filter bersifat pelengkap; daftar tetap dimuat.
        }
      }
    },
    async loadList() {
      this.loading = true
      this.error = ''
      const query = {
        search: this.filters.search.trim() || undefined,
        tahun: this.filters.tahun || undefined,
        skala_usaha: this.filters.skala_usaha || undefined,
        kecamatan_id: this.filters.kecamatan_id || undefined,
        page: this.meta.current_page
      }
      try {
        const page = await getUmkmList(query)
        this.rows = page.data
        this.meta = {
          total: page.total,
          current_page: page.current_page,
          last_page: page.last_page,
          from: page.from,
          to: page.to
        }
      } catch (err) {
        if (this.authRedirect(err)) return
        this.error = err.message || 'Gagal memuat data UMKM.'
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
    resetFilters() {
      this.filters.search = ''
      this.filters.tahun = ''
      this.filters.skala_usaha = ''
      this.filters.kecamatan_id = ''
      this.meta.current_page = 1
      this.loadList()
    },
    goPage(page) {
      if (page < 1 || page > this.meta.last_page || page === this.meta.current_page) return
      this.meta.current_page = page
      this.loadList()
    },
    openCreate() {
      this.formMode = 'create'
      this.editingId = null
      this.form = EMPTY_FORM()
      this.formError = ''
      this.formOpen = true
    },
    openEdit(row) {
      this.infoOpen = false
      this.formMode = 'edit'
      this.editingId = row.id
      this.form = {
        nama_perusahaan: row.nama_perusahaan || '',
        nama_proyek: row.nama_proyek || '',
        jenis_perusahaan: row.jenis_perusahaan || '',
        risiko_proyek: row.risiko_proyek || '',
        skala_usaha: row.skala_usaha || 'Usaha Mikro',
        alamat_usaha: row.alamat_usaha || '',
        kab_kota_usaha: row.kab_kota_usaha || 'Kota Banjarmasin',
        kecamatan_usaha: row.kecamatan?.nama || '',
        kelurahan_usaha: row.kelurahan?.nama || '',
        kbli: row.kbli_data?.kode || '',
        judul_kbli: row.kbli_data?.judul || '',
        sektor_pembina: row.sektor_pembina || '',
        jumlah_tki: row.jumlah_tki ?? 0,
        tanggal_pengajuan: String(row.tanggal_pengajuan || '').slice(0, 10),
        is_publik: Boolean(row.is_publik)
      }
      this.formError = ''
      this.formOpen = true
    },
    closeForm() {
      if (this.saving) return
      this.formOpen = false
      this.formError = ''
    },
    onKecamatanFormChange() {
      const names = this.kelurahanOptions.map((k) => k.nama)
      if (this.form.kelurahan_usaha && !names.includes(this.form.kelurahan_usaha)) {
        this.form.kelurahan_usaha = ''
      }
    },
    buildPayload() {
      const payload = {
        nama_perusahaan: this.form.nama_perusahaan.trim(),
        jenis_perusahaan: this.form.jenis_perusahaan,
        skala_usaha: this.form.skala_usaha,
        kab_kota_usaha: this.form.kab_kota_usaha.trim(),
        kecamatan_usaha: this.form.kecamatan_usaha.trim(),
        jumlah_tki: Number(this.form.jumlah_tki) || 0,
        is_publik: Boolean(this.form.is_publik)
      }
      const optional = {
        nama_proyek: this.form.nama_proyek.trim(),
        risiko_proyek: this.form.risiko_proyek,
        alamat_usaha: this.form.alamat_usaha.trim(),
        kelurahan_usaha: this.form.kelurahan_usaha.trim(),
        sektor_pembina: this.form.sektor_pembina.trim(),
        tanggal_pengajuan: this.form.tanggal_pengajuan
      }
      Object.entries(optional).forEach(([key, value]) => {
        if (value) payload[key] = value
      })
      const kode = this.form.kbli.trim()
      if (kode) {
        payload.kbli = kode
        payload.judul_kbli = this.form.judul_kbli.trim()
      }
      return payload
    },
    validateForm() {
      if (!this.form.nama_perusahaan.trim()) return 'Nama perusahaan wajib diisi.'
      if (!this.form.jenis_perusahaan) return 'Jenis badan wajib dipilih.'
      if (!this.form.skala_usaha) return 'Skala usaha wajib dipilih.'
      if (!this.form.kecamatan_usaha.trim()) return 'Kecamatan wajib dipilih dari daftar.'
      if (!this.form.kelurahan_usaha.trim()) return 'Kelurahan wajib dipilih dari daftar.'
      if (this.form.jumlah_tki === '' || Number(this.form.jumlah_tki) < 0) {
        return 'Jumlah tenaga kerja harus berupa angka 0 atau lebih.'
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
          await createUmkm(this.buildPayload())
          this.formOpen = false
          this.meta.current_page = 1
          await this.loadList()
          this.setNotice('UMKM berhasil ditambahkan.')
        } else {
          await updateUmkm(this.editingId, this.buildPayload())
          this.formOpen = false
          await this.loadList()
          this.setNotice('UMKM berhasil diperbarui. Asal data kini tercatat manual.')
        }
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.formError = err.message || 'Gagal menyimpan UMKM.'
        }
      } finally {
        this.saving = false
      }
    },
    openInfo(row) {
      this.info = row || {}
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
        await deleteUmkm(this.deleteTarget.id)
        this.deleteOpen = false
        this.deleteTarget = null
        if (this.rows.length === 1 && this.meta.current_page > 1) {
          this.meta.current_page -= 1
        }
        await this.loadList()
        this.setNotice('UMKM berhasil dihapus.')
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.deleteError = err.message || 'Gagal menghapus UMKM.'
        }
      } finally {
        this.deleting = false
      }
    },
    async exportData() {
      this.exporting = true
      this.error = ''
      try {
        const query = {
          search: this.filters.search.trim() || undefined,
          tahun: this.filters.tahun || undefined,
          skala_usaha: this.filters.skala_usaha || undefined,
          kecamatan_id: this.filters.kecamatan_id || undefined
        }
        const kec = this.kecamatanList.find((r) => String(r.id) === String(this.filters.kecamatan_id))
        const parts = [
          'umkm',
          this.filters.tahun || 'semua-tahun',
          kec ? shortKecamatan(kec.nama) : 'semua-kecamatan'
        ]
        const filename = `${parts.map((p) => safeFilePart(p)).join('-')}-${todayISO()}.xlsx`
        const { blob } = await exportUmkm(query)
        downloadBlob(blob, filename)
        this.setNotice(`Export selesai: ${filename}`)
      } catch (err) {
        if (!this.authRedirect(err)) {
          this.error = err.message || 'Gagal mengekspor data UMKM.'
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
