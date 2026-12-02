<template>
  <div class="admin-shell" :class="`admin-shell--${group}`" @click="closeDropdownOnClickOutside">
    <!-- Sidebar -->
    <aside class="admin-sidebar" :class="{ closed: !sidebarOpen }">
      <div class="sidebar-brand">
        <img
          class="brand-logo"
          :src="logoWhite"
          alt="DISKOPUMKER Kota Banjarmasin"
        />
        <span class="brand-sub">{{ profileName }}</span>
      </div>

      <nav class="sidebar-nav">
        <template v-for="section in sections" :key="section.title">
          <div class="sidebar-section">{{ section.title }}</div>
          <router-link
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            class="sidebar-link"
            :active-class="item.exact ? '' : 'active'"
            :exact-active-class="item.exact ? 'active' : ''"
          >
            <span class="sidebar-icon" v-html="item.icon"></span>
            <span class="sidebar-label">{{ item.label }}</span>
          </router-link>
        </template>

        <div class="sidebar-section">AKUN</div>
        <a class="sidebar-link" :href="publicPath" target="_blank" rel="noopener">
          <span class="sidebar-icon" v-html="ICON_EXTERNAL"></span>
          <span class="sidebar-label">Lihat Situs Publik</span>
        </a>
        <button type="button" class="sidebar-link sidebar-link--button" @click="handleLogout">
          <span class="sidebar-icon" v-html="ICON_LOGOUT"></span>
          <span class="sidebar-label">Keluar</span>
        </button>
      </nav>

      <div class="sidebar-foot">{{ profileName }} &middot; v1.0</div>
    </aside>

    <!-- Backdrop (mobile saat sidebar terbuka) -->
    <div v-if="sidebarOpen" class="sidebar-backdrop" @click="closeSidebar"></div>

    <!-- Kolom utama -->
    <div class="admin-main">
      <header class="admin-topbar">
        <div class="topbar-left">
          <button class="hamburger-btn" @click="toggleSidebar" aria-label="Buka/tutup menu">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
          <span class="topbar-title">{{ title || profileName }}</span>
        </div>
        <div class="topbar-right">
          <div class="profile-container">
            <div class="user-profile" @click.stop="toggleDropdown">
              <span class="user-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              </span>
              <span class="user-name">{{ profileName }}</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="{ 'rotate-icon': showDropdown }"><path d="M6 9l6 6 6-6"/></svg>
            </div>
            <transition name="dropdown-fade">
              <div v-if="showDropdown" class="profile-dropdown">
                <button @click="handleLogout" class="dropdown-item logout-btn">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  Keluar / Logout
                </button>
              </div>
            </transition>
          </div>
        </div>
      </header>

      <div class="admin-body">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script>
import logoWhite from '../assets/logo.png'

const ICON_HOME = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>'
const ICON_USER = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
const ICON_GLOBE = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>'
const ICON_BRIEFCASE = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>'
const ICON_DATABASE = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>'
const ICON_CHART = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>'
const ICON_IMAGE = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'
const ICON_CALENDAR = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>'
const ICON_DASHBOARD = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>'
const ICON_LIST = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>'
const ICON_SEARCH = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>'
const ICON_UPLOAD = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>'
const ICON_DIAMOND = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 20.8 12 12 20.8 3.2 12z"></path></svg>'
const ICON_USERS = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
const ICON_LAYERS = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>'
const ICON_EXTERNAL = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>'
const ICON_LOGOUT = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>'

// Menu konten yang sama untuk semua modul. Rutenya satu, tetapi isinya
// menyesuaikan peran/bidang akun yang login.
const KONTEN_SECTION = {
  title: 'KONTEN',
  items: [{ to: '/admin/informasi', label: 'Informasi Terkini', icon: ICON_IMAGE }]
}

