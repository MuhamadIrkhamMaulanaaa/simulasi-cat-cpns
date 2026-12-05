# CAT CASN / CPNS 2027 — Platform Simulasi Ujian & Pantau Formasi 2026

Aplikasi web simulasi **Computer Assisted Test (CAT)** CASN/CPNS 2027 sesuai standar BKN (**KepmenPANRB 674/2026 & 321/2024**) dengan **1.574 bank soal** dalam **28 paket ujian** (12 paket Gratis, 12 paket Terkunci Umum, & 4 paket Eksklusif Kisi-Kisi Resmi KepmenPANRB 674/2026), kini terintegrasi penuh dengan modul **Pantau Formasi CPNS 2026 (`/formasi`)** untuk 21 instansi pusat (pencarian kuota semua jurusan & mode Fokus S-1/S-2 PTI, peta instansi, grafik komparasi gaji, perbandingan target, ekspor CSV, dan impor/sync JSON SSCASN).

- **Cloudflare Workers Service:** `simulasirkham-cat-cpns` ([Cloudflare Dashboard](https://dash.cloudflare.com/8fc635d9de417cf88d1a2b1274f88d77/workers/services/view/simulasirkham-cat-cpns/production))
- **URL Live (Cloudflare Workers):** https://simulasirkham-cat-cpns.irkhammuhamad80.workers.dev/ (Rute Formasi: `/formasi`)
- **URL Live (Vercel):** https://simulasi-cat-cpns-live.vercel.app
- **GitHub Repository:** https://github.com/MuhamadIrkhamMaulanaaa/simulasi-cat-cpns

## Struktur Proyek

```text
├── assets/          # Ikon, font Geist, gambar, peta Nusantara SVG
├── css/             # Stylesheet modular (tokens, base, components, landing, exam, result, formasi)
├── data/            # Bank soal (questions.js), definisi paket (packages.js), & dataset formasi (formasi.js)
├── js/              # Modul aplikasi zero-build (config, storage, auth, proctor, result, exam, history, landing, ui-moments, formasi, app)
├── docs/            # Dokumentasi arsitektur, diagram alur CAT, & ringkasan E2E test
├── scripts/         # Google Apps Script sinkronisasi pendaftaran ke Spreadsheet
├── tools/
│   └── sscasn-sync/ # Engine sinkronisasi Python (FastAPI + SQLite) untuk API live SSCASN BKN
└── tests/           # Suite verifikasi aset, E2E Tier 1–4, & uji stres adversarial
```

*(Folder lokal `arsip-pribadi/` bersifat opsional & diabaikan oleh Git maupun Cloudflare Assets untuk dokumen pribadi/PDF belajar.)*

## Pengujian Lokal

```powershell
node tests/verify_m1_final.js
node tests/run_all_tests.js
node tests/adversarial_boundary_stress.js
Push-Location tools/sscasn-sync; python -m unittest discover -s backend/tests -v; Pop-Location
```

*(Lihat juga [docs/TEST_READY.md](docs/TEST_READY.md), [docs/ARSITEKTUR_DAN_DESIGN_SYSTEM.md](docs/ARSITEKTUR_DAN_DESIGN_SYSTEM.md), dan [tools/sscasn-sync/README.md](tools/sscasn-sync/README.md).)*
