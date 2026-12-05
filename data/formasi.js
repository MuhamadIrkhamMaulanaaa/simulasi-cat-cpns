// data/formasi.js - Verified CPNS 2026 Formasi Dataset (21 Instansi, 24 Prodi Index, 23 Formasi)
// Zero-Build Browser Module + CommonJS Dual Export

const AGENCY_LOGOS = {
  'Badan Pusat Statistik': {
    abbr: 'BPS',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Lambang_Badan_Pusat_Statistik_%28BPS%29_Indonesia.svg'
  },
  'Kementerian Kehutanan': {
    abbr: 'KLH',
    url: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Logo_Kementerian_Kehutanan_RI_%282024%29.png'
  },
  'Kementerian Pendidikan Tinggi, Sains, dan Teknologi': {
    abbr: 'DIKTI',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo-Tut-Wuri-Handayani-PNG-Warna.png'
  },
  'Kementerian Pendidikan Dasar dan Menengah': {
    abbr: 'DIKDAS',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo-Tut-Wuri-Handayani-PNG-Warna.png'
  },
  'Kementerian Pertanian': {
    abbr: 'KMTN',
    url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Logo_Kementerian_Pertanian_Republik_Indonesia.svg'
  },
  'Badan Pemeriksa Keuangan': {
    abbr: 'BPK',
    url: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/BPK_insignia.svg'
  },
  'Badan Pengawasan Keuangan dan Pembangunan': {
    abbr: 'BPKP',
    url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/BPKP_Logo.png'
  },
  'Kementerian Keuangan': {
    abbr: 'KMK',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/73/Logo_kementerian_keuangan_republik_indonesia.png'
  },
  'Kejaksaan Republik Indonesia': {
    abbr: 'KJK',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Kejaksaan_Agung_Republik_Indonesia_new_logo.png'
  },
  'Mahkamah Agung RI': {
    abbr: 'MA',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Logo_Mahkamah_Agung_RI.png'
  },
  'Kementerian Hukum': {
    abbr: 'KUM',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Logo_of_the_Ministry_of_Law_and_Human_Rights_of_the_Republic_of_Indonesia.svg'
  },
  'Kementerian Imigrasi dan Pemasyarakatan': {
    abbr: 'IMIPAS',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Logo_Kementrian_Imigrasi_dan_Pemasyarakatan_%282024%29.png'
  },
  'Kementerian Hak Asasi Manusia': {
    abbr: 'HAM',
    url: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Logo_Kementerian_Hak_Asasi_Manusia_Republik_Indonesia_%282024%29_%28cropped%29.png'
  },
  'Badan Gizi Nasional': {
    abbr: 'BGN',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Logo_Badan_Gizi_Nasional_%282024%29.png'
  },
  'Kementerian Kelautan dan Perikanan': {
    abbr: 'KKP',
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Logo_Kementerian_Kelautan_dan_Perikanan.jpg'
  },
  'Kementerian Luar Negeri': {
    abbr: 'KMLU',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Seal_of_the_Ministry_of_Foreign_Affairs_of_the_Republic_of_Indonesia.svg'
  },
  'Badan Intelijen Negara': {
    abbr: 'BIN',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_Badan_Inteligen_Negara.png'
  },
  'Kepolisian Negara': {
    abbr: 'POLRI',
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Lambang_Polri.png'
  },
  'Kementerian Kesehatan': {
    abbr: 'KMKES',
    url: 'https://upload.wikimedia.org/wikipedia/commons/d/dc/Logo_Kementerian_Kesehatan_Republik_Indonesia_%282024_rev%29.png'
  },
  'Kementerian Koperasi': {
    abbr: 'KMKOP',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Logo_Kementerian_Koperasi_Republik_Indonesia_%282024%29.svg'
  },
  'Kementerian Kependudukan dan Pembangunan Keluarga / BKKBN': {
    abbr: 'BKKBN',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Logo_BkkbN_Lengkap.png'
  }
};

