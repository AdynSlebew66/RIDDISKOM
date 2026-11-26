<template>
  <PortalPublicLayout active="profil">
    <main class="ds-container pr-page">
      <div class="ds-breadcrumb pr-crumb">
        <button class="ds-crumb-back" type="button" @click="goHome">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </button>
        <span>Profil</span>
        <span>\</span>
        <strong>{{ title }}</strong>
      </div>

      <h1 class="ds-page-title pr-title">{{ title }}</h1>
      <p v-if="subtitle" class="ds-page-sub">{{ subtitle }}</p>

      <div class="pr-layout">
        <div class="pr-main">
          <slot />
        </div>
        <ProfilSidebar />
      </div>
    </main>
  </PortalPublicLayout>
</template>

<script>
import PortalPublicLayout from '../public/PortalPublicLayout.vue'
import ProfilSidebar from './ProfilSidebar.vue'

export default {
  name: 'ProfilShell',
  components: { PortalPublicLayout, ProfilSidebar },
  props: {
    title: {
      type: String,
      required: true
    },
    subtitle: {
      type: String,
      default: ''
    }
  },
  methods: {
    goHome() {
      if (this.$route.fullPath !== '/') this.$router.push('/')
    }
  }
}
</script>
