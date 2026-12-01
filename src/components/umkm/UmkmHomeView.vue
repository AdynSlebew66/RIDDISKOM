<template>
  <PortalPublicLayout variant="dark" active="data">
    <section class="um-hero">
      <div class="ds-container um-hero-inner">
        <span class="um-hero-badge">Bidang Usaha Mikro</span>
        <h1 class="um-hero-title">USAHA MIKRO</h1>
        <p class="um-hero-sub">
          <span class="is-dim">~</span>
          {{ totalKatalog ? `${fmtNum(totalKatalog)} UMKM KOTA BANJARMASIN` : 'UMKM KOTA BANJARMASIN' }}
          <span class="is-dim">~</span>
        </p>
        <p class="um-hero-desc">
          Pendampingan, perizinan, dan penguatan usaha mikro di lima kecamatan.
        </p>
        <div class="um-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="scrollToTabs">
            Data UMKM
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="scrollToTabs('sektor')">
            Statistik Data UMKM
          </button>
        </div>
      </div>
      <div class="um-hero-curve"></div>
    </section>

    <div class="ds-container">
      <UmkmSubnav active="data" after-hero />
    </div>

    <main class="ds-container um-body">
      <div v-if="loading" class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data Usaha Mikro...
      </div>

      <div v-else-if="error" class="ds-callout ds-callout--red ds-mb-24">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="load">Coba lagi</button>
      </div>

      <template v-else>
        <!-- Ringkasan singkat -->
        <section class="um-section">
          <div class="um-section-head">
            <div>
              <h2 class="ds-section-title">Ringkasan Usaha Mikro</h2>
              <p class="ds-section-sub">
                Snapshot {{ snapshot.tahun || '—' }} · seluruhnya skala Usaha Mikro
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">Data agregat</span>
          </div>

          <div class="ds-kpi-grid ds-kpi-grid--4">
            <div class="ds-kpi-card">
              <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(totalKatalog) }}</div>
              <div class="ds-kpi-label">UMKM terdata</div>
              <div class="ds-kpi-note">katalog wilayah 5 kecamatan</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtNum(tenagaKerja.total_keseluruhan) }}</div>
              <div class="ds-kpi-label">Tenaga kerja</div>
              <div class="ds-kpi-note">orang, bukan jumlah UMKM</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtPct(snapshot.rasio) }}</div>
              <div class="ds-kpi-label">Rasio kewirausahaan</div>
              <div class="ds-kpi-note">{{ fmtNum(snapshot.total_umkm) }} UMKM / {{ fmtNum(snapshot.total_penduduk) }} penduduk</div>
            </div>
            <div class="ds-kpi-card">
              <div class="ds-kpi-value">{{ fmtNum(kecamatanRows.length) }}</div>
              <div class="ds-kpi-label">Kecamatan</div>
              <div class="ds-kpi-note">{{ fmtNum(kelurahanRows.length) }} kelurahan tercatat</div>
            </div>
          </div>
        </section>

        <!-- Tahun + sektor -->
        <div class="um-grid-2">
          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">UMKM per Tahun Pengajuan</h2>
                <p class="ds-section-sub">Dihitung dari tanggal pengajuan tiap UMKM</p>
              </div>
              <span class="ds-badge ds-badge--outline">2021–2025</span>
            </div>
            <div class="ds-card-body">
              <div class="um-year-list">
                <div v-for="row in tahunRows" :key="row.tahun" class="um-year-row">
                  <span class="um-year-label">{{ row.tahun }}</span>
                  <div class="um-year-track">
                    <div
                      v-if="row.total"
                      class="um-year-fill"
                      :style="{ width: barWidth(row.total, maxTahun) }"
                    ></div>
                  </div>
                  <span class="um-year-value" :class="{ 'is-empty': !row.total }">
                    {{ row.total ? fmtNum(row.total) : 'tidak ada' }}
                  </span>
                </div>
              </div>
              <p v-if="tahunKosong" class="ds-note ds-mt-12">
                Tahun {{ tahunKosong }} belum memiliki pengajuan tercatat. Periode kosong tidak
                diperlakukan sebagai angka nol pada tren.
              </p>
            </div>
          </section>

          <section class="ds-card">
            <div class="ds-card-head">
              <div>
                <h2 class="ds-section-title">Empat Sektor Usaha</h2>
                <p class="ds-section-sub">Sektor dari pencocokan kata kunci KBLI</p>
              </div>
              <span class="ds-badge ds-badge--outline">{{ fmtNum(totalSektor) }} UMKM</span>
            </div>
            <div class="ds-card-body">
              <div v-for="(row, i) in sektorRows" :key="row.nama" class="um-sector-row">
                <span class="um-sector-name">{{ row.nama }}</span>
                <div class="um-sector-track">
                  <div
                    class="um-sector-fill"
                    :class="sectorFillClass(i)"
                    :style="{ width: barWidth(row.total, maxSektor) }"
                  ></div>
                </div>
                <span class="um-sector-value">
                  {{ fmtNum(row.total) }}
                  <span>{{ fmtPct(row.pct, 0) }} UMKM</span>
                </span>
              </div>
              <p v-if="!sektorRows.length" class="ds-note">Belum ada data sektor usaha.</p>
              <p v-else class="ds-note ds-mt-12">
                Klasifikasi sektor adalah hasil pencocokan kata kunci judul KBLI, bukan
                klasifikasi resmi. Total {{ fmtNum(totalSektor) }} UMKM.
              </p>
            </div>
          </section>
        </div>

        <!-- Privasi -->
        <section class="um-privacy">
          <div>
            <div class="ds-eyebrow">Privasi alamat</div>
            <h2>Alamat tidak ditampilkan sampai RT/RW</h2>
            <p>
              Sebagian besar UMKM berbadan usaha perorangan sehingga alamat usaha sering berupa
              alamat rumah. Data publik hanya menampilkan kecamatan dan kelurahan, tanpa nama
              pemilik, nomor telepon, atau alamat lengkap.
            </p>
            <p class="um-privacy-note">
              Data daftar UMKM (termasuk alamat) hanya tersedia di area admin.
            </p>
          </div>
          <div class="um-privacy-side">
            <div class="um-privacy-big">{{ fmtNum(kelurahanRows.length) }}</div>
            <p>kelurahan pada {{ fmtNum(kecamatanRows.length) }} kecamatan</p>
          </div>
        </section>

        <!-- Ringkasan Data UMKM: 6 tab -->
        <section ref="tabsSection" class="um-section um-tabs-section">
          <div class="um-section-head">
            <div>
              <h2 class="ds-section-title">Ringkasan Data UMKM</h2>
              <p class="ds-section-sub">
                Jumlah usaha, sebaran wilayah, tenaga kerja, dan rasio kewirausahaan.
              </p>
            </div>
            <span class="ds-badge ds-badge--outline">Snapshot {{ snapshot.tahun || '—' }}</span>
          </div>

          <div class="um-tabs-wrap">
            <div class="ds-tabs">
              <button
                v-for="tab in tabs"
                :key="tab.key"
                type="button"
                class="ds-tab"
                :class="{ 'is-active': activeTab === tab.key }"
                @click="activeTab = tab.key"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>

          <!-- Tab: Ringkasan -->
          <div v-if="activeTab === 'ringkasan'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(snapshot.total_umkm) }}</div>
                <div class="ds-kpi-label">UMKM (snapshot)</div>
                <div class="ds-kpi-note">basis hitung rasio</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(snapshot.total_penduduk) }}</div>
                <div class="ds-kpi-label">Penduduk</div>
                <div class="ds-kpi-note">tahun {{ snapshot.tahun || '—' }}</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value ds-kpi-value--green">{{ fmtPct(snapshot.rasio) }}</div>
                <div class="ds-kpi-label">Rasio kewirausahaan</div>
                <div class="ds-kpi-note">UMKM / penduduk × 100</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(tenagaKerja.total_keseluruhan) }}</div>
                <div class="ds-kpi-label">Tenaga kerja</div>
                <div class="ds-kpi-note">orang</div>
              </div>
            </div>

            <div class="um-grid-2">
              <section class="ds-card">
                <div class="ds-card-head">
                  <div>
                    <h2 class="ds-section-title">Rasio Kewirausahaan</h2>
                    <p class="ds-section-sub">Rasio = UMKM snapshot / jumlah penduduk × 100</p>
                  </div>
                </div>
                <div class="ds-card-body">
                  <div class="um-big-value">{{ fmtPct(snapshot.rasio) }}</div>
                  <div class="um-big-caption">
                    {{ fmtNum(snapshot.total_umkm) }} UMKM / {{ fmtNum(snapshot.total_penduduk) }} penduduk
                  </div>
                  <div class="ds-mt-12">
                    <span class="ds-badge ds-badge--amber">Belum ada pembanding</span>
                  </div>
                  <p class="ds-note ds-mt-12">
                    Baru tersedia satu tahun data sehingga tren belum dapat ditampilkan.
                  </p>
                </div>
              </section>

              <section class="ds-card">
                <div class="ds-card-head">
                  <div>
                    <h2 class="ds-section-title">Sektor Usaha</h2>
                    <p class="ds-section-sub">{{ fmtNum(sektorRows.length) }} sektor dari kata kunci KBLI</p>
                  </div>
                </div>
                <div class="ds-card-body">
                  <div v-for="row in sektorRows" :key="row.nama" class="ds-rank-row">
                    <span class="ds-rank-label">{{ row.nama }}</span>
                    <div class="ds-rank-track">
                      <div class="ds-rank-fill" :style="{ width: barWidth(row.total, maxSektor) }"></div>
                    </div>
                    <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                  </div>
                </div>
              </section>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Penyerapan Tenaga Kerja per Kecamatan</h2>
                  <p class="ds-section-sub">Total {{ fmtNum(tenagaKerja.total_keseluruhan) }} orang</p>
                </div>
              </div>
              <div class="ds-card-body">
                <div v-for="row in tkRows" :key="row.kecamatan" class="ds-rank-row">
                  <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill ds-rank-fill--green" :style="{ width: barWidth(row.total, maxTk) }"></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                </div>
                <p v-if="!tkRows.length" class="ds-note">Belum ada data tenaga kerja.</p>
              </div>
            </section>

            <p class="ds-note ds-mt-16">
              Rasio memakai snapshot {{ fmtNum(snapshot.total_umkm) }} UMKM, sedangkan katalog
              wilayah memuat {{ fmtNum(totalKatalog) }} UMKM. Selisih
              {{ fmtNum(Math.abs(totalKatalog - Number(snapshot.total_umkm || 0))) }} bukan bug:
              keduanya berasal dari sumber yang berbeda.
            </p>
          </div>

          <!-- Tab: Sektor Usaha -->
          <div v-else-if="activeTab === 'sektor'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(totalSektor) }}</div>
                <div class="ds-kpi-label">UMKM</div>
                <div class="ds-kpi-note">seluruh skala Usaha Mikro</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(sektorRows.length) }}</div>
                <div class="ds-kpi-label">Sektor usaha</div>
                <div class="ds-kpi-note">kata kunci KBLI</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(sektorTop.total) }}</div>
                <div class="ds-kpi-label">{{ sektorTop.nama || 'Sektor terbesar' }}</div>
                <div class="ds-kpi-note">sektor dengan UMKM terbanyak</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value ds-kpi-value--green">{{ fmtPct(sektorTop.pct, 0) }}</div>
                <div class="ds-kpi-label">Porsi terbesar</div>
                <div class="ds-kpi-note">dari {{ fmtNum(totalSektor) }} UMKM</div>
              </div>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Komposisi Sektor Usaha</h2>
                  <p class="ds-section-sub">{{ fmtNum(sektorRows.length) }} sektor · total {{ fmtNum(totalSektor) }} UMKM</p>
                </div>
                <span class="ds-badge ds-badge--outline">Snapshot {{ snapshot.tahun || '—' }}</span>
              </div>
              <div class="ds-card-body">
                <div class="um-donut-wrap">
                  <div class="um-donut" :style="{ background: donutGradient }">
                    <div class="um-donut-center">
                      <strong>{{ fmtNum(totalSektor) }}</strong>
                      <span>UMKM</span>
                    </div>
                  </div>
                  <div class="um-legend-list">
                    <div v-for="(row, i) in sektorRows" :key="row.nama" class="um-legend-row">
                      <span class="um-dot" :style="{ background: sectorColor(i) }"></span>
                      <span class="um-legend-name">{{ row.nama }}</span>
                      <span class="um-legend-value">{{ fmtNum(row.total) }}</span>
                      <span class="um-legend-pct">{{ fmtPct(row.pct, 0) }}</span>
                    </div>
                  </div>
                </div>
                <p class="ds-note ds-mt-16">
                  Sektor disusun dari pencocokan kata kunci pada judul KBLI, bukan klasifikasi
                  resmi. Persentase dihitung dari total sektor {{ fmtNum(totalSektor) }} UMKM.
                </p>
              </div>
            </section>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Rincian Sektor</h2>
                  <p class="ds-section-sub">{{ fmtNum(sektorRows.length) }} dari {{ fmtNum(sektorRows.length) }} sektor</p>
                </div>
              </div>
              <div class="ds-card-body">
                <div v-for="(row, i) in sektorRows" :key="row.nama" class="um-rank-row-3">
                  <span class="um-rank-index">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="ds-rank-label">{{ row.nama }}</span>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill" :style="{ width: barWidth(row.total, maxSektor) }"></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                  <span class="um-rank-pct">{{ fmtPct(row.pct, 0) }}</span>
                </div>
              </div>
            </section>
          </div>

          <!-- Tab: Kelurahan -->
          <div v-else-if="activeTab === 'kelurahan'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kelurahanRows.length) }}</div>
                <div class="ds-kpi-label">Kelurahan</div>
                <div class="ds-kpi-note">berisi UMKM</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kelTertinggi.total) }}</div>
                <div class="ds-kpi-label">Tertinggi</div>
                <div class="ds-kpi-note">{{ kelurahanLabel(kelTertinggi.nama) }}</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kelBlankTotal) }}</div>
                <div class="ds-kpi-label">Tidak tercatat</div>
                <div class="ds-kpi-note">kelurahan tanpa nama</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kecamatanRows.length) }}</div>
                <div class="ds-kpi-label">Kecamatan</div>
                <div class="ds-kpi-note">sumber data wilayah</div>
              </div>
            </div>

            <div v-if="kelBlankTotal" class="ds-callout ds-callout--amber ds-mt-16">
              <span>
                Satu kelurahan tanpa nama ({{ fmtNum(kelBlankTotal) }} UMKM) diberi label
                "tidak tercatat" agar total kecamatan tetap cocok.
              </span>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">UMKM per Kelurahan</h2>
                  <p class="ds-section-sub">
                    {{ fmtNum(kelurahanRows.length) }} kelurahan ·
                    {{ showAllKel ? 'dikelompokkan per kecamatan' : '5 baris teratas' }}
                  </p>
                </div>
                <span class="ds-badge ds-badge--outline">Total {{ fmtNum(totalKatalog) }}</span>
              </div>
              <div class="ds-card-body">
                <div v-for="row in kelTopRows" :key="row.key" class="um-rank-row-3">
                  <span class="um-rank-index">{{ row.index }}</span>
                  <span class="ds-rank-label" :class="{ 'is-muted': row.isBlank }">{{ row.label }}</span>
                  <div class="ds-rank-track">
                    <div
                      class="ds-rank-fill"
                      :style="{ width: barWidth(row.total, kelTertinggi.total) }"
                    ></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                  <span class="um-rank-pct">{{ fmtPct(row.pct, 0) }}</span>
                </div>

                <div class="um-kel-toggle">
                  <button class="ds-link" type="button" @click="showAllKel = !showAllKel">
                    <template v-if="showAllKel">
                      Kembali ke tampilan 5 baris
                      <span aria-hidden="true">↑</span>
                    </template>
                    <template v-else>
                      Tampilkan semua {{ fmtNum(kelurahanRows.length) }} kelurahan
                      <span aria-hidden="true">↓</span>
                    </template>
                  </button>
                </div>
              </div>
            </section>

            <section v-if="showAllKel" class="um-section">
              <div class="um-panel-head">
                <div>
                  <h2 class="ds-section-title">{{ fmtNum(kelurahanRows.length) }} Kelurahan per Kecamatan</h2>
                  <p class="ds-section-sub">
                    Subtotal tiap kecamatan sama dengan angka pada tab Kecamatan.
                  </p>
                </div>
              </div>
              <div class="um-kel-grid">
                <div v-for="group in kelurahanPerKecamatan" :key="group.kecamatan" class="um-kel-group">
                  <div class="um-kel-head">
                    <strong>{{ shortKecamatan(group.kecamatan) }}</strong>
                    <span>{{ fmtNum(group.total) }} UMKM</span>
                  </div>
                  <div
                    v-for="kel in group.kelurahan"
                    :key="`${group.kecamatan}-${kel.nama || 'blank'}`"
                    class="um-kel-row"
                    :class="{ 'is-muted': !kel.nama }"
                  >
                    <span>{{ kelurahanLabel(kel.nama) }}</span>
                    <b>{{ fmtNum(kel.total) }}</b>
                  </div>
                </div>
              </div>
              <p class="ds-note ds-mt-16">
                Kelurahan tanpa nama tetap dihitung. Subtotal tiap kecamatan sama dengan total
                pada tab Kecamatan.
              </p>
            </section>
          </div>

          <!-- Tab: Kecamatan -->
          <div v-else-if="activeTab === 'kecamatan'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kecamatanRows.length) }}</div>
                <div class="ds-kpi-label">Kecamatan</div>
                <div class="ds-kpi-note">seluruh kota</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kecamatanRows[0]?.total) }}</div>
                <div class="ds-kpi-label">Tertinggi</div>
                <div class="ds-kpi-note">{{ shortKecamatan(kecamatanRows[0]?.kecamatan) }}</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(totalKatalog) }}</div>
                <div class="ds-kpi-label">Total UMKM</div>
                <div class="ds-kpi-note">katalog wilayah</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(kecamatanRata) }}</div>
                <div class="ds-kpi-label">Rata-rata</div>
                <div class="ds-kpi-note">UMKM per kecamatan</div>
              </div>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">UMKM per Kecamatan</h2>
                  <p class="ds-section-sub">
                    {{ fmtNum(kecamatanRows.length) }} kecamatan · total {{ fmtNum(totalKatalog) }} UMKM
                  </p>
                </div>
              </div>
              <div class="ds-card-body">
                <div v-for="(row, i) in kecamatanRows" :key="row.kecamatan" class="um-rank-row-3">
                  <span class="um-rank-index">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill" :style="{ width: barWidth(row.total, kecamatanRows[0]?.total) }"></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                  <span class="um-rank-pct">{{ fmtPct(row.pct, 0) }}</span>
                </div>
                <p class="ds-note ds-mt-16">
                  Total {{ fmtNum(kecamatanRows.length) }} kecamatan mencakup seluruh
                  {{ fmtNum(totalKatalog) }} UMKM kota. Angka tidak dijumlahkan dengan tab lain.
                </p>
              </div>
            </section>
          </div>

          <!-- Tab: Penyerapan TK -->
          <div v-else-if="activeTab === 'tk'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value ds-kpi-value--green">{{ fmtNum(tenagaKerja.total_keseluruhan) }}</div>
                <div class="ds-kpi-label">Tenaga kerja</div>
                <div class="ds-kpi-note">orang</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(tkRows[0]?.total) }}</div>
                <div class="ds-kpi-label">Tertinggi</div>
                <div class="ds-kpi-note">{{ shortKecamatan(tkRows[0]?.kecamatan) }}</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtPct(tkRows[0]?.pct, 0) }}</div>
                <div class="ds-kpi-label">Porsi tertinggi</div>
                <div class="ds-kpi-note">dari total tenaga kerja</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(tkRows.length) }}</div>
                <div class="ds-kpi-label">Kecamatan</div>
                <div class="ds-kpi-note">ada data tenaga kerja</div>
              </div>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Penyerapan Tenaga Kerja</h2>
                  <p class="ds-section-sub">
                    {{ fmtNum(tkRows.length) }} kecamatan · total {{ fmtNum(tenagaKerja.total_keseluruhan) }} orang
                  </p>
                </div>
              </div>
              <div class="ds-card-body">
                <div v-for="(row, i) in tkRows" :key="row.kecamatan" class="um-rank-row-3">
                  <span class="um-rank-index">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="ds-rank-label">{{ shortKecamatan(row.kecamatan) }}</span>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill ds-rank-fill--green" :style="{ width: barWidth(row.total, maxTk) }"></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtNum(row.total) }}</span>
                  <span class="um-rank-pct">{{ fmtPct(row.pct, 0) }}</span>
                </div>
                <p class="ds-note ds-mt-16">
                  Satuan selalu orang, bukan jumlah UMKM. Angka per kecamatan berasal dari satu
                  endpoint tenaga kerja, bukan penjumlahan lintas tab.
                </p>
              </div>
            </section>
          </div>

          <!-- Tab: Rasio Kewirausahaan -->
          <div v-else-if="activeTab === 'rasio'" class="um-panel">
            <div class="ds-kpi-grid ds-kpi-grid--4">
              <div class="ds-kpi-card">
                <div class="ds-kpi-value ds-kpi-value--green">{{ fmtPct(snapshot.rasio) }}</div>
                <div class="ds-kpi-label">Rasio {{ snapshot.tahun || '' }}</div>
                <div class="ds-kpi-note">UMKM / penduduk × 100</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(snapshot.total_umkm) }}</div>
                <div class="ds-kpi-label">UMKM snapshot</div>
                <div class="ds-kpi-note">basis hitung rasio</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(snapshot.total_penduduk) }}</div>
                <div class="ds-kpi-label">Penduduk</div>
                <div class="ds-kpi-note">tahun {{ snapshot.tahun || '—' }}</div>
              </div>
              <div class="ds-kpi-card">
                <div class="ds-kpi-value">{{ fmtNum(rasioRows.length) }}</div>
                <div class="ds-kpi-label">Tahun data</div>
                <div class="ds-kpi-note">belum ada pembanding</div>
              </div>
            </div>

            <section class="ds-card um-chart-card">
              <div class="ds-card-head">
                <div>
                  <h2 class="ds-section-title">Rasio Kewirausahaan</h2>
                  <p class="ds-section-sub">
                    {{ fmtNum(rasioRows.length) }} tahun tersedia · {{ snapshot.tahun || '—' }}
                  </p>
                </div>
                <span class="ds-badge ds-badge--amber">Belum ada pembanding</span>
              </div>
              <div class="ds-card-body">
                <div v-for="(row, i) in rasioRows" :key="row.tahun" class="um-rank-row-3 um-rasio-row">
                  <span class="um-rank-index">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="ds-rank-label">
                    {{ row.tahun }} · {{ fmtNum(row.total_umkm) }} UMKM / {{ fmtNum(row.total_penduduk) }} penduduk
                  </span>
                  <div class="ds-rank-track">
                    <div class="ds-rank-fill ds-rank-fill--green" :style="{ width: rasioBarWidth(row.rasio) }"></div>
                  </div>
                  <span class="ds-rank-value">{{ fmtPct(row.rasio) }}</span>
                </div>
                <p class="ds-note ds-mt-16">
                  Baru tersedia satu tahun, sehingga tren belum dapat ditampilkan.
                  Chip pembanding akan muncul setelah ada minimal dua tahun data.
                </p>
              </div>
            </section>

            <p class="ds-note ds-mt-16">
              Rasio memakai snapshot {{ fmtNum(snapshot.total_umkm) }} UMKM, bukan katalog
              {{ fmtNum(totalKatalog) }} UMKM. Selisih
              {{ fmtNum(Math.abs(totalKatalog - Number(snapshot.total_umkm || 0))) }} berasal dari
              perbedaan sumber data, bukan kesalahan hitung.
            </p>
          </div>
        </section>

        <p class="ds-note ds-mt-24">
          Seluruh angka pada halaman ini adalah agregat. Tidak ada nama pemilik, alamat lengkap,
          atau kontak yang ditampilkan. Angka tidak dijumlahkan lintas endpoint atau tab; setiap
          tab memakai total resmi dari sumbernya.
        </p>
      </template>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import UmkmSubnav from './UmkmSubnav.vue'
