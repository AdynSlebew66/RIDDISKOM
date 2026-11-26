import { createRouter, createWebHistory } from 'vue-router'
import PublicDashboard from '../components/Dashboard.vue'
import LoginView from '../components/LoginView.vue'
import UmkmHomeView from '../components/umkm/UmkmHomeView.vue'
import UmkmLayananView from '../components/umkm/UmkmLayananView.vue'
import UmkmJadwalView from '../components/umkm/UmkmJadwalView.vue'
import UmkmGaleriView from '../components/umkm/UmkmGaleriView.vue'
import UmkmAdminDashboard from '../components/umkm/admin/UmkmAdminDashboard.vue'
import UmkmAdminDataView from '../components/umkm/admin/UmkmAdminDataView.vue'
import UmkmAdminRasioView from '../components/umkm/admin/UmkmAdminRasioView.vue'
import UmkmAdminJadwalView from '../components/umkm/admin/UmkmAdminJadwalView.vue'
import UmkmAdminKegiatanView from '../components/umkm/admin/UmkmAdminKegiatanView.vue'
import StrukturOrganisasiView from '../components/profil/StrukturOrganisasiView.vue'
import VisiMisiView from '../components/profil/VisiMisiView.vue'
import MottoPelayananView from '../components/profil/MottoPelayananView.vue'
import TataNilaiPelayananView from '../components/profil/TataNilaiPelayananView.vue'
import TataTertibPegawaiView from '../components/profil/TataTertibPegawaiView.vue'
import KodeEtikPegawaiView from '../components/profil/KodeEtikPegawaiView.vue'
import ProfilPlaceholderView from '../components/profil/ProfilPlaceholderView.vue'
import SekretariatHomeView from '../components/sekretariat/SekretariatHomeView.vue'
import SekretariatLayananView from '../components/sekretariat/SekretariatLayananView.vue'
import SekretariatStrukturView from '../components/sekretariat/SekretariatStrukturView.vue'
import SekretariatAdminDashboard from '../components/sekretariat/admin/SekretariatAdminDashboard.vue'
import SekretariatAdminDataView from '../components/sekretariat/admin/SekretariatAdminDataView.vue'
import P3tkPublicView from '../components/P3tkPublicView.vue'
import PencakerAdminView from '../components/PencakerAdminView.vue'
import PmiAdminView from '../components/PmiAdminView.vue'
import DitempatkanAdminView from '../components/DitempatkanAdminView.vue'
import BkkAdminView from '../components/BkkAdminView.vue'
import P3tkDashboardView from '../components/P3tkDashboardView.vue'
import PhijsPublicView from '../components/PhijsPublicView.vue'
import PhijsAdminView from '../components/PhijsAdminView.vue'
import PhijsDashboardView from '../components/PhijsDashboardView.vue'
import PengaduanPublicView from '../components/PengaduanPublicView.vue'
import PengaduanAdminView from '../components/PengaduanAdminView.vue'
import BlkHomeView from '../components/blk/BlkHomeView.vue'
import BlkProgramView from '../components/blk/BlkProgramView.vue'
import BlkProgramDetailView from '../components/blk/BlkProgramDetailView.vue'
import BlkStatistikView from '../components/blk/BlkStatistikView.vue'
import BlkAlumniView from '../components/blk/BlkAlumniView.vue'
import BlkAdminDashboard from '../components/blk/admin/BlkAdminDashboard.vue'
import BlkAdminTahunView from '../components/blk/admin/BlkAdminTahunView.vue'
import BlkAdminProgramView from '../components/blk/admin/BlkAdminProgramView.vue'
import BlkAdminProgramDetailView from '../components/blk/admin/BlkAdminProgramDetailView.vue'
import BlkAdminPesertaView from '../components/blk/admin/BlkAdminPesertaView.vue'
import BlkAdminPenelusuranView from '../components/blk/admin/BlkAdminPenelusuranView.vue'
import BlkAdminImportView from '../components/blk/admin/BlkAdminImportView.vue'
import BlkAdminKejuruanView from '../components/blk/admin/BlkAdminKejuruanView.vue'
import KoperasiHomeView from '../components/koperasi/KoperasiHomeView.vue'
import KoperasiRingkasanView from '../components/koperasi/KoperasiRingkasanView.vue'
import KoperasiKecamatanView from '../components/koperasi/KoperasiKecamatanView.vue'
import KoperasiKelompokView from '../components/koperasi/KoperasiKelompokView.vue'
import KoperasiStatistikView from '../components/koperasi/KoperasiStatistikView.vue'
import KoperasiLayananView from '../components/koperasi/KoperasiLayananView.vue'
import KoperasiAdminDashboard from '../components/koperasi/admin/KoperasiAdminDashboard.vue'
import KoperasiAdminDataView from '../components/koperasi/admin/KoperasiAdminDataView.vue'
import KoperasiAdminPeriodeView from '../components/koperasi/admin/KoperasiAdminPeriodeView.vue'
import KoperasiAdminKelompokView from '../components/koperasi/admin/KoperasiAdminKelompokView.vue'
import KoperasiAdminImportView from '../components/koperasi/admin/KoperasiAdminImportView.vue'
import KoperasiAdminStatistikView from '../components/koperasi/admin/KoperasiAdminStatistikView.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: PublicDashboard
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/umkm',
    name: 'UmkmPublic',
    component: UmkmHomeView
  },
  {
    path: '/layanan',
    name: 'LayananUmkm',
    component: UmkmLayananView
  },
  {
    path: '/galeri',
    name: 'Galeri',
    component: UmkmGaleriView
  },
  {
    path: '/jadwal',
    name: 'Jadwal',
    component: UmkmJadwalView
  },
  {
    path: '/sekretariat',
    name: 'Sekretariat',
    component: SekretariatHomeView
  },
  {
    path: '/sekretariat/layanan',
    name: 'SekretariatLayanan',
    component: SekretariatLayananView
  },
  {
    path: '/sekretariat/struktur',
    name: 'SekretariatStruktur',
    component: SekretariatStrukturView
  },
  {
    path: '/p3tk',
    name: 'P3tkPublic',
    component: P3tkPublicView
  },
  {
    path: '/blk',
    name: 'BlkPublicHome',
    component: BlkHomeView
  },
  {
    path: '/blk/program',
    name: 'BlkPublicProgram',
    component: BlkProgramView
  },
  {
    path: '/blk/program/:id',
    name: 'BlkProgramDetail',
    component: BlkProgramDetailView
  },
  {
    path: '/blk/statistik',
    name: 'BlkPublicStatistik',
    component: BlkStatistikView
  },
  {
    path: '/blk/alumni',
    name: 'BlkPublicAlumni',
    component: BlkAlumniView
  },
  {
    path: '/koperasi',
    name: 'KoperasiPublicHome',
    component: KoperasiHomeView
  },
  {
    path: '/koperasi/ringkasan',
    name: 'KoperasiPublicRingkasan',
    component: KoperasiRingkasanView
  },
  {
    path: '/koperasi/kecamatan',
    name: 'KoperasiPublicKecamatan',
    component: KoperasiKecamatanView
  },
  {
    path: '/koperasi/kelompok-usaha',
    name: 'KoperasiPublicKelompok',
    component: KoperasiKelompokView
  },
  {
    path: '/koperasi/statistik',
    name: 'KoperasiPublicStatistik',
    component: KoperasiStatistikView
  },
  {
    path: '/koperasi/layanan',
    name: 'KoperasiPublicLayanan',
    component: KoperasiLayananView
  },
  {
    path: '/phijs',
    alias: '/hubungan',
    name: 'PhijsPublic',
    component: PhijsPublicView
  },
  {
    path: '/profil/visi-misi',
    name: 'VisiMisi',
    component: VisiMisiView
  },
  {
    path: '/profil/motto-pelayanan',
    name: 'MottoPelayanan',
    component: MottoPelayananView
  },
  {
    path: '/profil/tata-nilai-pelayanan',
    name: 'TataNilaiPelayanan',
    component: TataNilaiPelayananView
  },
  {
    path: '/profil/tata-tertib-pegawai',
    name: 'TataTertibPegawai',
    component: TataTertibPegawaiView
  },
  {
    path: '/profil/kode-etik-pegawai',
    name: 'KodeEtikPegawai',
    component: KodeEtikPegawaiView
  },
  {
    path: '/profil/struktur-organisasi',
    name: 'StrukturOrganisasi',
    component: StrukturOrganisasiView
  },
  {
    path: '/profil/:slug',
    name: 'ProfilPlaceholder',
    component: ProfilPlaceholderView
  },
  {
    path: '/admin/umkm',
    alias: '/umkm-dashboard',
    name: 'UmkmDashboard',
    component: UmkmAdminDashboard
  },
  {
    path: '/admin/data',
    name: 'AdminData',
    component: UmkmAdminDataView
  },
  {
    path: '/admin/rasio',
    name: 'AdminRasio',
    component: UmkmAdminRasioView
  },
  {
    path: '/admin/kegiatan',
    name: 'AdminKegiatan',
    component: UmkmAdminKegiatanView
  },
  {
    path: '/admin/jadwal',
    name: 'AdminJadwal',
    component: UmkmAdminJadwalView
  },
  {
    path: '/admin/pegawai',
    redirect: '/admin/sekretariat/pegawai'
  },
  {
    path: '/admin/sekretariat',
    name: 'AdminSekretariatDashboard',
    component: SekretariatAdminDashboard
  },
  {
    path: '/admin/sekretariat/pegawai',
    name: 'AdminSekretariatPegawai',
    component: SekretariatAdminDataView
  },
  {
    path: '/admin/pencaker',
    name: 'AdminPencaker',
    component: PencakerAdminView
  },
  {
    path: '/admin/pmi',
    name: 'AdminPmi',
    component: PmiAdminView
  },
  {
    path: '/admin/ditempatkan',
    name: 'AdminDitempatkan',
    component: DitempatkanAdminView
  },
  {
    path: '/admin/phijs',
    name: 'AdminPhijs',
    component: PhijsDashboardView
  },
  {
    path: '/admin/phijs/data',
    name: 'AdminPhijsData',
    component: PhijsAdminView
  },
  {
    path: '/admin/phijs/pengaduan',
    name: 'AdminPhijsPengaduan',
    component: PengaduanAdminView
  },
  {
    path: '/pengaduan',
    name: 'PengaduanPublic',
    component: PengaduanPublicView
  },
  {
    path: '/admin/bkk',
    name: 'AdminBkk',
    component: BkkAdminView
  },
  {
    path: '/admin/p3tk',
    name: 'AdminP3tkDashboard',
    component: P3tkDashboardView
  },
  {
    path: '/admin/blk',
    name: 'AdminBlkDashboard',
    component: BlkAdminDashboard
  },
  {
    path: '/admin/blk/tahun',
    name: 'AdminBlkTahun',
    component: BlkAdminTahunView
  },
  {
    path: '/admin/blk/program',
    name: 'AdminBlkProgram',
    component: BlkAdminProgramView
  },
  {
    path: '/admin/blk/program/:id',
    name: 'AdminBlkProgramDetail',
    component: BlkAdminProgramDetailView
  },
  {
    path: '/admin/blk/peserta',
    name: 'AdminBlkPeserta',
    component: BlkAdminPesertaView
  },
  {
    path: '/admin/blk/penelusuran',
    name: 'AdminBlkPenelusuran',
    component: BlkAdminPenelusuranView
  },
  {
    path: '/admin/blk/import',
    name: 'AdminBlkImport',
    component: BlkAdminImportView
  },
  {
    path: '/admin/blk/kejuruan',
    name: 'AdminBlkKejuruan',
    component: BlkAdminKejuruanView
  },
  {
    path: '/admin/koperasi',
    name: 'AdminKoperasiDashboard',
    component: KoperasiAdminDashboard
  },
  {
    path: '/admin/koperasi/data',
    name: 'AdminKoperasiData',
    component: KoperasiAdminDataView
  },
  {
    path: '/admin/koperasi/periode',
    name: 'AdminKoperasiPeriode',
    component: KoperasiAdminPeriodeView
  },
  {
    path: '/admin/koperasi/kelompok-usaha',
    name: 'AdminKoperasiKelompok',
    component: KoperasiAdminKelompokView
  },
  {
    path: '/admin/koperasi/import',
    name: 'AdminKoperasiImport',
    component: KoperasiAdminImportView
  },
  {
    path: '/admin/koperasi/statistik',
    name: 'AdminKoperasiStatistik',
    component: KoperasiAdminStatistikView
  },
  // Alias lama / halaman setelah login — arahkan ke dashboard admin UMKM
  // Sebelumnya '/dashboard' tidak terdaftar sehingga halaman blank putih.
  {
    path: '/dashboard',
    redirect: '/admin/umkm'
  },
  // Fallback agar route tidak dikenal tidak blank putih, kembali ke beranda
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Halaman /admin/* hanya untuk pengguna yang sudah login. Ini penjaga
// tampilan, bukan pengaman data: otorisasi sebenarnya tetap di API
// (token tidak valid -> 401 -> sesi dibersihkan oleh tiap halaman admin).
router.beforeEach((to) => {
  const needsAuth = to.path === '/admin' || to.path.startsWith('/admin/')
  if (!needsAuth) return true
  if (localStorage.getItem('access_token')) return true
  return {
    path: '/login',
    query: to.fullPath === '/login' ? {} : { redirect: to.fullPath }
  }
})

export default router