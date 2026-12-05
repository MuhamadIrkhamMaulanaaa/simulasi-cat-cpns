"""FastAPI server for Pantau Formasi SSCASN 2026 (PTI Focus + All Majors)."""
from __future__ import annotations

import csv
import io
import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from .db import get_connection, init_db, log_sync, query_formasi, upsert_formasi
from .sync_sscasn import sync_from_sscasn

BASE_DIR = Path(__file__).resolve().parents[2]
REPO_ROOT = Path(__file__).resolve().parents[4]
DB_PATH = Path(os.getenv("DB_PATH", str(BASE_DIR / "data" / "sscasn2026.db")))
FRONTEND_FILE = REPO_ROOT / "index.html"

app = FastAPI(
    title="Pantau Formasi SSCASN 2026 — Fokus Pendidikan Teknologi Informasi",
    version="1.0.0",
)


@app.on_event("startup")
def on_startup() -> None:
    init_db(DB_PATH, seed_if_empty=True)


class SyncRequest(BaseModel):
    kode_ref_pend: str = Field(default="", max_length=32, description="Kode referensi pendidikan SSCASN (kosong = semua jurusan)")
    instansi_id: str = Field(default="", max_length=32, description="Kode instansi SSCASN opsional")
    max_pages: int = Field(default=5, ge=1, le=30)


@app.get("/api/health")
def health() -> dict[str, Any]:
    with get_connection(DB_PATH) as conn:
        total = conn.execute("SELECT COUNT(*) FROM formasi").fetchone()[0]
        pti = conn.execute("SELECT COUNT(*) FROM formasi WHERE pti_status IN ('S1_PTI', 'S2_PTI')").fetchone()[0]
    return {"status": "ok", "total_records": total, "pti_records": pti}


@app.get("/api/formasi")
def list_formasi(
    mode: str = Query(default="all", pattern="^(pti|all)$"),
    q: str = Query(default="", max_length=120),
    instansi: str = Query(default="all", max_length=160),
    min_gaji: int = Query(default=0, ge=0),
    limit: int = Query(default=200, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
) -> dict[str, Any]:
    with get_connection(DB_PATH) as conn:
        items = query_formasi(conn, mode=mode, q=q, instansi=instansi, min_gaji=min_gaji, limit=limit, offset=offset)
    return {"count": len(items), "mode": mode, "items": items}


@app.post("/api/sync")
def trigger_sync(req: SyncRequest) -> dict[str, Any]:
    try:
        source_url, records = sync_from_sscasn(
            kode_ref_pend=req.kode_ref_pend,
            instansi_id=req.instansi_id,
            max_pages=req.max_pages,
        )
        with get_connection(DB_PATH) as conn:
            saved = upsert_formasi(conn, records)
            log_sync(conn, source_url, "success", saved, f"Synced {saved} records")
        return {"status": "synced", "source_url": source_url, "records_synced": saved}
    except Exception as exc:
        with get_connection(DB_PATH) as conn:
            log_sync(conn, "https://api-sscasn.bkn.go.id", "error", 0, str(exc))
        raise HTTPException(status_code=502, detail=f"Sinkronisasi SSCASN gagal: {exc}")


@app.get("/api/export.json")
def export_json(mode: str = Query(default="all", pattern="^(pti|all)$")) -> JSONResponse:
    with get_connection(DB_PATH) as conn:
        items = query_formasi(conn, mode=mode, limit=5000, offset=0)
    return JSONResponse(content={"items": items})


@app.get("/api/export.csv")
def export_csv(mode: str = Query(default="all", pattern="^(pti|all)$")) -> StreamingResponse:
    with get_connection(DB_PATH) as conn:
        items = query_formasi(conn, mode=mode, limit=5000, offset=0)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["id", "instansi", "jabatan", "label_pendidikan", "pti_status", "kuota", "gaji_min", "gaji_max", "ipk_min", "penempatan", "surat_resmi"])
    for r in items:
        writer.writerow([r["id"], r["instansi"], r["jabatan"], r["label_pendidikan"], r["pti_status"], r["kuota"], r["gaji_min"], r["gaji_max"], r["ipk_min"], r["penempatan"], r["surat_resmi"]])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="sscasn-2026-{mode}.csv"'},
    )


@app.get("/")
def serve_status() -> dict[str, Any]:
    return {
        "service": "SSCASN 2026 Sync Engine (CAT CPNS Companion Tool)",
        "docs": "/docs",
        "endpoints": ["/api/health", "/api/formasi", "/api/sync", "/api/export.json", "/api/export.csv"],
        "web_ui": "Terintegrasi langsung di web utama CAT CPNS (/formasi)",
    }
