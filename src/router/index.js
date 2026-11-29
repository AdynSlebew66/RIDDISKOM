import { createRouter, createWebHistory } from 'vue-router'
import PublicDashboard from '../components/Dashboard.vue'
import LoginView from '../components/LoginView.vue'
import UmkmHomeView from '../components/umkm/UmkmHomeView.vue'
import UmkmLayananView from '../components/umkm/UmkmLayananView.vue'
import UmkmJadwalView from '../components/umkm/UmkmJadwalView.vue'
import InformasiView from '../components/public/InformasiView.vue'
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
import P3tkHomeView from '../components/p3tk/P3tkHomeView.vue'
import P3tkPencakerView from '../components/p3tk/P3tkPencakerView.vue'
import P3tkPmiView from '../components/p3tk/P3tkPmiView.vue'
import P3tkDitempatkanView from '../components/p3tk/P3tkDitempatkanView.vue'
import P3tkBkkView from '../components/p3tk/P3tkBkkView.vue'
import P3tkAdminDashboard from '../components/p3tk/admin/P3tkAdminDashboard.vue'
import P3tkAdminPencakerView from '../components/p3tk/admin/P3tkAdminPencakerView.vue'
import P3tkAdminPmiView from '../components/p3tk/admin/P3tkAdminPmiView.vue'
import P3tkAdminDitempatkanView from '../components/p3tk/admin/P3tkAdminDitempatkanView.vue'
import P3tkAdminBkkView from '../components/p3tk/admin/P3tkAdminBkkView.vue'
import PhijsHomeView from '../components/phijs/PhijsHomeView.vue'
import PhijsLayananView from '../components/phijs/PhijsLayananView.vue'
import PhijsDashboardView from '../components/phijs/PhijsDashboardView.vue'
import PhijsTenagaKerjaView from '../components/phijs/PhijsTenagaKerjaView.vue'
import PhijsKlasifikasiView from '../components/phijs/PhijsKlasifikasiView.vue'
import PhijsHubunganView from '../components/phijs/PhijsHubunganView.vue'
import PengaduanFormView from '../components/phijs/PengaduanFormView.vue'
import PengaduanSuksesView from '../components/phijs/PengaduanSuksesView.vue'
import PengaduanLacakView from '../components/phijs/PengaduanLacakView.vue'
import PhijsAdminDashboard from '../components/phijs/admin/PhijsAdminDashboard.vue'
import PhijsAdminPerusahaanView from '../components/phijs/admin/PhijsAdminPerusahaanView.vue'
import PhijsAdminPeriodeView from '../components/phijs/admin/PhijsAdminPeriodeView.vue'
import PhijsAdminImportView from '../components/phijs/admin/PhijsAdminImportView.vue'
import PhijsAdminKlasifikasiView from '../components/phijs/admin/PhijsAdminKlasifikasiView.vue'
import PhijsAdminHubunganView from '../components/phijs/admin/PhijsAdminHubunganView.vue'
import PhijsAdminPengaduanView from '../components/phijs/admin/PhijsAdminPengaduanView.vue'
import PhijsAdminRekapView from '../components/phijs/admin/PhijsAdminRekapView.vue'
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
    path: '/informasi',
    name: 'Informasi',
    component: InformasiView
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
    component: P3tkHomeView
  },
  {
    path: '/p3tk/pencaker',
    name: 'P3tkPublicPencaker',
    component: P3tkPencakerView
  },
  {
    path: '/p3tk/pmi',
    name: 'P3tkPublicPmi',
    component: P3tkPmiView
  },
  {
    path: '/p3tk/ditempatkan',
    name: 'P3tkPublicDitempatkan',
    component: P3tkDitempatkanView
  },
  {
    path: '/p3tk/bkk',
    name: 'P3tkPublicBkk',
    component: P3tkBkkView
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
    component: PhijsHomeView
  },
  {
    path: '/phijs/layanan',
    name: 'PhijsPublicLayanan',
    component: PhijsLayananView
  },
  {
    path: '/phijs/dashboard',
    name: 'PhijsPublicDashboard',
    component: PhijsDashboardView
  },
  {
    path: '/phijs/tenaga-kerja',
    name: 'PhijsPublicTenagaKerja',
    component: PhijsTenagaKerjaView
  },
  {
    path: '/phijs/klasifikasi',
    name: 'PhijsPublicKlasifikasi',
    component: PhijsKlasifikasiView
  },
  {
    path: '/phijs/hubungan-industrial',
    name: 'PhijsPublicHubungan',
    component: PhijsHubunganView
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
    path: '/admin/super',
    name: 'AdminSuper',
    component: () => import('../components/SuperAdminHomeView.vue')
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: () => import('../components/admin/ManajemenPenggunaView.vue')
  },
  {
    path: '/admin/informasi',
    name: 'AdminInformasi',
    component: () => import('../components/informasi/InformasiTerkiniAdminView.vue')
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
    redirect: '/admin/p3tk/pencaker'
  },
  {
    path: '/admin/pmi',
    redirect: '/admin/p3tk/pmi'
  },
  {
    path: '/admin/ditempatkan',
    redirect: '/admin/p3tk/ditempatkan'
  },
  {
    path: '/admin/phijs',
    name: 'AdminPhijs',
    component: PhijsAdminDashboard
  },
  {
    path: '/admin/phijs/data',
    redirect: '/admin/phijs/perusahaan'
  },
  {
    path: '/admin/phijs/perusahaan',
    name: 'AdminPhijsPerusahaan',
    component: PhijsAdminPerusahaanView
  },
  {
    path: '/admin/phijs/periode',
    name: 'AdminPhijsPeriode',
    component: PhijsAdminPeriodeView
  },
  {
    path: '/admin/phijs/import',
    name: 'AdminPhijsImport',
    component: PhijsAdminImportView
  },
  {
    path: '/admin/phijs/klasifikasi',
    name: 'AdminPhijsKlasifikasi',
    component: PhijsAdminKlasifikasiView
  },
  {
    path: '/admin/phijs/hubungan-industrial',
    name: 'AdminPhijsHubungan',
    component: PhijsAdminHubunganView
  },
  {
    path: '/admin/phijs/pengaduan',
    name: 'AdminPhijsPengaduan',
    component: PhijsAdminPengaduanView
  },
  {
    path: '/admin/phijs/rekap',
    name: 'AdminPhijsRekap',
    component: PhijsAdminRekapView
  },
  {
    path: '/pengaduan',
    name: 'PengaduanPublic',
    component: PengaduanFormView
  },
  {
    path: '/pengaduan/sukses',
    name: 'PengaduanPublicSukses',
    component: PengaduanSuksesView
  },
  {
    path: '/pengaduan/lacak',
    name: 'PengaduanPublicLacak',
    component: PengaduanLacakView
  },
  {
    path: '/admin/bkk',
    redirect: '/admin/p3tk/bkk'
  },
  {
    path: '/admin/p3tk',
    name: 'AdminP3tkDashboard',
    component: P3tkAdminDashboard
  },
  {
    path: '/admin/p3tk/pencaker',
    name: 'AdminP3tkPencaker',
    component: P3tkAdminPencakerView
  },
  {
    path: '/admin/p3tk/pmi',
    name: 'AdminP3tkPmi',
    component: P3tkAdminPmiView
  },
  {
    path: '/admin/p3tk/ditempatkan',
    name: 'AdminP3tkDitempatkan',
    component: P3tkAdminDitempatkanView
  },
  {
    path: '/admin/p3tk/bkk',
    name: 'AdminP3tkBkk',
    component: P3tkAdminBkkView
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