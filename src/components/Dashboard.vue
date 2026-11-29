<template>
  <PortalPublicLayout variant="dark" active="beranda">
    <section class="home-hero">
      <div class="ds-container home-hero-inner">
        <span class="home-hero-badge">Portal Data &amp; Layanan</span>
        <h1 class="home-hero-title">
          Dinas Koperasi, Usaha Mikro<br />
          dan Tenaga Kerja
        </h1>
        <p class="home-hero-sub">
          <span class="is-dim">~</span>
          Kota Banjarmasin
          <span class="is-dim">~</span>
        </p>
        <p class="home-hero-desc">
          Data dan layanan lima bidang dalam satu portal: koperasi, usaha mikro,
          ketenagakerjaan, hubungan industrial, dan balai latihan kerja.
        </p>
        <button class="home-hero-cta" type="button" @click="scrollToLayanan">
          Lihat Layanan
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
      <svg class="home-hero-curve" viewBox="0 0 1440 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 C420,28 1020,28 1440,0 L1440,28 L0,28 Z" fill="var(--ds-bg)" />
      </svg>
    </section>

    <main class="ds-container home-body">
      <div class="home-top-grid">
        <!-- Informasi terkini -->
        <section id="informasi" class="home-panel">
          <div class="home-panel-head">
            <h2 class="home-panel-title">Informasi Terkini</h2>
            <button class="home-more" type="button" @click="go('/informasi')">
              Lihat semua &rarr;
            </button>
          </div>

          <div v-if="newsState === 'loading'" class="home-info-state">
            Memuat informasi...
          </div>
          <div v-else-if="newsState === 'error'" class="home-info-state home-info-state--error">
            <span>{{ newsError }}</span>
            <button class="home-info-retry" type="button" @click="loadNews">Coba lagi</button>
          </div>
          <ul v-else-if="news.length" class="home-info-list">
            <li v-for="item in news" :key="item.id" class="home-info-item">
              <span class="home-info-thumb" :class="{ 'has-image': item.image }" aria-hidden="true">
                <img v-if="item.image" :src="item.image" :alt="item.title" loading="lazy" />
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </span>
              <div class="home-info-body">
                <h3 class="home-info-title">{{ item.title }}</h3>
                <p v-if="item.desc" class="home-info-desc">{{ item.desc }}</p>
                <div class="home-info-meta">
                  <span class="home-tag" :class="tagClass(item.tag)">{{ item.tag || 'INFORMASI' }}</span>
                  <span v-if="item.date" class="home-info-date">{{ item.date }}</span>
                </div>
              </div>
            </li>
          </ul>
          <div v-else class="home-info-state">
            Belum ada informasi terbaru.
          </div>
        </section>

        <!-- Pimpinan -->
        <section class="home-leader">
          <div class="home-leader-head">
            <h2 class="home-panel-title">Pimpinan</h2>
            <span class="home-leader-caption">Kepala Dinas &amp; Kepala Bidang</span>
          </div>

          <div class="home-leader-photo">
            <span>Foto pimpinan</span>
          </div>

          <div class="home-leader-info">
            <strong>{{ leader.role }}</strong>
            <span>{{ leader.unit }}</span>
          </div>

          <div class="home-leader-dots" role="tablist" aria-label="Pilih pimpinan">
            <button
              v-for="(item, index) in leaders"
              :key="item.role"
              type="button"
              class="home-leader-dot"
              :class="{ 'is-active': leaderIndex === index }"
              :aria-label="`Tampilkan ${item.role}`"
              :aria-selected="leaderIndex === index"
              @click="leaderIndex = index"
            ></button>
          </div>
          <p class="home-leader-hint">Geser atau tekan untuk melihat pimpinan lainnya</p>
        </section>
      </div>

      <!-- Layanan -->
      <section id="layanan" class="home-layanan">
        <div class="home-layanan-head">
          <div>
            <h2 class="home-layanan-title">Layanan DISKOPUMKER</h2>
            <p class="home-layanan-sub">Pilih bidang untuk masuk ke halamannya.</p>
          </div>
          <span class="home-layanan-count">6 bidang</span>
        </div>

        <div class="home-bidang-grid">
          <button
            v-for="card in bidangCards"
            :key="card.key"
            type="button"
            class="home-bidang"
            @click="go(card.to)"
          >
            <span class="home-bidang-icon" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path v-for="path in card.paths" :key="path" :d="path" />
              </svg>
            </span>
            <span class="home-bidang-arrow" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>

            <h3 class="home-bidang-name">{{ card.name }}</h3>
            <p class="home-bidang-desc">{{ card.summary }}</p>
            <span class="home-bidang-link">
              Buka bidang
              <span class="home-bidang-link-arrow" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </span>
            </span>
          </button>
        </div>
      </section>

      <!-- Lokasi -->
      <section class="home-lokasi">
        <div class="home-map">
          <iframe
            src="https://maps.google.com/maps?q=Dinas%20Koperasi%20Usaha%20Mikro%20Dan%20Tenaga%20Kerja%20Kota%20Banjarmasin%2C%20Jl.%20Pramuka%20Banjarmasin&t=&z=17&ie=UTF8&iwloc=&hl=id&output=embed"
            title="Lokasi DISKOPUMKER Kota Banjarmasin"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          ></iframe>
          <span class="home-map-label">Peta Lokasi</span>
          <a
            class="home-map-link"
            href="https://maps.app.goo.gl/TdmgmQwcqjgdUAWh7"
            target="_blank"
            rel="noopener"
          >
            Buka di Google Maps
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
        </div>

        <aside class="home-kantor">
          <h2 class="home-kantor-title">Lokasi Kantor</h2>
          <strong class="home-kantor-name">
            Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin
          </strong>
          <p class="home-kantor-address">
            Jl. Pramuka Komp. Semanda, Sungai Lulut, Kec. Banjarmasin Timur,
            Kota Banjarmasin, Kalimantan Selatan 70653
          </p>

          <dl class="home-kantor-list">
            <div>
              <dt>Jam layanan</dt>
              <dd>Senin &ndash; Jumat, 08.00 &ndash; 15.00</dd>
            </div>
            <div>
              <dt>Telepon</dt>
              <dd>0852 8756 4751</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>diskopumker@gmail.com</dd>
            </div>
          </dl>
        </aside>
      </section>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from './public/PortalPublicLayout.vue'
