<template>
  <PortalPublicLayout variant="dark" active="beranda">
    <section class="home-hero">
      <div class="ds-container home-hero-inner">
        <span class="home-hero-badge">Portal Resmi &middot; Pemerintah Kota Banjarmasin</span>
        <h1 class="home-hero-title">Dinas Koperasi Usaha Mikro<br />dan Tenaga Kerja</h1>
        <p class="home-hero-sub">
          <span class="is-dim">~</span>
          Kota Banjarmasin
          <span class="is-dim">~</span>
        </p>
        <p class="home-hero-desc">
          Satu pintu informasi koperasi, usaha mikro, ketenagakerjaan, hubungan industrial,
          dan pelatihan kerja Kota Banjarmasin.
        </p>
        <div class="home-hero-actions">
          <button class="ds-btn ds-btn--primary" type="button" @click="go('/umkm')">
            Lihat Data Publik
          </button>
          <button class="ds-btn ds-btn--ghost-light" type="button" @click="go('/layanan')">
            Layanan &amp; Program
          </button>
        </div>
        <ul class="home-hero-meta">
          <li><strong>6</strong> bidang</li>
          <li>Data per periode</li>
          <li>Tanpa data pribadi</li>
        </ul>
      </div>
      <div class="home-hero-curve"></div>
    </section>

    <main class="ds-container home-body">
      <!-- Data per bidang -->
      <section class="home-section">
        <div class="home-section-head">
          <div>
            <span class="ds-eyebrow">Data Publik</span>
            <h2 class="ds-section-title">Ringkasan Enam Bidang</h2>
            <p class="ds-section-sub">
              Angka resmi dari endpoint tiap bidang, sesuai periode datanya masing-masing.
            </p>
          </div>
          <button v-if="adaGagal" class="ds-btn ds-btn--sm ds-btn--outline" type="button" @click="loadRingkasan">
            Muat ulang data
          </button>
        </div>

        <div class="home-bidang-grid">
          <article
            v-for="card in bidangCards"
            :key="card.key"
            class="home-bidang"
            :class="[`is-${card.accent}`, `is-${card.state}`]"
          >
            <div class="home-bidang-top">
              <span class="home-bidang-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path v-for="path in card.paths" :key="path" :d="path" />
                </svg>
              </span>
              <span class="ds-badge ds-badge--outline">{{ card.tag }}</span>
            </div>

            <h3 class="home-bidang-name">{{ card.name }}</h3>
            <p class="home-bidang-desc">{{ card.desc }}</p>

            <div class="home-bidang-stats">
              <div class="home-bidang-stat">
                <span class="home-bidang-value">{{ card.primary.value }}</span>
                <span class="home-bidang-label">{{ card.primary.label }}</span>
              </div>
              <div class="home-bidang-stat home-bidang-stat--sm">
                <span class="home-bidang-value">{{ card.secondary.value }}</span>
                <span class="home-bidang-label">{{ card.secondary.label }}</span>
              </div>
            </div>

            <p class="home-bidang-note">{{ card.note }}</p>

            <button class="ds-link home-bidang-link" type="button" @click="go(card.to)">
              Buka bidang &rarr;
            </button>
          </article>
        </div>

        <div class="ds-callout ds-callout--navy home-catatan">
          <strong>Catatan data.</strong>
          <span>
            Setiap angka berasal dari endpoint resmi bidangnya sendiri dan tidak dijumlahkan
            antarbidang. Data pribadi (nama, NIK, kontak) tidak ditampilkan di portal publik.
            Angka kosong berarti data belum tersedia, bukan nol.
          </span>
        </div>
      </section>

      <!-- Informasi terkini & jadwal -->
      <div class="home-grid-2">
        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <span class="ds-eyebrow">Informasi</span>
              <h2 class="ds-section-title">Informasi Terkini</h2>
              <p class="ds-section-sub">Kegiatan dan pengumuman dinas.</p>
            </div>
          </div>
          <div class="ds-card-body">
            <ul v-if="news.length" class="home-news">
              <li v-for="(item, index) in news" :key="item.id" class="home-news-item">
                <span class="home-news-no">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="home-news-body">
                  <h3 class="home-news-title">{{ item.title }}</h3>
                  <p class="home-news-desc">{{ item.desc }}</p>
                  <p v-if="item.date" class="home-news-date">{{ item.date }}</p>
                </div>
              </li>
            </ul>
            <div v-else class="ds-empty">Belum ada informasi terbaru saat ini.</div>
          </div>
        </section>

        <section class="ds-card">
          <div class="ds-card-head">
            <div>
              <span class="ds-eyebrow">Jadwal</span>
              <h2 class="ds-section-title">Jadwal Kegiatan</h2>
              <p class="ds-section-sub">Kegiatan yang dipublikasikan melalui portal.</p>
            </div>
            <button class="ds-link" type="button" @click="go('/jadwal')">Semua jadwal &rarr;</button>
          </div>
          <div class="ds-card-body">
            <div v-if="loadingJadwal" class="ds-loading">
              <span class="ds-spin"></span>
              Memuat jadwal...
            </div>
            <div v-else-if="jadwalError" class="ds-callout ds-callout--red">
              <span>{{ jadwalError }}</span>
              <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="loadJadwal">
                Coba lagi
              </button>
            </div>
            <div v-else-if="!jadwal.length" class="ds-empty">
              Belum ada jadwal kegiatan yang dipublikasikan.
            </div>
            <ul v-else class="home-jadwal">
              <li v-for="row in jadwal" :key="row.id" class="home-jadwal-item">
                <div class="home-jadwal-date">
                  <span class="home-jadwal-day">{{ dayOf(row.tanggal) }}</span>
                  <span class="home-jadwal-month">{{ monthOf(row.tanggal) }}</span>
                </div>
                <div class="home-jadwal-body">
                  <h3 class="home-jadwal-title">{{ row.nama_kegiatan }}</h3>
                  <p class="home-jadwal-meta">
                    {{ jamText(row.jam) }} &middot; {{ pesertaText(row.jumlah_peserta) }}
                  </p>
                  <p v-if="keteranganText(row.keterangan)" class="home-jadwal-note">
                    {{ keteranganText(row.keterangan) }}
                  </p>
                  <a
                    v-if="row.link_pendaftaran"
                    class="ds-link"
                    :href="row.link_pendaftaran"
                    target="_blank"
                    rel="noopener"
                  >
                    Daftar sekarang &rarr;
                  </a>
                  <span v-else class="ds-badge ds-badge--gray">Pendaftaran belum dibuka</span>
                </div>
              </li>
            </ul>
            <p v-if="jadwal.length" class="home-jadwal-foot">
              {{ jadwalFoot }}
            </p>
          </div>
        </section>
      </div>

      <!-- Profil instansi -->
      <section class="home-section">
        <div class="home-section-head">
          <div>
            <span class="ds-eyebrow">Profil</span>
            <h2 class="ds-section-title">Profil Instansi</h2>
            <p class="ds-section-sub">Dokumen dasar pelayanan dan tata kelola dinas.</p>
          </div>
        </div>
        <div class="home-profil-grid">
          <button
            v-for="item in profil"
            :key="item.to"
            class="home-profil"
            type="button"
            @click="go(item.to)"
          >
            <span class="home-profil-title">{{ item.label }}</span>
            <span class="home-profil-desc">{{ item.desc }}</span>
            <span class="home-profil-arrow" aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </section>

      <!-- Lokasi & kontak -->
      <section class="home-section">
        <div class="home-section-head">
          <div>
            <span class="ds-eyebrow">Kunjungi</span>
            <h2 class="ds-section-title">Lokasi &amp; Kontak</h2>
            <p class="ds-section-sub">Kantor Dinas Koperasi Usaha Mikro dan Tenaga Kerja Kota Banjarmasin.</p>
          </div>
        </div>

        <div class="home-grid-2 home-lokasi">
          <div class="home-map">
            <iframe
              src="https://maps.google.com/maps?q=Dinas%20Koperasi%20Usaha%20Mikro%20Dan%20Tenaga%20Kerja%20Kota%20Banjarmasin%2C%20Jl.%20Pramuka%20Banjarmasin&t=&z=17&ie=UTF8&iwloc=&hl=id&output=embed"
              title="Lokasi DISKOPUMKER Kota Banjarmasin"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
            <a
              class="home-map-link ds-btn ds-btn--sm ds-btn--outline"
              href="https://maps.app.goo.gl/TdmgmQwcqjgdUAWh7"
              target="_blank"
              rel="noopener"
            >
              Buka di Google Maps
            </a>
          </div>

          <div class="home-kontak">
            <div class="ds-card home-kontak-card">
              <div class="ds-card-body">
                <h3 class="home-kontak-title">Alamat</h3>
                <p class="home-kontak-text">
                  Jl. Pramuka Komp. Semanda, Kec. Banjarmasin Timur,
                  Kota Banjarmasin, Kalimantan Selatan
                </p>
                <dl class="home-kontak-list">
                  <div>
                    <dt>Telepon</dt>
                    <dd>085287564751</dd>
                  </div>
                  <div>
                    <dt>Situs</dt>
                    <dd>
                      <a href="https://diskopumker.banjarmasinkota.go.id" target="_blank" rel="noopener">
                        diskopumker.banjarmasinkota.go.id
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt>Instagram</dt>
                    <dd>
                      <a href="https://instagram.com/diskopumkerbanjarmasin" target="_blank" rel="noopener">
                        @diskopumkerbanjarmasin
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div class="ds-card ds-card--dark home-pengaduan">
              <div class="ds-card-body">
                <h3 class="home-pengaduan-title">Pengaduan Hubungan Industrial</h3>
                <p class="home-pengaduan-text">
                  Sampaikan pengaduan perselisihan kerja atau jaminan sosial. Nomor tiket
                  dipakai untuk melacak tindak lanjut tanpa menampilkan identitas pelapor.
                </p>
                <div class="home-pengaduan-actions">
                  <button class="ds-btn ds-btn--primary ds-btn--sm" type="button" @click="go('/pengaduan')">
                    Kirim Pengaduan
                  </button>
                  <button class="ds-btn ds-btn--ghost-light ds-btn--sm" type="button" @click="go('/pengaduan/lacak')">
                    Lacak Tiket
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from './public/PortalPublicLayout.vue'
import { infoTerbaru } from '../data/infoTerbaru.js'
import {
  PORTAL_BIDANG_LOADERS,
  getJadwalRingkas,
  fmtNum,
  fmtPct,
  jamText,
  pesertaText,
  keteranganText
} from './public/portalApi'