const JURUSAN_INDEX_2026 = [
  { nama: 'S-1 Ilmu Komunikasi', kebutuhan: 30121, instansiCount: 16, ringkas: 'Kemenhut (Polhut 21.000), BPS (Statistisi 7.002), Pranata Humas & Penelaah Teknis', query: 'Ilmu Komunikasi' },
  { nama: 'S-1 Hukum', kebutuhan: 28675, instansiCount: 18, ringkas: 'Kemenhut (Polhut 21.000), Kejaksaan (Jaksa 600), MA, Kemenkum, BPK, Kemenkeu', query: 'Hukum' },
  { nama: 'S-1 Kehutanan', kebutuhan: 22262, instansiCount: 4, ringkas: 'Kementerian Kehutanan (Polhut 21.000, PEH 600, Penyuluh 394, Arsiparis 102)', query: 'Kehutanan' },
  { nama: 'S-1 Statistika', kebutuhan: 7060, instansiCount: 6, ringkas: 'BPS (Statistisi 7.002, Prakom 283), KKP (32), Kemenkop (15), BGN (8), BPKP (8)', query: 'Statistisi' },
  { nama: 'S-1 Akuntansi', kebutuhan: 5729, instansiCount: 15, ringkas: 'BPKP (Auditor 1.500), Kemenkeu (1.068), BPK (Pemeriksa 570), BPS, Kemenkum', query: 'Akuntansi' },
  { nama: 'S-1 Teknik Sipil', kebutuhan: 4513, instansiCount: 14, ringkas: 'BPS (Statistisi 3.549, Prakom 124), Kementan (120), Kemenhut (102), KKP (80), BPK (78)', query: 'Teknik Sipil' },
  { nama: 'S-1 Teknik Informatika', kebutuhan: 4374, instansiCount: 17, ringkas: 'MA (716), BPS (283), Kejaksaan (260), Kemenkum (200+76), BPKP, Kemdiktisaintek, Kementan', query: 'Teknik Informatika' },
  { nama: 'D-IV Teknik Sipil', kebutuhan: 4022, instansiCount: 8, ringkas: 'BPS (Statistisi 3.549, Prakom 124), Kementan (117), BPKP (75), KKP (73)', query: 'Teknik Sipil' },
  { nama: 'S-1 Manajemen', kebutuhan: 3200, instansiCount: 14, ringkas: 'BPKP (Auditor 1.500), BPK (Pemeriksa 570), Kemenkeu, Kemenkop, Kemenkum', query: 'Manajemen' },
  { nama: 'D-III Teknik Informatika', kebutuhan: 2174, instansiCount: 14, ringkas: 'Kejaksaan (520), Kemendikdasmen (458), Polri (234), Kemenkum (200), Kementan (190)', query: 'Teknik Informatika' },
  { nama: 'S-1 Sistem Informasi', kebutuhan: 1950, instansiCount: 16, ringkas: 'BPS (283), Kemenkum (276), MA, BPKP, Kemdiktisaintek, Kementan, BGN, KKP, Kemenkop', query: 'Sistem Informasi' },
  { nama: 'D-IV Teknik Informatika', kebutuhan: 1283, instansiCount: 14, ringkas: 'BPS (Prakom 283), Kejaksaan (260), Kemenkum (200+76), Kemdiktisaintek, BGN', query: 'Teknik Informatika' },
  { nama: 'S-1 Teknik Elektro', kebutuhan: 591, instansiCount: 10, ringkas: 'BPS (Prakom 283), Kemenkum (Analis KI 134), Kemenhut (Arsiparis 102, Prakom 15)', query: 'Teknik Elektro' },
  { nama: 'S-1 Sistem Komputer', kebutuhan: 499, instansiCount: 4, ringkas: 'Kejaksaan (Sandiman 260), BPKP (Auditor 225), KKP (8), Kemenham (6)', query: 'Sistem Komputer' },
  { nama: 'S-1 Ilmu Komputer', kebutuhan: 438, instansiCount: 12, ringkas: 'BKKBN (Penyuluh KB 438), BPS, Kemenkum, BPK, BGN, Kemdiktisaintek', query: 'Ilmu Komputer' },
  { nama: 'S-1 Pendidikan Komputer', kebutuhan: 426, instansiCount: 2, ringkas: 'BPS (Pranata Komputer 283), Kemenhut (Arsiparis 102, Pranata Humas 41)', query: 'Pendidikan Komputer' },
  { nama: 'S-1 Pendidikan Teknologi Informasi', kebutuhan: 402, instansiCount: 5, ringkas: 'BPS (Prakom 283), Kemenhut (Arsiparis 102), Kemdiktisaintek (PLP Garuda 7), Kementan (PTP 6), Kemendikdasmen (Penata Kelola STI 4)', query: 'Pendidikan Teknologi Informasi' },
  { nama: 'D-IV Keamanan Sistem Informasi', kebutuhan: 381, instansiCount: 5, ringkas: 'Kemenhut, BGN, KKP, Kejaksaan RI (Sandiman), BKKBN', query: 'Keamanan Sistem Informasi' },
  { nama: 'D-IV Rekayasa Keamanan Siber', kebutuhan: 380, instansiCount: 4, ringkas: 'Kemenhut, KKP, Kejaksaan RI (Sandiman 260), BKKBN', query: 'Keamanan Siber' },
  { nama: 'S-1 Teknik Mesin', kebutuhan: 340, instansiCount: 7, ringkas: 'Kemenkum (Analis KI 134, Paten 40), Kemenhut (102+41), Kementan (13), BGN (5)', query: 'Teknik Mesin' },
  { nama: 'D-IV Teknik Komputer dan Jaringan', kebutuhan: 321, instansiCount: 3, ringkas: 'Kejaksaan RI (Sandiman 260), Kemendikdasmen, Kepolisian Negara', query: 'Teknik Komputer' },
  { nama: 'S-1 Rekayasa Perangkat Lunak', kebutuhan: 308, instansiCount: 9, ringkas: 'Kemenhut (102+15), Polri (62), Kemenlu (40), Kemenkop (30), Kemdiktisaintek', query: 'Rekayasa Perangkat Lunak' },
  { nama: 'D-IV Teknik Elektro', kebutuhan: 292, instansiCount: 3, ringkas: 'BPS (Prakom 283), Kemendikdasmen (4+2), Kementan (3)', query: 'Teknik Elektro' },
  { nama: 'D-IV Rekayasa Kriptografi', kebutuhan: 260, instansiCount: 1, ringkas: 'Kejaksaan Republik Indonesia (Sandiman Ahli Pertama 260)', query: 'Sandiman' }
];

