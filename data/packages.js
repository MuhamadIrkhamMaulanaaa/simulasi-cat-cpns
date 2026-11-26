// data/packages.js - 24 Paket Simulasi CAT CPNS 2027 (Dipecah Realistis <= 120 Menit / Paket)
const BASELINE_FR_PKGS = ['BOCORAN', 'HOTS', 'SKD_P1', 'SKD_P2', 'SKD_P3'];
const BASELINE_SKD_PKGS = ['HOTS', 'SKD_P1', 'SKD_P2', 'SKD_P3'];
const BASELINE_TIU_PKGS = ['HOTS', 'BOCORAN', 'SKD_P1', 'SKD_P2', 'SKD_P3'];

const PDF_TWK_PART1_TOPICS = new Set([
  'Nasionalisme',
  'Pilar Negara',
  'Tema 1: Implementasi Pancasila',
  'Tema 2: Implementasi UUD 1945',
  'Tema 3: Nasionalisme',
  'Tema 4: Pilar NKRI'
]);

const PDF_TIU_VERBAL_TOPICS = new Set([
  'Verbal - analogi',
  'Verbal - silogisme',
  'Verbal - analitis',
  'Tema 3: Analogi Kata dan Kalimat',
  'Tema 4: Pola Kalimat',
  'Tema 5: Silogisme',
  'Tema 10: Penalaran Analitis'
]);

const PDF_TIU_FIGURAL_TOPICS = new Set([
  'Figural - analogi',
  'Figural - ketidaksamaan',
  'Figural - serial',
  'Figural - serial (matriks)',
  'Tema 8: Figural 9 Kotak',
  'Tema 9: Figural'
]);