const BIDANG_META = [
  {
    key: 'sekretariat',
    name: 'Sekretariat',
    tag: 'Layanan',
    desc: 'Administrasi dinas, kepegawaian, dan struktur organisasi.',
    to: '/sekretariat',
    accent: 'navy',
    paths: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z']
  },
  {
    key: 'umkm',
    name: 'Usaha Mikro',
    tag: 'Data',
    desc: 'Pendataan UMKM, sektor usaha, dan rasio kewirausahaan.',
    to: '/umkm',
    accent: 'red',
    paths: ['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']
  },
  {
    key: 'p3tk',
    name: 'P3TK',
    tag: 'Data',
    desc: 'Pembinaan, pelatihan, dan penempatan tenaga kerja.',
    to: '/p3tk',
    accent: 'navy',
    paths: [
      'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
      'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
      'M23 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75'
    ]
  },
  {
    key: 'phijs',
    name: 'Hubungan & Jamsos',
    tag: 'Data',
    desc: 'Hubungan industrial, PP/PKB, dan jaminan sosial tenaga kerja.',
    to: '/phijs',
    accent: 'green',
    paths: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z']
  },
  {
    key: 'koperasi',
    name: 'Koperasi',
    tag: 'Data',
    desc: 'Kelembagaan koperasi, kelompok usaha, dan statistik anggota.',
    to: '/koperasi',
    accent: 'navy',
    paths: [
      'M3 21h18',
      'M3 10h18',
      'M5 6l7-3 7 3',
      'M4 10v11',
      'M20 10v11',
      'M8 14v3',
      'M12 14v3',
      'M16 14v3'
    ]
  },
  {
    key: 'blk',
    name: 'UPTD BLK',
    tag: 'Layanan',
    desc: 'Balai latihan kerja: program, peserta, dan penelusuran alumni.',
    to: '/blk',
    accent: 'red',
    paths: [
      'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'
    ]
  }
]

