/**
 * tests/tier1_features/test_formasi_monitor.js
 * Tier 1: Feature Coverage for Integrated Pantau Formasi CPNS 2026 Module
 */

const { createSuite, assert, assertEqual, assertIncludes } = require('../harness');
const { mountAppSandbox } = require('../expansion_helper');
const { FORMASI_DATA } = require('../../data/formasi');
const { createFormasiMonitor, fmClassifyPtiStatus } = require('../../js/formasi');

const suite = createSuite('Tier 1: Pantau Formasi CPNS 2026 (Dataset, Filter, Compare, Sync & SPA Router)');

let activeCtx = null;
suite.afterEach(() => {
  if (activeCtx && typeof activeCtx.cleanup === 'function') {
    activeCtx.cleanup();
  }
  activeCtx = null;
});

suite.test('Dataset schema: 21 agencies, 24 jurusan index, >= 23 verified formasi with S-1/D-IV/S-2 & PTI tags', () => {
  assertEqual(FORMASI_DATA.SEED_INSTANSI.length, 21, 'Must have 21 verified central agencies');
  assertEqual(Object.keys(FORMASI_DATA.AGENCY_LOGOS).length, 21, 'Must have 21 agency logo entries');
  assertEqual(FORMASI_DATA.JURUSAN_INDEX_2026.length, 24, 'Must have 24 verified jurusan index entries');
  assert(FORMASI_DATA.SEED_FORMASI.length >= 23, `Expected >= 23 formasi records, got ${FORMASI_DATA.SEED_FORMASI.length}`);

  const ids = new Set();
  for (const r of FORMASI_DATA.SEED_FORMASI) {
    assert(r.id && !ids.has(r.id), `Unique non-empty id required: ${r.id}`);
    ids.add(r.id);
    assert(r.kuota > 0, `Formasi ${r.id} must have positive kuota`);
    assert(r.gajiMax >= r.gajiMin && r.gajiMin > 0, `Formasi ${r.id} must have valid gaji range`);
    assert(r.ipkMin >= 2.0 && r.ipkMin <= 4.0, `Formasi ${r.id} must have valid ipkMin`);
    assert(['S1_PTI', 'S2_PTI', 'SERUMPUN', 'ALL_ONLY'].includes(r.ptiStatus), `Valid ptiStatus on ${r.id}`);
  }

  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('S-1')), 'Must include S-1 formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('Diploma IV') || r.labelPendidikan.includes('D-IV')), 'Must include D-IV formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('S-2')), 'Must include S-2 formasi');
  assert(FORMASI_DATA.SEED_FORMASI.filter((r) => r.ptiStatus === 'S1_PTI').length >= 5, 'Must include >= 5 S1_PTI formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.ptiStatus === 'S2_PTI'), 'Must include S2_PTI formasi');
});

suite.test('Live jurusan lookup supports exact majors, "pti" alias, and fallback on unknown queries', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  const kom = fm.lookupJurusan('Ilmu Komunikasi');
  assert(kom.matches.length >= 1, 'Ilmu Komunikasi must match index');
  assertEqual(kom.matches[0].nama, 'S-1 Ilmu Komunikasi');
  assertEqual(kom.matches[0].kebutuhan, 30121);

  const pti = fm.lookupJurusan('pti');
  assert(pti.matches.length >= 1, 'Alias "pti" must match Pendidikan Teknologi Informasi');
  assertIncludes(pti.matches[0].nama, 'Pendidikan Teknologi Informasi');
  assert(pti.tableHits.length >= 5, `Alias "pti" must match >= 5 table hits, got ${pti.tableHits.length}`);

  const unknown = fm.lookupJurusan('Astrofisika Kuantum 9999');
  assertEqual(unknown.matches.length, 0);
  assertEqual(unknown.tableHits.length, 0);
});

suite.test('Filtering & sorting: instansi, jenjang (S-2), PTI focus mode, and salary/kuota ordering', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  // Default sort: kuota_desc -> Polhut Kemenhut (21.000) first
  const allByKuota = fm.getFilteredRecords();
  assertEqual(allByKuota[0].id, 'kemenhut-polhut');

  // Sort by gaji_desc -> BPK Pemeriksa (19 jt) first
  fm.setSortBy('gaji_desc');
  const allByGaji = fm.getFilteredRecords();
  assertEqual(allByGaji[0].id, 'bpk-pemeriksa');

  // Filter S-2 -> includes Dosen PTI
  fm.setJenjangFilter('S-2');
  const s2List = fm.getFilteredRecords();
  assert(s2List.length >= 1, 'S-2 filter must return >= 1 record');
  assert(s2List.every((r) => r.labelPendidikan.includes('S-2')));

  // Reset jenjang & enable PTI focus
  fm.setJenjangFilter('all');
  fm.setPtiOnly(true);
  const ptiList = fm.getFilteredRecords();
  assert(ptiList.length >= 6, `PTI focus mode must return >= 6 records, got ${ptiList.length}`);
  assert(ptiList.every((r) => ['S1_PTI', 'S2_PTI', 'SERUMPUN'].includes(r.ptiStatus)));

  // Filter specific instansi within PTI focus
  fm.setInstansiFilter('Badan Pusat Statistik');
  const bpsPti = fm.getFilteredRecords();
  assertEqual(bpsPti.length, 1);
  assertEqual(bpsPti[0].id, 'bps-prakom');
});

