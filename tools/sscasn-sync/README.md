# SSCASN 2026 Sync Engine — Companion Tool untuk Web Utama CAT CPNS

Backend pendamping (Python FastAPI + SQLite) untuk mengambil data formasi live dari `https://api-sscasn.bkn.go.id/{tahun}/portal/spf` dan mengekspornya ke JSON/CSV agar dapat langsung diimpor ke menu **Formasi 2026 (`/formasi`)** pada web utama CAT CPNS.

> **Catatan:** Antarmuka web Pantau Formasi CPNS 2026 kini sudah terintegrasi secara *native* di web utama (`data/formasi.js`, `js/formasi.js`, `css/formasi.css`).

## Arsitektur Singkat
- **API & Database (`backend/app/`)**: FastAPI + SQLite (`data/sscasn2026.db`) dengan proteksi SSRF allow-list (`api-sscasn.bkn.go.id`), query berparameter, log audit sinkronisasi, dan ekspor JSON/CSV.
- **Sync Engine (`backend/app/sync_sscasn.py`)**: Mengambil data dari `https://api-sscasn.bkn.go.id/{tahun}/portal/spf` dengan header `Origin: https://sscasn.bkn.go.id`, auto-discovery tahun (2026→2025→2024), retry backoff, serta penandaan otomatis formasi `S1_PTI`, `S2_PTI`, `SERUMPUN`, dan `ALL_ONLY`.

## Cara Menjalankan Lokal
Jalankan dari folder `tools/sscasn-sync/`:
```powershell
cd tools/sscasn-sync
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

## Sinkronisasi & Impor ke Web Utama
1. Trigger sinkronisasi via Swagger UI (`http://localhost:8000/docs`) atau `POST /api/sync`.
2. Unduh `http://localhost:8000/api/export.json`.
3. Buka halaman **Formasi 2026** di web utama CAT CPNS → klik **Sync / Impor SSCASN** → unggah file `export.json` tersebut (format `{"items": [...]}` didukung otomatis).

## Menjalankan Unit Test
Dari folder `tools/sscasn-sync/`:
```powershell
python -m unittest discover -s backend/tests -v
```
