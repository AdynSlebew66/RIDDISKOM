// Data cadangan (fallback) modul BLK.
// Dipakai hanya bila API tidak dapat dihubungi, agar tampilan tetap utuh
// dan bisa direview tanpa koneksi ke backend.

export const MOCK_TAHUN = [
  { tahun: 2022, status_data: 'lengkap', has_data: true, total_peserta: 48, total_program: 3, total_jp: 9280, catatan: null },
  { tahun: 2023, status_data: 'sebagian', has_data: true, total_peserta: 32, total_program: 1, total_jp: 2880, catatan: '1 program tidak dapat diidentifikasi karena judul atau kejuruan kosong pada sumber.' },
  { tahun: 2024, status_data: 'kosong', has_data: false, total_peserta: 0, total_program: 0, total_jp: 0, catatan: 'Tidak ada data peserta pada file sumber.' },
  { tahun: 2025, status_data: 'sebagian', has_data: true, total_peserta: 64, total_program: 3, total_jp: 14200, catatan: 'Data penelusuran kerja baru mencakup 17.2% peserta.' },
  { tahun: 2026, status_data: 'sebagian', has_data: true, total_peserta: 135, total_program: 10, total_jp: 34500, catatan: '3 NIK tidak valid (bukan 16 digit). Data penelusuran kerja baru mencakup 18.5% peserta.' }
]

export const MOCK_RINGKASAN = {
  total: { tahun_terdata: 4, tahun_tersedia: 6, peserta: 279, program: 17, total_peserta_jp: 60860 },
  catatan_jp: 'JP dihitung sebagai durasi program × jumlah peserta (orang-JP), bukan jumlah jam kelas.',
  rentang: { dari: 2000, sampai: 2026 },
  tahun: MOCK_TAHUN
}

export const MOCK_KEJURUAN = [
  { kejuruan_id: 1, nama: 'Processing', total_program: 4, total_peserta: 79 },
  { kejuruan_id: 3, nama: 'Teknologi Informasi dan Komunikasi', total_program: 5, total_peserta: 55 },
  { kejuruan_id: 6, nama: 'Teknik Otomotif', total_program: 3, total_peserta: 54 },
  { kejuruan_id: 5, nama: 'Garmen Apparel', total_program: 3, total_peserta: 43 },
  { kejuruan_id: 9, nama: 'Teknik Las', total_program: 2, total_peserta: 32 }
]