const SECTIONS = {
  umkm: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/umkm', label: 'Dashboard', icon: ICON_DASHBOARD },
        { to: '/admin/data', label: 'Data UMKM', icon: ICON_DATABASE },
        { to: '/admin/rasio', label: 'Rasio Kewirausahaan', icon: ICON_CHART },
        { to: '/admin/jadwal', label: 'Jadwal Kegiatan', icon: ICON_CALENDAR },
        { to: '/admin/kegiatan', label: 'Galeri Kegiatan', icon: ICON_IMAGE }
      ]
    },
    KONTEN_SECTION
  ],
  p3tk: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/p3tk', label: 'Dashboard', icon: ICON_DASHBOARD, exact: true },
        { to: '/admin/p3tk/pencaker', label: 'Pencaker', icon: ICON_USER },
        { to: '/admin/p3tk/pmi', label: 'PMI', icon: ICON_GLOBE },
        { to: '/admin/p3tk/ditempatkan', label: 'Pekerja Ditempatkan', icon: ICON_USER },
        { to: '/admin/p3tk/bkk', label: 'BKK', icon: ICON_BRIEFCASE }
      ]
    },
    KONTEN_SECTION
  ],
  phijs: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/phijs', label: 'Dashboard', icon: ICON_DASHBOARD, exact: true },
        { to: '/admin/phijs/perusahaan', label: 'Perusahaan', icon: ICON_BRIEFCASE },
        { to: '/admin/phijs/klasifikasi', label: 'Klasifikasi', icon: ICON_LAYERS },
        { to: '/admin/phijs/hubungan-industrial', label: 'Hubungan Industrial', icon: ICON_DIAMOND },
        { to: '/admin/phijs/pengaduan', label: 'Pengaduan', icon: ICON_USER }
      ]
    },
    {
      title: 'DATA',
      items: [
        { to: '/admin/phijs/periode', label: 'Periode', icon: ICON_CALENDAR },
        { to: '/admin/phijs/import', label: 'Import / Export', icon: ICON_UPLOAD }
      ]
    },
    KONTEN_SECTION
  ],
  pegawai: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/sekretariat', label: 'Dashboard', icon: ICON_DASHBOARD, exact: true },
        { to: '/admin/sekretariat/pegawai', label: 'Pegawai', icon: ICON_USER }
      ]
    },
    KONTEN_SECTION
  ],
  blk: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/blk', label: 'Dashboard', icon: ICON_DASHBOARD },
        { to: '/admin/blk/tahun', label: 'Tahun Anggaran', icon: ICON_CALENDAR },
        { to: '/admin/blk/program', label: 'Program', icon: ICON_LIST },
        { to: '/admin/blk/peserta', label: 'Peserta', icon: ICON_USER },
        { to: '/admin/blk/penelusuran', label: 'Penelusuran', icon: ICON_SEARCH },
        { to: '/admin/blk/kejuruan', label: 'Kejuruan', icon: ICON_DIAMOND }
      ]
    },
    {
      title: 'DATA',
      items: [
        { to: '/admin/blk/import', label: 'Import / Export', icon: ICON_UPLOAD }
      ]
    },
    KONTEN_SECTION
  ],
  koperasi: [
    {
      title: 'MENU',
      items: [
        { to: '/admin/koperasi', label: 'Dashboard', icon: ICON_DASHBOARD },
        { to: '/admin/koperasi/data', label: 'Koperasi', icon: ICON_DATABASE },
        { to: '/admin/koperasi/statistik', label: 'Statistik', icon: ICON_CHART },
        { to: '/admin/koperasi/kelompok-usaha', label: 'Kelompok Usaha', icon: ICON_LAYERS }
      ]
    },
    {
      title: 'DATA',
      items: [
        { to: '/admin/koperasi/periode', label: 'Periode', icon: ICON_CALENDAR },
        { to: '/admin/koperasi/import', label: 'Import / Export', icon: ICON_UPLOAD }
      ]
    },
    KONTEN_SECTION
  ],
  super: [
    {
      title: 'MODUL',
      items: [
        { to: '/admin/super', label: 'Semua Modul', icon: ICON_DASHBOARD, exact: true },
        { to: '/admin/sekretariat', label: 'Sekretariat', icon: ICON_USER },
        { to: '/admin/koperasi', label: 'Bidang Koperasi', icon: ICON_LAYERS },
        { to: '/admin/umkm', label: 'Bidang Usaha Mikro', icon: ICON_DATABASE },
        { to: '/admin/p3tk', label: 'Bidang P3TK', icon: ICON_BRIEFCASE },
        { to: '/admin/blk', label: 'UPTD BLK', icon: ICON_CALENDAR },
        { to: '/admin/phijs', label: 'Bidang PHIJS', icon: ICON_DIAMOND }
      ]
    },
    KONTEN_SECTION,
    {
      title: 'PENGATURAN',
      items: [
        { to: '/admin/users', label: 'Manajemen Pengguna', icon: ICON_USERS }
      ]
    }
  ]
}

