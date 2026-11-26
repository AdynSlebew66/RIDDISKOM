<template>
  <nav class="blk-subnav" :class="{ 'blk-subnav--after-hero': afterHero }" aria-label="Navigasi modul BLK">
    <button
      v-for="item in menu"
      :key="item.key"
      type="button"
      class="blk-subnav-link"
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
  name: 'BlkSubnav',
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
        { to: '/blk', label: 'Ringkasan', key: 'ringkasan' },
        { to: '/blk/program', label: 'Program', key: 'program' },
        { to: '/blk/statistik', label: 'Statistik', key: 'statistik' },
        { to: '/blk/alumni', label: 'Alumni', key: 'alumni' }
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
