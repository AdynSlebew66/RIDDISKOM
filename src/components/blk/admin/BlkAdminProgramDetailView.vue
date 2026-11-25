<template>
  <AdminLayout group="blk" title="Admin BLK · UPTD">
    <main class="blkad-page">
      <div v-if="loading" class="blkad-card">
        <div class="blkad-loading">
          <div class="blkad-spinner"></div>
          Memuat detail program...
        </div>
      </div>

      <template v-else-if="program">
        <div class="blkad-head">
          <div>
            <h1 class="blkad-title">{{ program.nama_program || 'Program tanpa judul' }} {{ program.tahun }}</h1>
            <p class="blkad-sub">
              Program<template v-if="program.batch"> · {{ program.batch }}</template>
              · {{ fmtNum(program.jumlah_peserta) }} peserta
              <template v-if="program.durasi_jp"> · {{ fmtNum(program.durasi_jp) }} JP</template>
              · {{ fmtPeriode(program.tanggal_mulai, program.tanggal_selesai) }}
            </p>
            <div class="blkad-tag-row">
              <span class="blkad-badge" :class="`blkad-badge--${programStatusTone.tone}`">{{ programStatusTone.label }}</span>
              <span v-if="program.tahun_status_data" class="blkad-badge" :class="`blkad-badge--${statusDataMeta(program.tahun_status_data).tone}`">
                Data {{ statusDataMeta(program.tahun_status_data).label.toLowerCase() }}
              </span>
            </div>
          </div>
          <div class="blkad-actions">
            <button class="blkad-btn blkad-btn--outline" @click="$router.push('/admin/blk/program')">
              Kembali
            </button>
            <button class="blkad-btn blkad-btn--gold" :disabled="exporting" @click="exportPesertaProgram">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              {{ exporting ? 'Mengekspor...' : 'Export peserta' }}
            </button>
            <button class="blkad-btn blkad-btn--navy" @click="openEdit">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>
              Edit program
            </button>
          </div>
        </div>

        <div v-if="errorMessage" class="blkad-alert blkad-alert--error">{{ errorMessage }}</div>
        <div v-if="successMessage" class="blkad-alert blkad-alert--success">{{ successMessage }}</div>

        <div class="blkad-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="blkad-tab"
            :class="{ 'is-active': activeTab === tab.id }"
            @click="setTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- ================= DETAIL ================= -->
        <template v-if="activeTab === 'detail'">
          <section class="blkad-card" style="margin-top: 16px;">
            <div class="blkad-summary">
              <div>
                <div class="blkad-summary-label">Kejuruan</div>
                <div class="blkad-summary-value">{{ program.kejuruan || '-' }}</div>
              </div>
              <div>
                <div class="blkad-summary-label">Metode</div>
                <div class="blkad-summary-value">
                  {{ program.metode || '-' }}<template v-if="program.jenis_pelatihan"> · {{ program.jenis_pelatihan }}</template>
                </div>
              </div>
              <div>
                <div class="blkad-summary-label">Sumber anggaran</div>
                <div class="blkad-summary-value">{{ program.sumber_anggaran || '-' }}</div>
              </div>
              <div>
                <div class="blkad-summary-label">Lembaga</div>
                <div class="blkad-summary-value">{{ program.nama_lembaga || '-' }}</div>
              </div>
            </div>
          </section>

          <div class="blkad-dash-grid" style="margin-top: 16px;">
            <section class="blkad-card">
              <div class="blkad-card-head">
                <h2 class="blkad-card-title">Rincian Program</h2>
                <span class="blkad-card-note">{{ program.is_lengkap ? 'Data lengkap' : 'Data perlu dilengkapi' }}</span>
              </div>
              <div style="padding: 18px 20px;">
                <dl class="blkad-detail-list">
                  <dt>ID program</dt>
                  <dd class="blkad-mono">{{ program.id }}</dd>
                  <dt>Kode kursus</dt>
                  <dd>{{ program.course_code || '-' }}</dd>
                  <dt>Batch</dt>
                  <dd>{{ program.batch || '-' }}</dd>
                  <dt>Durasi</dt>
                  <dd>{{ program.durasi_jp ? `${fmtNum(program.durasi_jp)} JP` : '-' }}</dd>
                  <dt>Tanggal mulai</dt>
                  <dd>{{ fmtDate(program.tanggal_mulai) }}</dd>
                  <dt>Tanggal selesai</dt>
                  <dd>{{ fmtDate(program.tanggal_selesai) }}</dd>
                  <dt>Jumlah peserta</dt>
                  <dd>{{ fmtNum(program.jumlah_peserta) }}</dd>
                  <dt>Status publikasi</dt>
                  <dd>{{ program.is_publik ? 'Terbit di situs publik' : 'Draf — tidak tampil di publik' }}</dd>
                </dl>
                <div v-if="program.catatan" class="blkad-alert blkad-alert--warn">{{ program.catatan }}</div>
              </div>
            </section>

            <section class="blkad-card">
              <div class="blkad-card-head">
                <h2 class="blkad-card-title">Ringkasan Peserta</h2>
              </div>
              <div style="padding: 18px 20px;">
                <div class="blkad-info-grid" style="margin-top: 0; grid-template-columns: 1fr 1fr;">
                  <div class="blkad-info-card">
                    <div class="blkad-info-title">Total peserta</div>
                    <div class="blkad-kpi-value" style="font-size: 26px; margin-top: 6px;">{{ fmtNum(program.jumlah_peserta) }}</div>
                    <div class="blkad-info-text">{{ peserta.length }} baris peserta terbaca</div>
                  </div>
                  <div class="blkad-info-card">
                    <div class="blkad-info-title">NIK tidak valid</div>
                    <div class="blkad-kpi-value" style="font-size: 26px; margin-top: 6px; color: var(--blkad-red);">{{ fmtNum(nikInvalidCount) }}</div>
                    <div class="blkad-info-text">Perlu diperbaiki admin</div>
                  </div>
                  <div class="blkad-info-card">
                    <div class="blkad-info-title">Penelusuran terisi</div>
                    <div class="blkad-kpi-value" style="font-size: 26px; margin-top: 6px; color: var(--blkad-green);">{{ fmtNum(penelusuranTerisi) }}</div>
                    <div class="blkad-info-text">dari {{ peserta.length }} peserta</div>
                  </div>
                  <div class="blkad-info-card">
                    <div class="blkad-info-title">Cakupan</div>
                    <div class="blkad-kpi-value" style="font-size: 26px; margin-top: 6px;">{{ coveragePercent }}%</div>
                    <div class="blkad-info-text">status kerja diketahui</div>
                  </div>
                </div>
                <button class="blkad-btn blkad-btn--outline blkad-btn--sm" style="margin-top: 14px;" @click="setTab('peserta')">
                  Lihat peserta
                </button>
              </div>
            </section>
          </div>
        </template>

        <!-- ================= PESERTA ================= -->
        <section v-else-if="activeTab === 'peserta'" class="blkad-card blkad-table-card">
          <div class="blkad-card-head">
            <div>
              <h2 class="blkad-card-title">Peserta ({{ showSensitive ? 'data sensitif ditampilkan' : 'data sensitif disamarkan' }})</h2>
              <div class="blkad-card-note">Satu-satunya tempat PII lengkap · NIK &amp; no HP disamarkan default</div>
            </div>
            <button
              class="blkad-btn blkad-btn--sm"
              :class="showSensitive ? 'blkad-btn--danger' : 'blkad-btn--outline'"
              @click="showSensitive = !showSensitive"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              {{ showSensitive ? 'Sembunyikan data sensitif' : 'Tampilkan data sensitif' }}
            </button>
          </div>

          <div class="blkad-filters" style="margin-top: 0; padding: 12px 20px;">
            <div class="blkad-input-wrap">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input v-model="pesertaQuery" class="blkad-input" type="text" placeholder="Cari nama peserta..." />
            </div>
            <span class="blkad-count">{{ filteredPeserta.length }} dari {{ peserta.length }} peserta</span>
          </div>

          <div class="blkad-table-wrap">
            <table class="blkad-table">
              <thead>
                <tr>
                  <th>Nama peserta</th>
                  <th>NIK</th>
                  <th>JK</th>
                  <th>Pendidikan</th>
                  <th>Kab/Kota</th>
                  <th>No HP</th>
                  <th>Kelulusan</th>
                  <th class="blkad-text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!pagedPeserta.length">
                  <td colspan="8" class="blkad-empty">Tidak ada peserta yang cocok.</td>
                </tr>
                <tr v-else v-for="row in pagedPeserta" :key="row.id">
                  <td>
                    <div class="blkad-name">{{ row.nama || '-' }}</div>
                    <div class="blkad-muted">
                      {{ row.asal_data || '-' }}<template v-if="row.sumber"> · {{ row.sumber }}</template>
                    </div>
                  </td>
                  <td>
                    <div class="blkad-mono">{{ showSensitive ? (row.nik || '-') : maskNik(row.nik) }}</div>
                    <div class="blkad-muted">{{ row.nik_valid ? 'NIK valid' : 'NIK tidak valid' }}</div>
                  </td>
                  <td>{{ row.jenis_kelamin || '-' }}</td>
                  <td>{{ row.pendidikan || '-' }}</td>
                  <td>{{ row.kab_kota || '-' }}</td>
                  <td class="blkad-mono">{{ showSensitive ? (row.no_hp || '-') : maskPhone(row.no_hp) }}</td>
                  <td>
                    <span class="blkad-badge" :class="`blkad-badge--${kelulusanTone(row.status_kelulusan).tone}`">
                      {{ kelulusanTone(row.status_kelulusan).label }}
                    </span>
                  </td>
                  <td class="blkad-text-right blkad-nowrap">
                    <button class="blkad-link" @click="openDrawer(row)">Buka</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="blkad-footer">
            <span class="blkad-footer-text">
              Menampilkan {{ filteredPeserta.length ? (pesertaPage - 1) * pesertaPerPage + 1 : 0 }}–{{ Math.min(pesertaPage * pesertaPerPage, filteredPeserta.length) }}
              dari {{ filteredPeserta.length }} peserta
            </span>
            <div class="blkad-pagebtns">
              <button class="blkad-pagebtn" :disabled="pesertaPage <= 1" @click="pesertaPage -= 1">‹</button>
              <button
                v-for="n in pesertaPageCount"
                :key="n"
                class="blkad-pagebtn"
                :class="{ 'is-active': n === pesertaPage }"
                @click="pesertaPage = n"
              >
                {{ n }}
              </button>
              <button class="blkad-pagebtn" :disabled="pesertaPage >= pesertaPageCount" @click="pesertaPage += 1">›</button>
            </div>
          </div>
        </section>

        <!-- ================= PENELUSURAN ================= -->
        <section v-else class="blkad-card blkad-table-card">
          <div class="blkad-card-head">
            <div>
              <h2 class="blkad-card-title">Penelusuran Kerja</h2>
              <div class="blkad-card-note">
                {{ penelusuranTerisi }} dari {{ peserta.length }} peserta memiliki status kerja terdata ({{ coveragePercent }}%)
              </div>
            </div>
            <button class="blkad-btn blkad-btn--outline blkad-btn--sm" @click="$router.push({ path: '/admin/blk/penelusuran', query: { tahun: String(program.tahun) } })">
              Kelola di halaman penelusuran
            </button>
          </div>
          <div class="blkad-table-wrap">
            <table class="blkad-table">
              <thead>
                <tr>
                  <th>Alumni</th>
                  <th>Status kerja</th>
                  <th>Perusahaan / bidang usaha</th>
                  <th>Lokasi</th>
                  <th>Gaji</th>
                  <th class="blkad-text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!peserta.length">
                  <td colspan="6" class="blkad-empty">Belum ada peserta pada program ini.</td>
                </tr>
                <tr v-else v-for="row in peserta" :key="row.id">
                  <td>
                    <div class="blkad-name">{{ row.nama }}</div>
                    <div class="blkad-muted">{{ isPenelusuranTerisi(row.penelusuran) ? 'Sudah ditelusuri' : 'Belum ditelusuri' }}</div>
                  </td>
                  <td>
                    <span class="blkad-badge" :class="`blkad-badge--${statusKerjaMeta(row.penelusuran && row.penelusuran.status_kerja).tone}`">
                      {{ statusKerjaMeta(row.penelusuran && row.penelusuran.status_kerja).label }}
                    </span>
                  </td>
                  <td>
                    {{ (row.penelusuran && (row.penelusuran.nama_perusahaan || row.penelusuran.bidang_usaha)) || '-' }}
                  </td>
                  <td>{{ (row.penelusuran && row.penelusuran.kab_kota_lokasi) || '-' }}</td>
                  <td>{{ fmtGaji(row.penelusuran && row.penelusuran.gaji) }}</td>
                  <td class="blkad-text-right blkad-nowrap">
                    <button class="blkad-link" @click="openDrawer(row)">Buka</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- ================= DRAWER PESERTA ================= -->
        <div v-if="drawer.open" class="blkad-drawer-backdrop" @click.self="drawer.open = false">
          <aside class="blkad-drawer">
            <div class="blkad-modal-head">
              <div>
                <h2 class="blkad-modal-title">{{ drawer.row && drawer.row.nama }}</h2>
                <p class="blkad-modal-sub">
                  {{ program.nama_program }} {{ program.tahun }} · {{ drawer.row && drawer.row.asal_data }}
                </p>
              </div>
              <button class="blkad-modal-close" @click="drawer.open = false" aria-label="Tutup">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="blkad-drawer-body">
              <div class="blkad-split" style="justify-content: space-between;">
                <span class="blkad-section-label" style="margin: 0;">Data peserta</span>
                <button
                  class="blkad-btn blkad-btn--sm"
                  :class="showSensitive ? 'blkad-btn--danger' : 'blkad-btn--outline'"
                  @click="showSensitive = !showSensitive"
                >
                  {{ showSensitive ? 'Sembunyikan' : 'Tampilkan data sensitif' }}
                </button>
              </div>
              <dl class="blkad-detail-list">
                <dt>NIK</dt>
                <dd class="blkad-mono">{{ showSensitive ? (drawer.row.nik || '-') : maskNik(drawer.row.nik) }}</dd>
                <dt>Validitas NIK</dt>
                <dd>{{ drawer.row.nik_valid ? 'Valid (16 digit)' : 'Tidak valid' }}</dd>
                <dt>Jenis kelamin</dt>
                <dd>{{ drawer.row.jenis_kelamin || '-' }}</dd>
                <dt>Tempat / tgl lahir</dt>
                <dd>{{ drawer.row.tempat_lahir || '-' }} · {{ fmtDate(drawer.row.tanggal_lahir) }}</dd>
                <dt>Pendidikan</dt>
                <dd>{{ drawer.row.pendidikan || '-' }}</dd>
                <dt>No HP</dt>
                <dd class="blkad-mono">{{ showSensitive ? (drawer.row.no_hp || '-') : maskPhone(drawer.row.no_hp) }}</dd>
                <dt>Email</dt>
                <dd>{{ showSensitive ? (drawer.row.email || '-') : maskEmail(drawer.row.email) }}</dd>
                <dt>Alamat</dt>
                <dd>{{ drawer.row.alamat || '-' }}</dd>
                <dt>Kab/Kota</dt>
                <dd>{{ drawer.row.kab_kota || '-' }}</dd>
                <dt>Provinsi</dt>
                <dd>{{ drawer.row.provinsi || '-' }}</dd>
                <dt>Disabilitas</dt>
                <dd>{{ drawer.row.disabilitas ? (drawer.row.tipe_disabilitas || 'Ya') : 'Tidak' }}</dd>
                <dt>Rekening</dt>
                <dd>{{ showSensitive ? [drawer.row.nama_bank, drawer.row.nomor_rekening].filter(Boolean).join(' · ') || '-' : (drawer.row.nomor_rekening ? '•••• disamarkan' : '-') }}</dd>
                <dt>Status kelulusan</dt>
                <dd>{{ kelulusanTone(drawer.row.status_kelulusan).label }}</dd>
                <dt>Sertifikat</dt>
                <dd>
                  {{ drawer.row.no_sertifikat || '-' }}
                  <a v-if="drawer.row.link_e_certificate" :href="drawer.row.link_e_certificate" target="_blank" rel="noopener" class="blkad-link" style="display: inline-block; margin-left: 8px;">Lihat e-sertifikat</a>
                </dd>
                <dt>Rating / ulasan</dt>
                <dd>{{ drawer.row.rating != null ? `${drawer.row.rating} · ${drawer.row.ulasan || 'tanpa ulasan'}` : '-' }}</dd>
                <dt>Publikasi</dt>
                <dd>{{ drawer.row.is_publik ? 'Tampil di publik' : 'Disembunyikan' }}</dd>
              </dl>

              <div class="blkad-section-label">Penelusuran kerja</div>
              <dl v-if="drawer.row.penelusuran" class="blkad-detail-list">
                <dt>Status kerja</dt>
                <dd>
                  <span class="blkad-badge" :class="`blkad-badge--${statusKerjaMeta(drawer.row.penelusuran.status_kerja).tone}`">
                    {{ statusKerjaMeta(drawer.row.penelusuran.status_kerja).label }}
                  </span>
                </dd>
                <dt>Perusahaan</dt>
                <dd>{{ drawer.row.penelusuran.nama_perusahaan || '-' }}</dd>
                <dt>Bidang usaha</dt>
                <dd>{{ drawer.row.penelusuran.bidang_usaha || '-' }}</dd>
                <dt>Lokasi</dt>
                <dd>{{ [drawer.row.penelusuran.kab_kota_lokasi, drawer.row.penelusuran.provinsi_lokasi].filter(Boolean).join(', ') || '-' }}</dd>
                <dt>Mulai kerja</dt>
                <dd>{{ fmtDate(drawer.row.penelusuran.tanggal_mulai_kerja) }}</dd>
                <dt>Gaji</dt>
                <dd>{{ fmtGaji(drawer.row.penelusuran.gaji) }}</dd>
                <dt>Sumber data</dt>
                <dd>{{ drawer.row.penelusuran.asal_data || '-' }}</dd>
              </dl>
              <div v-else class="blkad-alert blkad-alert--info" style="margin-top: 0;">
                Belum ada baris penelusuran untuk peserta ini.
              </div>
            </div>
            <div class="blkad-modal-foot">
              <button class="blkad-btn blkad-btn--outline" @click="drawer.open = false">Tutup</button>
              <button class="blkad-btn blkad-btn--navy" @click="goPenelusuranFromDrawer">Kelola penelusuran</button>
            </div>
          </aside>
        </div>
      </template>

      <div v-else class="blkad-card">
        <div class="blkad-empty">
          Program tidak ditemukan.
          <div style="margin-top: 14px;">
            <button class="blkad-btn blkad-btn--outline blkad-btn--sm" @click="$router.push('/admin/blk/program')">Kembali ke daftar program</button>
          </div>
        </div>
      </div>

      <!-- ================= MODAL EDIT PROGRAM ================= -->
      <div v-if="modal.open" class="blkad-modal-backdrop" @click.self="closeModal">
        <div class="blkad-modal blkad-modal--wide">
          <div class="blkad-modal-head">
            <div>
              <h2 class="blkad-modal-title">Edit Program</h2>
              <p class="blkad-modal-sub">Perubahan manual tidak akan ditimpa import berikutnya.</p>
            </div>
            <button class="blkad-modal-close" @click="closeModal" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div class="blkad-modal-body">
            <div v-if="modal.error" class="blkad-alert blkad-alert--error" style="margin-top: 0;">{{ modal.error }}</div>
            <div class="blkad-form-grid">
              <div class="blkad-field blkad-field--full">
                <label>Nama program *</label>
                <input v-model="modal.form.nama_program" class="blkad-input" type="text" />
              </div>
              <div class="blkad-field">
                <label>Tahun anggaran *</label>
                <select v-model="modal.form.tahun_anggaran_id" class="blkad-select">
                  <option value="">Pilih tahun</option>
                  <option v-for="row in tahunList" :key="row.id" :value="row.id">
                    {{ row.tahun }}{{ row.is_publik ? ' · terbit' : ' · draf' }}
                  </option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Kejuruan</label>
                <select v-model="modal.form.kejuruan_id" class="blkad-select">
                  <option value="">Tanpa kejuruan</option>
                  <option v-for="row in kejuruanList" :key="row.id" :value="row.id">{{ row.nama }}</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Batch</label>
                <input v-model="modal.form.batch" class="blkad-input" type="text" placeholder="Batch 1" />
              </div>
              <div class="blkad-field">
                <label>Metode</label>
                <select v-model="modal.form.metode" class="blkad-select">
                  <option value="Offline">Offline</option>
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Jenis pelatihan</label>
                <select v-model="modal.form.jenis_pelatihan" class="blkad-select">
                  <option value="Non Boarding">Non Boarding</option>
                  <option value="Boarding">Boarding</option>
                </select>
              </div>
              <div class="blkad-field">
                <label>Durasi (JP)</label>
                <input v-model="modal.form.durasi_jp" class="blkad-input" type="number" min="0" />
              </div>
              <div class="blkad-field">
                <label>Sumber anggaran</label>
                <input v-model="modal.form.sumber_anggaran" class="blkad-input" type="text" placeholder="APBN / APBD" />
              </div>
              <div class="blkad-field">
                <label>Tanggal mulai</label>
                <input v-model="modal.form.tanggal_mulai" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field">
                <label>Tanggal selesai</label>
                <input v-model="modal.form.tanggal_selesai" class="blkad-input" type="date" />
              </div>
              <div class="blkad-field blkad-field--full">
                <label>Nama lembaga</label>
                <input v-model="modal.form.nama_lembaga" class="blkad-input" type="text" />
              </div>
              <div class="blkad-field blkad-field--full">
                <label>Catatan</label>
                <textarea v-model="modal.form.catatan" class="blkad-textarea" placeholder="Catatan kualitas data program."></textarea>
              </div>
              <div class="blkad-field blkad-field--full">
                <label class="blkad-check">
                  <input v-model="modal.form.is_publik" type="checkbox" />
                  Terbitkan program ini ke situs publik
                </label>
              </div>
            </div>
          </div>
          <div class="blkad-modal-foot">
            <button class="blkad-btn blkad-btn--outline" @click="closeModal">Batal</button>
            <button class="blkad-btn blkad-btn--navy" :disabled="saving" @click="saveProgram">
              {{ saving ? 'Menyimpan...' : 'Simpan perubahan' }}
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
  getProgram,
  updateProgram,
  getTahunList,
  getKejuruanList,
  exportPeserta,
  fmtNum,
  fmtDate,
  fmtPeriode,
  fmtRupiah,
  fmtGaji,
  maskNik,
  maskPhone,
  statusDataMeta,
  statusKerjaMeta,
  isPenelusuranTerisi,
  programStatusLabel,
  errorMessage,
  downloadBlobFile,
  safeFilePart
} from '../blkAdminApi'