import {
  PORTAL_BIDANG_LOADERS,
  fmtNum,
  getInformasi,
  toInformasiCard
} from './public/portalApi'

const BIDANG_META = [
  {
    key: 'sekretariat',
    name: 'Sekretariat',
    desc: 'Data pegawai ASN, struktur organisasi, dan layanan administrasi.',
    to: '/sekretariat',
    paths: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01']
  },
  {
    key: 'koperasi',
    name: 'Bidang Koperasi',
    desc: 'Kelembagaan koperasi, kelompok usaha, dan statistik anggota.',
    to: '/koperasi',
    paths: ['M6 3h12l4 6-10 12L2 9z', 'M2 9h20', 'M12 3l4 6-4 12-4-12z']
  },
  {
    key: 'umkm',
    name: 'Bidang Usaha Mikro',
    desc: 'Pendataan UMKM, sektor usaha, dan rasio kewirausahaan.',
    to: '/umkm',
    paths: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z']
  },
  {
    key: 'p3tk',
    name: 'Bidang Pembinaan, Pelatihan, dan Penempatan Tenaga Kerja',
    desc: 'Pencari kerja, pekerja migran, penempatan, dan BKK.',
    to: '/p3tk',
    paths: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6v6l4 2']
  },
  {
    key: 'blk',
    name: 'UPTD Balai Latihan Kerja',
    desc: 'Pelatihan kerja, sertifikasi, dan penelusuran alumni.',
    to: '/blk',
    paths: [
      'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
    ]
  },
  {
    key: 'phijs',
    name: 'Bidang Pembinaan Hubungan dan Jaminan Sosial',
    desc: 'Data PHIJS dan pengaduan perselisihan hubungan industrial.',
    to: '/phijs',
    paths: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75']
  }
]

