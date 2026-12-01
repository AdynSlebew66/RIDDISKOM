<template>
  <div class="ds-page portal-public">
    <header class="pp-header" :class="{ 'pp-header--dark': variant === 'dark' }">
      <div class="ds-container pp-header-inner">
        <div class="pp-header-left">
          <button class="pp-brand" type="button" @click="go('/')">
            <img
              class="pp-brand-logo"
              :src="brandLogo"
              alt="DISKOPUMKER Kota Banjarmasin"
            />
          </button>
          <button
            v-if="showBack"
            class="pp-back"
            type="button"
            aria-label="Kembali ke dashboard utama publik"
            @click="go('/')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Kembali</span>
          </button>
        </div>

        <button
          v-if="isDashboardAwal"
          class="pp-menu-toggle"
          type="button"
          :aria-label="menuOpen ? 'Tutup menu' : 'Buka menu'"
          @click="menuOpen = !menuOpen"
        >
          <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <nav class="pp-nav" :class="{ 'is-open': menuOpen, 'is-simple': !isDashboardAwal }">
          <template v-if="isDashboardAwal">
            <button
              v-for="item in menu"
              :key="item.key"
              type="button"
              class="pp-nav-link"
              :class="{ 'is-active': currentKey === item.key }"
              @click="go(item.to, item.scrollTo)"
            >
              {{ item.label }}
            </button>

            <div class="pp-dropdown" :class="{ 'is-open': profilOpen }">
              <button
                type="button"
                class="pp-nav-link pp-nav-link--dropdown"
                :class="{ 'is-active': currentKey === 'profil' }"
                @click="profilOpen = !profilOpen"
              >
                Profil
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div class="pp-dropdown-menu">
                <button
                  v-for="item in profilMenu"
                  :key="item.to"
                  type="button"
                  class="pp-dropdown-link"
                  @click="go(item.to)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </template>

          <button class="pp-login" type="button" @click="go('/login')">
            Login
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </nav>
      </div>
    </header>

    <slot />

    <footer class="pp-footer">
      <div class="ds-container pp-footer-inner">
        <div class="pp-footer-brand">
          <img
            class="pp-footer-logo"
            :src="logoBlack"
            alt="DISKOPUMKER Kota Banjarmasin"
          />
        </div>

        <div class="pp-footer-info">
          <a href="mailto:diskopumker@gmail.com">diskopumker@gmail.com</a>
          <span>diskopumkerbanjarmasin</span>
          <span>085287564751</span>
        </div>

        <div class="pp-footer-copy">
          All Rights Reserved. Dinas Koperasi Usaha Mikro dan Tenaga Kerja Kota Banjarmasin
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import logoWhite from '../../assets/logo.png'
import logoBlack from '../../assets/logo2.png'

export default {
  name: 'PortalPublicLayout',
  props: {
    variant: {
      type: String,
      default: 'light',
      validator: (v) => ['light', 'dark'].includes(v)
    },
    active: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      logoBlack,
      menuOpen: false,
      profilOpen: false,
      menu: [
        { to: '/', label: 'Beranda', key: 'beranda' },
        { to: '/informasi', label: 'Informasi', key: 'informasi' },
        { to: '/', label: 'Layanan', key: 'layanan', scrollTo: 'layanan' }
      ],
      profilMenu: [
        { to: '/profil/visi-misi', label: 'Visi dan Misi' },
        { to: '/profil/struktur-organisasi', label: 'Struktur Organisasi' },
        { to: '/profil/motto-pelayanan', label: 'Motto Pelayanan' },
        { to: '/profil/tata-nilai-pelayanan', label: 'Tata Nilai Pelayanan' },
        { to: '/profil/tata-tertib-pegawai', label: 'Tata Tertib Pegawai' },
        { to: '/profil/kode-etik-pegawai', label: 'Kode Etik Pegawai' }
      ]
    }
  },
  computed: {
    brandLogo() {
      return this.variant === 'dark' ? logoWhite : logoBlack
    },
    isDashboardAwal() {
      return this.$route.path === '/'
    },
    // Tombol kembali hanya di halaman dashboard tiap bidang, bukan di
    // subhalaman yang sudah punya breadcrumb "Kembali" sendiri.
    showBack() {
      return [
        '/sekretariat',
        '/koperasi',
        '/umkm',
        '/p3tk',
        '/blk',
        '/phijs'
      ].includes(this.$route.path)
    },
    currentKey() {
      if (this.active) return this.active
      const path = this.$route.path
      if (path === '/') return 'beranda'
      if (path.startsWith('/profil')) return 'profil'
      if (path.startsWith('/layanan')) return 'layanan'
      if (path.startsWith('/informasi') || path.startsWith('/jadwal') || path.startsWith('/galeri')) return 'informasi'
      return ''
    }
  },
  methods: {
    go(path, scrollTo) {
      this.menuOpen = false
      this.profilOpen = false

      if (scrollTo) {
        if (this.$route.path === '/') {
          this.scrollToSection(scrollTo)
        } else {
          this.$router.push('/').then(() => {
            this.$nextTick(() => this.scrollToSection(scrollTo))
          })
        }
        return
      }

      if (this.$route.fullPath !== path) this.$router.push(path)
    },
    scrollToSection(id) {
      const section = document.getElementById(id)
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');

/* ---------- Header ---------- */
.pp-header {
  position: relative;
  z-index: 40;
  background: var(--ds-bg);
  border-bottom: 1px solid transparent;
}

.pp-header--dark {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  background: transparent;
  color: #fff;
}

.pp-header-inner {
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.pp-header-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.pp-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 0;
  padding: 6px 0;
  color: var(--ds-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.pp-back:hover {
  color: var(--ds-red);
}

.pp-header--dark .pp-back {
  color: rgba(255, 255, 255, 0.72);
}

.pp-header--dark .pp-back:hover {
  color: #ffffff;
}

.pp-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
  color: inherit;
  text-align: left;
}

.pp-brand-logo {
  display: block;
  height: 48px;
  width: auto;
}

.pp-nav {
  display: flex;
  align-items: center;
  gap: 34px;
}

.pp-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: 0;
  padding: 6px 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--ds-text);
  cursor: pointer;
  transition: color 0.15s ease;
}

.pp-nav-link:hover,
.pp-nav-link.is-active {
  color: var(--ds-red);
}

.pp-header--dark .pp-nav-link {
  color: rgba(255, 255, 255, 0.68);
}

.pp-header--dark .pp-nav-link:hover,
.pp-header--dark .pp-nav-link.is-active {
  color: #fff;
}

.pp-dropdown {
  position: relative;
}

.pp-dropdown-menu {
  display: none;
  position: absolute;
  top: calc(100% + 16px);
  right: 0;
  min-width: 232px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 16px 36px rgba(15, 28, 49, 0.16);
  padding: 8px;
  z-index: 60;
}

.pp-dropdown:hover .pp-dropdown-menu,
.pp-dropdown.is-open .pp-dropdown-menu {
  display: block;
}

.pp-dropdown-link {
  display: block;
  width: 100%;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 5px;
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ds-text);
  cursor: pointer;
}