const PACKAGES = [
  {
    id: 'fr_bocoran', featured: true, isFullSKD: false, tag: 'BOCORAN FR KEDINASAN 2026 & CPNS 2027',
    title: 'Drill Bocoran Kotak Angka, Operator Simbol & Figural SVG',
    desc: '28 Soal Spesial FR Kedinasan 2026 & CPNS 2027: Kotak Angka 3×3 ("Berapa Angka Dalam Kotak?"), Segitiga Berpola, Operator Simbol Khusus, & Seluruh Soal Figural Visual SVG.',
    minutes: 30, filter: q => BASELINE_FR_PKGS.includes(q.pkg) && (q.pkg === 'BOCORAN' || Boolean(q.svg))
  },
  {
    id: 'skd_hots', featured: true, isFullSKD: true, tag: 'SIMULASI PENUH SKD • PAKET UTAMA HOTS',
    title: 'Tryout SKD CPNS 2027 — Paket Utama HOTS (110 Soal)',
    desc: '110 Soal HOTS Penalaran Mendalam (30 TWK + 35 TIU + 45 TKP) • Waktu 100 Menit • Evaluasi Passing Grade Resmi BKN (65 / 80 / 166).',
    minutes: 100, filter: q => q.pkg === 'HOTS' && ['TWK', 'TIU', 'TKP'].includes(q.group)
  },
  {
    id: 'skd_p1', featured: true, isFullSKD: true, tag: 'SIMULASI PENUH SKD • PAKET 1',
    title: 'Tryout SKD CPNS 2027 — Paket 1 Standar Nasional (110 Soal)',
    desc: '110 Soal Simulasi Penuh Paket 1 (30 TWK + 35 TIU + 45 TKP) sesuai KepmenPANRB 321/2024 • Waktu 100 Menit • Evaluasi Passing Grade Resmi.',
    minutes: 100, filter: q => q.pkg === 'SKD_P1'
  },
  {
    id: 'skd_p2', featured: true, isFullSKD: true, tag: 'SIMULASI PENUH SKD • PAKET 2',
    title: 'Tryout SKD CPNS 2027 — Paket 2 Gaya Kedinasan (110 Soal)',
    desc: '110 Soal Simulasi Penuh Paket 2 Gaya Sekolah Kedinasan & Kuantitatif P–Q / X–Y (30 TWK + 35 TIU + 45 TKP) • Waktu 100 Menit.',
    minutes: 100, filter: q => q.pkg === 'SKD_P2'
  },
  {
    id: 'skd_p3', featured: true, isFullSKD: true, tag: 'SIMULASI PENUH SKD • PAKET 3',
    title: 'Tryout SKD CPNS 2027 — Paket 3 Prediksi Siber-Birokrasi (110 Soal)',
    desc: '110 Soal Simulasi Penuh Paket 3 Prediksi HOTS CPNS 2027 & Transformasi Digital (30 TWK + 35 TIU + 45 TKP) • Waktu 100 Menit.',
    minutes: 100, filter: q => q.pkg === 'SKD_P3'
  },
  {
    id: 'twk_drill', featured: false, isFullSKD: false, tag: 'BANK SUBTES SKD • 4 PAKET GABUNGAN',
    title: 'Bank Drill Fokus TWK & Bahasa Indonesia (120 Soal)',
    desc: '120 Soal Gabungan 4 Paket SKD: Nasionalisme, Integritas, Bela Negara, Pilar Negara & Bahasa Indonesia EYD V • Target 90 Menit.',
    minutes: 90, filter: q => q.group === 'TWK' && BASELINE_SKD_PKGS.includes(q.pkg)
  },
  {
    id: 'tiu_drill', featured: false, isFullSKD: false, tag: 'BANK SUBTES SKD • 4 PAKET + BOCORAN',
    title: 'Bank Drill Fokus TIU, Kotak Angka & Figural SVG (150 Soal)',
    desc: '150 Soal Gabungan 4 Paket SKD + Bocoran FR: Kotak Angka 3×3, Operator Simbol, Analogi, Silogisme, Analitis, Hitung Cepat & Figural SVG • 110 Menit.',
    minutes: 110, filter: q => q.group === 'TIU' && BASELINE_TIU_PKGS.includes(q.pkg)
  },
  {
    id: 'tkp_drill', featured: false, isFullSKD: false, tag: 'BANK SUBTES SKD • 4 PAKET GABUNGAN',
    title: 'Bank Drill Fokus TKP BerAKHLAK Skor 5 (180 Soal)',
    desc: '180 Soal Gabungan 4 Paket SKD: Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme & Anti-Radikalisme • 120 Menit.',
    minutes: 120, filter: q => q.group === 'TKP' && BASELINE_SKD_PKGS.includes(q.pkg)
  },
  {
    id: 'fokus_twk_pdf', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TWK BAGIAN 1',
    title: 'Tryout Fokus TWK PDF Bag. 1 — Pilar Negara & Nasionalisme (112 Soal)',
    desc: '112 Soal Fokus TWK hasil ekstraksi PDF SoalCPNS & Al Faiz: Implementasi Pancasila, UUD 1945, Nasionalisme & Pilar NKRI • 90 Menit.',
    minutes: 90, filter: q => q.pkg === 'PDF_TWK' && PDF_TWK_PART1_TOPICS.has(q.subtopic)
  },
  {
    id: 'fokus_twk_pdf_2', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TWK BAGIAN 2',
    title: 'Tryout Fokus TWK PDF Bag. 2 — Integritas, Bela Negara & Bahasa (103 Soal)',
    desc: '103 Soal Fokus TWK hasil ekstraksi PDF SoalCPNS & Al Faiz: Integritas, Bela Negara, Gagasan Utama, Kalimat Efektif & Bahasa Indonesia • 85 Menit.',
    minutes: 85, filter: q => q.pkg === 'PDF_TWK' && !PDF_TWK_PART1_TOPICS.has(q.subtopic)
  },
  {
    id: 'fokus_tiu_pdf', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TIU VERBAL',
    title: 'Tryout Fokus TIU PDF — Verbal, Silogisme & Analitis (125 Soal)',
    desc: '125 Soal Fokus TIU Verbal hasil ekstraksi PDF SoalCPNS & Al Faiz: Analogi Kata/Kalimat, Pola Kalimat, Silogisme & Penalaran Analitis • 100 Menit.',
    minutes: 100, filter: q => q.pkg === 'PDF_TIU' && PDF_TIU_VERBAL_TOPICS.has(q.subtopic)
  },
  {
    id: 'fokus_tiu_pdf_numerik', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TIU NUMERIK',
    title: 'Tryout Fokus TIU PDF — Numerik, Berhitung & Tabel (136 Soal)',
    desc: '136 Soal Fokus TIU Numerik hasil ekstraksi PDF SoalCPNS & Al Faiz: Pecahan/Desimal, Hubungan X–Y, Pola Bilangan, Perbandingan, Kecukupan Data & Tabel • 110 Menit.',
    minutes: 110, filter: q => q.pkg === 'PDF_TIU' && !PDF_TIU_VERBAL_TOPICS.has(q.subtopic) && !PDF_TIU_FIGURAL_TOPICS.has(q.subtopic)
  },
  {
    id: 'fokus_tiu_pdf_figural', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TIU FIGURAL SVG',
    title: 'Tryout Fokus TIU PDF — Figural SVG & 9 Kotak (48 Soal)',
    desc: '48 Soal Fokus TIU Figural Visual SVG hasil ekstraksi PDF SoalCPNS & Al Faiz: Analogi, Ketidaksamaan, Serial & Matriks 9 Kotak • 45 Menit.',
    minutes: 45, filter: q => q.pkg === 'PDF_TIU' && PDF_TIU_FIGURAL_TOPICS.has(q.subtopic)
  },
  {
    id: 'fokus_tkp_pdf', featured: true, isFullSKD: false, tag: 'TRYOUT FOKUS PDF • TKP 6 TEMA',
    title: 'Tryout Fokus TKP Bertema HOTS PDF (95 Soal)',
    desc: '95 Soal Fokus TKP berbobot 1–5 hasil ekstraksi PDF SoalCPNS & Al Faiz: Pelayanan Publik, Profesionalisme, Jejaring Kerja, TIK, Sosial Budaya & Anti-Radikalisme • 80 Menit.',
    minutes: 80, filter: q => q.pkg === 'PDF_TKP'
  },
  {
    id: 'kisi_twk_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI 2026 • 8 MATERI × 5 SOAL',
    title: 'Bank Soal Kisi-Kisi TWK CPNS 2026 (40 Soal)',
    desc: '40 Soal sesuai Kisi-Kisi KepmenPANRB 2026: 8 materi TWK (Nasionalisme, Integritas, Bela Negara, 4 Pilar Negara & Bahasa Negara) masing-masing 5 soal × 5 opsi A–E • 35 Menit.',
    minutes: 35, filter: q => q.pkg === 'KISI_TWK_2026'
  },
  {
    id: 'kisi_tiu_verbal_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI TIU • 13 MATERI VERBAL × 5',
    title: 'Bank Soal Kisi-Kisi TIU Verbal Terbaru (65 Soal)',
    desc: '65 Soal Update TIU Verbal: 13 materi (Analogi 2 Kata/Kalimat, Silogisme 2–3 Premis & Narasi, Argumen & 6 Tipe Analitis) masing-masing 5 soal • 55 Menit.',
    minutes: 55, filter: q => q.pkg === 'KISI_TIU_2026' && q.subtopic.startsWith('Verbal ')
  },
  {
    id: 'kisi_tiu_numerik_1_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI TIU • 12 MATERI DERET & HITUNG × 5',
    title: 'Bank Soal Kisi-Kisi TIU Numerik Bag. 1 — Deret & Berhitung (60 Soal)',
    desc: '60 Soal Update TIU Numerik Bag. 1: 12 materi (Deret 1–3 Towew, Hijab, Template, Campuran, Fibonacci, Matriks, Tabel, Pecahan, Perkalian/Pembagian Setara) masing-masing 5 soal • 50 Menit.',
    minutes: 50, filter: q => q.pkg === 'KISI_TIU_2026' && (q.subtopic.startsWith('Numerik Deret Angka') || q.subtopic.startsWith('Numerik Berhitung'))
  },
  {
    id: 'kisi_tiu_numerik_2_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI TIU • 14 MATERI CERITA & DATA × 5',
    title: 'Bank Soal Kisi-Kisi TIU Numerik Bag. 2 — Cerita & Kuantitatif (70 Soal)',
    desc: '70 Soal Update TIU Numerik Bag. 2: 14 materi (Tabel Pernyataan/Optimal, Rata-rata, Perbandingan, Proyek, JKW, VDW, Aritmatika Sosial, Kecukupan Data & Hubungan P–Q) masing-masing 5 soal • 60 Menit.',
    minutes: 60, filter: q => q.pkg === 'KISI_TIU_2026' && (q.subtopic.startsWith('Numerik Soal Cerita') || q.subtopic.startsWith('Numerik Perbandingan Kuantitatif'))
  },
  {
    id: 'kisi_tiu_figural_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI TIU • 4 MATERI FIGURAL SVG × 5',
    title: 'Bank Soal Kisi-Kisi TIU Figural SVG Terbaru (20 Soal)',
    desc: '20 Soal Update TIU Figural SVG: 4 materi (Analogi, Ketidaksamaan, Serial & Matriks 9 Kotak) masing-masing 5 soal visual • 20 Menit.',
    minutes: 20, filter: q => q.pkg === 'KISI_TIU_2026' && q.subtopic.startsWith('Figural')
  },
  {
    id: 'kisi_tkp_2026', featured: true, isFullSKD: false, tag: 'BANK KISI-KISI 2026 • 6 MATERI × 5 SOAL',
    title: 'Bank Soal Kisi-Kisi TKP CPNS 2026 (30 Soal)',
    desc: '30 Soal berbobot 1–5 sesuai Kisi-Kisi KepmenPANRB 2026: 6 materi TKP (Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme & Anti Radikalisme) masing-masing 5 soal • 30 Menit.',
    minutes: 30, filter: q => q.pkg === 'KISI_TKP_2026'
  },
  {
    id: 'skb_p4', featured: true, isFullSKD: false, tag: 'SIMULASI PENUH SKB • PAKET 4 (100 SOAL)',
    title: 'Tryout SKB Teknis — Paket Penuh CAT BKN (100 Soal)',
    desc: '100 Soal Standar BKN (50 Soal Rumpun Pranata Komputer + 50 Soal Rumpun PTP & Guru Informatika) • Waktu Resmi 90 Menit.',
    minutes: 90, filter: q => q.pkg === 'SKB_P4'
  },
  {
    id: 'skb_hots', featured: false, isFullSKD: false, tag: 'SKB INTI HOTS • 60 SOAL',
    title: 'Paket Inti HOTS SKB (60 Soal)',
    desc: '60 Soal HOTS Mendalam gabungan Pranata Komputer, Penata Kelola TI, PTP, dan Guru Informatika • Waktu 55 Menit.',
    minutes: 55, filter: q => q.pkg === 'HOTS' && q.group === 'SKB'
  },
  {
    id: 'skb_prakom', featured: false, isFullSKD: false, tag: 'FORMASI TEKNIS TI • GABUNGAN',
    title: 'Bank SKB Pranata Komputer & Penata Kelola TI (75 Soal)',
    desc: '75 Soal SPBE, UU PDP, COBIT 2019, TOGAF, ITIL v4, RPO/RTO, Subnetting CIDR, RAID, SQL, UML, Scrum & Keamanan Siber • 70 Menit.',
    minutes: 70, filter: q => q.category === 'SKB_PRAKOM'
  },
  {
    id: 'skb_ptp_guru', featured: false, isFullSKD: false, tag: 'FORMASI PTP & PENDIDIK • GABUNGAN',
    title: 'Bank SKB PTP & Guru Ahli Pertama Informatika (85 Soal)',
    desc: '85 Soal ADDIE/ASSURE, Kawasan Tekpend, Mayer Multimedia, SCORM/xAPI, Kirkpatrick, Kurikulum Merdeka, TaRL & Python • 75 Menit.',
    minutes: 75, filter: q => ['SKB_PTP', 'SKB_GURU'].includes(q.category)
  }
];

if (typeof window !== 'undefined') {
  window.PACKAGES = PACKAGES;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PACKAGES };
}