export default {
  name: 'PublicDashboard',
  components: { PortalPublicLayout },
  data() {
    return {
      ringkasan: {},
      news: [],
      newsState: 'loading',
      newsError: '',
      leaderIndex: 0,
      leaders: [
        { role: 'Kepala Dinas', unit: 'Diskopumker Kota Banjarmasin' },
        { role: 'Sekretaris', unit: 'Sekretariat Dinas' },
        { role: 'Kepala Bidang', unit: 'Bidang Koperasi & Usaha Mikro' }
      ]
    }
  },
  computed: {
    bidangCards() {
      return BIDANG_META.map((meta) => this.buildCard(meta))
    },
    leader() {
      return this.leaders[this.leaderIndex] || this.leaders[0]
    }
  },
  created() {
    this.loadRingkasan()
    this.loadNews()
  },
  methods: {
    go(path) {
      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    // CTA hero tidak berpindah halaman: gulir halus ke bagian "Layanan DISKOPUMKER".
    scrollToLayanan() {
      const section = document.getElementById('layanan')
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    async loadNews() {
      this.newsState = 'loading'
      this.newsError = ''
      try {
        const page = await getInformasi({ per_page: 3 })
        const rows = page && Array.isArray(page.data) ? page.data : []
        this.news = rows.map(toInformasiCard)
        this.newsState = 'ready'
      } catch (err) {
        this.news = []
        this.newsState = 'error'
        this.newsError = (err && err.message) || 'Informasi belum dapat dimuat.'
      }
    },
    tagClass(tag) {
      const key = String(tag || '').toLowerCase()
      if (key === 'jadwal') return 'home-tag--jadwal'
      if (key === 'statistik') return 'home-tag--statistik'
      if (key === 'blk') return 'home-tag--blk'
      if (key === 'kegiatan') return 'home-tag--kegiatan'
      return 'home-tag--default'
    },
    buildCard(meta) {
      const entry = this.ringkasan[meta.key]
      let summary = meta.desc

      if (entry && entry.state === 'ready' && entry.data) {
        const d = entry.data
        if (meta.key === 'koperasi') {
          summary = `${fmtNum(d.koperasi)} koperasi · ${fmtNum(d.aktif)} aktif`
        } else if (meta.key === 'umkm') {
          summary = `${fmtNum(d.umkm)} UMKM${d.rasioText ? ` · rasio ${d.rasioText}` : ''}`
        }
      }

      return { ...meta, summary }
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
    }
  }
}
</script>

<style scoped>
/* ---------- Hero ---------- */
.home-hero {
  position: relative;
  background:
    radial-gradient(1100px 480px at 50% -10%, #2b2c2f 0%, rgba(43, 44, 47, 0) 64%),
    linear-gradient(168deg, #17181b 0%, #131315 58%, #101012 100%);
  color: #fff;
  padding: 196px 0 96px;
  overflow: hidden;
}

.home-hero-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.home-hero-badge {
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 1.8px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.86);
  margin-bottom: 26px;
}

.home-hero-title {
  width: 100%;
  font-size: clamp(32px, 3.6vw, 48px);
  font-weight: 700;
  letter-spacing: 0.6px;
  line-height: 1.3;
  margin: 0;
  max-width: 920px;
  text-transform: uppercase;
}

.home-hero-sub {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 3.4px;
  margin: 20px 0 0;
  color: rgba(255, 255, 255, 0.92);
  text-transform: uppercase;
}

.home-hero-sub .is-dim {
  color: rgba(255, 255, 255, 0.36);
  margin: 0 10px;
}

.home-hero-desc {
  font-size: 12.5px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.62);
  margin: 18px 0 0;
  max-width: 580px;
}

.home-hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-top: 28px;
  background: var(--ds-red);
  color: #fff;
  border: 0;
  border-radius: 5px;
  padding: 12px 20px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.home-hero-cta:hover {
  background: var(--ds-red-dark);
  transform: translateY(-1px);
}

.home-hero-curve {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: 28px;
  display: block;
}

/* ---------- Isi halaman ---------- */
.home-body {
  padding-top: 88px;
  padding-bottom: 72px;
}

/* Informasi & pimpinan */
.home-top-grid {
  display: grid;
  grid-template-columns: minmax(0, 2.3fr) minmax(0, 1fr);
  gap: 24px;
  align-items: stretch;
}

.home-panel {
  background: #fbfbf7;
  border: 1px solid var(--ds-line-soft);
  border-radius: 12px;
  padding: 22px 22px 16px;
}

.home-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
}

.home-panel-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--ds-ink);
  letter-spacing: -0.3px;
  margin: 0;
}