const PROFIL_LINKS = [
  { label: 'Visi dan Misi', desc: 'Arah pembangunan koperasi dan tenaga kerja.', to: '/profil/visi-misi' },
  { label: 'Struktur Organisasi', desc: 'Susunan unit kerja dan pejabat dinas.', to: '/profil/struktur-organisasi' },
  { label: 'Motto Pelayanan', desc: 'Semboyan pelayanan harian dinas.', to: '/profil/motto-pelayanan' },
  { label: 'Tata Nilai Pelayanan', desc: 'Nilai yang dipegang seluruh pegawai.', to: '/profil/tata-nilai-pelayanan' },
  { label: 'Tata Tertib Pegawai', desc: 'Aturan kedisiplinan aparatur dinas.', to: '/profil/tata-tertib-pegawai' },
  { label: 'Kode Etik Pegawai', desc: 'Etika profesi pegawai dinas.', to: '/profil/kode-etik-pegawai' }
]

const EMPTY_STAT = { value: '—', label: 'belum tersedia' }

export default {
  name: 'PublicDashboard',
  components: { PortalPublicLayout },
  data() {
    return {
      ringkasan: {},
      jadwal: [],
      jadwalTotal: 0,
      loadingJadwal: true,
      jadwalError: '',
      news: infoTerbaru,
      profil: PROFIL_LINKS
    }
  },
  computed: {
    adaGagal() {
      return Object.values(this.ringkasan).some((item) => item.state === 'error')
    },
    bidangCards() {
      return BIDANG_META.map((meta) => this.buildCard(meta))
    },
    jadwalFoot() {
      const total = this.jadwalTotal
      const shown = this.jadwal.length
      if (total > shown) {
        return `Menampilkan ${shown} dari ${fmtNum(total)} jadwal terdekat. Lihat semua jadwal untuk daftar lengkap.`
      }
      return shown === 1
        ? 'Satu jadwal dipublikasikan saat ini. Jadwal berikutnya akan tampil di sini.'
        : 'Seluruh jadwal yang dipublikasikan sudah ditampilkan.'
    }
  },
  created() {
    this.loadRingkasan()
    this.loadJadwal()
  },
  methods: {
    fmtNum,
    fmtPct,
    jamText,
    pesertaText,
    keteranganText,
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    dayOf(value) {
      const parts = String(value == null ? '' : value).slice(0, 10).split('-')
      return parts.length === 3 ? String(Number(parts[2])) : '–'
    },
    monthOf(value) {
      const parts = String(value == null ? '' : value).slice(0, 10).split('-')
      if (parts.length !== 3) return ''
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
      const label = months[Number(parts[1]) - 1] || ''
      return `${label} ${parts[0]}`.trim()
    },
    buildCard(meta) {
      const entry = this.ringkasan[meta.key]
      const base = {
        ...meta,
        state: 'loading',
        primary: { value: '—', label: 'memuat data' },
        secondary: { value: '—', label: 'memuat data' },
        note: 'Memuat ringkasan bidang...'
      }
      if (!entry) return base
      if (entry.state === 'error') {
        return {
          ...base,
          state: 'error',
          primary: EMPTY_STAT,
          secondary: EMPTY_STAT,
          note: entry.error || 'Data bidang belum dapat dimuat.'
        }
      }
      if (entry.state !== 'ready' || !entry.data) return base

      const d = entry.data
      const card = { ...base, state: 'ready', note: '' }

      if (meta.key === 'sekretariat') {
        card.primary = { value: fmtNum(d.pegawai), label: 'pegawai' }
        card.secondary = { value: fmtNum(d.unit), label: 'unit kerja' }
        card.note = 'Data kepegawaian publik, tanpa NIP dan kontak pribadi.'
      } else if (meta.key === 'umkm') {
        card.primary = { value: fmtNum(d.umkm), label: 'usaha mikro' }
        card.secondary = { value: d.rasioText || '—', label: 'rasio kewirausahaan' }
        card.note = d.tahun
          ? `Tahun ${d.tahun} · ${fmtNum(d.penduduk)} penduduk`
          : 'Periode belum tercatat.'
      } else if (meta.key === 'p3tk') {
        card.primary = { value: fmtNum(d.pencaker), label: 'pencari kerja' }
        card.secondary = { value: `${fmtNum(d.laki)} / ${fmtNum(d.perempuan)}`, label: 'laki-laki / perempuan' }
        card.note = d.tahun ? `Tahun ${d.tahun}` : 'Periode belum tercatat.'
      } else if (meta.key === 'phijs') {
        card.primary = { value: fmtNum(d.perusahaan), label: 'perusahaan' }
        card.secondary = { value: fmtNum(d.tenagaKerja), label: 'tenaga kerja' }
        card.note = d.label
          ? `Periode ${d.label} · PP ${fmtNum(d.pp)} · PKB ${fmtNum(d.pkb)}`
          : 'Periode belum tercatat.'
      } else if (meta.key === 'koperasi') {
        card.primary = { value: fmtNum(d.koperasi), label: 'koperasi' }
        card.secondary = { value: fmtNum(d.aktif), label: 'aktif' }
        const persen = d.persenAktif != null ? ` · ${fmtPct(d.persenAktif)} aktif` : ''
        card.note = d.label ? `Periode ${d.label}${persen}` : 'Periode belum tercatat.'
      } else if (meta.key === 'blk') {
        card.primary = { value: fmtNum(d.peserta), label: 'peserta pelatihan' }
        card.secondary = { value: fmtNum(d.jp), label: 'orang-JP' }
        const rentang = d.dari && d.sampai ? `${d.dari}–${d.sampai}` : 'rentang belum tercatat'
        card.note = `${rentang} · ${fmtNum(d.program)} program`
      }

      return card
    },
    async loadRingkasan() {
      const keys = Object.keys(PORTAL_BIDANG_LOADERS)
      const next = {}
      keys.forEach((key) => {
        next[key] = { state: 'loading', data: null, error: '' }
      })
      this.ringkasan = next

      await Promise.all(
        keys.map(async (key) => {
          try {
            const data = await PORTAL_BIDANG_LOADERS[key]()
            this.ringkasan = {
              ...this.ringkasan,
              [key]: { state: 'ready', data, error: '' }
            }
          } catch (err) {
            this.ringkasan = {
              ...this.ringkasan,
              [key]: {
                state: 'error',
                data: null,
                error: (err && err.message) || 'Data bidang belum dapat dimuat.'
              }
            }
          }
        })
      )
    },
    async loadJadwal() {
      this.loadingJadwal = true
      this.jadwalError = ''
      try {
        const rows = await getJadwalRingkas()
        const sorted = rows
          .slice()
          .sort((a, b) => String(a.tanggal || '').localeCompare(String(b.tanggal || '')))
        this.jadwalTotal = sorted.length
        this.jadwal = sorted.slice(0, 3)
      } catch (err) {
        this.jadwalError = (err && err.message) || 'Jadwal kegiatan belum dapat dimuat.'
      } finally {
        this.loadingJadwal = false
      }
    }
  }
}
</script>