const SEED_INSTANSI = [
  { nama: 'Kementerian Kehutanan', s1d4: 22526, total: 70000, catatan: 'Formasi S-1 terbesar: Polhut (21.000), PEH (600), Penyuluh (394), Arsiparis (102).' },
  { nama: 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi', s1d4: 10456, total: 10456, catatan: 'Dosen PTN, Pranata Lab Pendidikan SMA Unggul Garuda Baru (Rp9,88–11,67 jt). Daftar 5–21 Des.' },
  { nama: 'Badan Pusat Statistik', s1d4: 7285, total: 7285, catatan: 'Statistisi Ahli Pertama (7.002) & Pranata Komputer Ahli Pertama (283). IPK min 2,75.' },
  { nama: 'Mahkamah Agung RI', s1d4: 3274, total: 3274, catatan: 'Analis Perkara Peradilan, Penata Kelola Sistem & TI (716), teknis pengadilan.' },
  { nama: 'Kementerian Imigrasi dan Pemasyarakatan', s1d4: 2443, total: 2443, catatan: 'Pembina Keamanan (1.031), Pembimbing Kemasyarakatan (585), Analis Keimigrasian (453).' },
  { nama: 'Badan Pengawasan Keuangan dan Pembangunan', s1d4: 1835, total: 2007, catatan: 'Auditor Ahli Pertama (1.500), Penelaah Teknis Kebijakan (186), gaji Rp9,6–11,5 jt.' },
  { nama: 'Badan Gizi Nasional', s1d4: 1618, total: 1618, catatan: 'Penelaah Teknis Kebijakan (1.329), Auditor (72), Perencana (60), Prakom (26).' },
  { nama: 'Kementerian Kelautan dan Perikanan', s1d4: 1500, total: 2132, catatan: 'Penata Kelola Kelautan (349), Penyuluh Perikanan (203), Prakom (18), gaji Rp8–8,5 jt.' },
  { nama: 'Kementerian Pertanian', s1d4: 1351, total: 2364, catatan: 'Analis Prasarana (120), Pengembang Teknologi Pembelajaran (24), Penata Kelola STI (21).' },
  { nama: 'Kementerian Keuangan', s1d4: 1068, total: 1915, catatan: 'Penelaah Teknis Kebijakan (1.068), gaji Rp6,76–11,24 jt.' },
  { nama: 'Kementerian Hukum', s1d4: 882, total: 1297, catatan: 'Pranata Komputer (200), Analis KI (134), Perancang PUU (131), SPBE (76).' },
  { nama: 'Kejaksaan Republik Indonesia', s1d4: 860, total: 1660, catatan: 'Jaksa Ahli Pertama (600, usia 18–24) & Sandiman Ahli Pertama (260).' },
  { nama: 'Kementerian Koperasi', s1d4: 844, total: 986, catatan: 'Pengawas Koperasi (586), Analis Kebijakan (48), Prakom (30).' },
  { nama: 'Kementerian Pendidikan Dasar dan Menengah', s1d4: 820, total: 3187, catatan: 'Guru SNT (1.154), Pengembang Tek. Pembelajaran (37), Penata Kelola STI (4).' },
  { nama: 'Kementerian Hak Asasi Manusia', s1d4: 728, total: 1000, catatan: 'Analis HAM Ahli Pertama (639), Auditor (30), Pranata Komputer (6).' },
  { nama: 'Badan Pemeriksa Keuangan', s1d4: 640, total: 952, catatan: 'Gaji S-1 tertinggi: Pemeriksa (Rp18–19 jt), Pranata Komputer (Rp17–18 jt).' },
  { nama: 'Kementerian Kependudukan dan Pembangunan Keluarga / BKKBN', s1d4: 524, total: 1049, catatan: 'Penyuluh KB (438), Penata Kelola Pemerintahan (32), Penata Kelola STI (24).' },
  { nama: 'Kepolisian Negara', s1d4: 286, total: 750, catatan: 'Pranata Komputer, tenaga teknis, dan kesehatan sipil Polri.' },
  { nama: 'Kementerian Luar Negeri', s1d4: 257, total: 285, catatan: 'Diplomat (120), Pranata Informasi Diplomatik (40), Penata Kanselerai (40).' },
  { nama: 'Badan Intelijen Negara', s1d4: 129, total: 300, catatan: 'Penelaah Teknis Intelijen (115), Penata Kelola Intelijen (6), Agen Intelijen (4).' },
  { nama: 'Kementerian Kesehatan', s1d4: 21, total: 21, catatan: 'Tenaga kesehatan D-IV & S-1, gaji Rp6,23–12,71 jt.' }
];

const SEED_FORMASI = [
  {
    id: 'kemenhut-polhut',
    instansi: 'Kementerian Kehutanan',
    jabatan: 'Polisi Kehutanan Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 21000,
    rincianKuota: 'Formasi S-1 terbesar CPNS 2026 (338 lokasi penempatan)',
    gajiMin: 2785700,
    gajiMax: 8000000,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Kehutanan, D-IV Kehutanan, S-1 Hukum, S-1 Ilmu Komunikasi, S-1 Pertanian (+50 prodi lain)',
    penempatan: 'Balai KSDA, Taman Nasional, dan Gakkum Kementerian Kehutanan se-Indonesia',
    suratResmi: 'Pengumuman Kemenhut No. PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026',
    syaratKhusus: 'IPK min 3,00; tinggi badan min 165 cm (pria) / 160 cm (wanita) & IMT ideal; tes kesamaptaan.',
    skbInfo: 'SKB CAT BKN + Tes Kesehatan & Kesamaptaan.'
  },
  {
    id: 'bps-statistisi',
    instansi: 'Badan Pusat Statistik',
    jabatan: 'Statistisi Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 7002,
    rincianKuota: 'Umum 6.367 · Disabilitas 114 · Putra/Putri Papua 521',
    gajiMin: 6791100,
    gajiMax: 9414528,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Statistika, S-1 Matematika, S-1 Teknik Sipil, D-IV Teknik Sipil, S-1 Ilmu Komunikasi, S-1 Pertanian (+20 prodi lain)',
    penempatan: 'BPS Pusat & BPS Provinsi/Kabupaten/Kota di 35 Provinsi',
    suratResmi: 'Pengumuman BPS No. B-2/02000/KP.100/2026',
    syaratKhusus: 'IPK min 2,75; prodi terakreditasi BAN-PT; siap ditempatkan di seluruh wilayah NKRI.',
    skbInfo: 'SKB CAT BKN (bobot 60%).'
  },
  {
    id: 'bpkp-auditor',
    instansi: 'Badan Pengawasan Keuangan dan Pembangunan',
    jabatan: 'Auditor Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 1500,
    rincianKuota: 'Rumpun Akuntansi (1.050), TI (225), Manajemen (150), Teknik Sipil (75)',
    gajiMin: 9600000,
    gajiMax: 11500000,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Akuntansi, S-1 Manajemen, S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Sistem Komputer, S-1 Teknik Sipil, D-IV Teknik Sipil',
    penempatan: 'BPKP Pusat & Perwakilan Provinsi seluruh Indonesia',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Cek rumpun prodi dan syarat akreditasi pada pengumuman resmi BPKP TA 2026.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'bgn-ptk',
    instansi: 'Badan Gizi Nasional',
    jabatan: 'Penelaah Teknis Kebijakan',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 1329,
    rincianKuota: '1.274 label D-IV/S-1 + 55 label S-1/Sarjana',
    gajiMin: 6360320,
    gajiMax: 7700650,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Ilmu Gizi, S-1 Kesehatan Masyarakat, S-1 Manajemen, S-1 Akuntansi, S-1 Hukum, S-1 Ilmu Komunikasi, S-1 Teknik Informatika',
    penempatan: 'Badan Gizi Nasional Pusat & Satuan Pelayanan',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Instansi baru prioritas nasional.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'kemendikdasmen-guru-snt',
    instansi: 'Kementerian Pendidikan Dasar dan Menengah',
    jabatan: 'Guru Ahli Pertama (Sekolah Nasional Terintegrasi / SNT)',
    labelPendidikan: 'S-1/Sarjana + PPG',
    kuota: 1154,
    rincianKuota: 'Jalur Umum untuk SNT Regional I–IV',
    gajiMin: 6329510,
    gajiMax: 8734850,
    ipkMin: 3.25,
    ptiStatus: 'SERUMPUN',
    recommendedPkgId: 'skb_ptp_guru',
    jurusan: 'S-1 Kependidikan linier dengan Sertifikat Pendidik (PPG) sesuai mata pelajaran',
    penempatan: 'Sekolah Nasional Terintegrasi (SNT) Regional I–IV',
    suratResmi: 'Pengumuman Kemendikdasmen No. 26289/B/MDM.A/KP.01.01/2026',
    syaratKhusus: 'IPK min 3,25; wajib Sertifikat Pendidik (PPG) & Bahasa Inggris aktif.',
    skbInfo: 'SKB Tambahan: Microteaching & Kemampuan Bahasa Inggris.'
  },
  {
    id: 'kemenkeu-ptk',
    instansi: 'Kementerian Keuangan',
    jabatan: 'Penelaah Teknis Kebijakan',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 1068,
    rincianKuota: '876 S-1 + 191 D-IV/S-1 + 1 D-IV',
    gajiMin: 6765700,
    gajiMax: 11243200,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Ekonomi, S-1 Akuntansi, S-1 Hukum, S-1 Manajemen, S-1 Teknik Informatika, S-1 Statistika',
    penempatan: 'Unit Eselon I Kementerian Keuangan se-Indonesia',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Syarat usia khusus pada beberapa unit (18–28 thn), sertifikat Bahasa Inggris & psikotes.',
    skbInfo: 'SKB CAT BKN + Psikotes / Wawancara Kemenkeu.'
  },
  {
    id: 'kemenimipas-pkp',
    instansi: 'Kementerian Imigrasi dan Pemasyarakatan',
    jabatan: 'Pembina Keamanan Pemasyarakatan Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 1031,
    rincianKuota: '985 label S-1/Sarjana + 46 label D-IV/S-1',
    gajiMin: 6110680,
    gajiMax: 7638350,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Hukum, S-1 Kriminologi, S-1 Psikologi, S-1 Ilmu Komunikasi, S-1 Manajemen, S-1 Administrasi Publik',
    penempatan: 'Unit Pelaksana Teknis Pemasyarakatan seluruh Indonesia',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Memenuhi syarat kesehatan & kesamaptaan sesuai ketentuan Kemenimipas.',
    skbInfo: 'SKB CAT + Kesehatan, Kesamaptaan, Wawancara.'
  },
  {
    id: 'ma-pksi',
    instansi: 'Mahkamah Agung RI',
    jabatan: 'Penata Kelola Sistem dan Teknologi Informasi',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 716,
    rincianKuota: '716 kebutuhan S-1 rumpun TI di peradilan seluruh Indonesia',
    gajiMin: 7661700,
    gajiMax: 8295700,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Ilmu Komputer, S-1 Teknik Komputer, S-1 Teknologi Informasi',
    penempatan: 'Mahkamah Agung RI & Badan Peradilan di bawahnya',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Cek syarat akreditasi prodi pada pengumuman resmi Mahkamah Agung RI 2026.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'kemenham-analis',
    instansi: 'Kementerian Hak Asasi Manusia',
    jabatan: 'Analis Hak Asasi Manusia Ahli Pertama',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 639,
    rincianKuota: '639 kebutuhan di Pusat & Kanwil Kementerian HAM',
    gajiMin: 7380850,
    gajiMax: 9170350,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Hukum, S-1 Ilmu Politik, S-1 Hubungan Internasional, S-1 Sosiologi, S-1 Ilmu Komunikasi',
    penempatan: 'Kementerian Hak Asasi Manusia (Pusat & Wilayah)',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Usia 18–35 tahun, prodi terakreditasi.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'kejaksaan-jaksa',
    instansi: 'Kejaksaan Republik Indonesia',
    jabatan: 'Jaksa Ahli Pertama',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 600,
    rincianKuota: '600 kebutuhan khusus S-1 Hukum / Ilmu Hukum',
    gajiMin: 10626570,
    gajiMax: 11233828,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Hukum, S-1 Ilmu Hukum',
    penempatan: 'Kejaksaan Agung, Kejaksaan Tinggi, dan Kejaksaan Negeri',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Batas usia 18–24 tahun; belum pernah menikah; syarat tinggi badan & kesehatan.',
    skbInfo: 'SKB CAT + Psikotes, Kesehatan, Kesamaptaan, Wawancara.'
  },
  {
    id: 'kemenkop-pengawas',
    instansi: 'Kementerian Koperasi',
    jabatan: 'Pengawas Koperasi Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 586,
    rincianKuota: '586 kebutuhan pengawasan koperasi nasional',
    gajiMin: 6089680,
    gajiMax: 7920850,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Akuntansi, S-1 Manajemen, S-1 Ekonomi, S-1 Hukum, S-1 Administrasi Bisnis',
    penempatan: 'Kementerian Koperasi (Pusat & Daerah)',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Usia 18–35 tahun.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'bpk-pemeriksa',
    instansi: 'Badan Pemeriksa Keuangan',
    jabatan: 'Pemeriksa Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 570,
    rincianKuota: '384 S-1/Sarjana + 186 D-IV/S-1 (Gaji tertinggi S-1 2026)',
    gajiMin: 18000000,
    gajiMax: 19000000,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Akuntansi, D-IV Akuntansi Sektor Publik, S-1 Hukum, S-1 Manajemen, S-1 Teknik Sipil',
    penempatan: 'BPK RI Pusat & Perwakilan Provinsi (Regional Jawa, Sumatera, Kalimantan, dll)',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Cek syarat sertifikat Bahasa Inggris (TOEFL/IELTS) di pengumuman BPK RI.',
    skbInfo: 'SKB CAT BKN & tes kompetensi tambahan BPK.'
  },
  {
    id: 'bkkbn-pkb',
    instansi: 'Kementerian Kependudukan dan Pembangunan Keluarga / BKKBN',
    jabatan: 'Penyuluh Keluarga Berencana Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 438,
    rincianKuota: '438 kebutuhan di seluruh wilayah Indonesia',
    gajiMin: 2785700,
    gajiMax: 9024448,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Kesehatan Masyarakat, S-1 Psikologi, S-1 Ilmu Komunikasi, S-1 Ilmu Komputer (Informatika), S-1 Sosiologi',
    penempatan: 'Perwakilan BKKBN Provinsi & Kabupaten/Kota',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Siap ditempatkan di wilayah penugasan.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'bps-prakom',
    instansi: 'Badan Pusat Statistik',
    jabatan: 'Pranata Komputer Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 283,
    rincianKuota: 'Umum 243 · Disabilitas 34 · Putra/Putri Papua 6',
    gajiMin: 6791100,
    gajiMax: 9414528,
    ipkMin: 2.75,
    ptiStatus: 'S1_PTI',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Ilmu Komputer, S-1 Teknik Elektro, S-1 Teknik Sipil, S-1 Pendidikan Teknologi Informasi, S-1 Pendidikan Komputer (+30 prodi linier)',
    penempatan: 'BPS Pusat (20) & BPS Provinsi di seluruh Indonesia',
    suratResmi: 'Pengumuman BPS No. B-2/02000/KP.100/2026',
    syaratKhusus: 'IPK min 2,75; mampu mengoperasikan komputer dengan mobilitas tinggi.',
    skbInfo: 'SKB CAT BKN (bobot 60%).'
  },
  {
    id: 'kejaksaan-sandiman',
    instansi: 'Kejaksaan Republik Indonesia',
    jabatan: 'Sandiman Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 260,
    rincianKuota: '260 kebutuhan keamanan siber & persandian',
    gajiMin: 8490570,
    gajiMax: 9097828,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'D-IV Rekayasa Keamanan Siber, D-IV Rekayasa Kriptografi, D-IV Keamanan Sistem Informasi, S-1 Teknik Informatika, S-1 Sistem Komputer',
    penempatan: 'Unit Intelijen & Keamanan Informasi Kejaksaan RI',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Fokus keamanan siber, kriptografi, dan informatika.',
    skbInfo: 'SKB CAT BKN & tes pendukung Kejaksaan.'
  },
  {
    id: 'kemenkum-prakom',
    instansi: 'Kementerian Hukum',
    jabatan: 'Pranata Komputer Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 200,
    rincianKuota: '200 kebutuhan IT Kementerian Hukum (+76 Penata Kelola SPBE)',
    gajiMin: 7380850,
    gajiMax: 9170350,
    ipkMin: 2.75,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Ilmu Komputer, D-IV Teknik Informatika, D-IV Ilmu Informatika',
    penempatan: 'Kantor Pusat & Kantor Wilayah Kementerian Hukum',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Usia 18–35 tahun.',
    skbInfo: 'SKB CAT BKN & wawancara/praktik kerja.'
  },
  {
    id: 'kemenlu-diplomat',
    instansi: 'Kementerian Luar Negeri',
    jabatan: 'Diplomat Ahli Pertama',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 120,
    rincianKuota: '120 kebutuhan Diplomat RI',
    gajiMin: 7500000,
    gajiMax: 9500000,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Hubungan Internasional, S-1 Hukum, S-1 Ekonomi, S-1 Ilmu Politik, S-1 Ilmu Komunikasi, S-1 Sastra Asing',
    penempatan: 'Kementerian Luar Negeri & Perwakilan RI di Luar Negeri',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Wajib sertifikat kecakapan bahasa Inggris (TOEFL/IELTS).',
    skbInfo: 'SKB CAT + Tes Substansi Diplomasi, Bahasa Asing, & Wawancara.'
  },
  {
    id: 'kemenhut-arsiparis',
    instansi: 'Kementerian Kehutanan',
    jabatan: 'Arsiparis Ahli Pertama',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 102,
    rincianKuota: '102 kebutuhan lintas prodi S-1/D-IV di pusat & balai',
    gajiMin: 2785700,
    gajiMax: 8000000,
    ipkMin: 3.00,
    ptiStatus: 'S1_PTI',
    recommendedPkgId: 'skd_hots',
    jurusan: 'S-1 Perpustakaan & Sains Informasi, S-1 Teknik Sipil, S-1 Teknik Elektro, S-1 Teknik Mesin, S-1 Rekayasa Perangkat Lunak, S-1 Pendidikan Teknologi Informasi, S-1 Pendidikan Komputer',
    penempatan: 'Unit Pusat & Balai Wilayah Kementerian Kehutanan se-Indonesia',
    suratResmi: 'Pengumuman Kemenhut No. PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026',
    syaratKhusus: 'IPK min 3,00; tanpa tes kesamaptaan fisik Polhut.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'kemdiktisaintek-dosen-pti',
    instansi: 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi',
    jabatan: 'Dosen Asisten Ahli / Lektor (Pendidikan Teknologi Informasi)',
    labelPendidikan: 'S-2 / Magister',
    kuota: 12,
    rincianKuota: 'Formasi Dosen PTN (khusus S-2)',
    gajiMin: 6423830,
    gajiMax: 9500000,
    ipkMin: 3.25,
    ptiStatus: 'S2_PTI',
    recommendedPkgId: 'skb_ptp_guru',
    jurusan: 'S-2 Pendidikan Teknologi Informasi, S-2 Pendidikan Kejuruan',
    penempatan: 'Perguruan Tinggi Negeri (PTN) di bawah Kemdiktisaintek',
    suratResmi: 'Kepmen PANRB No. 635 Tahun 2026 & Pengumuman CPNS Kemdiktisaintek TA 2026',
    syaratKhusus: 'Khusus lulusan S-2/S-3 terakreditasi BAN-PT/LAM.',
    skbInfo: 'SKB CAT + Wawancara & Microteaching.'
  },
  {
    id: 'bpk-prakom',
    instansi: 'Badan Pemeriksa Keuangan',
    jabatan: 'Pranata Komputer Ahli Pertama',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 9,
    rincianKuota: '9 kebutuhan IT dengan gaji tertinggi CPNS 2026',
    gajiMin: 17000000,
    gajiMax: 18000000,
    ipkMin: 3.00,
    ptiStatus: 'ALL_ONLY',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Ilmu Komputer',
    penempatan: 'BPK RI Pusat & Perwakilan Provinsi',
    suratResmi: 'Daftar Formasi SSCASN BKN TA 2026',
    syaratKhusus: 'Cek syarat TOEFL/IELTS & akreditasi pada pengumuman resmi BPK RI.',
    skbInfo: 'SKB CAT BKN & tes tambahan BPK.'
  },
  {
    id: 'kemdiktisaintek-plp-garuda',
    instansi: 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi',
    jabatan: 'Pranata Laboratorium Pendidikan Ahli Pertama (SMA Unggul Garuda Baru)',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 7,
    rincianKuota: 'UMUM · 7 SMA Unggul Garuda Baru (Belitung Timur, TTS, Konawe Selatan, Bulungan, Manokwari, Rejang Lebong, Mempawah)',
    gajiMin: 9880850,
    gajiMax: 11670350,
    ipkMin: 3.00,
    ptiStatus: 'S1_PTI',
    recommendedPkgId: 'skb_ptp_guru',
    jurusan: 'S-1 Teknik Informatika, S-1 Sistem Informasi, S-1 Rekayasa Perangkat Lunak, S-1 Sains Data, D-IV Teknik Komputer, S-1 Pendidikan Teknologi Informasi (+23 prodi linier)',
    penempatan: '7 SMA Unggul Garuda Baru di 7 Provinsi',
    suratResmi: 'Pengumuman Kemdiktisaintek No. 4471/DST/A3/KP.01.00/2026 (hal. 11, 15, 32–33)',
    syaratKhusus: 'Bahasa Inggris aktif (IELTS min 5,5 / TOEFL-IBT min 51 / PTE 45,4) & bersedia tinggal di sekolah berasrama. Daftar 5–21 Des 2026.',
    skbInfo: 'SKB CAT BKN + Psikotes (menggugurkan) dan Wawancara.'
  },
  {
    id: 'kementan-ptp',
    instansi: 'Kementerian Pertanian',
    jabatan: 'Pengembang Teknologi Pembelajaran Ahli Pertama',
    labelPendidikan: 'S-1/Sarjana',
    kuota: 6,
    rincianKuota: 'UMUM · 4 unit BPPSDMP (BBPP Batu 3, BBPMKP 1, BPP Jambi 1, Pusat Pelatihan Pertanian 1)',
    gajiMin: 2785700,
    gajiMax: 6701650,
    ipkMin: 2.75,
    ptiStatus: 'S1_PTI',
    recommendedPkgId: 'skb_ptp_guru',
    jurusan: 'S-1 Teknologi Pendidikan, S-1 Pendidikan Teknologi Informasi, S-1 Ilmu Informatika, S-1 Ilmu Komunikasi',
    penempatan: 'BPPSDMP Kementerian Pertanian (Batu, Ciawi/BBPMKP, Jambi, Pusat)',
    suratResmi: 'Live SSCASN BKN (5 Des 2026) & Pengumuman Kementan B-3728/KP.110/A2/11/2026',
    syaratKhusus: 'Usia 18–35 tahun, prodi terakreditasi saat kelulusan.',
    skbInfo: 'SKB CAT BKN.'
  },
  {
    id: 'kemendikdasmen-pksi',
    instansi: 'Kementerian Pendidikan Dasar dan Menengah',
    jabatan: 'Penata Kelola Sistem dan Teknologi Informasi',
    labelPendidikan: 'Diploma IV / S-1/Sarjana',
    kuota: 4,
    rincianKuota: 'UMUM · 4 kebutuhan (Terverifikasi Live SSCASN 5 Des 2026)',
    gajiMin: 6329510,
    gajiMax: 7700650,
    ipkMin: 3.00,
    ptiStatus: 'S1_PTI',
    recommendedPkgId: 'skb_prakom',
    jurusan: 'D-IV Teknik Komputer, S-1 Teknik Komputer, S-1 Pendidikan Teknologi Informasi, S-1 Pendidikan Teknik Informatika dan Komputer, S-1 Informatika',
    penempatan: 'Setjen | Biro Umum dan Pengadaan Barang dan Jasa | Bagian Rumah Tangga, Persuratan, dan Kearsipan',
    suratResmi: 'Live SSCASN BKN (5 Des 2026) & Pengumuman Kemendikdasmen No. 26289/B/MDM.A/KP.01.01/2026',
    syaratKhusus: 'Transkrip asli + sertifikat/screenshot akreditasi PT & prodi saat kelulusan digabung 1 file scan berwarna.',
    skbInfo: 'SKB CAT BKN (bobot 60%).'
  }
];

const FORMASI_DATA = {
  SNAPSHOT_LABEL: '5 Des 2026',
  DEADLINE_ISO: '2026-12-21T23:59:59+07:00',
  AGENCY_LOGOS,
  JURUSAN_INDEX_2026,
  SEED_INSTANSI,
  SEED_FORMASI
};

if (typeof window !== 'undefined') {
  window.FORMASI_DATA = FORMASI_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FORMASI_DATA,
    AGENCY_LOGOS,
    JURUSAN_INDEX_2026,
    SEED_INSTANSI,
    SEED_FORMASI
  };
}
