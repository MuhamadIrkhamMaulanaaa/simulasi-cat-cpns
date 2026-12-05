"""SQLite persistence layer with parameterized queries and sync audit logs."""
from __future__ import annotations

from contextlib import contextmanager
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Iterator

from .seed_data import SEED_FORMASI

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS formasi (
    id TEXT PRIMARY KEY,
    instansi TEXT NOT NULL,
    jabatan TEXT NOT NULL,
    label_pendidikan TEXT NOT NULL,
    jenjang_key TEXT NOT NULL,
    kuota INTEGER NOT NULL DEFAULT 1,
    rincian_kuota TEXT NOT NULL DEFAULT '',
    gaji_min INTEGER NOT NULL DEFAULT 0,
    gaji_max INTEGER NOT NULL DEFAULT 0,
    pti_status TEXT NOT NULL DEFAULT 'ALL_ONLY',
    jurusan TEXT NOT NULL DEFAULT '',
    ipk_min REAL NOT NULL DEFAULT 2.75,
    usia_min INTEGER NOT NULL DEFAULT 18,
    usia_max INTEGER NOT NULL DEFAULT 35,
    butuh_serdik INTEGER NOT NULL DEFAULT 0,
    penempatan TEXT NOT NULL DEFAULT '',
    surat_resmi TEXT NOT NULL DEFAULT '',
    syarat_khusus TEXT NOT NULL DEFAULT '',
    skb_info TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_formasi_pti ON formasi(pti_status);
CREATE INDEX IF NOT EXISTS idx_formasi_instansi ON formasi(instansi);
CREATE INDEX IF NOT EXISTS idx_formasi_gaji ON formasi(gaji_max DESC);

CREATE TABLE IF NOT EXISTS sync_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_url TEXT NOT NULL,
    status TEXT NOT NULL,
    records_synced INTEGER NOT NULL DEFAULT 0,
    message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);
"""


@contextmanager
def get_connection(db_path: str | Path) -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    try:
        yield conn
    finally:
        conn.close()


def init_db(db_path: str | Path, seed_if_empty: bool = True) -> None:
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    with get_connection(db_path) as conn:
        conn.executescript(SCHEMA_SQL)
        count = conn.execute("SELECT COUNT(*) FROM formasi").fetchone()[0]
        if seed_if_empty and count == 0:
            upsert_formasi(conn, SEED_FORMASI)


def upsert_formasi(conn: sqlite3.Connection, rows: Iterable[dict[str, Any]]) -> int:
    now = datetime.now(timezone.utc).isoformat()
    inserted = 0
    sql = """
    INSERT INTO formasi (
        id, instansi, jabatan, label_pendidikan, jenjang_key, kuota, rincian_kuota,
        gaji_min, gaji_max, pti_status, jurusan, ipk_min, usia_min, usia_max,
        butuh_serdik, penempatan, surat_resmi, syarat_khusus, skb_info, updated_at
    ) VALUES (
        :id, :instansi, :jabatan, :label_pendidikan, :jenjang_key, :kuota, :rincian_kuota,
        :gaji_min, :gaji_max, :pti_status, :jurusan, :ipk_min, :usia_min, :usia_max,
        :butuh_serdik, :penempatan, :surat_resmi, :syarat_khusus, :skb_info, :updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
        instansi=excluded.instansi,
        jabatan=excluded.jabatan,
        label_pendidikan=excluded.label_pendidikan,
        jenjang_key=excluded.jenjang_key,
        kuota=excluded.kuota,
        rincian_kuota=excluded.rincian_kuota,
        gaji_min=excluded.gaji_min,
        gaji_max=excluded.gaji_max,
        pti_status=excluded.pti_status,
        jurusan=excluded.jurusan,
        ipk_min=excluded.ipk_min,
        usia_min=excluded.usia_min,
        usia_max=excluded.usia_max,
        butuh_serdik=excluded.butuh_serdik,
        penempatan=excluded.penempatan,
        surat_resmi=excluded.surat_resmi,
        syarat_khusus=excluded.syarat_khusus,
        skb_info=excluded.skb_info,
        updated_at=excluded.updated_at
    """
    for r in rows:
        payload = {
            "id": str(r["id"]),
            "instansi": str(r.get("instansi", "")),
            "jabatan": str(r.get("jabatan", "")),
            "label_pendidikan": str(r.get("label_pendidikan", "S-1/Sarjana")),
            "jenjang_key": str(r.get("jenjang_key", "S-1")),
            "kuota": int(r.get("kuota", 1)),
            "rincian_kuota": str(r.get("rincian_kuota", "")),
            "gaji_min": int(r.get("gaji_min", 0)),
            "gaji_max": int(r.get("gaji_max", 0)),
            "pti_status": str(r.get("pti_status", "ALL_ONLY")),
            "jurusan": str(r.get("jurusan", "")),
            "ipk_min": float(r.get("ipk_min", 2.75)),
            "usia_min": int(r.get("usia_min", 18)),
            "usia_max": int(r.get("usia_max", 35)),
            "butuh_serdik": int(bool(r.get("butuh_serdik", 0))),
            "penempatan": str(r.get("penempatan", "")),
            "surat_resmi": str(r.get("surat_resmi", "")),
            "syarat_khusus": str(r.get("syarat_khusus", "")),
            "skb_info": str(r.get("skb_info", "")),
            "updated_at": now,
        }
        conn.execute(sql, payload)
        inserted += 1
    conn.commit()
    return inserted


def log_sync(conn: sqlite3.Connection, source_url: str, status: str, records_synced: int, message: str) -> None:
    conn.execute(
        "INSERT INTO sync_logs (source_url, status, records_synced, message, created_at) VALUES (?, ?, ?, ?, ?)",
        (source_url, status, records_synced, message, datetime.now(timezone.utc).isoformat()),
    )
    conn.commit()


def query_formasi(
    conn: sqlite3.Connection,
    mode: str = "all",
    q: str = "",
    instansi: str = "",
    min_gaji: int = 0,
    limit: int = 200,
    offset: int = 0,
) -> list[dict[str, Any]]:
    clauses: list[str] = []
    params: list[Any] = []

    if mode == "pti":
        clauses.append("pti_status IN ('S1_PTI', 'S2_PTI', 'SERUMPUN')")
    if instansi and instansi != "all":
        clauses.append("instansi = ?")
        params.append(instansi)
    if min_gaji > 0:
        clauses.append("gaji_max >= ?")
        params.append(min_gaji)
    if q.strip():
        like = f"%{q.strip()}%"
        clauses.append("(instansi LIKE ? OR jabatan LIKE ? OR jurusan LIKE ? OR penempatan LIKE ?)")
        params.extend([like, like, like, like])

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    sql = f"""
        SELECT * FROM formasi
        {where_sql}
        ORDER BY
            CASE pti_status
                WHEN 'S1_PTI' THEN 0
                WHEN 'SERUMPUN' THEN 1
                WHEN 'S2_PTI' THEN 2
                ELSE 3
            END,
            gaji_max DESC
        LIMIT ? OFFSET ?
    """
    params.extend([limit, offset])
    rows = conn.execute(sql, params).fetchall()
    return [dict(r) for r in rows]