const emptyModal = () => ({
  open: false,
  error: '',
  form: {
    nama_program: '',
    tahun_anggaran_id: '',
    kejuruan_id: '',
    batch: '',
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    sumber_anggaran: '',
    nama_lembaga: '',
    catatan: '',
    is_publik: true
  }
})

export default {
  name: 'BlkAdminProgramDetailView',
  components: { AdminLayout },
  data() {
    return {
      loading: true,
      saving: false,
      exporting: false,
      errorMessage: '',
      successMessage: '',
      program: null,
      tahunList: [],
      kejuruanList: [],
      activeTab: 'detail',
      showSensitive: false,
      pesertaQuery: '',
      pesertaPage: 1,
      pesertaPerPage: 10,
      drawer: { open: false, row: null },
      modal: emptyModal(),
      searchTimer: null
    }
  },
  computed: {
    programId() {
      return this.$route.params.id
    },
    tabs() {
      return [
        { id: 'detail', label: 'Detail' },
        { id: 'peserta', label: `Peserta (${this.peserta.length})` },
        { id: 'penelusuran', label: 'Penelusuran' }
      ]
    },
    peserta() {
      return Array.isArray(this.program && this.program.peserta) ? this.program.peserta : []
    },
    filteredPeserta() {
      const q = this.pesertaQuery.trim().toLowerCase()
      if (!q) return this.peserta
      return this.peserta.filter((row) => `${row.nama || ''} ${row.nik || ''}`.toLowerCase().includes(q))
    },
    pesertaPageCount() {
      return Math.max(1, Math.ceil(this.filteredPeserta.length / this.pesertaPerPage))
    },
    pagedPeserta() {
      const start = (this.pesertaPage - 1) * this.pesertaPerPage
      return this.filteredPeserta.slice(start, start + this.pesertaPerPage)
    },
    nikInvalidCount() {
      return this.peserta.filter((row) => !row.nik_valid).length
    },
    penelusuranTerisi() {
      return this.peserta.filter((row) => isPenelusuranTerisi(row.penelusuran)).length
    },
    coveragePercent() {
      if (!this.peserta.length) return 0
      return Math.round((this.penelusuranTerisi / this.peserta.length) * 1000) / 10
    },
    programStatusTone() {
      return programStatusLabel(this.program)
    }
  },
  watch: {
    '$route.query.tab'() {
      this.applyRouteTab()
    },
    pesertaQuery() {
      this.pesertaPage = 1
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtDate,
    fmtPeriode,
    fmtRupiah,
    fmtGaji,
    maskNik,
    maskPhone,
    statusDataMeta,
    statusKerjaMeta,
    isPenelusuranTerisi,
    kelulusanTone(value) {
      const v = String(value || '').toLowerCase()
      if (v === 'lulus') return { label: 'Lulus', tone: 'green' }
      if (v === 'tidak_lulus') return { label: 'Tidak lulus', tone: 'red' }
      return { label: 'Belum', tone: 'gray' }
    },
    maskEmail(email) {
      const value = String(email || '').trim()
      if (!value) return '-'
      const at = value.indexOf('@')
      if (at <= 1) return '••••'
      return `${value.slice(0, 2)}•••${value.slice(at)}`
    },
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
      if (this.modal.open) this.modal.error = message
      else this.errorMessage = message
    },
    applyRouteTab() {
      const query = this.$route.query || {}
      const tab = String(query.tab || 'detail')
      this.activeTab = ['detail', 'peserta', 'penelusuran'].includes(tab) ? tab : 'detail'
      if (query.peserta) {
        const found = this.peserta.find((row) => String(row.id) === String(query.peserta))
        if (found) this.drawer = { open: true, row: found }
      }
    },
    setTab(tab) {
      this.activeTab = tab
      const query = { ...this.$route.query }
      delete query.peserta
      if (tab === 'detail') delete query.tab
      else query.tab = tab
      this.$router.replace({ path: this.$route.path, query })
    },
    async load() {
      this.loading = true
      this.errorMessage = ''
      try {
        const [program, tahunList, kejuruanList] = await Promise.all([
          getProgram(this.programId),
          getTahunList().catch(() => []),
          getKejuruanList().catch(() => [])
        ])
        this.program = program
        this.tahunList = tahunList
        this.kejuruanList = kejuruanList
        this.applyRouteTab()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.loading = false
      }
    },
    openDrawer(row) {
      this.drawer = { open: true, row }
    },
    goPenelusuranFromDrawer() {
      const row = this.drawer.row
      this.drawer.open = false
      this.$router.push({
        path: '/admin/blk/penelusuran',
        query: { tahun: String(this.program.tahun), peserta: String(row.id) }
      })
    },
    openEdit() {
      const p = this.program
      this.modal = emptyModal()
      this.modal.open = true
      this.modal.form = {
        nama_program: p.nama_program || '',
        tahun_anggaran_id: (this.tahunList.find((row) => Number(row.tahun) === Number(p.tahun)) || {}).id || '',
        kejuruan_id: (this.kejuruanList.find((row) => row.nama === p.kejuruan) || {}).id || '',
        batch: p.batch || '',
        metode: p.metode || 'Offline',
        jenis_pelatihan: p.jenis_pelatihan || 'Non Boarding',
        durasi_jp: p.durasi_jp ?? '',
        tanggal_mulai: (p.tanggal_mulai || '').slice(0, 10),
        tanggal_selesai: (p.tanggal_selesai || '').slice(0, 10),
        sumber_anggaran: p.sumber_anggaran || '',
        nama_lembaga: p.nama_lembaga || '',
        catatan: p.catatan || '',
        is_publik: p.is_publik !== false
      }
    },
    closeModal() {
      this.modal = emptyModal()
    },
    async saveProgram() {
      const form = this.modal.form
      if (!form.nama_program.trim()) {
        this.modal.error = 'Nama program wajib diisi.'
        return
      }
      if (!form.tahun_anggaran_id) {
        this.modal.error = 'Tahun anggaran wajib dipilih.'
        return
      }
      this.saving = true
      this.modal.error = ''
      try {
        await updateProgram(this.programId, {
          nama_program: form.nama_program.trim(),
          tahun_anggaran_id: Number(form.tahun_anggaran_id),
          kejuruan_id: form.kejuruan_id ? Number(form.kejuruan_id) : null,
          batch: form.batch.trim() || null,
          metode: form.metode || null,
          jenis_pelatihan: form.jenis_pelatihan || null,
          durasi_jp: form.durasi_jp === '' ? null : Number(form.durasi_jp),
          tanggal_mulai: form.tanggal_mulai || null,
          tanggal_selesai: form.tanggal_selesai || null,
          sumber_anggaran: form.sumber_anggaran.trim() || null,
          nama_lembaga: form.nama_lembaga.trim() || null,
          catatan: form.catatan.trim() || null,
          is_publik: !!form.is_publik
        })
        this.closeModal()
        this.flash('Program berhasil diperbarui.')
        await this.load()
      } catch (err) {
        this.handleError(err)
      } finally {
        this.saving = false
      }
    },
    async exportPesertaProgram() {
      if (this.exporting) return
      this.exporting = true
      this.errorMessage = ''
      try {
        const result = await exportPeserta({ program_id: this.programId })
        const namePart = safeFilePart(this.program && this.program.nama_program)
        const yearPart = (this.program && this.program.tahun) || ''
        const filename = namePart
          ? `Peserta_Program_${namePart}${yearPart ? `_${yearPart}` : ''}.xlsx`
          : `Peserta_Program_${this.programId}.xlsx`
        downloadBlobFile(result.blob, filename)
        this.flash('File peserta program (PII) berhasil diunduh.')
      } catch (err) {
        if (err && err.status === 401) {
          localStorage.removeItem('access_token')
          this.$router.replace('/login')
          return
        }
        try {
          const rows = this.peserta.map((row) => ({
            Nama: row.nama || '-',
            NIK: row.nik || '-',
            'Jenis Kelamin': row.jenis_kelamin || '-',
            'Tempat Lahir': row.tempat_lahir || '-',
            'Tanggal Lahir': row.tanggal_lahir || '-',
            Pendidikan: row.pendidikan || '-',
            'No HP': row.no_hp || '-',
            Email: row.email || '-',
            Alamat: row.alamat || '-',
            'Kab/Kota': row.kab_kota || '-',
            Provinsi: row.provinsi || '-',
            'Status Kerja': statusKerjaMeta(row.penelusuran && row.penelusuran.status_kerja).label,
            Gaji: (row.penelusuran && row.penelusuran.gaji) || 'Belum ada data',
            'Status Kelulusan': this.kelulusanTone(row.status_kelulusan).label
          }))
          if (!rows.length) throw new Error('Tidak ada peserta untuk diekspor.')
          const XLSX = await import('xlsx')
          const sheet = XLSX.utils.json_to_sheet(rows)
          const book = XLSX.utils.book_new()
          XLSX.utils.book_append_sheet(book, sheet, 'Peserta Program')
          XLSX.writeFile(book, `Peserta_Program_${this.programId}.xlsx`)
          this.flash('File peserta dibuat dari data yang tampil.')
        } catch (fallbackErr) {
          this.errorMessage = errorMessage(fallbackErr)
        }
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>