<style scoped>
/* ---------- Hero ---------- */
.home-hero {
  position: relative;
  background:
    radial-gradient(1000px 460px at 50% -8%, #2a2b2e 0%, rgba(42, 43, 46, 0) 62%),
    linear-gradient(165deg, #17181b 0%, #131315 55%, #101012 100%);
  color: #fff;
  padding: 158px 0 112px;
  overflow: hidden;
}

.home-hero-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.home-hero-badge {
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 11px;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 24px;
}

.home-hero-title {
  font-size: 44px;
  font-weight: 700;
  letter-spacing: 1.2px;
  line-height: 1.14;
  margin: 0;
  max-width: 900px;
  text-transform: uppercase;
}

.home-hero-sub {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 2.4px;
  margin: 16px 0 0;
  color: rgba(255, 255, 255, 0.78);
  text-transform: uppercase;
}

.home-hero-sub .is-dim {
  color: rgba(255, 255, 255, 0.32);
  margin: 0 8px;
}

.home-hero-desc {
  font-size: 13.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.66);
  margin: 16px 0 0;
  max-width: 620px;
}

.home-hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 28px;
}

.home-hero-meta {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
  justify-content: center;
  margin: 30px 0 0;
  padding: 0;
  list-style: none;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.55);
}

.home-hero-meta li {
  position: relative;
}