.home-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 0;
  padding: 0;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ds-ink);
  cursor: pointer;
}

.home-more:hover {
  color: var(--ds-red);
}

.home-info-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.home-info-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  background: #fff;
  border: 1px dashed var(--ds-line-strong);
  border-radius: 10px;
  padding: 26px 18px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ds-muted);
}

.home-info-state--error {
  color: var(--ds-red);
}

.home-info-retry {
  background: transparent;
  border: 1px solid var(--ds-line-strong);
  border-radius: 4px;
  padding: 6px 12px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ds-ink);
  cursor: pointer;
}

.home-info-retry:hover {
  border-color: var(--ds-ink);
}

.home-info-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #fff;
  border: 1px solid var(--ds-line-soft);
  border-radius: 10px;
  padding: 12px 14px;
}

.home-info-thumb {
  width: 76px;
  height: 76px;
  border-radius: 8px;
  background: var(--ds-surface-muted);
  color: #b8b8ad;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.home-info-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.home-info-body {
  min-width: 0;
  padding-top: 2px;
}

.home-info-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ds-ink);
  line-height: 1.35;
  margin: 0;
}

.home-info-desc {
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--ds-muted);
  margin: 3px 0 0;
}

.home-info-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 7px;
}

.home-tag {
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.6px;
  padding: 3px 6px;
  border-radius: 3px;
  background: var(--ds-surface-muted);
  color: var(--ds-muted);
}

.home-tag--jadwal,
.home-tag--kegiatan {
  background: var(--ds-amber-bg);
  color: var(--ds-amber);
}

.home-tag--statistik {
  background: var(--ds-green-soft);
  color: var(--ds-green-dark);
}

.home-tag--blk {
  background: #e4eaf4;
  color: var(--ds-navy-soft);
}

.home-info-date {
  font-size: 9.5px;
  color: var(--ds-muted-2);
}

/* Pimpinan */
.home-leader {
  background: var(--ds-bg-2);
  border-radius: 12px;
  padding: 22px 20px 18px;
  display: flex;
  flex-direction: column;
}

.home-leader-head {
  margin-bottom: 14px;
}

.home-leader-caption {
  display: block;
  margin-top: 3px;
  font-size: 9.5px;
  color: var(--ds-muted-2);
}

.home-leader-photo {
  aspect-ratio: 16 / 10;
  border-radius: 8px;
  background: #e5e5db;
  color: #a8a89d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  text-align: center;
  padding: 10px;
}

.home-leader-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 14px;
}

.home-leader-info strong {
  font-size: 12px;
  font-weight: 700;
  color: var(--ds-ink);
}

.home-leader-info span {
  font-size: 9.5px;
  color: var(--ds-muted);
}

.home-leader-dots {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.home-leader-dot {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #cbcbc2;
  cursor: pointer;
  transition: background 0.15s ease;
}

.home-leader-dot.is-active {
  background: var(--ds-green);
}

.home-leader-hint {
  font-size: 8.5px;
  line-height: 1.5;
  color: var(--ds-muted-2);
  margin: 12px 0 0;
}

/* ---------- Layanan ---------- */
.home-layanan {
  margin-top: 52px;
}

.home-layanan-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.home-layanan-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: var(--ds-ink);
  margin: 0;
}

.home-layanan-sub {
  font-size: 11.5px;
  color: var(--ds-muted);
  margin: 5px 0 0;
}

.home-layanan-count {
  font-size: 10.5px;
  color: var(--ds-muted-2);
  padding-bottom: 3px;
}