suite.test('Compare targets enforces max 3 items and persists across instances via localStorage', () => {
  const storeMap = new Map();
  const mockLs = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };
  const fm1 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertEqual(fm1.getState().compareIds.length, 2, 'Default starts with 2 compared targets');

  const add3 = fm1.toggleCompare('bps-prakom');
  assertEqual(add3.action, 'added');
  assertEqual(add3.size, 3);

  const add4 = fm1.toggleCompare('bpk-pemeriksa');
  assertEqual(add4.action, 'limit', '4th item must be blocked at max 3 limit');
  assertEqual(add4.size, 3);

  // New instance reads persisted selection
  const fm2 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertIncludes(fm2.getState().compareIds, 'bps-prakom');
  assertEqual(fm2.getState().compareIds.length, 3);

  const rem = fm2.toggleCompare('bps-prakom');
  assertEqual(rem.action, 'removed');
  assertEqual(rem.size, 2);
});

suite.test('Sync/Import accepts both array JSON and backend {"items": [...]}, rejects invalid JSON, and resets cleanly', () => {
  const storeMap = new Map();
  const mockLs = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };
  const fm = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });

  // Invalid JSON rejected without corrupting state
  const bad = fm.importJsonString('{not valid json');
  assertEqual(bad.success, false);
  assertEqual(fm.getState().recordsCount, FORMASI_DATA.SEED_FORMASI.length);

  // Backend /api/export.json format {"items": [...]}
  const backendPayload = JSON.stringify({
    items: [
      {
        id: 'live-pti-1',
        instansi: 'Kementerian Uji Live',
        jabatan: 'Pranata Komputer Ahli Pertama',
        label_pendidikan: 'S-1/Sarjana',
        kuota: 15,
        gaji_min: 7000000,
        gaji_max: 9500000,
        ipk_min: 3.0,
        jurusan: 'S-1 Pendidikan Teknologi Informasi'
      }
    ]
  });
  const ok = fm.importJsonString(backendPayload);
  assertEqual(ok.success, true);
  assertEqual(ok.count, 1);
  assertEqual(fm.getState().isCustomDataset, true);
  assertEqual(fm.getFilteredRecords()[0].ptiStatus, 'S1_PTI');
  assertEqual(fmClassifyPtiStatus('S-2 Pendidikan Teknologi Informasi', 'S-2'), 'S2_PTI');

  // CSV export includes UTF-8 BOM and imported row
  const exported = fm.buildCsvString();
  assertEqual(exported.count, 1);
  assert(exported.csv.startsWith('\uFEFF'), 'CSV must start with UTF-8 BOM for Excel compatibility');
  assertIncludes(exported.csv, 'Kementerian Uji Live');

  // Reset restores baseline seed data
  const restoredCount = fm.resetToSeedData();
  assertEqual(restoredCount, FORMASI_DATA.SEED_FORMASI.length);
  assertEqual(fm.getState().isCustomDataset, false);
});

suite.test('SPA integration: openFormasiScreen mounts cleanly, supports /formasi deep-link, and respects locked CAT exam', () => {
  // 1. Deep-link boot to /formasi
  activeCtx = mountAppSandbox({ pathname: '/formasi' });
  const { window: win, document: doc, consoleErrors } = activeCtx;

  assert(!doc.getElementById('screenFormasi').classList.contains('hidden'), 'Deep-link /formasi must show #screenFormasi');
  assert(doc.getElementById('screenHome').classList.contains('hidden'), '#screenHome must hide on /formasi');
  assert(doc.getElementById('formasiMonitorRoot').innerHTML.includes('Pantau formasi CPNS 2026'), 'Formasi UI must be mounted');
  assertEqual(consoleErrors.length, 0, `Expected 0 console errors on /formasi boot, got: ${consoleErrors.join(' | ')}`);

  // 2. Navigate back home, register candidate, start locked CAT exam, verify openFormasiScreen is blocked
  win.showScreen('home');
  assert(!doc.getElementById('screenHome').classList.contains('hidden'), 'showScreen(home) must restore #screenHome');
  assert(doc.getElementById('screenFormasi').classList.contains('hidden'), '#screenFormasi must hide when back home');

  const reg = win.Auth.register({
    nama: 'Peserta Formasi',
    email: 'formasi@cpns2027.local',
    noHp: '081234567899',
    formasi: 'Badan Pusat Statistik (BPS)',
    pin: '123456',
    fotoDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  });
  assertEqual(reg.success, true, 'Candidate registration must succeed before starting CAT');

  win.startDirectPackage('skd_hots', 'cat');
  assertEqual(win.Exam.getState().isActive, true, 'CAT exam must be active');
  assertEqual(win.Exam.getState().mode, 'cat', 'Exam mode must be cat');

  const blocked = win.openFormasiScreen();
  assertEqual(blocked, false, 'openFormasiScreen() must be blocked during active locked CAT exam');
  assert(doc.getElementById('screenFormasi').classList.contains('hidden'), '#screenFormasi must stay hidden during locked CAT');
  assertEqual(consoleErrors.length, 0, `Expected 0 console errors overall, got: ${consoleErrors.join(' | ')}`);
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    console.log(`Results for ${res.suiteName}: ${res.passed}/${res.total} passed in ${res.durationMs}ms`);
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