.home-hero-meta li + li::before {
  content: '';
  position: absolute;
  left: -12px;
  top: 50%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-50%);
}

.home-hero-meta strong {
  color: rgba(255, 255, 255, 0.9);
  font-weight: 700;
}

.home-hero-curve {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 52px;
  background: var(--ds-bg);
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}

/* ---------- Isi halaman ---------- */
.home-body {
  padding-top: 4px;
  padding-bottom: 64px;
}

.home-section {
  margin-top: 34px;
}

.home-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.home-section-head h2 {
  margin: 4px 0 0;
}

.home-catatan {
  margin-top: 14px;
}

.home-catatan strong {
  flex-shrink: 0;
}

/* ---------- Kartu bidang ---------- */
.home-bidang-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.home-bidang {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--ds-surface);
  border: 1px solid var(--ds-line-soft);
  border-radius: var(--ds-radius);
  box-shadow: var(--ds-shadow);
  padding: 20px 20px 18px;
  overflow: hidden;
  text-align: left;
}

.home-bidang::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--ds-navy);
}

.home-bidang.is-red::before {
  background: var(--ds-red);
}

.home-bidang.is-green::before {
  background: var(--ds-green);
}

.home-bidang.is-error::before {
  background: var(--ds-line-strong);
}

.home-bidang-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.home-bidang-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: #e4eaf4;
  color: var(--ds-navy);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.home-bidang.is-red .home-bidang-icon {
  background: var(--ds-red-soft);
  color: var(--ds-red);
}

