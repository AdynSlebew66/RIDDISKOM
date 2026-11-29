<template>
  <AdminLayout group="super" title="Dasbor Super Admin">
    <main class="sa-page">
      <div class="sa-head">
        <h1 class="sa-title">Dasbor Super Admin</h1>
        <p class="sa-sub">
          Akun super admin memegang seluruh bidang. Pilih modul di bawah untuk mulai
          mengelola datanya. Setiap modul memakai sidebar dan hak aksesnya masing-masing.
        </p>
      </div>

      <div class="sa-grid">
        <router-link v-for="mod in modules" :key="mod.to" :to="mod.to" class="sa-card">
          <span class="sa-card-icon" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path v-for="(d, i) in mod.paths" :key="i" :d="d" />
            </svg>
          </span>
          <h2 class="sa-card-title">{{ mod.name }}</h2>
          <p class="sa-card-desc">{{ mod.desc }}</p>
          <span class="sa-card-link">
            Buka modul
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </span>
        </router-link>
      </div>
    </main>
  </AdminLayout>
</template>

<script>
import AdminLayout from './AdminLayout.vue'

// Urutan mengikuti struktur organisasi, sama seperti kartu layanan di beranda.
const MODULES = [
  {
    name: 'Sekretariat',
    desc: 'Data pegawai ASN, struktur organisasi, dan layanan administrasi.',
    to: '/admin/sekretariat',
    paths: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01']
  },
  {
    name: 'Bidang Koperasi',
    desc: 'Kelembagaan koperasi, kelompok usaha, dan statistik anggota.',
    to: '/admin/koperasi',
    paths: ['M6 3h12l4 6-10 12L2 9z', 'M2 9h20', 'M12 3l4 6-4 12-4-12z']
  },
  {
    name: 'Bidang Usaha Mikro',
    desc: 'Pendataan UMKM, sektor usaha, dan rasio kewirausahaan.',
    to: '/admin/umkm',
    paths: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z']
  },
  {
    name: 'Bidang Pembinaan, Pelatihan, dan Penempatan Tenaga Kerja',
    desc: 'Pencari kerja, pekerja migran, penempatan, dan BKK.',
    to: '/admin/p3tk',
    paths: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6v6l4 2']
  },
  {
    name: 'UPTD Balai Latihan Kerja',
    desc: 'Pelatihan kerja, sertifikasi, dan penelusuran alumni.',
    to: '/admin/blk',
    paths: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M4 12a8 8 0 0 1 .6-3M12 4a8 8 0 0 1 3 .6', 'M20 12a8 8 0 0 1-.6 3M12 20a8 8 0 0 1-3-.6']
  },
  {
    name: 'Bidang Pembinaan Hubungan dan Jaminan Sosial',
    desc: 'Data PHIJS dan pengaduan perselisihan hubungan industrial.',
    to: '/admin/phijs',
    paths: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75']
  }
]

export default {
  name: 'SuperAdminHomeView',
  components: { AdminLayout },
  data() {
    return { modules: MODULES }
  }
}
</script>

<style scoped>
.sa-page {
  padding: 26px 30px 56px;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
}

.sa-head {
  margin-bottom: 20px;
}

.sa-title {
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.4px;
  line-height: 1.25;
  color: var(--ds-ink);
  margin: 0;
}

.sa-sub {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ds-muted);
  margin: 6px 0 0;
  max-width: 760px;
}

.sa-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.sa-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  background: #fff;
  border: 1px solid var(--ds-line-soft);
  border-radius: 12px;
  padding: 18px 18px 16px;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}

.sa-card:hover {
  border-color: var(--ds-line-strong);
  box-shadow: 0 10px 22px rgba(19, 35, 61, 0.08);
  transform: translateY(-2px);
}

.sa-card-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--ds-bg-2);
  color: var(--ds-navy);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sa-card-title {
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ds-ink);
  margin: 14px 0 0;
}

.sa-card-desc {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ds-muted);
  margin: 6px 0 0;
}

.sa-card-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 16px;
  font-size: 11px;
  font-weight: 700;
  color: var(--ds-red);
}

@media (max-width: 640px) {
  .sa-grid {
    grid-template-columns: 1fr;
  }
}
</style>