// Pintasan kembali ke halaman "Semua Modul" saat super admin sedang di modul bidang.
const SUPER_SHORTCUT = {
  title: 'SUPER ADMIN',
  items: [
    { to: '/admin/super', label: 'Semua Modul', icon: ICON_LAYERS, exact: true },
    { to: '/admin/users', label: 'Manajemen Pengguna', icon: ICON_USERS }
  ]
}

const PROFILE_NAMES = {
  umkm: 'Admin Usaha Mikro',
  p3tk: 'Admin P3TK',
  phijs: 'Admin Hubungan & Jamsos',
  pegawai: 'Admin Sekretariat',
  blk: 'Admin BLK',
  koperasi: 'Admin Koperasi',
  super: 'Super Admin'
}

const PUBLIC_PATHS = {
  umkm: '/',
  p3tk: '/p3tk',
  phijs: '/phijs',
  pegawai: '/sekretariat',
  blk: '/blk',
  koperasi: '/koperasi',
  super: '/'
}

const STORAGE_KEY = 'admin-sidebar-open'

export default {
  name: 'AdminLayout',
  props: {
    group: {
      type: String,
      default: 'umkm',
      validator: (v) => ['umkm', 'p3tk', 'phijs', 'pegawai', 'blk', 'koperasi', 'super'].includes(v)
    },
    title: {
      type: String,
      default: 'Dashboard'
    }
  },
  data() {
    return {
      sidebarOpen: true,
      showDropdown: false,
      isSuperAdmin: false,
      logoWhite,
      ICON_EXTERNAL,
      ICON_LOGOUT
    }
  },
  computed: {
    sections() {
      const base = SECTIONS[this.group] || SECTIONS.umkm
      if (!this.isSuperAdmin || this.group === 'super') return base
      return [SUPER_SHORTCUT, ...base]
    },
    profileName() {
      return PROFILE_NAMES[this.group] || PROFILE_NAMES.umkm
    },
    publicPath() {
      return PUBLIC_PATHS[this.group] || '/'
    }
  },
  created() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved !== null) {
        this.sidebarOpen = saved === '1'
      } else {
        this.sidebarOpen = typeof window === 'undefined' || window.innerWidth > 768
      }
    } catch (e) {
      this.sidebarOpen = true
    }

    // Super admin boleh masuk ke semua modul, jadi di dalam modul bidang
    // ia butuh pintasan kembali ke halaman "Semua Modul".
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      this.isSuperAdmin = String(user.role || '').toLowerCase() === 'super_admin'
    } catch (e) {
      this.isSuperAdmin = false
    }
  },
  methods: {
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
      try {
        localStorage.setItem(STORAGE_KEY, this.sidebarOpen ? '1' : '0')
      } catch (e) {
        // abaikan jika localStorage tidak tersedia
      }
    },
    closeSidebar() {
      this.sidebarOpen = false
      try {
        localStorage.setItem(STORAGE_KEY, '0')
      } catch (e) {
        // abaikan jika localStorage tidak tersedia
      }
    },
    toggleDropdown() {
      this.showDropdown = !this.showDropdown
    },
    closeDropdownOnClickOutside() {
      this.showDropdown = false
    },
    handleLogout() {
      localStorage.removeItem('access_token')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');

.admin-shell {
  --ad-navy: #13233d;
  --ad-navy-deep: #0f1c31;
  --ad-navy-bar: #16243d;
  --ad-bg: #f5f5f1;
  --ad-red: #b93a2b;

  min-height: 100vh;
  background-color: var(--ad-bg);
  font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  color: #1e293b;
  display: flex;
  align-items: stretch;
}

.admin-shell *,
.admin-shell *::before,
.admin-shell *::after {
  box-sizing: border-box;
}

/* ===== Sidebar ===== */
.admin-sidebar {
  width: 260px;
  flex-shrink: 0;
  background-color: var(--ad-navy);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  margin-left: 0;
  transition: margin-left 0.25s ease;
  z-index: 60;
}

.admin-sidebar.closed {
  margin-left: -260px;
}

.sidebar-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  padding: 22px 20px 18px;
}

