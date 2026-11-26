<template>
  <div class="ds-page portal-public">
    <header class="pp-header" :class="{ 'pp-header--dark': variant === 'dark' }">
      <div class="ds-container pp-header-inner">
        <button class="pp-brand" type="button" @click="go('/')">
          <span class="ds-brand-mark">D</span>
          <span class="pp-brand-text">
            <span class="pp-brand-name">DISKOPUMKER</span>
            <span class="pp-brand-sub">Kota Banjarmasin</span>
          </span>
        </button>

        <button class="pp-menu-toggle" type="button" aria-label="Buka menu" @click="menuOpen = !menuOpen">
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

        <nav class="pp-nav" :class="{ 'is-open': menuOpen }">
          <button
            v-for="item in menu"
            :key="item.key"
            type="button"
            class="pp-nav-link"
            :class="{ 'is-active': currentKey === item.key }"
            @click="go(item.to)"
          >
            {{ item.label }}
          </button>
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
          <span class="ds-brand-mark ds-brand-mark--sm">D</span>
          <span class="pp-brand-text">
            <span class="pp-brand-name">DISKOPUMKER</span>
            <span class="pp-brand-sub">Kota Banjarmasin</span>
          </span>
        </div>

        <div class="pp-footer-info">
          <a href="https://diskopumker.banjarmasinkota.go.id" target="_blank" rel="noopener">diskopumker.banjarmasinkota.go.id</a>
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
      menuOpen: false,
      menu: [
        { to: '/', label: 'Beranda', key: 'beranda' },
        { to: '/umkm', label: 'Data', key: 'data' },
        { to: '/layanan', label: 'Layanan', key: 'layanan' },
        { to: '/jadwal', label: 'Jadwal', key: 'jadwal' },
        { to: '/galeri', label: 'Galeri', key: 'galeri' }
      ]
    }
  },
  computed: {
    currentKey() {
      if (this.active) return this.active
      const path = this.$route.path
      if (path.startsWith('/koperasi')) return 'data'
      if (path.startsWith('/umkm')) return 'data'
      if (path.startsWith('/layanan')) return 'layanan'
      if (path.startsWith('/jadwal')) return 'jadwal'
      if (path.startsWith('/galeri')) return 'galeri'
      if (path === '/') return 'beranda'
      return ''
    }
  },
  methods: {
    go(path) {
      this.menuOpen = false
      if (this.$route.path !== path) this.$router.push(path)
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');

.ds-brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--ds-red);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  font-weight: 700;
  line-height: 1;
  flex-shrink: 0;
  letter-spacing: -0.5px;
}

.ds-brand-mark--sm {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  font-size: 17px;
}

/* ---------- Header ---------- */
.pp-header {
  position: relative;
  z-index: 30;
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
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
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

.pp-brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.pp-brand-name {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: inherit;
}

.pp-brand-sub {
  font-size: 10px;
  color: var(--ds-muted);
  margin-top: 2px;
}

.pp-header--dark .pp-brand-sub {
  color: rgba(255, 255, 255, 0.6);
}

.pp-nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.pp-nav-link {
  background: transparent;
  border: 0;
  padding: 6px 0;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ds-text);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.pp-nav-link:hover,
.pp-nav-link.is-active {
  color: var(--ds-ink);
  font-weight: 600;
}

.pp-nav-link.is-active {
  border-bottom-color: var(--ds-ink);
}

.pp-header--dark .pp-nav-link {
  color: rgba(255, 255, 255, 0.9);
}

.pp-header--dark .pp-nav-link:hover,
.pp-header--dark .pp-nav-link.is-active {
  color: #fff;
  border-bottom-color: #fff;
}

.pp-login {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1.5px solid var(--ds-ink);
  color: var(--ds-ink);
  border-radius: 8px;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pp-login:hover {
  background: var(--ds-ink);
  color: #fff;
}

.pp-header--dark .pp-login {
  border-color: rgba(255, 255, 255, 0.75);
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
  min-height: 96px;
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
  max-width: 340px;
  line-height: 1.6;
}

/* ---------- Responsif ---------- */
@media (max-width: 900px) {
  .pp-header-inner {
    height: 76px;
  }

  .pp-menu-toggle {
    display: inline-flex;
  }

  .pp-nav {
    display: none;
    position: absolute;
    top: 76px;
    left: 0;
    right: 0;
    background: #fff;
    color: var(--ds-ink);
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    padding: 14px 24px 18px;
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

  .pp-nav-link {
    width: 100%;
    text-align: left;
    padding: 10px 0;
    color: inherit;
    border-bottom: 0;
  }

  .pp-header--dark .pp-nav-link {
    color: #fff;
  }

  .pp-login {
    margin-top: 8px;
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