.pp-dropdown-link:hover {
  background: var(--ds-bg-2);
  color: var(--ds-ink);
}

.pp-login {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1.5px solid var(--ds-ink);
  color: var(--ds-ink);
  border-radius: 4px;
  padding: 9px 18px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pp-login:hover {
  background: var(--ds-ink);
  color: #fff;
}

.pp-header--dark .pp-login {
  border-color: rgba(255, 255, 255, 0.8);
  color: #fff;
}

.pp-header--dark .pp-login:hover {
  background: #fff;
  color: var(--ds-ink);
}

.pp-menu-toggle {
  display: none;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  padding: 4px;
}

/* ---------- Footer ---------- */
.pp-footer {
  margin-top: auto;
  background: #fff;
  border-top: 1px solid var(--ds-line);
}

.pp-footer-inner {
  min-height: 110px;
  display: flex;
  align-items: center;
  gap: 54px;
  padding-top: 20px;
  padding-bottom: 20px;
}

.pp-footer-brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.pp-footer-logo {
  display: block;
  height: 42px;
  width: auto;
}

.pp-footer-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
  color: var(--ds-muted);
}

.pp-footer-info a {
  color: var(--ds-muted);
}

.pp-footer-copy {
  margin-left: auto;
  font-size: 10.5px;
  color: #9a9f98;
  text-align: right;
  max-width: 460px;
  line-height: 1.6;
}

/* ---------- Responsif ---------- */
@media (max-width: 980px) {
  .pp-header-inner {
    height: 68px;
  }

  .pp-brand-logo {
    height: 40px;
  }

  .pp-footer-logo {
    height: 36px;
  }

  .pp-menu-toggle {
    display: inline-flex;
  }

  .pp-nav {
    display: none;
    position: absolute;
    top: 68px;
    left: 0;
    right: 0;
    background: #fff;
    color: var(--ds-ink);
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    padding: 14px 24px 20px;
    border-bottom: 1px solid var(--ds-line);
    box-shadow: 0 14px 26px rgba(15, 23, 42, 0.1);
  }

  .pp-header--dark .pp-nav {
    background: #17181c;
    color: #fff;
    border-bottom-color: #2b2d33;
  }

  .pp-nav.is-open {
    display: flex;
  }

  .pp-nav.is-simple {
    display: flex;
    position: static;
    background: transparent;
    color: inherit;
    border: 0;
    box-shadow: none;
    padding: 0;
  }

  .pp-header--dark .pp-nav.is-simple {
    background: transparent;
    color: inherit;
  }

  .pp-nav.is-simple .pp-login {
    width: auto;
    margin-top: 0;
    justify-content: flex-start;
  }

  .pp-nav-link {
    width: 100%;
    text-align: left;
    padding: 11px 0;
    font-size: 13.5px;
    color: inherit;
  }

  .pp-dropdown {
    width: 100%;
  }

  .pp-dropdown-menu {
    display: block;
    position: static;
    min-width: 0;
    background: transparent;
    box-shadow: none;
    padding: 0 0 6px 14px;
  }

  .pp-dropdown-link {
    color: inherit;
    opacity: 0.72;
    padding: 7px 0;
    font-size: 12px;
  }

  .pp-dropdown-link:hover {
    background: transparent;
    opacity: 1;
  }

  .pp-login {
    margin-top: 10px;
    width: 100%;
    justify-content: center;
  }

  .pp-footer-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .pp-footer-copy {
    margin-left: 0;
    text-align: left;
  }
}
</style>