.brand-logo {
  display: block;
  height: 48px;
  width: auto;
  max-width: 100%;
}

.brand-sub {
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.55);
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 12px 16px;
}

.sidebar-section {
  font-size: 9px;
  letter-spacing: 1.4px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.38);
  padding: 16px 10px 7px;
  text-transform: uppercase;
}

.sidebar-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  color: rgba(255, 255, 255, 0.72);
  text-decoration: none;
  font-weight: 500;
  font-size: 12.5px;
  padding: 9px 11px;
  border-radius: 7px;
  transition: background-color 0.15s ease, color 0.15s ease;
  line-height: 1.35;
  border: 0;
  background: transparent;
  font-family: inherit;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.sidebar-link:hover {
  background-color: rgba(255, 255, 255, 0.07);
  color: #ffffff;
}

.sidebar-link.active {
  background-color: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-weight: 600;
}

.sidebar-link.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 7px;
  bottom: 7px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--ad-red);
}

.sidebar-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.85;
}

.sidebar-link.active .sidebar-icon {
  opacity: 1;
}

.sidebar-foot {
  margin-top: auto;
  padding: 16px 20px 18px;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.32);
  letter-spacing: 0.2px;
  line-height: 1.5;
}

/* ===== Kolom utama ===== */
.admin-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 0 24px;
  height: 58px;
  background-color: var(--ad-navy-bar);
  color: #ffffff;
  position: sticky;
  top: 0;
  z-index: 50;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.hamburger-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #ffffff;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.hamburger-btn:hover {
  background-color: rgba(255, 255, 255, 0.12);
}

.topbar-title {
  font-weight: 700;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-right {
  position: relative;
}

.profile-container {
  position: relative;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  color: #ffffff;
  padding: 5px 8px;
  border-radius: 7px;
  user-select: none;
  font-weight: 600;
  font-size: 12.5px;
  transition: background-color 0.15s ease;
}

.user-profile:hover {
  background-color: rgba(255, 255, 255, 0.09);
}

.user-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.6);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rotate-icon {
  transform: rotate(180deg);
  transition: transform 0.2s ease;
}

.profile-dropdown {
  position: absolute;
  top: 118%;
  right: 0;
  min-width: 200px;
  background-color: #ffffff;
  border: 1px solid #e5e4dc;
  border-radius: 8px;
  padding: 6px;
  box-shadow: 0 12px 28px rgba(15, 28, 49, 0.18);
  z-index: 70;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  background: transparent;
  border: none;
  color: #b93a2b;
  padding: 9px 11px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: #fdf0ee;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.15s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
}

.admin-body {
  flex: 1;
  min-width: 0;
}

.sidebar-backdrop {
  display: none;
}

@media (max-width: 768px) {
  .admin-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    margin-left: 0;
    transform: translateX(0);
    transition: transform 0.25s ease;
    box-shadow: 10px 0 30px rgba(0, 0, 0, 0.25);
  }

  .admin-sidebar.closed {
    margin-left: 0;
    transform: translateX(-100%);
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.5);
    z-index: 55;
  }

  .admin-topbar {
    padding: 0 12px;
  }

  .topbar-title {
    font-size: 12.5px;
  }

  .user-name {
    display: none;
  }
}
</style>