export const MOCK_PROGRAMS = [
  {
    id: 1,
    nama_program: 'Processing Dasar',
    batch: 'Angkatan 1',
    kejuruan: { id: 1, nama: 'Processing' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 180,
    tanggal_mulai: '2026-01-12',
    tanggal_selesai: '2026-01-31',
    sumber_anggaran: 'APBD',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 32,
    tahun: 2026,
    catatan: null
  },
  {
    id: 2,
    nama_program: 'Teknik Las SMAW',
    batch: 'Angkatan 1',
    kejuruan: { id: 9, nama: 'Teknik Las' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 160,
    tanggal_mulai: '2026-02-02',
    tanggal_selesai: '2026-02-21',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 32,
    tahun: 2026,
    catatan: null
  },
  {
    id: 3,
    nama_program: 'Garmen Apparel',
    batch: 'Angkatan 2',
    kejuruan: { id: 5, nama: 'Garmen Apparel' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 200,
    tanggal_mulai: '2026-02-09',
    tanggal_selesai: '2026-03-04',
    sumber_anggaran: 'APBD',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 27,
    tahun: 2026,
    catatan: null
  },
  {
    id: 4,
    nama_program: 'Teknisi Jaringan',
    batch: 'Angkatan 1',
    kejuruan: { id: 3, nama: 'Teknologi Informasi dan Komunikasi' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 160,
    tanggal_mulai: '2026-03-02',
    tanggal_selesai: '2026-03-20',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 22,
    tahun: 2026,
    catatan: null
  },
  {
    id: 5,
    nama_program: 'Otomotif Sepeda Motor',
    batch: 'Angkatan 1',
    kejuruan: { id: 6, nama: 'Teknik Otomotif' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 160,
    tanggal_mulai: '2026-04-06',
    tanggal_selesai: '2026-04-24',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 22,
    tahun: 2026,
    catatan: null
  },
  {
    id: 6,
    nama_program: 'Processing Lanjutan',
    batch: 'Angkatan 1',
    kejuruan: { id: 1, nama: 'Processing' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 140,
    tanggal_mulai: '2026-05-04',
    tanggal_selesai: '2026-05-22',
    sumber_anggaran: 'APBD',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 18,
    tahun: 2026,
    catatan: null
  },
  {
    id: 7,
    nama_program: 'Computer Operator Assistant',
    batch: null,
    kejuruan: { id: 3, nama: 'Teknologi Informasi dan Komunikasi' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 260,
    tanggal_mulai: '2025-04-01',
    tanggal_selesai: '2025-05-21',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 32,
    tahun: 2025,
    catatan: null
  },
  {
    id: 8,
    nama_program: 'Menjahit Pakaian Wanita Dewasa',
    batch: 'Angkatan 1',
    kejuruan: { id: 5, nama: 'Garmen Apparel' },
    metode: 'Offline',
    jenis_pelatihan: 'Non Boarding',
    durasi_jp: 260,
    tanggal_mulai: '2025-06-22',
    tanggal_selesai: '2025-08-05',
    sumber_anggaran: 'APBN',
    nama_lembaga: 'BLK Kota Banjarmasin',
    jumlah_peserta: 32,
    tahun: 2025,
    catatan: null
  }
]

const PENDIDIKAN_2026 = [
  { nilai: 'SMA', total: 58 },
  { nilai: 'SMK', total: 46 },
  { nilai: 'S1', total: 17 },
  { nilai: 'MA', total: 4 },
  { nilai: 'D3', total: 3 },
  { nilai: 'SD', total: 2 },
  { nilai: 'D2', total: 1 }
]

const KAB_KOTA_2026 = [
  { nilai: 'Banjarmasin Selatan', total: 42 },
  { nilai: 'Banjarmasin Tengah', total: 31 },
  { nilai: 'Banjarmasin Utara', total: 27 },
  { nilai: 'Banjarmasin Barat', total: 21 },
  { nilai: 'Banjarmasin Timur', total: 14 }
]

const PENELUSURAN = {
  2022: {
    cakupan: { terdata: 48, total_peserta: 48, persen: 100 },
    status: { bekerja: 5, wiraswasta: 20, melanjutkan_pendidikan: 3, belum_bekerja: 20, tidak_diketahui: 0 },
    gaji: { terisi: 2, median: 3000000, rata_rata: 3000000 },
    catatan_metodologi: 'Angka penelusuran kerja adalah hasil pendataan mandiri BLK dengan cakupan terbatas. Angka ini bukan tingkat penempatan resmi dan tidak dapat dipakai sebagai persentase kelulusan kerja.'
  },
  2023: {
    cakupan: { terdata: 4, total_peserta: 32, persen: 12.5 },
    status: { bekerja: 1, wiraswasta: 3, melanjutkan_pendidikan: 0, belum_bekerja: 0, tidak_diketahui: 28 },
    gaji: { terisi: 0, median: null, rata_rata: null },
    catatan_metodologi: 'Angka penelusuran kerja adalah hasil pendataan mandiri BLK dengan cakupan terbatas. Angka ini bukan tingkat penempatan resmi dan tidak dapat dipakai sebagai persentase kelulusan kerja.'
  },
  2024: {
    cakupan: { terdata: 0, total_peserta: 0, persen: 0 },
    status: { bekerja: 0, wiraswasta: 0, melanjutkan_pendidikan: 0, belum_bekerja: 0, tidak_diketahui: 0 },
    gaji: { terisi: 0, median: null, rata_rata: null },
    catatan_metodologi: 'Belum ada data penelusuran kerja untuk tahun anggaran ini.'
  },
  2025: {
    cakupan: { terdata: 11, total_peserta: 64, persen: 17.2 },
    status: { bekerja: 11, wiraswasta: 0, melanjutkan_pendidikan: 0, belum_bekerja: 0, tidak_diketahui: 53 },
    gaji: { terisi: 0, median: null, rata_rata: null },
    catatan_metodologi: 'Angka penelusuran kerja adalah hasil pendataan mandiri BLK dengan cakupan terbatas. Angka ini bukan tingkat penempatan resmi dan tidak dapat dipakai sebagai persentase kelulusan kerja.'
  },
  2026: {
    cakupan: { terdata: 25, total_peserta: 135, persen: 18.5 },
    status: { bekerja: 18, wiraswasta: 7, melanjutkan_pendidikan: 0, belum_bekerja: 0, tidak_diketahui: 110 },
    gaji: { terisi: 0, median: null, rata_rata: null },
    catatan_metodologi: 'Angka penelusuran kerja adalah hasil pendataan mandiri BLK dengan cakupan terbatas. Angka ini bukan tingkat penempatan resmi dan tidak dapat dipakai sebagai persentase kelulusan kerja. Data dikumpulkan melalui telepon dan pesan singkat 1–3 bulan setelah pelatihan selesai.'
  }
}

export function mockPenelusuran(tahun) {
  const key = Number(tahun) || 2026
  return { tahun: key, ...(PENELUSURAN[key] || PENELUSURAN[2026]) }
}

export function mockStatistik(tahun) {
  const key = tahun === '' || tahun == null ? '' : Number(tahun)
  const rows = key ? MOCK_TAHUN.filter((t) => t.tahun === key) : MOCK_TAHUN
  const terdata = rows.reduce((sum, t) => sum + t.total_peserta, 0)
  const program = rows.reduce((sum, t) => sum + t.total_program, 0)
  const jp = rows.reduce((sum, t) => sum + t.total_jp, 0)
  const pen = key ? mockPenelusuran(key) : mockPenelusuran(2026)

  const byTahun = rows.map((t) => ({ ...t, penelusuran: mockPenelusuran(t.tahun) }))

  return {
    tahun: key ? String(key) : '',
    total: { tahun_terdata: rows.filter((t) => t.has_data).length, peserta: terdata, program, total_peserta_jp: jp },
    catatan_jp: MOCK_RINGKASAN.catatan_jp,
    by_tahun: byTahun,
    by_kejuruan: key === 2026 || !key ? MOCK_KEJURUAN : MOCK_KEJURUAN.map((k) => ({ ...k, total_peserta: Math.round(k.total_peserta / 3) })),
    jenis_kelamin: key === 2026 || !key ? [{ nilai: 'L', total: 70 }, { nilai: 'P', total: 65 }] : [{ nilai: 'L', total: 40 }, { nilai: 'P', total: 36 }],
    pendidikan: key === 2026 || !key ? PENDIDIKAN_2026 : PENDIDIKAN_2026.map((p) => ({ ...p, total: Math.max(1, Math.round(p.total / 3)) })),
    kab_kota: key === 2026 || !key ? KAB_KOTA_2026 : KAB_KOTA_2026.map((k) => ({ ...k, total: Math.max(1, Math.round(k.total / 3)) })),
    disabilitas: key === 2024 ? 0 : 1,
    penelusuran: pen
  }
}

export function mockProgramDetail(id) {
  const program = MOCK_PROGRAMS.find((p) => String(p.id) === String(id)) || MOCK_PROGRAMS[0]
  const total = program.jumlah_peserta
  const disabilitas = program.id === 1 ? 1 : 0
  const male = program.id === 1 ? 18 : Math.round(total * 0.55)
  const female = total - male
  const pendidikan = program.id === 1
    ? [
        { nilai: 'SMA', total: 14 },
        { nilai: 'SMK', total: 12 },
        { nilai: 'S1', total: 4 },
        { nilai: 'MA', total: 1 },
        { nilai: 'D3', total: 1 }
      ]
    : [
        { nilai: 'SMK', total: Math.round(total * 0.55) },
        { nilai: 'SMA', total: Math.round(total * 0.35) },
        { nilai: 'S1', total: Math.max(1, total - Math.round(total * 0.55) - Math.round(total * 0.35)) }
      ]
  const kabKota = program.id === 1
    ? [
        { nilai: 'Banjarmasin Selatan', total: 12 },
        { nilai: 'Banjarmasin Tengah', total: 9 },
        { nilai: 'Banjarmasin Utara', total: 7 },
        { nilai: 'Banjarmasin Barat', total: 4 }
      ]
    : [{ nilai: 'Kota Banjarmasin', total }]

  return {
    ...program,
    peserta: {
      total,
      jenis_kelamin: [{ nilai: 'L', total: male }, { nilai: 'P', total: female }],
      pendidikan,
      kab_kota: kabKota,
      disabilitas
    },
    penelusuran: mockPenelusuran(program.tahun || 2026)
  }
}

export function mockProgramList({ tahun = '', kejuruan_id = '', q = '', page = 1, per_page = 6 } = {}) {
  let rows = [...MOCK_PROGRAMS]
  if (tahun) rows = rows.filter((p) => String(p.tahun) === String(tahun))
  if (kejuruan_id) rows = rows.filter((p) => String(p.kejuruan?.id) === String(kejuruan_id))
  if (q) {
    const needle = String(q).toLowerCase()
    rows = rows.filter((p) => p.nama_program.toLowerCase().includes(needle))
  }
  rows.sort((a, b) => String(b.tanggal_mulai).localeCompare(String(a.tanggal_mulai)))

  const total = rows.length
  const lastPage = Math.max(1, Math.ceil(total / per_page))
  const current = Math.min(Math.max(1, Number(page) || 1), lastPage)
  const start = (current - 1) * per_page
  return {
    data: rows.slice(start, start + per_page),
    current_page: current,
    last_page: lastPage,
    per_page,
    total,
    from: total ? start + 1 : 0,
    to: Math.min(start + per_page, total)
  }
}