.home-bidang-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.home-bidang {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 172px;
  background: var(--ds-red);
  color: #fff;
  border: 0;
  border-radius: 12px;
  padding: 20px 20px 18px;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}

.home-bidang:hover {
  background: var(--ds-red-dark);
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(185, 58, 43, 0.24);
}

.home-bidang-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.home-bidang-arrow {
  position: absolute;
  top: 20px;
  right: 20px;
  color: rgba(255, 255, 255, 0.85);
}

.home-bidang-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.2px;
  margin: 20px 0 0;
}

.home-bidang-desc {
  font-size: 11.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.78);
  margin: 6px 0 0;
}

.home-bidang-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: auto;
  padding-top: 18px;
  font-size: 10.5px;
  font-weight: 700;
  color: #fff;
}

.home-bidang-link-arrow {
  width: 18px;
  height: 18px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  line-height: 1;
}

/* ---------- Lokasi ---------- */
.home-lokasi {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 24px;
  margin-top: 40px;
}

.home-map {
  position: relative;
  min-height: 308px;
  border-radius: 12px;
  overflow: hidden;
  background: #e9e8e0;
}

.home-map iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.home-map-label {
  position: absolute;
  top: 16px;
  left: 16px;
  background: rgba(255, 255, 255, 0.9);
  color: var(--ds-muted);
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 9.5px;
  font-weight: 600;
}

.home-map-link {
  position: absolute;
  left: 16px;
  bottom: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  color: var(--ds-ink);
  border-radius: 4px;
  padding: 8px 12px;
  font-size: 10px;
  font-weight: 700;
  box-shadow: 0 6px 16px rgba(15, 28, 49, 0.14);
}

.home-map-link:hover {
  color: var(--ds-red);
}

.home-kantor {
  background: var(--ds-bg-2);
  border-radius: 12px;
  padding: 24px 24px 14px;
}

.home-kantor-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 0;
}

.home-kantor-name {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.55;
  color: var(--ds-ink);
  margin-top: 12px;
}

.home-kantor-address {
  font-size: 10.5px;
  line-height: 1.7;
  color: var(--ds-muted);
  margin: 6px 0 0;
}

.home-kantor-list {
  margin: 18px 0 0;
  border-top: 1px solid #dcdcd2;
}

.home-kantor-list div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid #dcdcd2;
}

.home-kantor-list div:last-child {
  border-bottom: 0;
}

.home-kantor-list dt {
  font-size: 9.5px;
  color: var(--ds-muted);
  flex-shrink: 0;
}

.home-kantor-list dd {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ds-ink);
  margin: 0;
  text-align: right;
  word-break: break-word;
}

/* ---------- Responsif ---------- */
@media (max-width: 1100px) {
  .home-top-grid {
    grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
  }

  .home-bidang-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .home-hero {
    padding: 136px 0 76px;
  }

  .home-hero-title {
    font-size: 30px;
  }

  .home-hero-sub {
    font-size: 11px;
    letter-spacing: 2.4px;
  }

  .home-hero-curve {
    height: 18px;
  }

  .home-body {
    padding-top: 56px;
    padding-bottom: 48px;
  }

  .home-top-grid,
  .home-lokasi {
    grid-template-columns: 1fr;
  }

  .home-leader-photo {
    aspect-ratio: 16 / 7;
  }

  .home-layanan {
    margin-top: 40px;
  }
}

@media (max-width: 640px) {
  .home-hero {
    padding: 120px 0 64px;
  }

  .home-hero-badge {
    font-size: 9px;
    letter-spacing: 1.2px;
    padding: 7px 12px;
  }

  .home-hero-title {
    font-size: 24px;
    letter-spacing: 0.2px;
  }

  .home-hero-desc {
    font-size: 11.5px;
  }

  .home-bidang-grid {
    grid-template-columns: 1fr;
  }

  .home-info-item {
    gap: 11px;
  }

  .home-info-thumb {
    width: 58px;
    height: 58px;
  }

  .home-layanan-title {
    font-size: 20px;
  }

  .home-map {
    min-height: 240px;
  }

  .home-kantor {
    padding: 20px 18px 10px;
  }
}
</style>