.home-bidang.is-green .home-bidang-icon {
  background: var(--ds-green-soft);
  color: var(--ds-green-dark);
}

.home-bidang-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--ds-ink);
  letter-spacing: -0.2px;
  margin: 14px 0 0;
}

.home-bidang-desc {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ds-muted);
  margin: 4px 0 0;
}

.home-bidang-stats {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--ds-line-soft);
}

.home-bidang-stat {
  min-width: 0;
}

.home-bidang-value {
  display: block;
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.6px;
  line-height: 1.15;
  color: var(--ds-ink);
}

.home-bidang-stat--sm .home-bidang-value {
  font-size: 15px;
  letter-spacing: -0.2px;
  padding-top: 6px;
  color: var(--ds-text);
}

.home-bidang.is-loading .home-bidang-value {
  color: var(--ds-muted-2);
}

.home-bidang-label {
  display: block;
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--ds-muted);
  margin-top: 3px;
}

.home-bidang-note {
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--ds-muted-2);
  margin: 12px 0 0;
  min-height: 32px;
}

.home-bidang.is-error .home-bidang-note {
  color: var(--ds-amber);
}

.home-bidang-link {
  margin-top: auto;
  padding-top: 12px;
  font-size: 12px;
  align-self: flex-start;
}

/* ---------- Informasi & jadwal ---------- */
.home-grid-2 {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 16px;
  align-items: stretch;
  margin-top: 34px;
}

.home-news {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.home-news-item {
  display: flex;
  gap: 14px;
  padding: 14px 0;
  border-top: 1px solid var(--ds-line-soft);
}

.home-news-item:first-child {
  padding-top: 0;
  border-top: 0;
}

.home-news-item:last-child {
  padding-bottom: 0;
}

.home-news-no {
  font-size: 11px;
  font-weight: 700;
  color: var(--ds-muted-2);
  letter-spacing: 0.6px;
  padding-top: 2px;
  flex-shrink: 0;
}

.home-news-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 0;
  line-height: 1.45;
}

.home-news-desc {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ds-muted);
  margin: 3px 0 0;
}

.home-news-date {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ds-red);
  margin: 6px 0 0;
}

.home-jadwal {
  list-style: none;
  margin: 0;
  padding: 0;
}

.home-jadwal-item {
  display: flex;
  gap: 14px;
  padding: 14px 0;
  border-top: 1px solid var(--ds-line-soft);
}

.home-jadwal-item:first-child {
  padding-top: 0;
  border-top: 0;
}

.home-jadwal-date {
  width: 54px;
  flex-shrink: 0;
  border: 1px solid var(--ds-line);
  border-radius: var(--ds-radius-sm);
  padding: 8px 4px;
  text-align: center;
  background: var(--ds-surface-muted);
}

.home-jadwal-day {
  display: block;
  font-size: 18px;
  font-weight: 700;
  color: var(--ds-ink);
  line-height: 1.1;
}