import {
  getRasioKewirausahaan,
  getTenagaKerja,
  getSektor,
  getWilayah,
  getUmkmTotalPerTahun,
  fmtNum,
  fmtPct,
  shortKecamatan,
  kelurahanLabel,
  toNumber
} from './umkmApi'

const TABS = [
  { key: 'ringkasan', label: 'Ringkasan Data UMKM' },
  { key: 'sektor', label: 'Sektor Usaha' },
  { key: 'kelurahan', label: 'Kelurahan' },
  { key: 'kecamatan', label: 'Kecamatan' },
  { key: 'tk', label: 'Penyerapan TK' },
  { key: 'rasio', label: 'Rasio Kewirausahaan' }
]

const SECTOR_COLORS = ['#1e3a5f', '#3f8f5f', '#c08a2e', '#b93a2b', '#6b7f9e']

const YEAR_START = 2021
const YEAR_END = 2026

export default {
  name: 'UmkmHomeView',
  components: { PortalPublicLayout, UmkmSubnav },
  data() {
    return {
      loading: true,
      error: '',
      rasioRows: [],
      tenagaKerja: {},
      sektor: [],
      wilayah: [],
      tahunData: [],
      activeTab: 'ringkasan',
      showAllKel: false,
      tabs: TABS
    }
  },
  computed: {
    snapshot() {
      return this.rasioRows[0] || {}
    },
    totalKatalog() {
      return this.wilayah.reduce((sum, row) => sum + toNumber(row.total), 0)
    },
    totalSektor() {
      return this.sektor.reduce((sum, row) => sum + toNumber(row.total), 0)
    },
    sektorRows() {
      const total = this.totalSektor
      return [...this.sektor]
        .map((row) => ({
          nama: row.nama || '—',
          total: toNumber(row.total),
          pct: total ? (toNumber(row.total) / total) * 100 : 0
        }))
        .sort((a, b) => b.total - a.total)
    },
    sektorTop() {
      return this.sektorRows[0] || { nama: '', total: 0, pct: 0 }
    },
    maxSektor() {
      return Math.max(...this.sektorRows.map((r) => r.total), 1)
    },
    donutGradient() {
      const total = this.totalSektor || 1
      let cursor = 0
      const parts = this.sektorRows.map((row, i) => {
        const start = cursor
        const end = cursor + (row.total / total) * 100
        cursor = end
        return `${SECTOR_COLORS[i % SECTOR_COLORS.length]} ${start.toFixed(2)}% ${end.toFixed(2)}%`
      })
      if (!parts.length) return '#e7e6de'
      return `conic-gradient(${parts.join(', ')})`
    },
    kecamatanRows() {
      const total = this.totalKatalog
      return [...this.wilayah]
        .map((row) => ({
          kecamatan: row.kecamatan,
          total: toNumber(row.total),
          pct: total ? (toNumber(row.total) / total) * 100 : 0
        }))
        .sort((a, b) => b.total - a.total)
    },
    kecamatanRata() {
      if (!this.kecamatanRows.length) return 0
      return Math.round(this.totalKatalog / this.kecamatanRows.length)
    },
    kelurahanRows() {
      const rows = []
      this.wilayah.forEach((kec) => {
        const list = Array.isArray(kec.kelurahan) ? kec.kelurahan : []
        list.forEach((kel) => {
          rows.push({
            kecamatan: kec.kecamatan,
            nama: kel.nama || '',
            total: toNumber(kel.total)
          })
        })
      })
      return rows.sort((a, b) => b.total - a.total)
    },
    kelurahanPerKecamatan() {
      const order = [...this.wilayah].sort(
        (a, b) => toNumber(b.total) - toNumber(a.total)
      )
      return order.map((kec) => ({
        kecamatan: kec.kecamatan,
        total: toNumber(kec.total),
        kelurahan: [...(kec.kelurahan || [])]
          .map((kel) => ({ nama: kel.nama || '', total: toNumber(kel.total) }))
          .sort((a, b) => b.total - a.total)
      }))
    },
    kelNamed() {
      return this.kelurahanRows.filter((row) => row.nama)
    },
    kelBlankRows() {
      return this.kelurahanRows.filter((row) => !row.nama)
    },
    kelBlankTotal() {
      return this.kelBlankRows.reduce((sum, row) => sum + row.total, 0)
    },
    kelTertinggi() {
      return this.kelurahanRows[0] || { nama: '', total: 0 }
    },
    kelTopRows() {
      const total = this.totalKatalog || 1
      const named = this.kelNamed.slice(0, 3)
      const topSum = named.reduce((sum, row) => sum + row.total, 0)
      const restCount = Math.max(0, this.kelNamed.length - named.length)
      const restTotal = Math.max(0, this.totalKatalog - topSum - this.kelBlankTotal)
      const rows = named.map((row, i) => ({
        key: `kel-${i}`,
        index: String(i + 1).padStart(2, '0'),
        label: row.nama,
        total: row.total,
        pct: (row.total / total) * 100,
        isBlank: false
      }))
      if (restCount > 0) {
        rows.push({
          key: 'kel-rest',
          index: String(rows.length + 1).padStart(2, '0'),
          label: `Lainnya (${restCount} kelurahan)`,
          total: restTotal,
          pct: (restTotal / total) * 100,
          isBlank: false
        })
      }
      if (this.kelBlankTotal) {
        rows.push({
          key: 'kel-blank',
          index: String(rows.length + 1).padStart(2, '0'),
          label: 'tidak tercatat',
          total: this.kelBlankTotal,
          pct: (this.kelBlankTotal / total) * 100,
          isBlank: true
        })
      }
      return rows
    },
    tkRows() {
      const grafik = Array.isArray(this.tenagaKerja.grafik_kecamatan)
        ? this.tenagaKerja.grafik_kecamatan
        : []
      const total = toNumber(this.tenagaKerja.total_keseluruhan)
      return [...grafik]
        .map((row) => ({
          kecamatan: row.kecamatan,
          total: toNumber(row.total_tenaga_kerja),
          pct: total ? (toNumber(row.total_tenaga_kerja) / total) * 100 : 0
        }))
        .sort((a, b) => b.total - a.total)
    },
    maxTk() {
      return Math.max(...this.tkRows.map((r) => r.total), 1)
    },
    tahunRows() {
      return this.tahunData.filter((row) => row.tahun >= YEAR_START && row.tahun <= YEAR_END - 1)
    },
    tahunKosong() {
      const last = this.tahunData.find((row) => row.tahun === YEAR_END)
      if (!last || last.total) return ''
      return YEAR_END
    },
    maxTahun() {
      return Math.max(...this.tahunRows.map((r) => Number(r.total) || 0), 1)
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    fmtNum,
    fmtPct,
    shortKecamatan,
    kelurahanLabel,
    sectorColor(index) {
      return SECTOR_COLORS[index % SECTOR_COLORS.length]
    },
    sectorFillClass(index) {
      return ['', 'is-green', 'is-amber', 'is-red'][index % 4]
    },
    barWidth(value, max) {
      const pct = ((Number(value) || 0) / (Number(max) || 1)) * 100
      return `${Math.max(2, Math.round(pct))}%`
    },
    rasioBarWidth(value) {
      const pct = ((Number(value) || 0) / 10) * 100
      return `${Math.min(100, Math.max(3, Math.round(pct)))}%`
    },
    scrollToTabs(tab) {
      if (tab) this.activeTab = tab
      const el = this.$refs.tabsSection
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    async load() {
      this.loading = true
      this.error = ''
      const years = []
      for (let y = YEAR_START; y <= YEAR_END; y += 1) years.push(y)
      try {
        const [rasio, tk, sektor, wilayah, tahun] = await Promise.all([
          getRasioKewirausahaan(),
          getTenagaKerja(),
          getSektor(),
          getWilayah(),
          getUmkmTotalPerTahun(years)
        ])
        this.rasioRows = Array.isArray(rasio) ? rasio : []
        this.tenagaKerja = tk || {}
        this.sektor = Array.isArray(sektor) ? sektor : []
        this.wilayah = Array.isArray(wilayah) ? wilayah : []
        this.tahunData = Array.isArray(tahun) ? tahun : []
      } catch (err) {
        this.error = err.message || 'Gagal memuat data Usaha Mikro.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
