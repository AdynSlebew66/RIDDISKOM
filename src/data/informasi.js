// Daftar informasi publik untuk halaman /informasi.
// Tiga item pertama memakai sumber yang sama dengan beranda (infoTerbaru)
// supaya isi "Informasi Terkini" di beranda dan halaman informasi selalu sinkron.
import { infoTerbaru } from './infoTerbaru.js'

const tambahan = [
  {
    id: 4,
    tag: 'KEGIATAN',
    date: '10 November 2026',
    title: 'Sosialisasi program UMKM naik kelas',
    desc: 'Pendampingan NIB dan sertifikasi halal untuk 60 pelaku usaha mikro.'
  },
  {
    id: 5,
    tag: 'STATISTIK',
    date: '6 November 2026',
    title: 'Rilis statistik ketenagakerjaan November 2026',
    desc: 'Data pencari kerja, pekerja migran, dan pekerja ditempatkan diperbarui.'
  },
  {
    id: 6,
    tag: 'GALERI',
    date: '2 November 2026',
    title: 'Dokumentasi pelatihan las SMAW angkatan II',
    desc: '24 peserta menyelesaikan uji kompetensi di workshop BLK Kota Banjarmasin.'
  },
  {
    id: 7,
    tag: 'JADWAL',
    date: '28 Oktober 2026',
    title: 'Pendaftaran Pelatihan Processing 2026 dibuka',
    desc: 'Kuota 32 peserta, verifikasi berkas dilakukan di kantor BLK Kota Banjarmasin.'
  },
  {
    id: 8,
    tag: 'KEGIATAN',
    date: '24 Oktober 2026',
    title: 'BIMTEK koperasi sehat untuk pengurus',
    desc: '70 pengurus koperasi mengikuti pembinaan tata kelola dan pelaporan usaha.'
  },
  {
    id: 9,
    tag: 'STATISTIK',
    date: '20 Oktober 2026',
    title: 'Data koperasi triwulan III 2026 diperbarui',
    desc: 'Jumlah koperasi aktif dan anggota tercatat sudah tersedia di portal.'
  },
  {
    id: 10,
    tag: 'GALERI',
    date: '16 Oktober 2026',
    title: 'Kunjungan lapangan UMKM binaan',
    desc: 'Dokumentasi pendampingan usaha mikro di lima kecamatan Kota Banjarmasin.'
  },
  {
    id: 11,
    tag: 'JADWAL',
    date: '12 Oktober 2026',
    title: 'Pelatihan barista untuk pencari kerja',
    desc: '20 peserta mengikuti pelatihan bersama kafe mitra di kawasan Banjarmasin Timur.'
  },
  {
    id: 12,
    tag: 'KEGIATAN',
    date: '8 Oktober 2026',
    title: 'Forum komunikasi hubungan industrial',
    desc: 'Dialog pengusaha dan serikat pekerja membahas PP/PKB serta jaminan sosial.'
  },
  {
    id: 13,
    tag: 'STATISTIK',
    date: '4 Oktober 2026',
    title: 'Rilis data PHIJS September 2026',
    desc: 'Rekap perusahaan dan tenaga kerja terdaftar pada periode September 2026.'
  },
  {
    id: 14,
    tag: 'GALERI',
    date: '30 September 2026',
    title: 'Penyerahan sertifikat pelatihan menjahit',
    desc: 'Dokumentasi penutupan pelatihan menjahit angkatan II di LPK IRMA Banjarmasin.'
  },
  {
    id: 15,
    tag: 'JADWAL',
    date: '26 September 2026',
    title: 'Uji kompetensi tata boga',
    desc: 'Pendaftaran dibuka untuk peserta pelatihan dan masyarakat umum.'
  },
  {
    id: 16,
    tag: 'KEGIATAN',
    date: '22 September 2026',
    title: 'Pendampingan legalitas usaha mikro',
    desc: '45 pelaku usaha mengurus NIB dan izin dasar bersama pendamping dinas.'
  },
  {
    id: 17,
    tag: 'STATISTIK',
    date: '18 September 2026',
    title: 'Rasio kewirausahaan Kota Banjarmasin',
    desc: 'Data terbaru rasio kewirausahaan dipublikasikan di portal statistik.'
  },
  {
    id: 18,
    tag: 'GALERI',
    date: '14 September 2026',
    title: 'Gelar produk UMKM',
    desc: 'Dokumentasi pameran produk usaha mikro binaan Diskopumker Kota Banjarmasin.'
  }
]

export const informasi = [...infoTerbaru, ...tambahan]