.home-jadwal-month {
  display: block;
  font-size: 9.5px;
  font-weight: 600;
  color: var(--ds-muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-top: 2px;
}

.home-jadwal-body {
  min-width: 0;
}

.home-jadwal-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 0;
  line-height: 1.45;
}

.home-jadwal-meta {
  font-size: 11px;
  color: var(--ds-muted);
  margin: 3px 0 0;
}

.home-jadwal-note {
  font-size: 11px;
  line-height: 1.6;
  color: var(--ds-muted);
  margin: 6px 0 0;
}

.home-jadwal-body .ds-link,
.home-jadwal-body .ds-badge {
  margin-top: 8px;
  font-size: 11px;
}

.home-jadwal-foot {
  margin: 16px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--ds-line-soft);
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--ds-muted-2);
}

/* ---------- Profil instansi ---------- */
.home-profil-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.home-profil {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  background: var(--ds-surface);
  border: 1px solid var(--ds-line-soft);
  border-radius: var(--ds-radius);
  padding: 15px 40px 15px 16px;
  text-align: left;
  cursor: pointer;
  box-shadow: var(--ds-shadow);
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.home-profil:hover {
  border-color: var(--ds-line-strong);
  transform: translateY(-1px);
}

.home-profil-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ds-ink);
}

.home-profil-desc {
  font-size: 11px;
  line-height: 1.55;
  color: var(--ds-muted);
}

.home-profil-arrow {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ds-red);
  font-size: 14px;
  font-weight: 700;
}

/* ---------- Lokasi ---------- */
.home-lokasi {
  margin-top: 0;
}

.home-map {
  position: relative;
  min-height: 360px;
  border-radius: var(--ds-radius);
  overflow: hidden;
  border: 1px solid var(--ds-line-soft);
  background: var(--ds-surface);
  box-shadow: var(--ds-shadow);
}

.home-map iframe {
  position: absolute;
  top: -48px;
  left: 0;
  width: 100%;
  height: calc(100% + 48px);
  border: 0;
}

.home-map-link {
  position: absolute;
  left: 14px;
  bottom: 14px;
  background: #fff;
}

.home-kontak {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.home-kontak-card {
  flex: 1;
}

.home-kontak-card .ds-card-body {
  padding: 20px 22px 22px;
}

.home-kontak-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 0 0 6px;
}

.home-kontak-text {
  font-size: 12px;
  line-height: 1.7;
  color: var(--ds-text);
  margin: 0;
}

.home-kontak-list {
  margin: 14px 0 0;
  padding: 14px 0 0;
  border-top: 1px solid var(--ds-line-soft);
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.home-kontak-list div {
  display: flex;
  gap: 12px;
  font-size: 11.5px;
}

.home-kontak-list dt {
  width: 74px;
  flex-shrink: 0;
  color: var(--ds-muted);
}

.home-kontak-list dd {
  margin: 0;
  color: var(--ds-text);
  font-weight: 600;
  min-width: 0;
  overflow-wrap: anywhere;
}

.home-pengaduan-title {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 6px;
}

.home-pengaduan-text {
  font-size: 11.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.68);
  margin: 0;
}

.home-pengaduan-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
}

/* ---------- Responsif ---------- */
@media (max-width: 1200px) {
  .home-bidang-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-profil-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .home-hero {
    padding: 126px 0 96px;
  }

  .home-hero-title {
    font-size: 30px;
  }

  .home-hero-sub {
    font-size: 12px;
    letter-spacing: 1.8px;
  }

  .home-grid-2 {
    grid-template-columns: 1fr;
  }

  .home-map {
    min-height: 280px;
  }
}

@media (max-width: 640px) {
  .home-hero {
    padding: 112px 0 84px;
  }

  .home-hero-title {
    font-size: 23px;
    letter-spacing: 0.6px;
  }

  .home-hero-desc {
    font-size: 12.5px;
  }

  .home-hero-meta {
    gap: 18px;
    font-size: 10.5px;
  }

  .home-hero-meta li + li::before {
    left: -10px;
  }

  .home-hero-actions .ds-btn {
    width: 100%;
    justify-content: center;
  }

  .home-bidang-grid,
  .home-profil-grid {
    grid-template-columns: 1fr;
  }

  .home-bidang-note {
    min-height: 0;
  }
}
</style>
