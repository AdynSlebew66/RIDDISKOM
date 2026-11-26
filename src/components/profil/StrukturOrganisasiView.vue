<template>
  <ProfilShell
    title="Struktur Organisasi"
    subtitle="Susunan unit kerja dan pegawai Dinas Koperasi, Usaha Mikro dan Tenaga Kerja Kota Banjarmasin."
  >
    <div v-if="loading" class="pr-card">
      <div class="ds-loading">
        <span class="ds-spin"></span>
        Memuat data struktur organisasi...
      </div>
    </div>

    <div v-else-if="error" class="pr-card">
      <div class="ds-callout ds-callout--red">
        <span>{{ error }}</span>
        <button class="ds-btn ds-btn--sm ds-btn--outline ds-right" type="button" @click="fetchPegawai">
          Coba lagi
        </button>
      </div>
    </div>

    <div v-else-if="!groups.length" class="pr-card">
      <div class="pr-empty">Belum ada data pegawai saat ini.</div>
    </div>

    <template v-else>
      <!-- Pimpinan -->
      <section v-if="rootGroup.members.length" class="pr-card">
        <span class="pr-badge">Pimpinan</span>
        <div class="pr-leaders">
          <div
            v-for="p in rootGroup.members"
            :key="p.id"
            class="pr-leader"
            :title="tooltipOf(p)"
          >
            <div class="pr-photo pr-photo--lg">
              <img v-if="photoVisible(p)" :src="resolvedPhoto(p)" :alt="p.nama_pegawai" loading="lazy" @error="onPhotoError(p)" />
              <span v-else>{{ initialsOf(p.nama_pegawai) }}</span>
            </div>
            <div class="pr-person-text">
              <p class="pr-person-name">{{ p.nama_pegawai || '-' }}</p>
              <p class="pr-person-role">{{ p.jabatan || rootGroup.name }}</p>
              <p v-if="p.nip" class="pr-person-nip">NIP. {{ maskNip(p.nip) }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Unit kerja -->
      <section class="pr-card">
        <div class="pr-units-head">
          <div>
            <span class="pr-badge">Unit Kerja</span>
            <p class="pr-units-sub">
              {{ branchGroups.length }} unit kerja &middot; {{ pegawaiCount }} pegawai
            </p>
          </div>
          <span class="ds-badge ds-badge--outline">NIP disamarkan</span>
        </div>

        <div class="pr-units">
          <article v-for="group in branchGroups" :key="group.name" class="pr-unit-card">
            <header class="pr-unit-head">
              <h2 class="pr-unit-name">{{ group.name }}</h2>
              <span class="pr-unit-count">{{ group.members.length }} pegawai</span>
            </header>

            <ul class="pr-members-list">
              <li v-for="p in group.members" :key="p.id" class="pr-member" :title="tooltipOf(p)">
                <div class="pr-photo pr-photo--sm">
                  <img v-if="photoVisible(p)" :src="resolvedPhoto(p)" :alt="p.nama_pegawai" loading="lazy" @error="onPhotoError(p)" />
                  <span v-else>{{ initialsOf(p.nama_pegawai) }}</span>
                </div>
                <div class="pr-person-text">
                  <p class="pr-person-name">{{ p.nama_pegawai || '-' }}</p>
                  <p class="pr-person-role">{{ p.jabatan || '-' }}</p>
                </div>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <div class="ds-callout ds-callout--navy">
        <strong>Catatan data.</strong>
        <span>
          Nama dan jabatan ditampilkan sebagai informasi kelembagaan. NIP disamarkan
          karena termasuk data pribadi; urutan pegawai mengikuti urutan resmi server.
        </span>
      </div>
    </template>
  </ProfilShell>
</template>

<script>
import ProfilShell from './ProfilShell.vue'
import { PORTAL_API_BASE } from '../public/portalApi'

export default {
  name: 'StrukturOrganisasiView',
  components: { ProfilShell },
  data() {
    return {
      groups: [],
      loading: true,
      error: '',
      brokenPhotos: {}
    }
  },
  computed: {
    rootGroup() {
      if (!this.groups.length) return { name: '', members: [] }
      const idx = this.groups.findIndex((g) => /kepala dinas/i.test(g.name))
      return idx >= 0 ? this.groups[idx] : this.groups[0]
    },
    branchGroups() {
      if (!this.groups.length) return []
      const root = this.rootGroup
      return this.groups.filter((g) => g !== root)
    },
    pegawaiCount() {
      return this.branchGroups.reduce((sum, g) => sum + g.members.length, 0)
    }
  },
  mounted() {
    this.fetchPegawai()
  },
  methods: {
    maskNip(value) {
      const raw = String(value == null ? '' : value).trim()
      if (!raw) return ''
      return raw.replace(/\d/g, '\u2022')
    },
    async fetchPegawai() {
      this.loading = true
      this.error = ''
      this.brokenPhotos = {}
      try {
        const res = await fetch(`${PORTAL_API_BASE}/pegawai`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': '69420'
          }
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const payload = await res.json()
        const data = payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload
        this.groups = this.normalizeGroups(data)
      } catch (err) {
        this.error = 'Gagal memuat data struktur organisasi. Silakan coba lagi.'
      } finally {
        this.loading = false
      }
    },
    // API bisa mengembalikan object { "Unit": [...] } atau array [...]
    normalizeGroups(data) {
      let grouped = {}
      if (Array.isArray(data)) {
        data.forEach((p) => {
          const key = p.unit_kerja || 'Lainnya'
          if (!grouped[key]) grouped[key] = []
          grouped[key].push(p)
        })
      } else if (data && typeof data === 'object') {
        grouped = data
      }

      return Object.entries(grouped)
        .map(([name, members]) => ({
          name,
          members: [...(members || [])].sort(
            (a, b) => (Number(a.urutan) || 0) - (Number(b.urutan) || 0)
          )
        }))
        .filter((g) => g.members.length > 0)
        .sort((a, b) => {
          const minA = Math.min(...a.members.map((m) => Number(m.urutan) || 9999))
          const minB = Math.min(...b.members.map((m) => Number(m.urutan) || 9999))
          return minA - minB
        })
    },
    photoOf(p) {
      return p.foto_direct_url || p.foto_url || ''
    },
    // Link sharing Google Drive (…/file/d/ID/view) bukan direct image
    // sehingga tidak bisa dirender <img>. Ubah ke endpoint thumbnail langsung.
    toDirectImageUrl(url) {
      if (!url) return ''
      const s = String(url).trim()
      const m = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)
        || s.match(/drive\.google\.com\/open\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/)
        || s.match(/drive\.google\.com\/uc\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/)
      if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w500`
      return s
    },
    resolvedPhoto(p) {
      return this.toDirectImageUrl(this.photoOf(p))
    },
    photoKey(p) {
      return p.id ?? this.photoOf(p)
    },
    isPhotoBroken(p) {
      return !!this.brokenPhotos[this.photoKey(p)]
    },
    photoVisible(p) {
      return !!this.photoOf(p) && !this.isPhotoBroken(p)
    },
    onPhotoError(p) {
      const key = this.photoKey(p)
      if (key !== '' && key !== undefined) {
        this.brokenPhotos = { ...this.brokenPhotos, [key]: true }
      }
    },
    tooltipOf(p) {
      const rows = [
        p.nama_pegawai,
        p.jabatan,
        p.golongan ? `Gol. ${p.golongan}` : '',
        p.unit_kerja ? `Unit: ${p.unit_kerja}` : ''
      ].filter(Boolean)
      return rows.join('\n')
    },
    initialsOf(name) {
      if (!name) return '-'
      const parts = String(name).split(' ').filter(Boolean).slice(0, 2)
      return parts.map((w) => w.charAt(0).toUpperCase()).join('') || '-'
    }
  }
}
</script>
