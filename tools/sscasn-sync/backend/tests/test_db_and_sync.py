"""Automated unit & integration tests for DB layer and SSCASN sync normalizer."""
import tempfile
import unittest
from pathlib import Path

from backend.app.db import get_connection, init_db, query_formasi, upsert_formasi
from backend.app.sync_sscasn import classify_pti_status, normalize_api_item, validate_sscasn_url


class TestSSCASNMonitor(unittest.TestCase):
    def setUp(self) -> None:
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / "test.db"
        init_db(self.db_path, seed_if_empty=True)

    def tearDown(self) -> None:
        self.tmpdir.cleanup()

    def test_seed_and_pti_filter(self) -> None:
        with get_connection(self.db_path) as conn:
            pti_rows = query_formasi(conn, mode="pti")
            self.assertGreaterEqual(len(pti_rows), 6)
            self.assertTrue(all(r["pti_status"] in ("S1_PTI", "S2_PTI", "SERUMPUN") for r in pti_rows))

    def test_search_and_min_gaji_filter(self) -> None:
        with get_connection(self.db_path) as conn:
            rows = query_formasi(conn, mode="pti", q="Pranata Komputer", min_gaji=9000000)
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0]["instansi"], "Badan Pusat Statistik")

    def test_classify_pti_status(self) -> None:
        self.assertEqual(classify_pti_status("S-1 PENDIDIKAN TEKNOLOGI INFORMASI"), "S1_PTI")
        self.assertEqual(classify_pti_status("S-2 PENDIDIKAN TEKNOLOGI INFORMASI"), "S2_PTI")
        self.assertEqual(classify_pti_status("S-1 TEKNOLOGI PENDIDIKAN"), "SERUMPUN")
        self.assertEqual(classify_pti_status("S-1 HUKUM"), "ALL_ONLY")

    def test_normalize_and_upsert(self) -> None:
        raw = {
            "formasi_id": "test-999",
            "ins_nm": "Kementerian Uji",
            "jabatan_nm": "Pranata Komputer Ahli Pertama",
            "pendidikan_nm": "S-1 PENDIDIKAN TEKNOLOGI INFORMASI / S-1 INFORMATIKA",
            "jenjang_nm": "S-1/Sarjana",
            "jumlah_formasi": 5,
            "gaji_min": "6500000",
            "gaji_max": "8900000",
            "lokasi_nm": "Jakarta Pusat",
        }
        norm = normalize_api_item(raw)
        self.assertEqual(norm["pti_status"], "S1_PTI")
        self.assertEqual(norm["gaji_max"], 8900000)
        with get_connection(self.db_path) as conn:
            count = upsert_formasi(conn, [norm])
            self.assertEqual(count, 1)
            found = query_formasi(conn, q="Kementerian Uji")
            self.assertEqual(len(found), 1)

    def test_ssrf_allowlist(self) -> None:
        self.assertEqual(
            validate_sscasn_url("https://api-sscasn.bkn.go.id/2026/portal/spf"),
            "https://api-sscasn.bkn.go.id/2026/portal/spf",
        )
        with self.assertRaises(ValueError):
            validate_sscasn_url("http://127.0.0.1:8000/admin")
        with self.assertRaises(ValueError):
            validate_sscasn_url("https://evil.example.com/api")


if __name__ == "__main__":
    unittest.main()
