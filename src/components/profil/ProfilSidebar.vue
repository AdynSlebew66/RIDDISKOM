<template>
  <aside class="pr-side">
    <div class="pr-side-card">
      <h3 class="pr-side-title">Info Terbaru</h3>
      <div v-if="!infoList.length" class="pr-empty" style="padding: 18px 12px">
        Belum ada informasi terbaru saat ini.
      </div>
      <ul v-else class="pr-side-list">
        <li v-for="item in infoList" :key="item.id" class="pr-side-item">
          <p class="pr-side-item-title">{{ item.title }}</p>
          <p class="pr-side-item-desc">{{ item.desc }}</p>
          <p class="pr-side-item-date">{{ item.date }}</p>
        </li>
      </ul>
      <button class="pr-side-link" type="button" @click="goInformasi">
        Lihat selengkapnya &rarr;
      </button>
    </div>

    <div class="pr-side-card">
      <h3 class="pr-side-title">Sosial Media</h3>
      <a
        class="pr-side-sosmed"
        :href="socialMedia.instagramUrl"
        target="_blank"
        rel="noopener"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e1306c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
        <span>{{ socialMedia.instagramLabel }}</span>
      </a>
    </div>
  </aside>
</template>

<script>
import { infoTerbaru, socialMedia } from '../../data/infoTerbaru.js'

export default {
  name: 'ProfilSidebar',
  data() {
    return {
      infoList: infoTerbaru,
      socialMedia
    }
  },
  methods: {
    goInformasi() {
      if (this.$route.fullPath !== '/informasi') this.$router.push('/informasi')
    }
  }
}
</script>
