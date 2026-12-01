# CAT CASN / CPNS 2027 — Platform Simulasi Ujian & Analisis Soal

Aplikasi web simulasi **Computer Assisted Test (CAT)** CASN/CPNS 2027 sesuai standar BKN (**KepmenPANRB 674/2026 & 321/2024**) dengan **1.574 bank soal** dalam **28 paket ujian** (12 paket Gratis, 12 paket Terkunci Umum, & 4 paket Eksklusif Kisi-Kisi Resmi KepmenPANRB 674/2026, durasi realistis ≤ 120 menit/paket), mencakup SKD Full, FR Kedinasan, Bank Drill Fokus, Tryout Fokus PDF, Kisi-Kisi SKD 2026 & Update TIU Terbaru (97 diagram figural SVG termasuk Penalaran Matriks), serta SKB Teknis & Pendidik, dilengkapi webcam AI proctoring lokal, pembobotan TKP 1–5, mode gelap/terang, dan pembahasan interaktif.

- **Cloudflare Workers Service:** `simulasirkham-cat-cpns` ([Cloudflare Dashboard](https://dash.cloudflare.com/8fc635d9de417cf88d1a2b1274f88d77/workers/services/view/simulasirkham-cat-cpns/production))
- **URL Live (Vercel):** https://simulasi-cat-cpns-live.vercel.app
- **GitHub Repository:** https://github.com/MuhamadIrkhamMaulanaaa/simulasi-cat-cpns

## Pengujian Lokal

```powershell
node tests/verify_m1_final.js
node tests/run_all_tests.js
node tests/adversarial_boundary_stress.js
```

*(Lihat juga `TEST_READY.md` dan `ARSITEKTUR_DAN_DESIGN_SYSTEM.md` untuk detail arsitektur serta cakupan 192 E2E + 23 adversarial test.)*
