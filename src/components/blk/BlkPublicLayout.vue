<template>
  <div class="blk-app">
    <header class="blk-header" :class="{ 'blk-header--dark': variant === 'dark' }">
      <div class="blk-container blk-header-inner">
        <div class="blk-header-left">
          <button class="blk-back-home" title="Kembali ke Dashboard" @click="go('/')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Kembali
          </button>
          <div class="blk-brand" @click="go('/blk')">
            <img
              :src="variant === 'dark' ? logoWhite : logoColor"
              alt="Logo DISKOPUMKER Kota Banjarmasin"
              class="blk-brand-img"
            />
          </div>
        </div>

        <button class="blk-menu-toggle" @click="menuOpen = !menuOpen" aria-label="Buka menu">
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

        <ul class="blk-nav" :class="{ 'is-open': menuOpen }">
          <li
            v-for="item in menu"
            :key="item.to"
            class="blk-nav-link"
            :class="{ 'is-active': isActive(item) }"
            @click="go(item.to)"
          >
            {{ item.label }}
          </li>
          <li>
            <button class="blk-login-btn" @click="go('/login')">
              Login
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </li>
        </ul>
      </div>
    </header>

    <slot />

    <footer class="blk-footer">
      <div class="blk-container blk-footer-inner">
        <div class="blk-footer-brand">
          <img :src="logoColor" alt="Logo DISKOPUMKER Kota Banjarmasin" class="blk-brand-img" />
        </div>

        <div class="blk-footer-info">
          <div><a href="https://diskopumker.banjarmasinkota.go.id" target="_blank" rel="noopener">diskopumker.banjarmasinkota.go.id</a></div>
          <div>diskopumkerbanjarmasin</div>
          <div>085287564751</div>
        </div>

        <div class="blk-footer-copy">
          All Rights Reserved. Dinas Koperasi Usaha Mikro dan Tenaga Kerja Kota Banjarmasin
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import logoColor from '../../assets/logo2.png'
import logoWhite from '../../assets/logo.png'

export default {
  name: 'BlkPublicLayout',
  props: {
    variant: {
      type: String,
      default: 'light'
    },
    active: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      menuOpen: false,
      logoColor,
      logoWhite,
      menu: [
        { to: '/blk', label: 'Beranda', key: 'beranda' },
        { to: '/blk/program', label: 'Program', key: 'program' },
        { to: '/blk/statistik', label: 'Statistik', key: 'statistik' },
        { to: '/blk/alumni', label: 'Alumni', key: 'alumni' }
      ]
    }
  },
  computed: {
    currentKey() {
      if (this.active) return this.active
      const path = this.$route.path
      if (path.startsWith('/blk/program')) return 'program'
      if (path.startsWith('/blk/statistik')) return 'statistik'
      if (path.startsWith('/blk/alumni')) return 'alumni'
      if (path === '/blk') return 'beranda'
      return ''
    }
  },
  methods: {
    go(path) {
      this.menuOpen = false
      if (this.$route.path !== path) this.$router.push(path)
    },
    isActive(item) {
      return this.currentKey === item.key
    }
  }
}
</script>
