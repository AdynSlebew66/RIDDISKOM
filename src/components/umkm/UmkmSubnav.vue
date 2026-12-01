<template>
  <nav
    class="um-subnav"
    :class="{ 'um-subnav--after-hero': afterHero }"
    aria-label="Navigasi modul Usaha Mikro"
  >
    <button
      v-for="item in menu"
      :key="item.key"
      type="button"
      class="um-subnav-link"
      :class="{ 'is-active': item.key === active }"
      :aria-current="item.key === active ? 'page' : undefined"
      @click="go(item.to)"
    >
      {{ item.label }}
    </button>
  </nav>
</template>

<script>
export default {
  name: 'UmkmSubnav',
  props: {
    active: {
      type: String,
      default: ''
    },
    afterHero: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      menu: [
        { to: '/umkm', label: 'Data UMKM', key: 'data' },
        { to: '/jadwal', label: 'Kegiatan', key: 'kegiatan' },
        { to: '/layanan', label: 'Layanan', key: 'layanan' },
        { to: '/galeri', label: 'Galeri', key: 'galeri' }
      ]
    }
  },
  methods: {
    go(path) {
      if (this.$route.path !== path) this.$router.push(path)
    }
  }
}
</script>

<style scoped>
.um-subnav {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--ds-line, #e5e4dc);
  margin: 4px 0 28px;
}

.um-subnav--after-hero {
  margin-top: 28px;
}

.um-subnav-link {
  position: relative;
  border: 0;
  background: none;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ds-muted, #6b7280);
  padding: 11px 16px;
  margin-bottom: -1px;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.um-subnav-link:hover {
  color: var(--ds-ink, #13233d);
}

.um-subnav-link.is-active {
  color: var(--ds-ink, #13233d);
  border-bottom-color: var(--ds-red, #b93a2b);
}

@media (max-width: 640px) {
  .um-subnav {
    flex-wrap: nowrap;
    overflow-x: auto;
  }

  .um-subnav-link {
    white-space: nowrap;
    padding: 10px 12px;
  }
}
</style>
