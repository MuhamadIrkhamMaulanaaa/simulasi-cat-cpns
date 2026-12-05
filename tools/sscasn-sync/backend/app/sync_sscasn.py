"""SSCASN BKN API sync engine with automatic year discovery & PTI tagging."""
from __future__ import annotations

import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

ALLOWED_HOSTS = {"api-sscasn.bkn.go.id", "sscasn.bkn.go.id"}
DEFAULT_HEADERS = {
    "Origin": "https://sscasn.bkn.go.id",
    "Referer": "https://sscasn.bkn.go.id/",
    "Accept": "application/json, text/plain, */*",
    "User-Agent": "Mozilla/5.0 (compatible; PantauSSCASN-PTI/1.0)",
}


def validate_sscasn_url(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError(f"Host tidak diizinkan (SSRF protection): {parsed.hostname}")
    return url


def classify_pti_status(jurusan_text: str, jenjang_text: str = "") -> str:
    text = f"{jurusan_text} {jenjang_text}".lower()
    if "pendidikan teknologi informasi" in text:
        return "S2_PTI" if "s-2" in text or "magister" in text else "S1_PTI"
    if "pendidikan informatika" in text or "teknologi pendidikan" in text:
        return "SERUMPUN"
    return "ALL_ONLY"


def normalize_api_item(item: dict[str, Any], default_jurusan: str = "") -> dict[str, Any]:
    instansi = str(item.get("ins_nm") or item.get("instansi") or "Instansi SSCASN").strip()
    jabatan = str(item.get("jabatan_nm") or item.get("jabatan") or "Jabatan CPNS").strip()
    lokasi = str(item.get("lokasi_nm") or item.get("penempatan") or "Sesuai SSCASN").strip()
    jurusan = str(item.get("pendidikan_nm") or item.get("jurusan") or default_jurusan or "Sesuai SSCASN").strip()
    jenjang = str(item.get("jenjang_nm") or item.get("label_pendidikan") or "S-1/Sarjana").strip()

    raw_id = str(item.get("formasi_id") or item.get("id") or "")
    if not raw_id:
        digest = hashlib.sha256(f"{instansi}|{jabatan}|{lokasi}".encode("utf-8")).hexdigest()[:12]
        raw_id = f"sscasn-{digest}"

    gaji_min = int(re.sub(r"[^\d]", "", str(item.get("gaji_min", 0))) or 0)
    gaji_max = int(re.sub(r"[^\d]", "", str(item.get("gaji_max", 0))) or 0)
    kuota = int(item.get("jumlah_formasi") or item.get("kuota") or 1)

    pti_status = classify_pti_status(jurusan, jenjang)
    jenjang_key = "S-2" if "s-2" in jenjang.lower() else ("D-IV" if "diploma iv" in jenjang.lower() else "S-1")

    return {
        "id": raw_id,
        "instansi": instansi,
        "jabatan": jabatan,
        "label_pendidikan": jenjang,
        "jenjang_key": jenjang_key,
        "kuota": kuota,
        "rincian_kuota": str(item.get("jp_nama") or item.get("jenis_formasi") or "Data Live SSCASN"),
        "gaji_min": gaji_min,
        "gaji_max": gaji_max,
        "pti_status": pti_status,
        "jurusan": jurusan,
        "ipk_min": float(item.get("ipk_min") or 2.75),
        "usia_min": int(item.get("usia_min") or 18),
        "usia_max": int(item.get("usia_max") or 35),
        "butuh_serdik": 0,
        "penempatan": lokasi,
        "surat_resmi": "Live API SSCASN BKN (api-sscasn.bkn.go.id)",
        "syarat_khusus": str(item.get("syarat_khusus") or "Lihat detail pengumuman instansi di sscasn.bkn.go.id."),
        "skb_info": "Sesuai ketentuan SKB instansi.",
    }


def fetch_json_with_retry(url: str, timeout: float = 12.0, retries: int = 2) -> dict[str, Any]:
    validate_sscasn_url(url)
    last_err: Exception | None = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, headers=DEFAULT_HEADERS, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(0.8 * (2**attempt))
    raise RuntimeError(f"Gagal mengakses {url}: {last_err}")


def sync_from_sscasn(
    kode_ref_pend: str = "",
    instansi_id: str = "",
    years: tuple[int, ...] = (2026, 2025, 2024),
    max_pages: int = 5,
    page_size: int = 50,
) -> tuple[str, list[dict[str, Any]]]:
    """Query api-sscasn.bkn.go.id across candidate years and return normalized records."""
    errors: list[str] = []
    for year in years:
        base_url = f"https://api-sscasn.bkn.go.id/{year}/portal/spf"
        collected: list[dict[str, Any]] = []
        try:
            for page in range(max_pages):
                params: dict[str, Any] = {"offset": page * page_size}
                if kode_ref_pend:
                    params["kode_ref_pend"] = kode_ref_pend
                if instansi_id:
                    params["instansi_id"] = instansi_id
                url = f"{base_url}?{urllib.parse.urlencode(params)}"
                payload = fetch_json_with_retry(url)
                data_block = payload.get("data", {})
                items = data_block.get("data", []) if isinstance(data_block, dict) else data_block
                if not items:
                    break
                for raw in items:
                    collected.append(normalize_api_item(raw))
                if len(items) < page_size:
                    break
                time.sleep(0.35)
            if collected:
                return base_url, collected
        except Exception as exc:
            errors.append(f"{year}: {exc}")
    raise RuntimeError("Semua endpoint SSCASN gagal dihubungi: " + " | ".join(errors))
